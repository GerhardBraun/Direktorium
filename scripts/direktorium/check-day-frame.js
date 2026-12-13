// Prüft Baustein 1 (Tagesgerüst, src/components/directory/dayFrame.js) gegen die Excel-Mappe.
//
// Aufruf: npm run direktorium:check-day-frame
//
// 1. Kürzel und Psalterwoche gegen die VBA-Funktionen lk() und Psalt()
//    (reference/calendar.json, erzeugt mit export-calendar-reference.ps1)
// 2. Tag im Monat und Wochentag gegen die Spalten „Tag“, „WT“, „Trennung“ des Blattes Kombi
//    (reference/<Jahr>/Kombi.json, erzeugt mit export-reference.ps1)

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, renderDayAndWeekday, isoDate } from '../../src/components/directory/dayFrame.js';
import { toExcelCode } from './lib/excelCodes.js';
import { excelSerialToDate } from './lib/outlookCsv.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

// Fachlich geklärte Abweichungen der Psalterwoche (die App rechnet richtig):
const PSALTER_EXPLAINED = [
    // Excel Woche() ergibt 0 → „0. Woche“; richtig ist die 4. Woche
    { name: 'Aschermittwoch bis Samstag', test: (f) => f.code.startsWith('q-0-') },
    // Excel zählt den Sonntag als 1. Woche im Jahreskreis; richtig: nach dem Abstand zu Weihnachten
    { name: 'Taufe des Herrn', test: (f) => f.liturgicalInfo.aroundEpiphany === 67 },
    // Excel nimmt die Woche im Jahreskreis; Hochfest mit eigenen Psalmen, ohne Bedeutung
    { name: 'Pfingstsonntag', test: (f) => f.code === 'o-8-0' },
];

const ROMAN = { I: 1, II: 2, III: 3, IV: 4 };
let failures = 0;

// --- 1. Kürzel und Psalterwoche ---
const calFile = path.join(refDir, 'calendar.json');
if (!fs.existsSync(calFile)) {
    console.log('reference/calendar.json fehlt – zuerst export-calendar-reference.ps1 ausführen.');
    process.exit(1);
}
const cal = JSON.parse(fs.readFileSync(calFile, 'utf8'));
const codeDiffs = [];
const psalterDiffs = [];
const explained = Object.fromEntries(PSALTER_EXPLAINED.map((e) => [e.name, 0]));
for (const [serial, lk, , psalt] of cal.rows) {
    const frame = getDayFrame(toIso(serial));
    const code = toExcelCode(frame.liturgicalInfo);
    if (code !== lk) codeDiffs.push(`${frame.date}: Excel ${lk}, App ${frame.code} (→ ${code})`);
    const excelPsalter = ROMAN[(String(psalt).match(/:°([IV]+)\./) || [])[1]] ?? String(psalt);
    if (excelPsalter !== frame.weekOfPsalter) {
        const reason = PSALTER_EXPLAINED.find((e) => e.test(frame));
        if (reason) explained[reason.name]++;
        else psalterDiffs.push(`${frame.date} ${frame.code}: Excel ${excelPsalter}, App ${frame.weekOfPsalter}`);
    }
}
console.log(`Kürzel und Psalterwoche ${cal.from}–${cal.to} (${cal.rows.length} Tage)`);
console.log(`  Kürzel abweichend: ${codeDiffs.length}`);
codeDiffs.slice(0, 20).forEach((l) => console.log('    ' + l));
console.log(`  Psalterwoche abweichend: ${psalterDiffs.length} ungeklärt`);
psalterDiffs.slice(0, 20).forEach((l) => console.log('    ' + l));
for (const [name, n] of Object.entries(explained)) console.log(`    geklärt – ${name}: ${n}`);
failures += codeDiffs.length + psalterDiffs.length;

// --- 2. Tag im Monat und Wochentag ---
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log(`Tag und Wochentag gegen Kombi (${years.join(', ')})`);
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows;
    let days = 0;
    const diffs = [];
    for (const row of rows.slice(1)) {
        const [, , serial, , , , , , , , , , , , , , , tag, wt, trennung] = row;
        if (typeof serial !== 'number') continue;   // 29. Februar in Nicht-Schaltjahren
        days++;
        const frame = getDayFrame(toIso(serial));
        const want = `${tag}${wt}${trennung}`;
        const got = renderDayAndWeekday(frame);
        if (got !== want) diffs.push(`${frame.date}: Excel ${want}, neu ${got}`);
    }
    console.log(`  ${year}: ${days} Tage, abweichend: ${diffs.length}`);
    diffs.slice(0, 10).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}

process.exit(failures ? 2 : 0);
