// Prüft Baustein 3 (Titel-Zusätze, src/components/directory/headerAdditions.js)
// gegen die Spalten V–Y im Blatt Kombi (reference/<Jahr>/Kombi.json),
// in der Druckansicht (ohne Outlook-Klammern und ohne zurückgestellte Einträge ^z … ^0z).
//
// Aufruf: npm run direktorium:check-header-additions

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { renderHeaderAdditions } from '../../src/components/directory/headerAdditions.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
// Excel-Fehlerwerte (#ERR…) zählen als leer
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));
const deferredZ = (t) => t.replace(/\^z[\s\S]*?\^0z/g, '');

// Bekannte Ausnahmen, die in einem späteren Schritt behandelt werden
const DEFERRED = [
    // Excel setzt den Zusatz bei Kommemoration schon in den Titel (vor „n. B. Komm …“)
    { name: 'Zusatz im Titel (Kommemoration)', test: (excel, got, row) => !excel && String(row[20]).includes(got.trim()) },
];

const COLS = [21, 22, 23, 24];
let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Titel-Zusätze gegen Kombi V–Y');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, withAddition = 0;
    const diffs = [];
    const deferred = {};
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        // Hinweis auf die Psalterwoche: im Generator bei den Angaben zum Stundengebet (office.js)
        const excel = deferredZ(printView(COLS.map((c) => cell(row[c])).join(''))).replace(/ – Psalt:°[IV]+\.°Woche/, '');
        const frame = getDayFrame(date);
        const got = renderHeaderAdditions(frame);
        if (got) withAddition++;
        if (got === excel) continue;
        const reason = DEFERRED.find((d) => d.test(excel, got, row));
        if (reason) { deferred[reason.name] = (deferred[reason.name] ?? 0) + 1; continue; }
        diffs.push(`${date} ${frame.code}\n      Excel: ${excel}\n      neu:   ${got}`);
    }
    const later = Object.entries(deferred).map(([k, n]) => `${k}: ${n}`).join(', ');
    console.log(`  ${year}: ${checked} Tage, ${withAddition} mit Zusatz, abweichend: ${diffs.length}${later ? ` (später: ${later})` : ''}`);
    diffs.slice(0, 20).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}

process.exit(failures ? 2 : 0);
