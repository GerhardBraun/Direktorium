// Direktorium-Generator: Kasten mit Messbuch, Lektionar und Perikopen
//
// Bei Feiern, die seit dem Druck des Messbuchs (1975) hinzugekommen sind und deshalb nicht in
// allen älteren Auflagen stehen, und bei Eigenfeiern des Bistums Fulda (Ergänzungsheft) nennt
// das Direktorium die Fundstellen in Messbuch und Lektionar und die Perikopen. In der Messzeile
// steht dafür ein Platzhalter {Ms_MM_TT…} (Daten: data/missalBoxes.js).
//
// Entspricht in Direktorium.xlsm dem Blatt Anhang (Spalte J, „Eintrag“) mit den Perikopen aus dem
// Blatt Perikopen (Spalten H „Direktorium“ und I „Outlook“).
//
// Steuerzeichen: ^be/^bf/^bs Kästen bzw. Trenner im Kasten; ^w … ^0w kleinere Schrift;
// ^o1 … ^0o1 nur im Druck (Tabelle), ^o2 … ^0o2 nur in der ICS (Liste); ^oe Einzug

import { missalBoxes } from './data/missalBoxes.js';
import { sundayCycle } from './alternatives.js';

/** Text in Steuerzeichen einschließen, wenn er nicht leer ist (Excel: kl(Text, "^x")) */
const enclose = (text, tag) => (text ? `^${tag}${text}^0${tag}` : '');

/**
 * Wert einer Angabe, ggf. nach Variante:
 * { j, other } Wochen 1–17 im Jahreskreis (Lektionar Band V; Excel: Kj_Rang „j“) bzw. sonst
 * (Wochen 18–34: Band VI, Kj_Rang „k“; Advent bis Pfingsten: Band IV);
 * { A, B, C } Lesejahr der Sonntage
 */
function valueFor(value, frame) {
    if (value === undefined || value === null) return '';
    if (typeof value !== 'object') return String(value);
    const info = frame.liturgicalInfo;
    if ('A' in value) return value[sundayCycle(frame)] ?? '';
    return info.season === 'j' && info.week <= 17 ? value.j : value.other;
}

/**
 * Perikopen (Blatt Perikopen): im Druck je Zeile Bezeichnung, Bibelstelle, Band und Seite
 * (^o1, Spalte H); in der ICS als Liste mit Einzug, die Seiten gesammelt dahinter (^o2, Spalte I)
 */
function readingsText(readings, frame) {
    // Zeilen, deren Bibelstelle in dieser Variante leer ist, entfallen
    const rows = readings.filter((r) => valueFor(r.ref, frame) !== '').map((r) => {
        const v = (field) => valueFor(r[field], frame);
        return {
            print: (r.before ?? '^v') + v('label') + v('ref') + (r.after ?? '^t') + v('book') + v('page') + v('sep') + v('newPage') + v('extra'),
            list: v('label') + v('ref'),
            pages: v('book') + v('page'),
            newPage: v('newPage'),
        };
    });
    if (!rows.length) return '';
    const print = rows.map((r) => r.print).join('^l');
    const list = rows.map((r) => r.list).join('^oe');
    const pages = rows.map((r) => r.pages).join('/');
    // Excel, Spalte L: neue Seiten von hinten gesammelt, leere am Ende entfallen
    const newPages = rows.reduceRight((acc, r) => (acc ? `${r.newPage}/${acc}` : r.newPage), '');
    const ics = `        ${list}^oe${pages}${newPages ? `^oeNeuausgabe: ${newPages}` : ''}`.replace(/\^t/g, '°');
    return enclose(print, 'o1') + enclose(ics, 'o2');
}

/**
 * Kasten zu einer Feier (Excel: Anhang, Spalte J)
 * @param {string} key  Schlüssel in missalBoxes, z. B. '01_03' (Platzhalter {Ms_01_03})
 * @param {object} frame  Tagesgerüst
 * @returns {string|undefined}  undefined, wenn es den Kasten nicht gibt
 */
export function missalBox(key, frame) {
    const box = missalBoxes[key];
    if (!box) return undefined;
    const missal = valueFor(box.missal, frame);
    const lectionary = valueFor(box.lectionary, frame);
    const readings = box.readings ? readingsText(box.readings, frame) : '';
    const inner = missal + (missal && lectionary ? '^bs' : '') + lectionary
        + ((missal + lectionary) && readings ? '^l' : '') + readings;
    return box.frame + enclose(inner, 'w');
}
