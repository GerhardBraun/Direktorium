// Vergleich zweier Fassungen des Direktoriums, Tag für Tag und Feld für Feld
//
// Eingabe sind zwei Maps Datum (JJJJ-MM-TT) → { feld: text, … }, gleich aus welcher Quelle
// (ICS, Outlook-CSV, Export des Blattes Ausgabe, neu erzeugter Text).

import { toAnsi } from './outlookText.js';

// Normalisierungen, die sich je nach Zweck zuschalten lassen
export const NORMALIZERS = {
    // nur Zeichen vergleichen, die auch im ANSI-Zeichensatz vorkommen (č = c)
    ansi: (s) => toAnsi(s),
    // Leerzeichenfolgen, Leerzeichen am Zeilenende und Leerzeilen vor der Fußzeile angleichen,
    // Datum hinter „Stand:“ übergehen
    loose: (s) => s
        .replace(/[ \t]+/g, ' ')
        .replace(/ ?\n ?/g, '\n')
        .replace(/\n+__________/g, '\n__________')
        .replace(/Stand: \d\d\.\d\d\.\d{4}/g, 'Stand: …'),
};

/**
 * @param {Map<string, object>} a  z. B. neu erzeugt
 * @param {Map<string, object>} b  z. B. Referenz
 * @param {object} [opts]
 * @param {string[]} [opts.fields]     zu vergleichende Felder (Standard: alle Felder von b)
 * @param {string[]} [opts.normalize]  Namen aus NORMALIZERS
 */
export function compareDays(a, b, { fields, normalize = [] } = {}) {
    const norm = (s) => normalize.reduce((t, name) => NORMALIZERS[name](t), String(s ?? ''));
    const dates = [...new Set([...a.keys(), ...b.keys()])].sort();
    const result = { days: dates.length, equal: 0, onlyA: [], onlyB: [], diffs: [] };
    for (const date of dates) {
        if (!b.has(date)) { result.onlyA.push(date); continue; }
        if (!a.has(date)) { result.onlyB.push(date); continue; }
        const x = a.get(date), y = b.get(date);
        let same = true;
        for (const field of fields ?? Object.keys(y)) {
            const s = norm(x[field]), t = norm(y[field]);
            if (s === t) continue;
            same = false;
            let pos = 0;
            while (pos < s.length && s[pos] === t[pos]) pos++;
            result.diffs.push({ date, field, pos, a: s, b: t });
        }
        if (same) result.equal++;
    }
    return result;
}

const excerpt = (s, pos, before = 50, after = 70) =>
    JSON.stringify(s.slice(Math.max(0, pos - before), pos + after));

/** Bericht als Text; labels benennen die beiden Fassungen */
export function formatReport(result, { labelA = 'A', labelB = 'B', maxDiffs = 50 } = {}) {
    const lines = [];
    const changedDays = new Set(result.diffs.map((d) => d.date)).size;
    lines.push(`Tage: ${result.days}, gleich: ${result.equal}, verschieden: ${changedDays}`
        + `, nur in ${labelA}: ${result.onlyA.length}, nur in ${labelB}: ${result.onlyB.length}`);
    if (result.onlyA.length) lines.push(`nur in ${labelA}: ${result.onlyA.join(', ')}`);
    if (result.onlyB.length) lines.push(`nur in ${labelB}: ${result.onlyB.join(', ')}`);
    const width = Math.max(labelA.length, labelB.length);
    for (const d of result.diffs.slice(0, maxDiffs)) {
        lines.push(`--- ${d.date} ${d.field} (Zeichen ${d.pos})`);
        lines.push(`  ${labelA.padEnd(width)}: ${excerpt(d.a, d.pos)}`);
        lines.push(`  ${labelB.padEnd(width)}: ${excerpt(d.b, d.pos)}`);
    }
    if (result.diffs.length > maxDiffs) lines.push(`… und ${result.diffs.length - maxDiffs} weitere Abweichungen`);
    return lines.join('\n');
}
