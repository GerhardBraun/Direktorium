// Drei Entscheidungslisten zu den Namensformen (nach den Regeln in saintNames.js und den
// Entscheidungen in decisions.js), als TSV für Excel (UTF-8 mit BOM, CRLF):
//   liste_a_buttons.tsv      Button in Stundenbuch.xlsm ≠ abgeleiteter Button
//   liste_b_genitiv.tsv      Kommemoration oder Entfall-Hinweis: abgeleitete Form ≠ bisherige
//   liste_c_zusatzsaetze.tsv Entfall-Hinweise mit Sätzen, die sich nicht ableiten lassen
// Aufruf: node scripts/direktorium/work/make-name-lists.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { saintButton, saintGenitive, commemorationLine, cancellationNote } from '../../../src/components/directory/saintNames.js';
import { optionalMemorials } from '../../../src/components/directory/data/optionalMemorials.js';
import { cancellations } from '../../../src/components/directory/data/cancellations.js';
import { decisions } from './decisions.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(fs.readFileSync(path.join(here, 'saintInfo.json'), 'utf8'));
const space = (s) => (s ?? '').replace(/°/g, ' ').replace(/\s+/g, ' ').trim();
const mmddOf = (r) => `${String(r.month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
const keyOf = (r) => `${r.diocese}|${r.month}|${r.day}|${r.source}`;
// Feiern ohne Druckfassung (z. B. Fuldaer Eigenfeiern): Button als Name
const dirNameOf = (r) => r.Dir_Name || (r.Button ? `^f${r.Button}^n` : '');
const asCelebration = (r) => ({ dirName: dirNameOf(r), genitive: r.Genitiv, dirGenitive: r.Dir_Genitiv, canonI: !!r.Hg_I, rank: r.rank ?? 'Gedenktag' });
const relevant = list.filter((r) => ['AAA', 'Fulda'].includes(r.diocese) && dirNameOf(r) && /^(oblig|n|d)/.test(r.source));
// Fuldaer Feier ersetzt die gesamtkirchliche desselben Heiligen (Rabanus, Lioba, Elisabeth …)
const head2 = (r) => (r.Button ?? '').split(/\s+/).slice(0, 2).join(' ');
const onDate = (mmdd) => {
    const recs = relevant.filter((r) => mmddOf(r) === mmdd);
    return recs.filter((r) => r.diocese !== 'AAA' || !recs.some((f) => f.diocese === 'Fulda' && head2(f) === head2(r)));
};
const date = (mmdd) => `26-${mmdd}`;
function permutations(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((q) => [x, ...q]));
}
const clean = (v) => String(v ?? '').replace(/[\t\r\n]/g, ' ');
const write = (file, head, rows) => {
    rows.sort((a, b) => a[0].localeCompare(b[0]));
    fs.writeFileSync(path.join(here, file), `﻿${[head, ...rows].map((r) => r.map(clean).join('\t')).join('\r\n')}\r\n`);
    console.log(`${file}: ${rows.length} Zeilen`);
};

// (a) Buttons
const a = [];
for (const r of relevant.filter((x) => x.Dir_Name && !x.buttonException)) {
    const derived = saintButton(r.Dir_Name);
    if (space(derived) !== space(r.Button)) a.push([date(mmddOf(r)), r.diocese, r.source, `${r.sheet} ${r.row}`, r.Button, derived, r.Dir_Name, '', '']);
}
write('liste_a_buttons.tsv', ['Datum', 'Diözese', 'Source', 'Blatt/Zeile', 'Button (Stundenbuch.xlsm)', 'Button abgeleitet', 'Dir_Name', 'Entscheidung', 'Bemerkung'], a);

// Vergleichsform: ICS-Langformen, Abkürzungen Ged/Komm im Druck, Abkürzung „Ehrw.“
const norm = (s) => space(s.replace(/\^o\+(.*?)\^0o\+/g, '$1').replace(/\^f /g, '^f')
    .replace(/\^fGed /g, '^fGedenktag ').replace(/\^fKomm /g, '^fKommemoration ')
    .replace(/(\{\w+\})+$/g, '').replace(/[ °]\((?:\^<)?(?:RK|GK|FD|dD)[^)]*\)/g, ''));

// (b) Genitiv in Kommemoration und Entfall-Hinweis
const b = [];
// Vorschlag bzw. Prüfhinweis: Genitiv der Daten ohne „heilig“ (eigene Form), Artikel ohne Angabe
// Deklination, die keine Regel trägt (Vorschlag zur Entscheidung)
const PROPOSED = { 'AAA|9|12|n1': 'des Heiligsten Namens Mariens', 'AAA|12|28|oblig': 'der Unschuldigen Kinder' };
const suggestion = (r) => {
    if (r.Dir_Genitiv) return '';
    if (PROPOSED[keyOf(r)]) return PROPOSED[keyOf(r)];
    const first = dirNameOf(r).match(/^\^f(?:Hl|Sel)\.[ °]+([^ °,^]+)/)?.[1] ?? '';
    // weibliche Namen (auf -a/-e) mit „des“ oder ohne Genitiv: Artikel prüfen
    if (/[ae]$/.test(first) && (!r.Genitiv || /^des\b/.test(r.Genitiv))) return `(Artikel prüfen: Genitiv in ${r.sheet} „${r.Genitiv || '–'}“)`;
    if (r.Genitiv && !/heilig|selig|\bhl\./i.test(r.Genitiv)) return r.Genitiv;
    return '';
};
for (const [mmdd, e] of Object.entries(optionalMemorials)) {
    if (!e.commemoration) continue;
    const recs = onDate(mmdd).filter((r) => r.origin?.some((o) => o.includes('Kommemoration') || o === 'Titel' || o === 'Alternative'));
    if (!recs.length) continue;
    const hit = permutations(recs).some((p) => norm(commemorationLine(p.map(asCelebration))) === norm(e.commemoration));
    if (hit) continue;
    b.push([date(mmdd), 'Kommemoration', recs.map((r) => `${r.diocese}/${r.source}`).join(', '),
        recs.map((r) => saintGenitive(asCelebration(r))).join(' ‖ '), e.commemoration, commemorationLine(recs.map(asCelebration)),
        recs.map(suggestion).filter(Boolean).join(' ‖ '), '', '']);
}
// Entfall-Hinweis: nur der erste Satz; Zusatzsätze → Liste (c)
const firstSentence = (s) => s.replace(/^(.*?in diesem Jahr(?:;[^.]*?berücksichtigt werden)?\.).*$/, '$1');
const stripCanon = (s) => s.replace(/; durch die \^fWahl des Hg[ °]I\^n.*?(?=\.$)/, '');
const c = [];
for (const [mmdd, e] of Object.entries(cancellations)) {
    const recs = onDate(mmdd);
    for (const [field, lent] of [['text', false], ['lent', true]]) {
        let texts = e[field];
        if (typeof texts === 'function') {
            c.push([date(mmdd), lent ? 'Fastenzeit' : '', '(Funktion in cancellations.js)', String(texts).replace(/\s+/g, ' ').slice(0, 300), '', '', '']);
            continue;
        }
        if (!Array.isArray(texts) || typeof texts[0] !== 'string') continue;
        const old = texts[0];
        const opt = { commemoration: lent || mmdd >= '12-17' };
        const derived = recs.length ? cancellationNote(recs.map(asCelebration), opt) : '(keine Feier gefunden)';
        const same = recs.length && permutations(recs).some((p) => {
            const d = norm(cancellationNote(p.map(asCelebration), opt));
            return d === norm(firstSentence(old)) || norm(stripCanon(d)) === norm(firstSentence(old));
        });
        if (!same) {
            b.push([date(mmdd), `Entfall${lent ? ' (Fastenzeit)' : ''}`, recs.map((r) => `${r.diocese}/${r.source}`).join(', '),
                recs.map((r) => saintGenitive(asCelebration(r))).join(' ‖ '), firstSentence(old), derived,
                recs.map(suggestion).filter(Boolean).join(' ‖ '), '', '']);
        }
        // (c) Zusatzsätze nach dem Entfall-Satz und weitere Hinweise im selben Eintrag
        // Sonderform: kein Satzende nach „in diesem Jahr“ (Fortsetzung mit Komma usw.)
        if (firstSentence(old) === old && !/in diesem Jahr(;[^.]*)?\.\s*$/.test(old)) {
            c.push([date(mmdd), lent ? 'Fastenzeit' : '', 'Sonderform (ganzer Hinweis)', old, '', '', '']);
            continue;
        }
        const extra = old.slice(firstSentence(old).length).trim();
        const stored = recs.map((r) => decisions[keyOf(r)]?.cancelExtra).filter(Boolean).join(' ');
        if (extra) c.push([date(mmdd), lent ? 'Fastenzeit' : '', 'Zusatzsatz', extra, stored ? 'ja' : '', '', '']);
        for (const more of texts.slice(1)) c.push([date(mmdd), lent ? 'Fastenzeit' : '', 'eigener Hinweis', more, '', '', '']);
    }
}
write('liste_b_genitiv.tsv', ['Datum', 'Art', 'Feiern', 'Genitiv abgeleitet', 'bisher', 'abgeleitet', 'Dir_Genitiv (Vorschlag)', 'Dir_Genitiv', 'Bemerkung'], b);
write('liste_c_zusatzsaetze.tsv', ['Datum', 'Zeit', 'Art', 'Text', 'in decisions.js', 'Entscheidung', 'Bemerkung'], c);
