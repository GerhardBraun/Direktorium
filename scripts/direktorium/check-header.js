// Prüft Baustein 2 (Titel, src/components/directory/header.js) gegen die Excel-Mappe.
//
// Aufruf: npm run direktorium:check-header
//
// 1. Titel aus dem Kirchenjahr gegen Kj_Titel (reference/<Jahr>/Kj.json)
// 2. Titel des Tages nach dem Rangvergleich gegen Res_Titel (reference/<Jahr>/Kombi.json, Spalte U)
// jeweils in der Druckansicht (ohne die Outlook-Klammern ^o+, ^o-, ^o>).

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getChurchYearHeader, getHeader } from '../../src/components/directory/header.js';
import { getOctaveCommemoration } from '../../src/components/directory/alternatives.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};

// Bekannte Ausnahmen, die in einem späteren Schritt behandelt werden
const DEFERRED = [
    // datumsgebunden (Sonntag nach Allerheiligen), Titel enthält schon Offizium und Messe
    { name: 'Allg. Kirchweihsonntag', test: (excel) => excel.includes('Kirchweih') },
    // Fulda, 29.07.: Hochfest der Stadtpatrone, außerhalb der Stadt gilt der Tag
    { name: 'Fulda 29.07.', test: (excel) => excel.includes('Außerhalb der Stadt Fulda') },
];
// nur im Vergleich mit Kj: Excel führt die Tage nach Weihnachten unter a-4-… und
// den Titel der Oktavtage 29.–31.12. erst im Blatt Kal
const DEFERRED_KJ = [
    ...DEFERRED,
    { name: 'Excel a-4 nach Weihnachten', test: (excel, row) => String(row[COL.code]).startsWith('a-4-') },
    { name: 'Oktavtage (Kal)', test: (excel, row, date) => date.slice(5) > '12-28' },
];

const COL = { date: 4, code: 5, title: 10 };
let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Titel aus dem Kirchenjahr gegen Kj_Titel');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kj.json'), 'utf8')).rows.slice(1);
    let checked = 0;
    const diffs = [];
    const deferred = {};
    for (const row of rows) {
        const serial = row[COL.date];
        if (typeof serial !== 'number' || !row[COL.title]) continue;
        const date = toIso(serial);
        if (!date.startsWith(year)) continue;
        checked++;
        // ohne ^a: die Applikationspflicht setzt getHeader nach Regel (geprüft in Teil 2)
        // Hinweis auf die Psalterwoche: im Generator bei den Angaben zum Stundengebet (office.js)
        // „Oder Bittmesse“ (in Kj am Ende des Titels): im Generator bei den Alternativen
        const excel = printView(row[COL.title]).replace(/^\^a/, '').replace(/ – Psalt:°[IV]+\.°Woche/, '').replace(/\^pv\^tOder \^fBittmesse\^n$/, '');
        const frame = getDayFrame(date);
        const got = getChurchYearHeader(frame);
        if (got === excel) continue;
        const reason = DEFERRED_KJ.find((d) => d.test(excel, row, date));
        if (reason) { deferred[reason.name] = (deferred[reason.name] ?? 0) + 1; continue; }
        diffs.push(`${date} ${frame.code} (Excel ${row[COL.code]})\n      Excel: ${excel}\n      neu:   ${got}`);
    }
    const later = Object.entries(deferred).map(([k, n]) => `${k}: ${n}`).join(', ');
    console.log(`  ${year}: ${checked} Tage, abweichend: ${diffs.length}${later ? ` (später: ${later})` : ''}`);
    diffs.slice(0, 15).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}

// 2. Res_Titel
const DEFERRED_RES = [
    ...DEFERRED,
    // Titel-Zusatz (Kombi V–Y), den Excel hier schon in den Titel aufnimmt
    { name: 'Titel-Zusatz', test: (excel) => excel.includes('Priesterdonnerstag') },
];
console.log('Titel des Tages gegen Res_Titel (Kombi U)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0;
    const diffs = [];
    const deferred = {};
    for (const row of rows) {
        const serial = row[2];
        if (typeof serial !== 'number') continue;
        const date = toIso(serial);
        if (!date.startsWith(year)) continue;
        checked++;
        // „Oder Bittmesse“ am Ende des Titels (^o> … ^0o>): im Generator bei den Alternativen
        const excel = printView(String(row[20]).replace(/\^o>\^pv\^tOder \^fBittmesse\^n\^0o>/, '')).replace(/ – Psalt:°[IV]+\.°Woche/, '');
        const frame = getDayFrame(date);
        // Kommemoration in der Weihnachtsoktav: im Generator eigene Zeile nach dem Titel
        const got = getHeader(frame) + printView(getOctaveCommemoration(frame));
        if (got === excel) continue;
        const reason = DEFERRED_RES.find((d) => d.test(excel, got, frame));
        if (reason) {
            deferred[reason.name] = (deferred[reason.name] ?? 0) + 1;
            if (process.argv.includes('--details')) console.log(`    [${reason.name}] ${date} ${frame.code}: ${excel.slice(0, 90)}`);
            continue;
        }
        const { rank_wt: wt, rank_date: rd } = frame.liturgicalInfo;
        diffs.push(`${date} ${frame.code} (Kal ${row[3]}, wt ${wt}, date ${rd})\n      Excel: ${excel}\n      neu:   ${got}`);
    }
    const later = Object.entries(deferred).map(([k, n]) => `${k}: ${n}`).join(', ');
    console.log(`  ${year}: ${checked} Tage, abweichend: ${diffs.length}${later ? ` (später: ${later})` : ''}`);
    diffs.slice(0, 20).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}

process.exit(failures ? 2 : 0);
