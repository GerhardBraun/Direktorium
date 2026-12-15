// Prüft Baustein 4 (Angaben zum Stundengebet, src/components/directory/office.js)
// gegen Spalte Z (Res_Offizium) im Blatt Kombi (reference/<Jahr>/Kombi.json), in der Druckansicht.
// - Hinweis auf die Psalterwoche: steht in Excel teils im Titel (U, V); er wird dann
//   für den Vergleich den Angaben in Z vorangestellt
// - „Off vom Ged“, das an die Messzeile angehängt wird (withMass): gegen das Ende der
//   Messzeile in Spalte AD
// - Te Deum: Angaben im Generator gegen die Regel hasTeDeum (CelebrationRules.js)
// - bekannte Fehler in Excel (KNOWN_EXCEL) werden gesondert ausgewiesen
// - an Tagen mit Sonderfall (data/localCelebrations.js) gilt Z als gleich, wenn es den Angaben
//   einer der beiden Feiern entspricht
//
// Aufruf: npm run direktorium:check-office [-- --all]
//   „nur zusätzliche °“: der Generator setzt ein geschütztes Leerzeichen (°), wo Excel ein
//   Leerzeichen hat (Excel schreibt dieselbe Wendung nicht einheitlich, z. B. „Te Deum“ und
//   „Te°Deum“; der Generator durchgehend mit °); fehlt im Generator ein ° aus Excel, ist das
//   eine Abweichung
//   --all  auch diese Fälle einzeln aufführen

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getOfficeParts, withPsalterHint } from '../../src/components/directory/office.js';
import { hasTeDeum } from '../../src/components/dataHandlers/CelebrationRules.js';
import { getDayEntry } from '../../src/components/directory/dayEntry.js';
import { localCelebrationOn } from '../../src/components/directory/data/localCelebrations.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));
const loose = (t) => t.replace(/°/g, ' ').replace(/\s+/g, ' ').trim();
// gleich bis auf ° im Generator an Stellen, an denen Excel ein Leerzeichen hat
const onlyAddedNbsp = (got, excel) => got.length === excel.length
    && [...excel].every((ch, i) => ch === got[i] || (ch === ' ' && got[i] === '°'));
const showAll = process.argv.includes('--all');
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../public/data/calendar.json'), 'utf8'));

// Fehler in Excel (Stand des Exports), die der Generator nach Regel richtig macht
const KNOWN_EXCEL = {
    '2025-09-15': 'Hinweis fehlt (nach Kreuzerhöhung am Sonntag)',
    '2025-11-03': 'Hinweis überzählig (Allerseelen am Sonntag: Offizium vom Sonntag mit Hinweis)',
    '2026-06-06': 'Hinweis überzählig (nach Bonifatius am Freitag)',
    '2027-11-22': 'Hinweis im Titel, Off vom Ged an der Messzeile (Generator: beides in eigener Zeile)',
    '2026-08-17': 'Off vom Ged fehlt an der Messzeile (Kolbe, in Excel inzwischen korrigiert)',
    '2027-08-17': 'Off vom Ged fehlt an der Messzeile (Kolbe, in Excel inzwischen korrigiert)',
    '2028-08-17': 'Off vom Ged fehlt an der Messzeile (Kolbe, in Excel inzwischen korrigiert)',
    '2029-08-17': 'Off vom Ged fehlt an der Messzeile (Kolbe, in Excel inzwischen korrigiert)',
    '2030-08-17': 'Off vom Ged fehlt an der Messzeile (Kolbe, in Excel inzwischen korrigiert)',
    '2030-01-07': 'Hinweis fehlt (nach Erscheinung am Sonntag)',
    '2030-01-14': 'Hinweis fehlt (nach Taufe des Herrn)',
    '2030-04-29': 'Hinweis fehlt (Prüfung auf o-2-1, in Excel inzwischen korrigiert)',
    '2030-04-30': 'Hinweis überzählig (Prüfung auf o-2-2, in Excel inzwischen korrigiert)',
};
const MASS_OFFICE = / – (Off°vom°Ged[^^]*)/;

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Angaben zum Stundengebet gegen Kombi Z (Res_Offizium)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, spaces = 0, known = 0, special = 0, massChecked = 0;
    const diffs = [], massDiffs = [], teDeumDiffs = [];
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        const frame = getDayFrame(date);
        // Psalterwoche mit römischer Ziffer (Excel teils „So der 1. Woche“)
        let excel = printView(cell(row[25])).replace(/(So[° ]der[° ])1\.([° ]Woche)/g, '$1I.$2');
        if (!/Psalt/.test(excel) && /Psalt/.test(cell(row[20]) + cell(row[21]))) excel = withPsalterHint(frame, excel);
        const { line: got, withMass } = getOfficeParts(frame, { calendar });

        const massExcel = printView(cell(row[29])).split(/\^[pl]/)[0].match(MASS_OFFICE)?.[1]?.trim() || '';
        if ((withMass || massExcel) && !KNOWN_EXCEL[date]) {
            massChecked++;
            if (loose(withMass) !== loose(massExcel)) {
                massDiffs.push(`${date} ${frame.weekday} ${frame.code}\n      Excel: ${massExcel}\n      neu:   ${withMass}`);
                failures++;
            }
        }
        const { celebration: c } = frame;
        // Ostersonntag: keine Angabe (Lesehore durch die Osternacht ersetzt)
        if (frame.code !== 'o-1-0' && /Te.Deum/.test(got) !== hasTeDeum(frame.liturgicalInfo, c.rankDate, c.branch, c.date.slice(5))) {
            teDeumDiffs.push(`${date} ${frame.weekday} ${frame.code}: ${got || '(keine Angabe)'}`);
        }

        if (got === excel) continue;
        // Hinweis auf die Psalterwoche vor einer eigenen Zeile: Excel „Psalt: IV. Woche – ^lTe Deum“
        // (26.12.), der Generator ohne den Gedankenstrich am Zeilenende
        const excelHint = excel.replace(/(Psalt:°[IV]+\.°Woche) – \^l/, '$1^l');
        if (excelHint !== excel && (got === excelHint || onlyAddedNbsp(got, excelHint))) { spaces++; continue; }
        // Sonderfall (localCelebrations.js): Excel hat in Z die Angaben der einen oder der
        // anderen Feier (Behelfslösung)
        if (localCelebrationOn(date) && getDayEntry(date, { calendar }).celebrations
            .some((cel) => cel.office.line === excel || onlyAddedNbsp(cel.office.line, excel))) {
            special++;
            continue;
        }
        if (KNOWN_EXCEL[date]) {
            known++;
            if (showAll) diffs.push(`${date} [Excel-Fehler: ${KNOWN_EXCEL[date]}]`);
            continue;
        }
        const onlySpaces = onlyAddedNbsp(got, excel);
        if (onlySpaces) spaces++;
        if (!onlySpaces || showAll) {
            diffs.push(`${date} ${frame.weekday} ${frame.code}${onlySpaces ? ' (nur zusätzliche °)' : ''}\n      Excel: ${excel}\n      neu:   ${got}`);
        }
        if (!onlySpaces) failures++;
    }
    const listed = diffs.length - (showAll ? spaces + known : 0);
    console.log(`  ${year}: ${checked} Tage, abweichend: ${listed}, nur zusätzliche °: ${spaces}, Excel-Fehler: ${known}, Sonderfall: ${special}`
        + `; an der Messzeile: ${massChecked}, abweichend ${massDiffs.length}; Te Deum gegen Regel abweichend: ${teDeumDiffs.length}`);
    diffs.forEach((l) => console.log('    ' + l));
    massDiffs.forEach((l) => console.log('    [Messzeile] ' + l));
    teDeumDiffs.forEach((l) => console.log('    [Te Deum] ' + l));
}

process.exit(failures ? 2 : 0);
