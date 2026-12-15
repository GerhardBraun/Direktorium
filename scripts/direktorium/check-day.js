// Prüft den ganzen Tageseintrag (dayEntry.js, Druckfassung) gegen die Spalte Druck im Blatt
// Ausgabe (reference/<Jahr>/Ausgabe.json, convDruck von Kombi N:AI).
// - Die Vigil steht im Generator am Ende des Vorabends, in Excel am Anfang des Festtags; zum
//   Vergleich wird sie dem Festtag vorangestellt.
// - Die Nummerierung der Hinweise, die bisher die Word-Makros (Sequenzfelder ^s, ^ö) erzeugten,
//   wird auf der Excel-Seite nachgebildet.
// - Die Marginalie mit dem Tag (neu bei Vigilfeiern, Gründonnerstag, Ostertag) bleibt außer Betracht.
//
// Aufruf: npm run direktorium:check-day [-- <Jahr>] [--details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { isoDate } from '../../src/components/directory/dayFrame.js';
import { getDayEntry, renderDayEntry } from '../../src/components/directory/dayEntry.js';
import { renderVigil } from '../../src/components/directory/vigil.js';
import { toPrintMarkup } from '../../src/components/directory/outputText.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { numberNotes } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../public/data/calendar.json'), 'utf8'));
const args = process.argv.slice(2);
const details = args.includes('--details');
const onlyYear = args.find((a) => /^\d{4}$/.test(a));
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const prevDay = (iso) => new Date(Date.parse(iso) - 86400000).toISOString().slice(0, 10);
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));

const withoutMargin = (t) => t.replace(/£r\(\d+\)¥r£#/g, '');
// Schreibweise: geschützte Leerzeichen (°) wie Leerzeichen, keine Leerzeichen vor Absatzmarken
const spacing = (t) => t.replace(/°/g, ' ').replace(/ +(?=£[hplj]|¥w|£\+k|$)/g, '').replace(/ {2,}/g, ' ');
// Steuertext (Fz_Lekt am 1.1.): Excel nach, der Generator vor der Überschrift „Hinweise:“
const rawFirst = (t) => t.replace(/£fHinweise:¥f£h(£r[^¥]*¥r£h)/, '$1£fHinweise:¥f£h');
const normalize = (t) => spacing(withoutMargin(t));

// Gewollte Änderungen gegenüber Excel, die überall gleich aussehen (auf der Excel-Seite angewandt)
const INTENDED = [
    // Psalterwoche mit römischer Ziffer (Benutzer 12.12.2026)
    [/So der 1\. Woche/g, 'So der I. Woche'],
    // Hochfest der Stadtpatrone (B) im Absatzformat für Hochfeste (Benutzer 12.12.2026)
    [/¥k£l£fHochfest der hll\. Simplicius/g, '¥k£p£t£qhHochfest der hll. Simplicius'],
    // Überschrift vor dem Vorabend eines Sonderfalls: ^p^p^t (Benutzer 13.12.2026)
    [/£p£l£k(?![AB]\. )/g, '£p£p£t£k'],
    // Einzug vor dem Titel nach der Überschrift eines Falls nur bei ^a (Benutzer 12.12.2026)
    [/:¥k£p £t/g, ':¥k£p£t'],
    // einheitlich „Sonntag im Jkr.“ (Hinweis „Die Liturgie zum … entfällt“)
    [/(\d+)\. So\. i\. Jkr\./g, '$1. Sonntag im Jkr.'],
    // Schreibversehen in Kj (Wochentage im Jahreskreis): fehlender Doppelpunkt
    [/z\.B\. Tg/g, 'z.B.: Tg'],
];
// Bekannte Abweichungen, die die Prüfungen der Bausteine schon einzeln ausweisen, mit Grund
// (Excel-Fehler, neue oder präzisere Regeln, Entscheidungen des Benutzers)
const KNOWN = [
    { reason: 'Excel-Fehler: Kettenformel Verstorbene (Klein, Münnich)', test: (d) => /-10-22$|-11-06$/.test(d) },
    { reason: 'Excel-Fehler: Kolbe ohne „Off vom Ged“ (inzwischen korrigiert)', test: (d) => d.endsWith('-08-17') },
    { reason: 'Excel-Fehler: Vorabend zur Hl. Familie (Bezug Bistum!L8)', test: (d, e) => e.includes('Bistum!L8') },
    { reason: 'Excel-Fehler: Kirchweihsonntag am 9.11. (Kj!I377 „<9“), am 5.11.2028 doppelt', test: (d) => ['2025-11-09', '2028-11-05'].includes(d) },
    { reason: 'Excel-Fehler: Weihe-Hinweise ohne ^s, „0. Jahrestag“, Herz-Jesu-Tabelle (G, Advent), Komm statt Gedenktag (5.4.2027)', test: (d) => ['2025-05-08', '2025-05-18', '2025-06-01', '2025-06-07', '2027-05-30', '2027-07-01', '2028-12-01', '2028-12-02', '2027-04-05'].includes(d) },
    { reason: 'neue Regel: Maria, Mutter der Kirche (Votivmesse, Tage)', test: (d, e, g) => /Mutter der Kirche|kann in unserem Bistum der neue|bietet sich in diesem Jahr/.test(e + g) },
    { reason: 'neue Regel: Maria am Samstag (auch vor Dreifaltigkeit; nicht neben anderer Marienfeier)', test: (d, e, g) => /Maria am Samstag/.test(e + g) },
    { reason: 'neue Regel: Hinweis auf die Psalterwoche (erster Tag mit Ps vom Wt)', test: (d) => ['2025-09-15', '2025-11-03', '2026-06-06', '2030-01-07', '2030-01-14', '2030-04-29', '2030-04-30'].includes(d) },
    { reason: 'Benutzer: Herz Mariä verdrängt – Hinweis „entfällt“', test: (d) => ['2027-06-05', '2028-06-24', '2030-06-29'].includes(d) },
    { reason: 'Benutzer: Votivmesse am 5.11. (Kirchweihe), Bittmesse „ggf.“ am Gedenktag', test: (d) => /-11-05$/.test(d) || d === '2025-05-26' },
    { reason: 'präziser: Priesterdonnerstag 31.12., Freitagsopfer in der Oktav, Taufgedächtnis 2029, „außer am 25. März“', test: (d) => ['2026-12-31', '2027-12-31', '2029-01-07', '2030-03-26'].includes(d) },
    { reason: 'Benutzer: „Off vom Ged“ mit dem Psalter-Hinweis in einer Zeile', test: (d) => d === '2027-11-22' },
    { reason: 'Sonderfall 29.7. am Sonntag: Überschrift nicht fett, ^a mit Einzug', test: (d) => d === '2029-07-29' },
];

/** zwischen Christi Himmelfahrt und Pfingsten (wie office.js: lange Messzeile) */
const afterAscension = (date) => {
    const { season, week, dayOfWeek } = entryOf(date).frame.liturgicalInfo;
    return season === 'o' && (week === 7 || (week === 6 && dayOfWeek >= 5));
};
// Hinweis auf die Psalterwoche: am Titel („ – Psalt: …“) oder in eigener Zeile; das entscheidet
// später der Druck-Renderer nach der Zeilenbreite (psalterHintOnly/-First). Für den Vergleich auf
// beiden Seiten gleich geschrieben.
const psalterHint = (t) => t.replace(/(?: – |£l)(Psalt: [IV]+\. Woche)/g, '§$1').replace(/(Psalt: [IV]+\. Woche) –£l/g, '$1£l');
const intended = (t, date, got) => {
    let out = INTENDED.reduce((acc, [re, to]) => acc.replace(re, to), t);
    // Samstag vor dem Kirchweihsonntag: „bzw. vom folg H“ (Benutzer 13.12.2026)
    if (got.includes('vom So bzw. vom folg H')) {
        out = out.replace(/(Vorabendmesse vom So|1\. Vp vom So)¥f/g, '$1 bzw. vom folg H¥f');
    }
    // nach Christi Himmelfahrt immer „Oster- oder HifPräf“ (Datenfehler in Kj, inzwischen korrigiert)
    if (afterAscension(date)) out = out.replace(/(Ms vom Tag¥f), OsterPräf/g, '$1, Oster- oder HifPräf');
    return out;
};

const entries = new Map();
const entryOf = (date) => {
    if (!entries.has(date)) entries.set(date, getDayEntry(date, { calendar }));
    return entries.get(date);
};
/** Druckfassung eines Tages in der Anordnung von Excel (Vigil des Vorabends vorn) */
function generated(date) {
    const entry = entryOf(date);
    const own = renderDayEntry(entry);
    const base = own.slice(0, own.length - renderVigil(entry.vigil).length);
    return renderVigil(entryOf(prevDay(date)).vigil) + base;
}

/** Stelle der ersten Abweichung mit Umgebung */
function firstDiff(a, b) {
    let i = 0;
    while (i < a.length && a[i] === b[i]) i++;
    const from = Math.max(0, i - 60);
    return { at: i, excel: b.slice(from, i + 120), got: a.slice(from, i + 120) };
}

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d) && (!onlyYear || d === onlyYear)).sort();
console.log('Ganzer Tageseintrag (Druck) gegen Ausgabe');
for (const year of years) {
    const rows = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Ausgabe.json'), 'utf8')).rows;
    let checked = 0;
    const diffs = [];
    const known = {};
    for (const row of rows) {
        if (typeof row[3] !== 'number') continue;
        const date = toIso(row[3]);
        if (!date.startsWith(year)) continue;
        checked++;
        const got = psalterHint(normalize(toPrintMarkup(generated(date))));
        const excel = psalterHint(intended(normalize(rawFirst(numberNotes(cell(row[2]), '£'))), date, got));
        if (got === excel) continue;
        const reason = KNOWN.find((k) => k.test(date, excel, got))?.reason;
        if (reason) { known[reason] = (known[reason] ?? 0) + 1; continue; }
        const d = firstDiff(got, excel);
        diffs.push(`${date} ${entryOf(date).frame.code} (Stelle ${d.at})\n      Excel: …${d.excel}\n      neu:   …${d.got}`);
    }
    const knownCount = Object.values(known).reduce((a, b) => a + b, 0);
    console.log(`  ${year}: ${checked} Tage, abweichend: ${diffs.length}, bekannt: ${knownCount}`);
    if (details) Object.entries(known).forEach(([k, n]) => console.log(`      ${n}× ${k}`));
    diffs.slice(0, details ? diffs.length : 15).forEach((l) => console.log('    ' + l));
    failures += diffs.length;
}
console.log(failures ? `${failures} Abweichungen` : 'keine Abweichungen');
process.exitCode = failures ? 1 : 0;
