// Prüft Baustein 6 (Messe, src/components/directory/mass.js) gegen die Spalten AD (Res_Messe) und
// AE (Messe_Ergänzung) im Blatt Kombi (reference/<Jahr>/Kombi.json), in der Druckansicht.
// Noch nicht erfasste Angaben ({Name}, z. B. der Kasten {Ms_…} aus dem Blatt Anhang) gelten als
// gleich, wenn an ihrer Stelle in Excel irgendein Text steht. Zusätzliche ° (geschützte
// Leerzeichen) gelten als gleich. Sonderfälle (data/localCelebrations.js) werden nur gezählt.
// „Oder Bittmesse“ und „Maria am Samstag“ am Anfang von AD gehören zu den Alternativen
// (check-alternatives) und bleiben hier außer Betracht.
//
// Aufruf: npm run direktorium:check-mass [-- --details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getMassLine, getMassAddition } from '../../src/components/directory/mass.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView, splitMassLineAlternatives, withoutMotherOfChurch, withoutDayMargin, numberNotes } from './lib/excelText.js';
import { localCelebrationOn } from '../../src/components/directory/data/localCelebrations.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../public/data/calendar.json'), 'utf8'));
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// eigener Text als Muster: {Name} passt auf beliebigen Text, ° auch auf ein Leerzeichen oder nichts
const matches = (got, excel) => new RegExp(`^${got.split(/\{[\wÄÖÜäöüß]+\}/).map((p) => escape(p).replace(/°/g, '[° ]?')).join('[\\s\\S]*?')}$`).test(excel.replace(/£l/g, '^l'));
const details = process.argv.includes('--details');
// Fehler in Excel: 17.8. (Kolbe) ohne „Off vom Ged“ (in der Mappe inzwischen korrigiert);
// 22.11.2027: „Off vom Ged“ steht mit dem Psalter-Hinweis beim Stundengebet (s. check-office);
// Mo–Mi der 7. Osterwoche „OsterPräf“ statt „Oster- oder HifPräf“ und Philipp Neri am Bitttag
// 2025 ohne Präfation (beides in der Mappe inzwischen korrigiert)
const EXCEL_ERRORS = new Set(['2027-11-22', '2025-05-26']);
const KNOWN_EXCEL = (date, frame) => date.endsWith('-08-17') || EXCEL_ERRORS.has(date)
    || (/^o-7-[123]$/.test(frame.code));

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Messe gegen Kombi AD (Res_Messe) und AE (Messe_Ergänzung)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, special = 0, placeholders = 0, known = 0, newRule = 0, margin = 0;
    const open = new Set();
    const diffs = [];
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        const frame = getDayFrame(date);
        const got = printView(getMassLine(frame, { calendar }) + getMassAddition(frame)).replace(/ +(?=\^p|$)/g, '').replace(/ +\^0w/g, '^0w').replace(/\^o2 +/g, '^o2');
        const excel = printView(numberNotes(splitMassLineAlternatives(cell(row[29])).mass + cell(row[30]))).replace(/\^z[\s\S]*?\^0z/g, "").replace(/ +(?=\^p|$)/g, "")
            // Schreibversehen in Kj (Wochentage im Jahreskreis): Leerzeichen vor ^0w, fehlender Doppelpunkt
            .replace(/ +\^0w/g, '^0w').replace(/z\.B\. Tg/g, 'z.B.:°Tg')
            // ICS-Fassung der Perikopen: Einzug am Anfang (in Excel teils ohne)
            .replace(/\^o2 +/g, '^o2')
            // 2. Vesper in eigener, eingerückter Zeile (in Excel teils ohne Einzug)
            .replace(/\^l\^f2\.°Vp/g, '^l^oe^f2.°Vp');
        if (got === excel) continue;
        if (withoutDayMargin(got) === withoutDayMargin(excel)) { margin++; continue; }
        if (matches(got, excel)) { const m = got.match(/\{[\wÄÖÜäöüß]+\}/g); if (m) { placeholders++; m.forEach((x) => open.add(x)); } continue; }
        if (localCelebrationOn(date)) { special++; continue; }
        if (KNOWN_EXCEL(date, frame)) { known++; continue; }
        // neue Regel für die Votivmesse „Maria, Mutter der Kirche“ (s. lib/excelText.js)
        if ((withoutMotherOfChurch(got) !== got || withoutMotherOfChurch(excel) !== excel) && withoutMotherOfChurch(got) === withoutMotherOfChurch(excel)) { newRule++; continue; }
        failures++;
        diffs.push(`${date} ${frame.weekday} ${frame.code}\n      Excel: ${excel.slice(0, details ? 2000 : 300)}\n      neu:   ${got.slice(0, details ? 2000 : 300)}`);
    }
    console.log(`  ${year}: ${checked} Tage, mit Platzhalter: ${placeholders} ${[...open].join(' ')}, abweichend: ${diffs.length}, Excel-Fehler: ${known}, Sonderfall: ${special}${margin ? `, neue Marginalie: ${margin}` : ''}${newRule ? `, neue Regel Mutter der Kirche: ${newRule}` : ''}`);
    diffs.forEach((l) => console.log('    ' + l));
}
process.exit(failures ? 2 : 0);
