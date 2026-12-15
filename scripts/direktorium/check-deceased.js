// Prüft das Gedenken der Verstorbenen (src/components/directory/deceased.js):
// 1. je Zeile des Blatts Verstorbene (reference/Verstorbene.json, gleiche Reihenfolge wie
//    data/deceased.js) die berechneten Spalten E, AE, AI, AJ, AQ, AR, AS und die Einträge von
//    AL, AM, AN (ohne die Überschriften, die von der Sortierung des Blatts abhängen);
// 2. je Tag die Ketten AK, AP, AO für das Jahr, mit dem das Blatt berechnet ist;
// 3. den Tagesblock (AK) gegen Kombi AI der Jahre in reference/<Jahr>/Kombi.json.
//
// Aufruf: npm run direktorium:check-deceased [-- --details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { deceased } from '../../src/components/directory/data/deceased.js';
import {
    ageOf, birthPlaceAddition, nameLine, birthLine, appName, appGrave, appBirth,
    chronologicalEntry, alphabeticalEntry, registerEntry,
    deceasedOfDay, deceasedOfDayApp, deceasedOfDayOutlook,
} from '../../src/components/directory/deceased.js';
import { isoDate } from '../../src/components/directory/dayFrame.js';
import { excelSerialToDate } from './lib/outlookCsv.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const sheet = JSON.parse(fs.readFileSync(path.join(refDir, 'Verstorbene.json'), 'utf8')).rows;
const details = process.argv.includes('--details');
const str = (v) => (v === undefined || v === null ? '' : String(v));

// Fehler in Excel: nach eingefügten Zeilen verweisen die Kettenformeln (AK, AP, AO) auf die
// übernächste Zeile; es fehlen Karl-Peter Klein († 22.10.2021, Zeile 1024 → 1026) und Anton
// Münnich († 6.11.2025, Zeile 1077 → 1079).
const EXCEL_CHAIN_ERRORS = ['10-22', '11-06'];
const known = (date) => EXCEL_CHAIN_ERRORS.includes(date.slice(5));
// Genauer als Excel: AO (Outlook) fasst nach DAY(B) zusammen; in Jahren ohne 29.2. fehlt dort der
// am 29.2. Verstorbene, der in AK und AP am 28.2. steht. Der Generator nennt ihn auch in AO.
const precise = (col, date) => col === 'AO' && date.slice(5) === '02-28';
let preciseCount = 0;

let failures = 0;
let excelErrors = 0;
const report = (label, diffs, n) => {
    console.log(`  ${label}: ${n} geprüft, abweichend ${diffs.length}`);
    failures += diffs.length;
    for (const d of diffs.slice(0, details ? Infinity : 5)) console.log('     ', d);
};

if (sheet.length !== deceased.length) {
    console.log(`Anzahl verschieden: Blatt ${sheet.length}, Daten ${deceased.length} – import-deceased.js ausführen`);
    process.exit(1);
}

// 1. Zeilenweise
console.log('Verstorbene: berechnete Spalten je Zeile');
const COLUMNS = {
    E: (p) => (p.living ? null : ageOf(p)),
    AE: (p) => (p.born ? birthPlaceAddition(p) : null),
    AI: nameLine,
    AJ: (p) => (p.born ? birthLine(p) : null),
    AQ: appName,
    AR: appGrave,
    AS: (p) => (p.born ? appBirth(p) : null),
    AL: (p) => (p.living || p.excluded ? null : chronologicalEntry(p)),
    AM: (p) => (p.living || p.excluded ? null : alphabeticalEntry(p)),
    AN: (p) => (p.living || p.excluded ? null : registerEntry(p)),
};
// Überschriften, die Excel je nach Vorgängerzeile voranstellt
const HEADINGS = {
    AL: /^\d{4}\^\+j/,
    AM: /^.?\^\+b/,
    AN: /^\^\+q(?:[^^]*\^\+m)?[^^]*\^\+t/,
};
for (const [col, fn] of Object.entries(COLUMNS)) {
    const diffs = [];
    let n = 0;
    sheet.forEach((row, i) => {
        const got = fn(deceased[i]);
        if (got === null) return;
        n++;
        const excel = str(row.val[col]).replace(HEADINGS[col] ?? /^$/, '');
        if (str(got) !== excel) diffs.push(`Zeile ${row.row} ${deceased[i].last}: ${JSON.stringify(got)} ≠ ${JSON.stringify(excel)}`);
    });
    report(col, diffs, n);
}

// 2. Ketten je Tag, im Jahr des Blatts (Spalte A)
const sheetYear = Number(str(sheet[0].val.A).slice(0, 4));
console.log(`Verstorbene des Tages (Blatt berechnet für ${sheetYear})`);
const firstOfDay = sheet.filter((row, i) => i === 0 || sheet[i - 1].val.A !== row.val.A)
    .filter((row) => !deceased[sheet.indexOf(row)].living);
for (const [col, fn] of [['AK', deceasedOfDay], ['AP', deceasedOfDayApp], ['AO', deceasedOfDayOutlook]]) {
    const diffs = [];
    for (const row of firstOfDay) {
        const got = fn(row.val.A);
        const excel = str(row.val[col]);
        if (got !== excel && precise(col, row.val.A)) preciseCount++;
        else if (got !== excel && known(row.val.A)) excelErrors++;
        else if (got !== excel) diffs.push(`${row.val.A}: ${JSON.stringify(got)} ≠ ${JSON.stringify(excel)}`);
    }
    report(col, diffs, firstOfDay.length);
}

// 3. Tagesblock gegen Kombi AI
console.log('Tagesblock gegen Kombi AI');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    const diffs = [];
    let n = 0;
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        n++;
        const got = deceasedOfDay(date);
        const excel = str(row[34]).replace(/^0$/, '');
        if (got !== excel && known(date)) excelErrors++;
        else if (got !== excel) diffs.push(`${date}: ${JSON.stringify(got)} ≠ ${JSON.stringify(excel)}`);
    }
    report(year, diffs, n);
}

console.log(`\nGenauer als Excel (AO, 29.2. am 28.2.): ${preciseCount}`);
console.log(`Excel-Fehler (Kettenformeln 22.10. und 6.11.): ${excelErrors} Vergleiche`);
console.log(failures ? `\n${failures} Abweichungen` : '\nkeine Abweichungen');
process.exitCode = failures ? 1 : 0;
