// Vergleicht zwei ICS-Dateien des Direktoriums Tag für Tag (Betreff und Beschreibung).
//
// Aufruf:
//   node scripts/direktorium/compare-ics.js <neu.ics> <referenz.ics> [Optionen]
//
// Optionen:
//   --ansi        Zeichen außerhalb des ANSI-Zeichensatzes angleichen (č = c), für den
//                 Vergleich mit Dateien, die über die Outlook-CSV entstanden sind
//   --loose       Leerzeichenfolgen, Leerzeilen vor der Fußzeile und das Datum „Stand:“
//                 nicht als Abweichung zählen
//   --max <n>     höchstens n Abweichungen ausführlich zeigen (Standard: 50)

import fs from 'fs';
import path from 'path';
import { parseIcs } from './lib/ics.js';
import { compareDays, formatReport } from './lib/compare.js';

const args = process.argv.slice(2);
const files = args.filter((a, i) => !a.startsWith('--') && args[i - 1] !== '--max');
if (files.length !== 2) {
    console.error('Aufruf: node scripts/direktorium/compare-ics.js <neu.ics> <referenz.ics> [--ansi] [--loose] [--max n]');
    process.exit(1);
}
const normalize = ['ansi', 'loose'].filter((n) => args.includes('--' + n));
const maxIndex = args.indexOf('--max');
const maxDiffs = maxIndex >= 0 ? Number(args[maxIndex + 1]) : 50;

const [a, b] = files.map((f) => parseIcs(fs.readFileSync(f, 'utf8')));
const result = compareDays(a, b, { fields: ['summary', 'description'], normalize });
console.log(`neu:      ${path.resolve(files[0])}`);
console.log(`Referenz: ${path.resolve(files[1])}`);
if (normalize.length) console.log(`Angleichung: ${normalize.join(', ')}`);
console.log(formatReport(result, { labelA: 'neu', labelB: 'Referenz', maxDiffs }));
process.exit(result.diffs.length || result.onlyA.length || result.onlyB.length ? 2 : 0);
