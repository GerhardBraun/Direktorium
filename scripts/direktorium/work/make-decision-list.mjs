// Entscheidungsliste zu den Namensformen: eine Zeile je Feier, bei der die abgeleiteten Formen
// (saintNames.js) von den bisherigen Daten abweichen. Leere Spalten „Button neu“, „Dir_Name neu“,
// „Dir_Genitiv“, „Bemerkung“ für die Entscheidung; „Dir_Genitiv (Vorschlag)“ aus dem bisherigen
// Entfall-Hinweis, wo er sich nicht ableiten lässt.
// Ausgabe: scripts/direktorium/work/entscheidungsliste.tsv (UTF-8 mit BOM, für Excel)
// Aufruf: node scripts/direktorium/work/make-decision-list.mjs

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { saintButton, saintGenitive, commemorationLine, cancellationNote } from '../../../src/components/directory/saintNames.js';
import { optionalMemorials } from '../../../src/components/directory/data/optionalMemorials.js';
import { cancellations } from '../../../src/components/directory/data/cancellations.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(fs.readFileSync(path.join(here, 'saintInfo.json'), 'utf8'));
const space = (s) => (s ?? '').replace(/°/g, ' ').replace(/\s+/g, ' ').trim();
const mmddOf = (r) => `${String(r.month).padStart(2, '0')}-${String(r.day).padStart(2, '0')}`;
const asCelebration = (r) => ({ dirName: r.Dir_Name, genitive: r.Genitiv, dirGenitive: r.Dir_Genitiv, canonI: !!r.Hg_I, rank: r.rank ?? 'Gedenktag' });
const relevant = list.filter((r) => ['AAA', 'Fulda'].includes(r.diocese) && r.Dir_Name && /^(oblig|n|d)/.test(r.source));
const onDate = (mmdd) => relevant.filter((r) => mmddOf(r) === mmdd);

// bisheriger Entfall-Hinweis, ICS-Langform; Genitiv-Teil bei einer einzelnen Feier
const plainCancel = (s) => s.replace(/\^o\+(.*?)\^0o\+/g, '$1');
const oldGenitive = (s) => plainCancel(s).match(/^(?:Der|Das|Die) \^f(?:Gedenktag|Ged|Fest|Hochfest|Kommemoration|Komm|Gedächtnis)\s+(.*?)\^n/)?.[1] ?? '';

function permutations(a) {
    if (a.length <= 1) return [a];
    return a.flatMap((x, i) => permutations([...a.slice(0, i), ...a.slice(i + 1)]).map((q) => [x, ...q]));
}

const rows = [];
for (const r of relevant) {
    const mmdd = mmddOf(r);
    const issues = [];
    const button = saintButton(r.Dir_Name);
    if (space(button) !== space(r.Button)) issues.push('Button');
    if (r.variants) issues.push('Fassungen');
    const comm = optionalMemorials[mmdd]?.commemoration;
    const others = onDate(mmdd);
    let commDerived = '';
    if (comm && r.origin.some((o) => o.includes('Kommemoration'))) {
        commDerived = commemorationLine([asCelebration(r)]);
        if (!space(comm.replace(/(\{\w+\})+$/, '')).includes(space(commDerived.replace(/^\^p\^tn\. B\. Komm /, '')))) issues.push('Kommemoration');
    }
    const cancel = cancellations[mmdd]?.text;
    let cancelOld = '', cancelNew = '', genSuggestion = '';
    if (Array.isArray(cancel) && typeof cancel[0] === 'string') {
        cancelOld = cancel[0];
        cancelNew = cancellationNote(others.map(asCelebration), { commemoration: mmdd >= '12-17' });
        const strip = (s) => space(plainCancel(s).replace(/; durch die \^fWahl des Hg°I\^n.*?(?=\.$)/, '').replace(/\^fGed /, '^fGedenktag '));
        // Reihenfolge mehrerer Feiern ist keine Abweichung
        const sameInSomeOrder = permutations(others).some((q) => strip(cancellationNote(q.map(asCelebration), { commemoration: mmdd >= '12-17' })) === strip(cancelOld));
        if (!sameInSomeOrder) {
            issues.push('Entfall-Hinweis');
            const g = others.length === 1 ? oldGenitive(cancelOld) : '';
            if (g && space(g) !== space(saintGenitive(asCelebration(r)))) genSuggestion = g;
        }
    }
    if (!issues.length) continue;
    rows.push([
        `26-${mmdd}`, r.diocese, r.source, `${r.sheet} ${r.row}`, issues.join(', '),
        r.Button, button, r.Dir_Name, (r.variants ?? []).join(' ‖ '),
        comm ?? '', commDerived,
        cancelOld, cancelNew, genSuggestion, r.Hg_I,
        '', '', '', '',
    ]);
}
rows.sort((a, b) => a[0].localeCompare(b[0]));
const head = ['Datum', 'Diözese', 'Source', 'Blatt/Zeile', 'Abweichung',
    'Button (App)', 'Button abgeleitet', 'Dir_Name', 'andere Fassungen',
    'Kommemoration bisher', 'Kommemoration abgeleitet',
    'Entfall bisher', 'Entfall abgeleitet', 'Dir_Genitiv (Vorschlag)', 'Hg_I',
    'Button neu', 'Dir_Name neu', 'Dir_Genitiv', 'Bemerkung'];
const clean = (v) => String(v ?? '').replace(/[\t\r\n]/g, ' ');
fs.writeFileSync(path.join(here, process.argv[2] ?? 'entscheidungsliste.tsv'),
    `﻿${[head, ...rows].map((r) => r.map(clean).join('\t')).join('\r\n')}\r\n`);
const count = (k) => rows.filter((r) => r[4].includes(k)).length;
console.log(`${rows.length} Feiern: Button ${count('Button')}, Fassungen ${count('Fassungen')}, Kommemoration ${count('Kommemoration')}, `
    + `Entfall-Hinweis ${count('Entfall')}, davon mit Vorschlag für Dir_Genitiv ${rows.filter((r) => r[13]).length}`);
