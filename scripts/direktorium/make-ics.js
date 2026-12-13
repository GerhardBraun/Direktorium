// Erzeugt die ICS-Datei des Direktoriums direkt, ohne den Umweg über Word und Outlook.
//
// Aufruf:
//   node scripts/direktorium/make-ics.js <Jahr> [Optionen]
//
// Optionen:
//   --csv <Datei>       statt des Excel-Exports (reference/<Jahr>/Ausgabe.json) eine von
//                       Excel gespeicherte CSV lesen (z. B. „C:\Direktorium\2027 Outlook.csv“)
//   --stand TT.MM.JJJJ  Datum für die Fußzeile „Stand:“ (Standard: heute)
//   --ansi              auf den ANSI-Zeichensatz reduzieren wie früher für Outlook (č → c)
//   --out <Datei>       Zieldatei (Standard: scripts/direktorium/out/Direktorium_<Jahr>.ics)
//
// Zwischenstufe: Die Texte kommen noch aus dem Blatt Ausgabe der Excel-Arbeitsmappe.
// Später erzeugt sie der Direktorium-Generator selbst.

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { outlookMacro } from './lib/outlookText.js';
import { excelCsvFromAusgabe, parseOutlookCsv } from './lib/outlookCsv.js';
import { buildIcs } from './lib/ics.js';

const here = path.dirname(fileURLToPath(import.meta.url));

function parseArgs(argv) {
    const args = { year: null, csv: null, stand: null, ansi: false, out: null };
    for (let i = 0; i < argv.length; i++) {
        const a = argv[i];
        if (a === '--csv') args.csv = argv[++i];
        else if (a === '--stand') args.stand = argv[++i];
        else if (a === '--ansi') args.ansi = true;
        else if (a === '--out') args.out = argv[++i];
        else if (/^\d{4}$/.test(a)) args.year = Number(a);
        else throw new Error(`Unbekannte Angabe: ${a}`);
    }
    if (!args.year) throw new Error('Bitte das Jahr angeben, z. B.: node scripts/direktorium/make-ics.js 2027');
    return args;
}

const today = () => {
    const d = new Date();
    return `${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
};

function main() {
    const args = parseArgs(process.argv.slice(2));

    let excelCsv;
    if (args.csv) {
        excelCsv = fs.readFileSync(args.csv, 'utf8');
    } else {
        const file = path.join(here, 'reference', String(args.year), 'Ausgabe.json');
        if (!fs.existsSync(file)) {
            throw new Error(`${file} fehlt – zuerst export-reference.ps1 für ${args.year} ausführen.`);
        }
        excelCsv = excelCsvFromAusgabe(JSON.parse(fs.readFileSync(file, 'utf8')).rows);
    }

    const outlookCsv = outlookMacro(excelCsv, { stand: args.stand ?? today(), ansi: args.ansi });
    const events = parseOutlookCsv(outlookCsv).filter((ev) => ev.date.startsWith(String(args.year)));
    const ics = buildIcs(events, { calName: `Direktorium_${args.year}` });

    const out = args.out ?? path.join(here, 'out', `Direktorium_${args.year}.ics`);
    fs.mkdirSync(path.dirname(out), { recursive: true });
    fs.writeFileSync(out, ics, 'utf8');
    console.log(`${events.length} Tage → ${out}`);
}

try {
    main();
} catch (e) {
    console.error(e.message);
    process.exit(1);
}
