// Vergleich der aus Dir_Name abgeleiteten Namensformen (src/components/directory/saintNames.js)
// mit den bisherigen Daten: Button (calendar.json), Kommemoration (optionalMemorials.js),
// Entfall-Hinweis (cancellations.js). Ausgabe: scripts/direktorium/work/namensvergleich.txt
// Aufruf: node scripts/direktorium/work/compare-saint-names.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { saintButton, commemorationLine, cancellationNote } from '../../../src/components/directory/saintNames.js';
import { optionalMemorials } from '../../../src/components/directory/data/optionalMemorials.js';
import { cancellations } from '../../../src/components/directory/data/cancellations.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(fs.readFileSync(path.join(here, 'saintInfo.json'), 'utf8'));
const out = [];
const space = (s) => s.replace(/°/g, ' ').replace(/\s+/g, ' ').trim();
const mmddOf = (r) => `${String(r.month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
const onDate = (mmdd) => list.filter((r) => mmddOf(r) === mmdd && ['AAA', 'Fulda'].includes(r.diocese)
    && r.Dir_Name && /^(oblig|n|d)/.test(r.source));
const asCelebration = (r) => ({ dirName: r.Dir_Name, genitive: r.Genitiv, dirGenitive: r.Dir_Genitiv, canonI: !!r.Hg_I, rank: r.rank ?? 'Gedenktag' });
function permutations(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((p) => [x, ...p]));
}

// 1. Button
let same = 0;
const buttonDiffs = [];
for (const r of list.filter((x) => x.Dir_Name)) {
    const derived = saintButton(r.Dir_Name);
    if (space(derived) === space(r.Button)) same++;
    else buttonDiffs.push(`${mmddOf(r)} ${r.diocese}/${r.source}: App „${r.Button}“ ↔ abgeleitet „${derived}“  [${r.Dir_Name}]`);
}
out.push(`1. Button: ${same} gleich, ${buttonDiffs.length} verschieden`, ...buttonDiffs, '');

// 2. Kommemoration in der Fastenzeit
const norm = (s) => space(s.replace(/(\{\w+\})+$/g, '').replace(/[ °]\((?:\^<)?(?:RK|GK|FD|dD)[^)]*\)/g, ''));
let commSame = 0;
const commDiffs = [];
for (const [mmdd, e] of Object.entries(optionalMemorials)) {
    if (!e.commemoration) continue;
    const recs = onDate(mmdd).filter((r) => r.origin.some((o) => o.includes('Kommemoration') || o === 'Titel' || o === 'Alternative'));
    const want = norm(e.commemoration);
    const hit = permutations(recs).find((p) => p.length && norm(commemorationLine(p.map(asCelebration))) === want);
    if (hit && hit.length) { commSame++; continue; }
    const derived = recs.length ? commemorationLine(recs.map(asCelebration)) : '(keine Feier mit Dir_Name)';
    commDiffs.push(`${mmdd}\n   bisher:     ${e.commemoration}\n   abgeleitet: ${derived}`);
}
out.push(`2. Kommemoration: ${commSame} gleich, ${commDiffs.length} verschieden`, ...commDiffs, '');

// 3. Entfall-Hinweis
// ICS-Langformen und Abkürzungen im Druck (Ged/Komm: nach Zeilenbreite) gleich behandeln
const normC = (s) => space(s.replace(/\^o\+(.*?)\^0o\+/g, '$1').replace(/\^f /g, '^f')
    .replace(/\^fGed /g, '^fGedenktag ').replace(/\^fKomm /g, '^fKommemoration '));
let cSame = 0;
let cCanon = 0;
const cDiffs = [];
for (const [mmdd, e] of Object.entries(cancellations)) {
    for (const [field, lent] of [['text', false], ['lent', true]]) {
        const texts = e[field];
        if (!Array.isArray(texts) || typeof texts[0] !== 'string') continue;
        const want = normC(texts[0]);
        const recs = onDate(mmdd);
        const hit = recs.length && permutations(recs).some((p) => normC(cancellationNote(p.map(asCelebration), { commemoration: lent || mmdd >= '12-17' })) === want);
        if (hit) { cSame++; continue; }
        // neue Regel: Ergänzung „durch die Wahl des Hg I …“ bei allen Heiligen des Messkanons
        const noCanon = recs.length && permutations(recs).some((p) => normC(cancellationNote(p.map(asCelebration), { commemoration: lent || mmdd >= '12-17' }).replace(/; durch die \^fWahl des Hg°I\^n.*?(?=\.$)/, '')) === want);
        if (noCanon) { cCanon++; continue; }
        const derived = recs.length ? cancellationNote(recs.map(asCelebration), { commemoration: lent || mmdd >= '12-17' }) : '(keine Feier mit Dir_Name)';
        cDiffs.push(`${mmdd}${lent ? ' (Fastenzeit)' : ''}\n   bisher:     ${texts[0]}\n   abgeleitet: ${derived}`);
    }
}
out.push(`3. Entfall-Hinweis: ${cSame} gleich, ${cCanon} nur mit neuer Ergänzung „Wahl des Hg I“, ${cDiffs.length} verschieden`, ...cDiffs, '');

fs.writeFileSync(path.join(here, 'namensvergleich.txt'), out.join('\n'));
console.log(out.filter((l) => /^\d\./.test(l)).join('\n'));
