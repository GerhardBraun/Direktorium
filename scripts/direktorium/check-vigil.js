// Prüft die Vigilfeiern (src/components/directory/vigil.js):
// - Druck: Block am Vorabend gegen Kombi N des Festtags (ohne die Monatsüberschrift am 1.)
// - App: Hinweise und Liturgie am Vorabend gegen Ausgabe T (Vigil_Hinweise) und U (Vigil_Liturgie)
// Die Hinweise am Festtag (nur ICS) prüft check-notes.
//
// Aufruf: npm run direktorium:check-vigil [-- --details]

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDayFrame, isoDate } from '../../src/components/directory/dayFrame.js';
import { getVigil } from '../../src/components/directory/vigil.js';
import { toAppMarkup } from '../../src/components/directory/outputText.js';
import { excelSerialToDate } from './lib/outlookCsv.js';
import { printView, withoutDayMargin } from './lib/excelText.js';

const here = path.dirname(fileURLToPath(import.meta.url));
const refDir = path.join(here, 'reference');
const details = process.argv.includes('--details');
const toIso = (serial) => {
    const d = excelSerialToDate(serial);
    return isoDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
};
const prevDay = (iso) => new Date(Date.parse(iso) - 86400000).toISOString().slice(0, 10);
const cell = (v) => (v === null || v === undefined || v === 0 || String(v).startsWith('#') ? '' : String(v));

// Excel-Form der Vigil: Hinweise je ^s … ^h, Überschrift wie in Excel; ohne Nummern
const excelForm = (vigil, output) => {
    const notes = vigil.notes.map((n) => (typeof n === 'string' ? n : n.text)).map((t) => `^s${t}^h`).join('');
    return `${vigil.intro}^ol^ö^fHinweise^o+${vigil.heading === 'Hinweise' ? '' : vigil.heading.slice(8)}^0o+:^n^h${notes}`
        + (output === 'notes' ? '' : `${vigil.liturgy}^p^p`);
};
// Druckansicht zum Vergleich: ohne Outlook-Marken (^ol, ^oe), ^ö und ^<
const view = (s) => withoutDayMargin(printView(s)).replace(/\^o[le]|\^ö|\^</g, '').replace(/£l/g, '^l');

let failures = 0;
const years = fs.readdirSync(refDir).filter((d) => /^\d{4}$/.test(d)).sort();
for (const year of years) {
    const kombi = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Kombi.json'), 'utf8')).rows.slice(1);
    const ausgabe = JSON.parse(fs.readFileSync(path.join(refDir, year, 'Ausgabe.json'), 'utf8')).rows.slice(1);
    const appRow = Object.fromEntries(ausgabe.filter((r) => typeof r[3] === 'number').map((r) => [toIso(r[3]), r]));
    const diffs = [];
    let n = 0;
    for (const row of kombi) {
        if (typeof row[2] !== 'number') continue;
        const date = toIso(row[2]);
        if (!date.startsWith(year)) continue;
        const excel = cell(row[13]).replace(/[A-ZÄÖÜ][a-zäöü]+\^m$/, '');
        const vigil = getVigil(getDayFrame(prevDay(date)));
        if (!excel && !vigil) continue;
        n++;
        const got = vigil ? excelForm(vigil, 'print') : '';
        if (view(got) !== view(excel)) diffs.push(`Druck ${date}\n      Excel: ${view(excel).slice(0, details ? 6000 : 300)}\n      neu:   ${view(got).slice(0, details ? 6000 : 300)}`);
        // App am Vorabend (Excel convVigil = convApp)
        const app = appRow[prevDay(date)];
        if (!app || !vigil) continue;
        const notesApp = toAppMarkup(excelForm(vigil, 'notes'));
        const liturgyApp = toAppMarkup(`${vigil.liturgy}^p^p`);
        const sameLiturgy = withoutDayMargin(liturgyApp) === withoutDayMargin(cell(app[20]));
        if (notesApp !== cell(app[19])) diffs.push(`App-Hinweise ${prevDay(date)}\n      Excel: ${cell(app[19]).slice(0, details ? 6000 : 300)}\n      neu:   ${notesApp.slice(0, details ? 6000 : 300)}`);
        if (!sameLiturgy) diffs.push(`App-Liturgie ${prevDay(date)}\n      Excel: ${cell(app[20])}\n      neu:   ${liturgyApp}`);
    }
    console.log(`  ${year}: ${n} Vigilien, abweichend ${diffs.length}`);
    diffs.forEach((d) => console.log('    ' + d));
    failures += diffs.length;
}
console.log(failures ? `\n${failures} Abweichungen` : '\nkeine Abweichungen');
process.exitCode = failures ? 1 : 0;
