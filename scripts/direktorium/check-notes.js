// Prüft Baustein 9 (Hinweise, src/components/directory/notes.js) gegen die Spalten F–M im Blatt
// Kombi (reference/<Jahr>/Kombi.json), je Quelle, in der Druckansicht; außerdem die Überschrift
// (Spalte P = Hinweis(Q)) aus dem Excel-Text. Quellen, die noch nicht umgesetzt sind, werden
// übersprungen. ^z-Passagen bleiben außer Betracht; zusätzliche ° gelten als gleich.
//
// Aufruf: npm run direktorium:check-notes [-- --details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getNotes } from '../../src/components/directory/notes.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView, excelNotesMarkup, numberNotes } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../public/data/calendar.json'), 'utf8'));
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const matches = (got, excel) => new RegExp(`^${escape(got).replace(/°/g, '[° ]?')}$`).test(excel);
const details = process.argv.includes('--details');
const view = (s) => printView(s.replace(/\^z[\s\S]*?\^0z/g, '').replace(/£l/g, '^l')).replace(/ +$/, '').replace(/ +\^h/g, '^h');

// umgesetzte Quellen: Spalte im Blatt Kombi und die Quellen in notes.js
const SOURCES = {
    F: [5, ['churchYear', 'local']],
    G: [6, ['month']],
    H: [7, ['sundayCancelled']],
    I: [8, ['saintsCancelled']],
    J: [9, ['saint']],
    K: [10, ['ordinations']],
    L: [11, ['firstFriday']],
    M: [12, ['jubilees']],
};
// Excel K (Weihen): Hinweise ohne ^s … ^h (in Excel nicht nummeriert, Fehler) – für den Vergleich ergänzt
// Hinweisblöcke nur für die ICS (^o2…^0o2, Ostertag): in Excel mit ^ö/^s für Word, im Generator
// fertig nummeriert („1. …“)
const numberIcsBlocks = (s) => s.replace(/\^o2([\s\S]*?)\^0o2/g, (m, inner) => `^o2${numberNotes(inner).replace(/(\d+)\.\^t/g, '$1. ')}^0o2`);
const excelK = (s) => (s.trim() ? `^s${s.trim()}^h` : '');
// Schreibweisen in Excel: „So. i. Jkr.“ (gekürzt) statt „Sonntag im Jkr.“
const normalize = (s) => s.replace(/So\. i\. Jkr\./g, 'Sonntag im Jkr.').replace(/  +/g, ' ');

// Fehler in Excel: Gebetstage um den ersten Freitag (s. check-alternatives: 1.7.2027, 1./2.12.2028;
// am 5.11. „nur bedingt“ statt des Hinweises zur Kirchweihe); 5.4.2027 „Komm“ statt „Gedenktag“
// (Verkündigung verlegt, Excel rechnet den Tag noch zur Fastenzeit); dort fehlt in J auch
// der Hinweis auf das verlegte Hochfest (von „entfällt“ unterdrückt)
// F 9.11.2025: Hinweise zum Kirchweihsonntag fehlen (Kj!I377 „<9“ statt „<10“)
// M 8.5./18.5.2025: „0. Jahrestag“ (Wahl und Amtseinführung von Papst Leo im selben Jahr)
const EXCEL_ERRORS = { M: ['2025-05-08', '2025-05-18'], F: ['2025-11-09'], L: ['2027-07-01', '2028-12-01', '2028-12-02', '2026-11-05', '2027-11-05'], I: ['2027-04-05'], J: ['2027-04-05'] };
// Regeln, die genauer sind als Excel: F 31.12.2027 Freitag in der Weihnachtsoktav (Excel kennt
// je Kürzel nur einen Tag); F 7.1.2029 Taufgedächtnis an Taufe des Herrn, wenn es keinen
// 2. Sonntag nach Weihnachten gibt (Excel: Formel greift nicht); F 26.3.2030 „(außer am
// 25. März)“: jedes Fest oder Hochfest der Woche, auch am Montag vor dem Hinweis (wie Excel
// 21.3.2028)
// J 31.12.2026: Priesterdonnerstag nur noch nach der Regel (Hinweis zu den Gebetstagen, L), der
// Behelfseintrag zum 31.12. entfällt (Benutzer 13.12.2026)
// K 7.6.2025: Priesterweihe am Samstag vor Pfingsten – „Pfingstmessen“ (Excel: Bedingung
// RIGHT(lk(…),3)="o-7" trifft nie zu)
const PRECISE = { F: ['2027-12-31', '2029-01-07', '2030-03-26'], J: ['2026-12-31'], K: ['2025-06-07'] };
const MDK_DAYS = /(für |\^s\^fAm°)[^^]*?(?= an\^n| kann in unserem)/;
const prevDay = (iso) => new Date(Date.parse(iso) - 86400000).toISOString().slice(0, 10);
// Herz Mariä, verdrängt: „entfällt“ (in Excel fehlend), danach die Hinweise zum Datum
const withoutSaintNotes = (excel, got) => excel.includes(got.replace(/\^h$/, ''));

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
console.log('Hinweise gegen Kombi F–M (je Quelle) und P (Überschrift)');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    const stats = Object.fromEntries(Object.keys(SOURCES).map((c) => [c, { n: 0, diffs: [] }]));
    let headingDiffs = 0;
    for (const row of rows) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        const frame = getDayFrame(date);
        const notes = getNotes(frame, { calendar });
        // Tag mit einer (erklärten) Abweichung in einer Quelle: Überschrift nicht vergleichen
        let deviating = false;
        for (const [col, [idx, sources]] of Object.entries(SOURCES)) {
            const source = col;
            const got = normalize(view(notes.filter((n) => sources.includes(n.source))
                .map((n) => excelNotesMarkup(n.items)).join('')));
            const excel = numberIcsBlocks(normalize(view(col === 'K' ? excelK(cell(row[idx])) : cell(row[idx]))));
            const ownI = view(notes.filter((n) => n.source === 'saintsCancelled').map((n) => excelNotesMarkup(n.items)).join(''));
            if (got || excel) stats[source].n++;
            // Festtag einer Vigil: Excel hat hier nur die ICS-Fassung der Hinweise (^o2 … ^0o2, je
            // Hinweis ^os+); verglichen wird die ICS-Fassung (vigil.js, vigilDayNotes)
            const rawExcel = cell(row[idx]);
            if (rawExcel.startsWith('^o2')) {
                const icsGot = notes.filter((n) => sources.includes(n.source)).flatMap((n) => n.items)
                    .map((i) => (typeof i === 'string' ? `^s${i}^h` : i.raw ?? `^s${i.text}^h`)).join('');
                const icsExcel = rawExcel.replace(/\^0?o2/g, '').replace(/\^os\+/g, '^s');
                if (normalize(icsGot.replace(/£l/g, '^l')) === normalize(icsExcel.replace(/£l/g, '^l'))) { stats[source].vigil = (stats[source].vigil ?? 0) + 1; continue; }
                deviating = true;
                failures++;
                stats[source].diffs.push(`${col} ${date} (ICS)\n      Excel: ${icsExcel.slice(0, details ? 5000 : 300)}\n      neu:   ${icsGot.slice(0, details ? 5000 : 300)}`);
                continue;
            }
            if (got === excel || matches(got, excel)) continue;
            deviating = true;
            // neue Regeln (13.12.2026): Tage für die Votivmesse „Maria, Mutter der Kirche“ am
            // Pfingstmontag und am Dienstag danach; kein Hinweis zu Herz Mariä, wenn der
            // Gedenktag verdrängt ist
            if (col === 'F' && (frame.liturgicalInfo.aroundPentecost === 61 || getDayFrame(prevDay(date)).liturgicalInfo.aroundPentecost === 61)
                && got.replace(MDK_DAYS, '') === excel.replace(MDK_DAYS, '')) { stats[source].newRule = (stats[source].newRule ?? 0) + 1; continue; }
            if (col === 'F' && !got && excel.startsWith('^s^fZum morgigen Gedenktag des Unbefleckten Herzens Mariä')) { stats[source].newRule = (stats[source].newRule ?? 0) + 1; continue; }
            if (PRECISE[col]?.includes(date)) { stats[source].precise = (stats[source].precise ?? 0) + 1; continue; }
            if (EXCEL_ERRORS[col]?.includes(date)) { stats[source].known = (stats[source].known ?? 0) + 1; continue; }
            // Herz Mariä, verdrängt von einem Fest oder Hochfest: in Excel fehlend (präziser als Excel)
            if (col === 'I' && got.includes('Unbefleckten Herzens Mariä^n entfällt') && withoutSaintNotes(got, excel)) { stats[source].precise = (stats[source].precise ?? 0) + 1; continue; }
            // Hinweise zum Datum nach dem „entfällt“ des Herz-Mariä-Gedenktags (in Excel in J)
            if (col === 'J' && !got && excel && ownI.includes(excel)) { stats[source].precise = (stats[source].precise ?? 0) + 1; continue; }
            if (col === 'I' && got && withoutSaintNotes(excel, got)) { stats[source].pending = (stats[source].pending ?? 0) + 1; continue; }
            failures++;
            stats[source].diffs.push(`${col} ${date} ${frame.weekday} ${frame.code}\n      Excel: ${excel.slice(0, details ? 20000 : 220)}\n      neu:   ${got.slice(0, details ? 20000 : 220)}`);
        }
        // Überschrift: Einzahl/Mehrzahl wie in Excel (P); Hinweise nur für die ICS zählen im Druck
        // nicht; die Weihen (K) zählt Excel nicht mit (ohne ^s), hier als ein Hinweis
        if (!deviating) {
            const q = cell(row[16]).replace(/\^z[\s\S]*?\^0z/g, '');
            const excelCount = (q.match(/\^s/g) ?? []).length - (q.match(/\^o\+\^s/g) ?? []).length + (cell(row[10]).trim() ? 1 : 0);
            const ownCount = notes.flatMap((n) => n.items).filter((i) => typeof i === 'string' || (i.raw === undefined && i.only !== 'ics')).length;
            if (Math.min(excelCount, 2) !== Math.min(ownCount, 2)) {
                headingDiffs++;
                if (details) console.log(`    Überschrift ${date}: Excel ${excelCount}, neu ${ownCount}`);
            }
        }
    }
    console.log(`  ${year}: ${Object.entries(stats).map(([s, v]) => `${s} ${v.n} Tage, abweichend ${v.diffs.length}${v.known ? `, Excel-Fehler ${v.known}` : ''}${v.pending ? `, mit Hinweisen zum Datum ${v.pending}` : ''}${v.precise ? `, präziser als Excel ${v.precise}` : ''}${v.vigil ? `, Vigil (ICS) ${v.vigil}` : ''}${v.newRule ? `, neue Regel ${v.newRule}` : ''}`).join('; ')}; Überschrift abweichend: ${headingDiffs}`);
    Object.values(stats).forEach((v) => v.diffs.forEach((l) => console.log('    ' + l)));
}
process.exit(failures ? 2 : 0);
