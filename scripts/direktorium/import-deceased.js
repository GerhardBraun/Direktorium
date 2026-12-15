// Übernimmt die Rohdaten des Blatts Verstorbene (Export reference/Verstorbene.json, erzeugt aus
// Direktorium.xlsm) in src/components/directory/data/deceased.js.
// Nur die eingegebenen Spalten werden übernommen, ohne die Hilfsspalten für Datenübernahme und
// -aufbereitung (H, AC, AD, AF, AG; I nur f); alles, was Excel in den hinteren Spalten
// berechnet (Namenszeile, Geburt, Ausgaben), erzeugt deceased.js im Code.
//
// Aufruf: node scripts/direktorium/import-deceased.js
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const here = path.dirname(fileURLToPath(import.meta.url));
const source = JSON.parse(fs.readFileSync(path.join(here, 'reference/Verstorbene.json'), 'utf8'));
const target = path.join(here, '../../src/components/directory/data/deceased.js');

// Excel-Spalte → Feld (Reihenfolge = Reihenfolge in der Datei)
const FIELDS = [
    ['B', 'died'],
    ['C', 'place'],
    ['D', 'grave'],
    ['I', 'bold'],          // nur f = fett (Bischöfe)
    ['J', 'religious'],
    ['K', 'doctor'],
    ['L', 'first'],
    ['M', 'last'],
    ['N', 'diocese'],
    ['O', 'order'],
    ['P', 'prof'],
    ['Q', 'dr'],
    ['R', 'office'],
    ['S', 'studienrat'],
    ['T', 'monsignor'],
    ['U', 'councillor'],
    ['V', 'canon'],
    ['W', 'titles'],
    ['X', 'residence'],
    ['Y', 'born'],
    ['Z', 'birthPlace'],
    ['AA', 'birthPlaceToday'],
    ['AB', 'postcode'],
    ['AH', 'alphabeticalAddition'],
];

const q = (s) => `'${String(s).replace(/\\/g, '\\\\').replace(/'/g, "\\'").replace(/\r/g, '\\r').replace(/\n/g, '\\n')}'`;

function value(col, v) {
    if (col === 'Y') {
        // Excel speichert Geburtsdaten um 300 Jahre verschoben (Daten vor 1900 sind in Excel
        // nicht möglich); hier steht das wirkliche Datum.
        const y = Number(v.slice(0, 4));
        return q(`${y > 2100 ? y - 300 : y}${v.slice(4)}`);
    }
    if (col === 'B' && v >= '2100') return null;          // Lebende: Platzhalter 31.12.2100
    if (col === 'I') return v === 'f' ? 'true' : null;
    if (typeof v === 'number') return String(v);
    return q(v);
}

const lines = [];
for (const { raw } of source.rows) {
    const entry = [];
    if (raw.B >= '2100') entry.push(['living', 'true']);
    if (raw.H === 'x') entry.push(['excluded', 'true']);
    for (const [col, name] of FIELDS) {
        if (raw[col] === undefined) continue;
        // Geburtsort im Bistum Fulda: kein Zusatz (heutiger Name, PLZ) – diese Angaben entfallen
        if (raw.AC === 'Fulda' && (col === 'AA' || col === 'AB')) continue;
        const v = value(col, raw[col]);
        if (v !== null) entry.push([name, v]);
    }
    lines.push('    {\n' + entry.map(([k, v]) => `        ${k}: ${v},`).join('\n') + '\n    },');
}

const header = `// Direktorium-Generator: verstorbene Priester und Diakone (Rohdaten aus dem Blatt Verstorbene).
// Erzeugt von scripts/direktorium/import-deceased.js; die Ausgaben berechnet ../deceased.js.
//
// Felder (Excel-Spalte):
//   died (B) Sterbetag · place (C) Sterbeort · grave (D) Grab
//   living: noch lebend (in Excel Sterbetag 31.12.2100) · excluded: in Excel H = x, nicht ausgeben
//   bold (I) Name fett (Bischöfe)
//   religious (J) P. · doctor (K) Dr. · first (L) Vorname · last (M) Nachname
//   diocese (N) Heimatbistum (in Klammern hinter dem Namen) · order (O) Orden
//   prof (P) · dr (Q) · office (R) Amt (Pfr.i.R. …) · studienrat (S) · monsignor (T)
//   councillor (U) GR · canon (V) Domkapitular · titles (W) weitere Titel · residence (X) Wohnsitz
//   born (Y) Geburtstag (wirkliches Datum) · birthPlace (Z) Geburtsort
//   birthPlaceToday (AA) heutiger Name · postcode (AB) PLZ (… x = ohne Zusatz, ? = ᵒ);
//     bei Geburtsorten im Bistum Fulda entfallen beide (kein Zusatz)
//   alphabeticalAddition (AH) Zusatz im alphabetischen Verzeichnis

export const deceased = [
`;
fs.writeFileSync(target, header + lines.join('\n') + '\n];\n');
console.log(source.rows.length, 'Einträge →', path.relative(process.cwd(), target));
