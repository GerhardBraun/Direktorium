// Vorübergehende Arbeitsdatenbank für die Erweiterung von Kalender_BuM und Kalender
// (Stundenbuch.xlsm) um die Felder, die das Direktorium braucht:
//   Dir_Name            vollständige Druckfassung im Direktorium: Name(n) und Beschreibung, unzerlegt
//                       („^fHl. Pontianus^n, Pp, ^fund hl.°Hippolyt^n, Pr, Märtt“); Button,
//                       Kommemoration und Entfall-Hinweis werden daraus abgeleitet (saintNames.js)
//   Kalenderzuordnung   RK, GK, RK/GK … („Ged°(RK)“)
//   Offizium            BuM eig, LuV eig, Inv und LuV eig … (zusätzlich zu Farbe)
//
// Erstfüllung aus den bisherigen Daten des Generators: optionalMemorials.js (Alternativen,
// Kommemorationen) und saints.js (Titel der gebotenen Gedenktage); Offizium aus calendar.json.
//
// Aufruf: node scripts/direktorium/work/build-saint-info.mjs <stundenbuch_kal.json>
//   (stundenbuch_kal.json: Zeilen von Kalender_BuM und Kalender, aus einer Kopie von
//   Stundenbuch.xlsm ausgelesen)
// Ausgabe in scripts/direktorium/work/: saintInfo.json (Arbeitsdatenbank), unmatched.txt

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { optionalMemorials } from '../../../src/components/directory/data/optionalMemorials.js';
import { saints } from '../../../src/components/directory/data/saints.js';
import { calendarMasses } from '../../../src/components/directory/data/masses.js';
import { decisions } from './decisions.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const sheets = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const calendar = JSON.parse(fs.readFileSync(path.join(here, '../../../public/data/calendar.json'), 'utf8'));

const keyOf = (r) => `${r.diocese}|${r.month}|${r.day}|${r.source}`;
const ucfirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// Feiern: eine je Schlüssel, aus Kalender_BuM (eine Zeile) bzw. Kalender (Zeilen je Hore)
const records = new Map();
for (const r of sheets.bum) {
    records.set(keyOf(r), {
        sheet: 'Kalender_BuM', row: r.row, diocese: r.diocese, month: r.month, day: r.day, source: r.source,
        Button: r.Button ?? '', Genitiv: r.Genitiv ?? '', Farbe: r.Farbe ?? '', FD: r.FD ?? '',
        Dir_Name: '', Dir_Genitiv: '', Hg_I: '', Kalenderzuordnung: '', Offizium: '', origin: [],
    });
}
for (const r of sheets.kal) {
    const key = keyOf(r);
    if (!records.has(key)) {
        records.set(key, {
            sheet: 'Kalender', row: r.row, diocese: r.diocese, month: r.month, day: r.day, source: r.source,
            Button: '', Genitiv: '', Farbe: '', FD: '',
            Dir_Name: '', Dir_Genitiv: '', Hg_I: '', Kalenderzuordnung: '', Offizium: '', origin: [],
        });
    }
    const rec = records.get(key);
    if (rec.sheet !== 'Kalender') continue;
    // Button usw. aus der Zeile der Laudes (die 1. Vesper hat einen eigenen Button)
    for (const f of ['Button', 'Genitiv', 'Farbe']) {
        if (r[f] && r[f] !== 'None' && (!rec[f] || (r.hour === 'Laudes' && !rec.fromLaudes?.[f]))) {
            rec[f] = r[f];
            if (r.hour === 'Laudes') rec.fromLaudes = { ...rec.fromLaudes, [f]: true };
        }
    }
}

// Offizium wie memorialDetail in office.js, aber je Diözese und Source
function officeOf(rec) {
    const e = calendar[rec.diocese]?.[rec.month]?.[rec.day]?.[rec.source];
    if (!e) return '';
    const laudes = e.Laudes || {}, vesper = e.Vesper || {};
    const parts = [];
    if (e.Invitatorium?.ant0) parts.push('Inv');
    if (/LuV/.test(laudes.farbe || '') || (laudes.ant1 && vesper.ant1)) parts.push('LuV');
    else if (laudes.antev && vesper.antev) parts.push('BuM');
    return parts.length ? `${parts.join(' und ')} eig` : '';
}
for (const rec of records.values()) rec.Offizium = officeOf(rec);

// Namen vergleichen: ohne Steuerzeichen, Titel „hl./hll./sel.“, ° als Leerzeichen
const norm = (s) => s.replace(/\^[a-z0-9]/gi, '').replace(/°/g, ' ')
    .replace(/^(Ms (vom|von der|von den) )?(hl|hll|sel|heilige|selige)\.?\s+/i, '')
    .replace(/\s+/g, ' ').trim().toLowerCase();
function score(a, b) {
    const x = norm(a).split(' '), y = norm(b).split(' ');
    let n = 0;
    while (n < x.length && n < y.length && x[n] === y[n]) n++;
    return n;
}
function findRecord(mmdd, name, kinds) {
    const [m, d] = mmdd.split('-').map(Number);
    const cands = [...records.values()].filter((r) => ['AAA', 'Fulda'].includes(r.diocese)
        && r.month === m && r.day === d && kinds.test(r.source) && r.Button);
    let best = null, bestScore = 0;
    for (const c of cands) {
        const s = score(name, c.Button);
        if (s > bestScore || (s === bestScore && s > 0 && c.diocese === 'Fulda')) { best = c; bestScore = s; }
    }
    if (!best && cands.length === 1) best = cands[0];
    return best;
}

const conflicts = [];
const unmatched = [];
function assign(rec, field, value, origin) {
    if (!value) return;
    if (rec[field] && rec[field] !== value) {
        conflicts.push(`${keyOf(rec)} ${field}: „${rec[field]}“ ↔ „${value}“ (${origin})`);
        return;
    }
    rec[field] = value;
}
// Druckfassung: „^f{Name}^n{…}, {Beschreibung}“ unzerlegt (bei Gruppen wechseln Namen und
// Beschreibungen ab: „^fhl. Pontianus^n, Pp, ^fund hl.°Hippolyt^n, Pr, Märtt“); erster Buchstabe groß,
// die Kalenderzuordnung am Ende („°(RK)“) als eigenes Feld
function parseDesc(text) {
    let t = text.trim().replace(/,$/, '');
    if (!t.startsWith('^f') || !t.includes('^n')) return null;
    let tag = '';
    const tm = t.match(/[ °]\((?:\^<)?((?:RK|GK|FD|dD)[^)]*)\)$/);
    if (tm) { tag = tm[1]; t = t.slice(0, -tm[0].length); }
    const inner = t.slice(2);
    return { bold: inner.split('^n')[0], full: `^f${ucfirst(inner)}`, tag };
}

// Vorrang der Herkunft für die Druckfassung: Titel vor Alternative vor Messe vor Kommemoration
const RANK = { Titel: 4, Alternative: 3, Messe: 2, Kommemoration: 1, 'Oktav-Kommemoration': 1 };
function apply(mmdd, kindRe, origin, { bold, full, tag }) {
    const rec = findRecord(mmdd, bold, kindRe);
    if (!rec) { unmatched.push(`${mmdd} ${origin}: ${full}`); return null; }
    rec.origin.push(origin);
    if (!rec.Dir_Name || RANK[origin] > (rec.dirRank ?? 0)) {
        if (rec.Dir_Name && rec.Dir_Name.replace(/°/g, ' ') !== full.replace(/°/g, ' ')) rec.variants = [...(rec.variants ?? []), `${rec.dirOrigin}: ${rec.Dir_Name}`];
        rec.Dir_Name = full; rec.dirRank = RANK[origin]; rec.dirOrigin = origin;
    } else if (rec.Dir_Name.replace(/°/g, ' ') !== full.replace(/°/g, ' ')) rec.variants = [...(rec.variants ?? []), `${origin}: ${full}`];
    assign(rec, 'Kalenderzuordnung', tag, origin);
    return rec;
}

// 1. Alternativen: „^p{Farbe}^tOder ^f{Name}^n{Zusatz}, {Klasse}, ^fGed^n°({Kalender}){Rest}“;
//    Rest (– BuM eig, n.B. Hg I, {Ms_…} …) bleibt Sache des Direktoriums; „BuM eig“ usw. als Offizium.
//    „Oder Ms vom hl. …“: nur die Messe ist wählbar (kein Gedenktag im Stundengebet)
const ALT = /^\^p(\S*?)\^tOder (\^f.*?),[ °]\^fGed\^n(?:[ °]\((?:\^<)?(.*?)\))?(.*)$/;
const ALT_MASS = /^\^p(\S*?)\^tOder \^fMs (?:vom|von der|von den) ([^{]*?)((?:\{\w+\}|\^l).*)?$/;
const officeIn = (rest) => rest.match(/(Inv°und°BuM|BuM|LuV|Ben)°eig/)?.[0].replace(/°/g, ' ') ?? '';
for (const [mmdd, e] of Object.entries(optionalMemorials)) {
    if (e.alternatives) {
        for (let item of e.alternatives.split(/(?=\^p[a-z/]*\^tOder |\^ln\.B\. Komm )/).filter(Boolean)) {
            const komm = item.match(/^\^ln\.B\. Komm (?:des |der )?(\^f[^{]*)/);
            if (komm) { const d = parseDesc(komm[1]); if (d) apply(mmdd, /^(oblig|[ndz])/, 'Kommemoration', d); continue; }
            item = item.replace(/\^tOder \^k.*?\^0k(?:\^l)?(?:\^oe)? ?/, '^tOder ');
            item = item.replace(/,°/g, ', ').replace(/\^f(hl|hll|sel)\.°/g, '^f$1. ');
            const m = item.match(ALT);
            if (m) {
                const d = parseDesc(m[2]);
                const rec = d && apply(mmdd, /^[ndz]/, 'Alternative', { ...d, tag: m[3] ?? d.tag });
                if (!d) unmatched.push(`${mmdd} Alternative (Form): ${item}`);
                if (rec && officeIn(m[4]) && !rec.Offizium) rec.Offizium = officeIn(m[4]);
                if (rec && /n\.B\.°Hg°I\b/.test(m[4])) rec.Hg_I = 'x';
                if (rec && m[4].trim()) rec.dirExtra = (rec.dirExtra ? `${rec.dirExtra} | ` : '') + m[4].trim();
                continue;
            }
            const mm = item.match(ALT_MASS);
            if (mm) {
                const d = parseDesc(`^f${mm[2]}`);
                const rec = d && apply(mmdd, /^[ndz]/, 'Messe', d);
                if (rec && mm[3]) rec.dirExtra = (rec.dirExtra ? `${rec.dirExtra} | ` : '') + mm[3];
                continue;
            }
            unmatched.push(`${mmdd} Alternative (Form): ${item}`);
        }
    }
    for (const [field, origin] of [['commemoration', 'Kommemoration'], ['octave', 'Oktav-Kommemoration']]) {
        if (!e[field]) continue;
        // mehrere Heilige: „… Komm des ^fhl. A^n, Bi, oder der ^fhl. B^n, Jgfr{Dir_Komm}“
        const body = e[field].replace(/^.*?n\. ?B\. Komm /, '').replace(/(\{\w+\})+$/, '');
        for (const part of body.split(/,? oder (?=(?:des |der )?\^f)/)) {
            const d = parseDesc(part.replace(/^(?:des |der )/, ''));
            if (!d) { unmatched.push(`${mmdd} ${origin} (Form): ${part}`); continue; }
            apply(mmdd, /^(oblig|[ndz])/, origin, d);
        }
    }
}

// 2. Titel der gebotenen Gedenktage in saints.js: „^t^f{Name}^n{Zusatz}, {Klasse}, ^fGed^n°({Kalender})“
for (const [mmdd, e] of Object.entries(saints)) {
    if (!e.header) continue;
    const h = e.header.trim();
    // Feste und Hochfeste: „^t^qfBekehrung des hl. Apostels Paulus^n, ^fFest^n“
    const f = h.match(/^\^t\^q[fh](.*?)(?:,|\s–) \^f(Fest|Hochfest)\^n(?:[ °]\((?:\^<)?(.*?)\))?$/);
    if (f) {
        const d = parseDesc(`^f${f[1]}`);
        const rec = d && apply(mmdd, /^oblig/, 'Titel', { ...d, tag: f[3] ?? d.tag });
        if (rec) rec.rank = f[2];
        continue;
    }
    const m = h.match(/^\^t(\^f.*?), \^fGed\^n(?:[ °]\((?:\^<)?(.*?)\))?$/);
    if (!m) continue;
    const d = parseDesc(m[1]);
    if (!d) continue;
    const rec = apply(mmdd, /^oblig/, 'Titel', { ...d, tag: m[2] ?? d.tag });
    if (rec) rec.rank = 'Gedenktag';
    if (rec && e.officeDetail) rec.Offizium = e.officeDetail.replace(/°/g, ' ');
}

// 3. Heilige des Römischen Messkanons: „n.B. Hg I“ in der Messzeile (masses.js) → Hg_I bei der
//    gebotenen Feier des Datums
for (const [mmdd, e] of Object.entries(calendarMasses)) {
    if (!/n\.B\.°Hg°I\b/.test(`${e.mass ?? ''}${e.addition ?? ''}`)) continue;
    const [m, d] = mmdd.split('-').map(Number);
    const rec = [...records.values()].find((r) => ['AAA', 'Fulda'].includes(r.diocese) && r.month === m && r.day === d && r.source === 'oblig');
    if (rec) rec.Hg_I = 'x'; else unmatched.push(`${mmdd} Hg I: keine gebotene Feier`);
}

// 4. Entscheidungen aus den Entscheidungslisten (decisions.js)
for (const [key, d] of Object.entries(decisions)) {
    const rec = records.get(key);
    if (!rec) { unmatched.push(`${key} Entscheidung: keine Feier`); continue; }
    Object.assign(rec, d);
}

const list = [...records.values()].sort((a, b) => (a.sheet === b.sheet ? a.row - b.row : a.sheet.localeCompare(b.sheet)));
fs.writeFileSync(path.join(here, 'saintInfo.json'), JSON.stringify(list, null, 2));
fs.writeFileSync(path.join(here, 'unmatched.txt'), [
    `Nicht zugeordnet (${unmatched.length}):`, ...unmatched, '',
    `Widersprüche (${conflicts.length}):`, ...conflicts,
].join('\n'));
const filled = (f) => list.filter((r) => r[f]).length;
console.log(`${list.length} Feiern; Dir_Name ${filled('Dir_Name')}, `
    + `Hg_I ${filled('Hg_I')}, Kalenderzuordnung ${filled('Kalenderzuordnung')}, Offizium ${filled('Offizium')}; `
    + `nicht zugeordnet ${unmatched.length}, Widersprüche ${conflicts.length}`);
