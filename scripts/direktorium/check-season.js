// Prüft die Texte zur Jahreszeit (src/components/directory/season.js, data/seasons.js)
// gegen die Spalte O im Blatt Kombi (reference/<Jahr>/Kombi.json), in der Druckansicht.
// Der zusätzliche Absatz vor den Hinweisen (Excel bedingt über Kombi P) wird mit den Hinweisen
// des Generators bestimmt.
//
// Aufruf: npm run direktorium:check-season

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isoDate } from '../../src/components/directory/dayFrame.js';
import { getDayEntry } from '../../src/components/directory/dayEntry.js';
import { renderSeason } from '../../src/components/directory/season.js';
import { renderNotes } from '../../src/components/directory/notes.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../public/data/calendar.json'), 'utf8'));
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Texte zur Jahreszeit gegen Kombi O');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, withSeason = 0;
    const diffs = [];
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        const entry = getDayEntry(date, { calendar });
        const got = printView(renderSeason(entry.season, renderNotes(entry.notes) !== ''));
        const excel = printView(cell(row[14]));
        if (got) withSeason++;
        if (got !== excel) diffs.push(`${date} ${entry.frame.code}\n      Excel: ${excel}\n      neu:   ${got}`);
    }
    console.log(`  ${year}: ${checked} Tage, ${withSeason} mit Text, abweichend: ${diffs.length}`);
    diffs.slice(0, 20).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}
console.log(failures ? `${failures} Abweichungen` : 'keine Abweichungen');
process.exitCode = failures ? 1 : 0;
