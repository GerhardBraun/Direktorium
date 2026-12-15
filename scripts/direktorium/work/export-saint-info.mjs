// Ausgabe der Arbeitsdatenbank (saintInfo.json) zum Einfügen in Stundenbuch.xlsm (Tab/Zeilen):
//   kalender_bum_spalten.tsv  die neuen Spalten (Dir_Name, Dir_Genitiv, Kalenderzuordnung, Offizium) für Kalender_BuM, Zeile für Zeile in der
//                             Reihenfolge des Blattes (Zeilen 2 ff.), mit Kopfzeile
//   kalender_bum_pruefung.tsv dasselbe mit den Schlüsselspalten (diocese, month, day, source,
//                             Button) zum Abgleich vor dem Einfügen
//   kalender_info.tsv         neue Zeilen „info“ für das Blatt Kalender (eine je Feier), Spalten
//                             wie im Blatt; die vier neuen Spalten hinter der letzten Spalte
// Aufruf: node scripts/direktorium/work/export-saint-info.mjs <Spaltenzahl des Blattes Kalender>

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const list = JSON.parse(fs.readFileSync(path.join(here, 'saintInfo.json'), 'utf8'));
const kalColumns = Number(process.argv[2] ?? 0);
const NEW = ['Dir_Name', 'Dir_Genitiv', 'Kalenderzuordnung', 'Offizium'];
const clean = (v) => String(v ?? '').replace(/[\t\r\n]/g, ' ');
const tsv = (rows) => rows.map((r) => r.map(clean).join('\t')).join('\r\n') + '\r\n';

const bum = list.filter((r) => r.sheet === 'Kalender_BuM').sort((a, b) => a.row - b.row);
bum.forEach((r, i) => { if (r.row !== i + 2) throw new Error(`Lücke in Kalender_BuM bei Zeile ${r.row}`); });
fs.writeFileSync(path.join(here, 'kalender_bum_spalten.tsv'), tsv([NEW, ...bum.map((r) => NEW.map((f) => r[f]))]));
fs.writeFileSync(path.join(here, 'kalender_bum_pruefung.tsv'), tsv([
    ['Zeile', 'diocese', 'month', 'day', 'source', 'Button', ...NEW, 'Herkunft'],
    ...bum.map((r) => [r.row, r.diocese, r.month, r.day, r.source, r.Button, ...NEW.map((f) => r[f]), r.origin.join(', ')]),
]));

// Blatt Kalender: Spalten A–F = diocese, month, day, source, hour_sort, hour
const kal = list.filter((r) => r.sheet === 'Kalender' && NEW.some((f) => r[f]));
const pad = Math.max(kalColumns - 6, 0);
fs.writeFileSync(path.join(here, 'kalender_info.tsv'), tsv(kal.map((r) => [
    r.diocese, r.month, r.day, r.source, -2, 'info', ...Array(pad).fill(''), ...NEW.map((f) => r[f]),
])));
console.log(`Kalender_BuM: ${bum.length} Zeilen; Kalender: ${kal.length} info-Zeilen (Spalten bis ${kalColumns}, neue ab ${kalColumns + 1})`);
