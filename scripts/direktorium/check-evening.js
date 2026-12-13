// Prüft Baustein 8 (Abend, src/components/directory/evening.js) gegen Spalte AF (Kal_abends) im
// Blatt Kombi (reference/<Jahr>/Kombi.json), in der Druckansicht. ^z-Passagen (in Excel
// zurückgestellt, z. B. Vigilmessen) bleiben außer Betracht; zusätzliche ° gelten als gleich.
// An Tagen mit Sonderfall (data/localCelebrations.js) führt Excel den zweiten Fall behelfsweise
// beim Abend; verglichen wird der Teil davor. Am Vorabend eines Sonderfalls wird verglichen; die Überschrift
// steht einheitlich nach ^p^p^t (Excel beim Vorabend der Kirchweihe ^p^l, gleichwertig). Die Ergänzung
// „bzw. vom folg H“ am Samstag vor dem Kirchweihsonntag fehlte in Excel („präziser als Excel“).
//
// Aufruf: npm run direktorium:check-evening [-- --details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getEvening } from '../../src/components/directory/evening.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView } from './lib/excelText.js';
import { localCelebrationOn } from '../../src/components/directory/data/localCelebrations.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const nextDay = (date) => { const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matches = (got, excel) => new RegExp(`^${escape(got).replace(/°/g, '[° ]?')}$`).test(excel);
const details = process.argv.includes('--details');
// Fehler in Excel: Vorabend des Festes der Heiligen Familie mit dem Bezug „Bistum!L8“ statt des Textes
const HOLY_FAMILY_EVE_ERROR = (frame, excel) => excel.includes('Bistum!L8');

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Abend gegen Kombi AF (Kal_abends)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, special = 0, known = 0, precise = 0;
    const diffs = [];
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        const frame = getDayFrame(date);
        const got = printView(getEvening(frame)).replace(/ +$/, '');
        const excel = printView(cell(row[31])).replace(/\^z[\s\S]*?\^0z/g, '').replace(/ +$/, '')
            // ICS-Fassung der Perikopen: Einzug am Anfang (in Excel teils ohne)
            .replace(/\^o2(?! )/g, '^o2        ')
            .replace(/\^p\^l(\^kIn allen konsekrierten)/, '^p^p^t$1');
        if (HOLY_FAMILY_EVE_ERROR(frame, excel)) { known++; continue; }
        if (got === excel || matches(got, excel)) continue;
        // Sonderfall: verglichen wird der Teil vor dem behelfsweise angehängten Fall B
        if (localCelebrationOn(date)) {
            special++;
            const before = excel.split('^p^l^kB.')[0];
            if (got === before || matches(got, before)) continue;
        }
        if (localCelebrationOn(nextDay(date))?.eve?.amendRegularOnSunday && got.replace(/ bzw\. vom folg H|°bzw\.°vom°folg°H/g, '') === excel) { precise++; continue; }
        failures++;
        diffs.push(`${date} ${frame.weekday} ${frame.code}\n      Excel: ${excel.slice(0, details ? 3000 : 260)}\n      neu:   ${got.slice(0, details ? 3000 : 260)}`);
    }
    console.log(`  ${year}: ${checked} Tage, abweichend: ${diffs.length}, Excel-Fehler: ${known}, Sonderfall: ${special}, präziser als Excel: ${precise}`);
    diffs.forEach((l) => console.log('    ' + l));
}
process.exit(failures ? 2 : 0);
