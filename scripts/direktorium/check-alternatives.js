// Prüft Baustein 5 (Alternativen, src/components/directory/alternatives.js)
// gegen Spalte AA (Res_Ergänzung) im Blatt Kombi (reference/<Jahr>/Kombi.json), in der Druckansicht.
// Dazu „Oder Bittmesse“ und „Maria am Samstag“ vom Anfang der Spalte AD.
// Angaben zur Messe ({Ms_…}, Baustein mass) gelten als gleich, wenn an ihrer Stelle in Excel
// irgendein Text steht. An Tagen mit Sonderfall (data/localCelebrations.js) stand der gewöhnliche
// Tag in Excel behelfsweise bei der Messe bzw. beim Abend: dort nur gezählt, nicht verglichen.
//
// Dazu die Hinweise zu Priesterdonnerstag, Herz-Jesu-Freitag, Herz-Mariä-Samstag (SC_Hinweise,
// firstFridayNote) gegen Spalte L; Thema und Intention des Priesterdonnerstags (Jahresdaten)
// bleiben vorerst außer Betracht.
//
// Aufruf: npm run direktorium:check-alternatives

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate, daySources } from '../../src/components/directory/dayFrame.js';
import { hasMarianMemorial } from '../../src/components/dataHandlers/CelebrationRules.js';
import { getAlternatives, firstFridayNote } from '../../src/components/directory/alternatives.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { withoutMotherOfChurch } from './lib/excelText.js';
import { printView, splitMassLineAlternatives } from './lib/excelText.js';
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
// eigener Text als Muster; {Ms_…} passt auf beliebigen Text
const matches = (got, excel) => new RegExp(`^${got.split(/\{Ms_\w+\}/).map(escape).join('[\\s\\S]*?')}$`).test(excel);
const deferredZ = (t) => t.replace(/\^z[\s\S]*?\^0z/g, '');

// Fehler in Excel (Blatt HerzJesu, Spalte F): 1.7. ohne Gedenktag mit „G“, 1./2.12.2028 schon
// dem Advent zugeordnet; richtig ist die Votivmesse ohne Einschränkung
const KNOWN_EXCEL = new Set(['2027-07-01', '2028-12-01', '2028-12-02']);
const withoutPrDoData = (t) => t.replace(/£l/g, '^l').replace(/ – Thema:[\s\S]*?(?=\^h)/, '').replace(/ Intention:[\s\S]*?(?=\^h)/, '');
const nextDay = (date) => { const d = new Date(`${date}T00:00:00Z`); d.setUTCDate(d.getUTCDate() + 1); return d.toISOString().slice(0, 10); };
const isFirstFridayNote = /\^s(\^f)?(Zum.Priesterdonnerstag|Zum.Herz\^-Jesu\^-Fr|Zum Herz\^-Mariä\^-Sa|Der Herz\^-Jesu\^-Freitag)/;

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Alternativen gegen Kombi AA (Res_Ergänzung)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    let checked = 0, withText = 0, special = 0, known = 0, notes = 0, precise = 0, newRule = 0;
    const icsOnly = [];
    const noteDiffs = [];
    const diffs = [];
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        checked++;
        // dazu „Oder Bittmesse“ und „Maria am Samstag“, die Excel in die Messzeile (AD) stellt; ohne
        // nichtgebotenen Gedenktag steht „Oder Bittmesse“ in Excel am Ende des Titels (U, ^o> … ^0o>)
        const rogationInTitle = cell(row[20]).match(/\^o>(\^pv\^tOder \^fBittmesse\^n)\^0o>/)?.[1] ?? '';
        const excel = deferredZ(printView(cell(row[26]) + rogationInTitle + splitMassLineAlternatives(cell(row[29])).alternatives)).replace(/\^o2 +/g, '^o2');
        const frame = getDayFrame(date);
        // ICS-Fassung der Perikopen: Einzug am Anfang (in Excel nicht einheitlich)
        const got = printView(getAlternatives(frame, { calendar }).join('')).replace(/\^o2 +/g, '^o2');
        const ff = firstFridayNote(frame);
        const note = ff.length ? withoutPrDoData(`^s${ff[0]}^h`) : '';
        const excelL = withoutPrDoData(cell(row[11]));
        if (note || isFirstFridayNote.test(excelL)) {
            notes++;
            if (!excelL.includes(note) || !note) {
                if (KNOWN_EXCEL.has(date)) known++;
                else if (localCelebrationOn(date)) special++;
                else { failures++; noteDiffs.push(`${date} Hinweis\n      neu:   ${note.slice(0, 240)}`); }
            }
        }
        if (got || excel) withText++;
        if (got === excel || matches(got, excel)) continue;
        if (localCelebrationOn(date)) { special++; continue; }
        if (KNOWN_EXCEL.has(date)) { known++; continue; }
        // nur die ICS-Fassung der Perikopen weicht ab (1.12.: Neuausgabe „–/147“ statt „––“ im Stand des Exports)
        const withoutIcs = (t) => t.replace(/\^o2[\s\S]*?\^0o2/g, '');
        if (withoutIcs(got) === withoutIcs(excel)) { icsOnly.push(date); continue; }
        // Präzisierung: kein Maria am Samstag, wenn eine Marienfeier des Datums wählbar ist (12.9.)
        if (excel.includes('Maria am Samstag') && !got.includes('Maria am Samstag') && hasMarianMemorial(daySources(date, { calendar }))
            && got === excel.replace(/\^pw\^tOder \^fhl\. Maria am Samstag[\s\S]*?\^0w(?=\^p|$)/, '')) { precise++; continue; }
        // Präzisierung gegenüber Excel: Maria am Samstag auch am Samstag vor Dreifaltigkeit
        // (in Excel als o-8/o-9 geführt und deshalb übersehen)
        if (getDayFrame(nextDay(date)).liturgicalInfo.aroundPentecost === 60 && got.includes('Maria am Samstag')
            && matches(got.replace(/\^pw\^tOder \^fhl\. Maria am Samstag[\s\S]*$/, ''), excel)) { precise++; continue; }
        // neue Regel für die Votivmesse „Maria, Mutter der Kirche“ (s. lib/excelText.js)
        const g2 = withoutMotherOfChurch(got), e2 = withoutMotherOfChurch(excel);
        if (g2 !== got || e2 !== excel) {
            if (g2 === e2 || matches(g2, e2) || matches(g2.replace(/\^pw\^tOder \^fhl\. Maria am Samstag[\s\S]*$/, ''), e2)) { newRule++; continue; }
        }
        failures++;
        diffs.push(`${date} ${frame.weekday} ${frame.code}\n      Excel: ${excel.slice(0, 240)}\n      neu:   ${got.slice(0, 240)}`);
    }
    console.log(`  ${year}: ${checked} Tage, ${withText} mit Alternativen, abweichend: ${diffs.length}, ${notes} Hinweise (SC), abweichend: ${noteDiffs.length}, Excel-Fehler: ${known}, Sonderfall: ${special}, präziser als Excel: ${precise}${newRule ? `, neue Regel Mutter der Kirche: ${newRule}` : ''}${icsOnly.length ? `, nur ICS-Fassung: ${icsOnly.join(' ')}` : ''}`);
    [...diffs, ...noteDiffs].forEach((l) => console.log('    ' + l));
}
process.exit(failures ? 2 : 0);
