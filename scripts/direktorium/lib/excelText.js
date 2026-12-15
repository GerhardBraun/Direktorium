// Hilfen zum Lesen der Texte aus der Excel-Mappe

/**
 * Druckansicht eines Excel-Textes, wie convDruck sie für den Druck herstellt, aber ohne
 * die Umwandlung der Steuerzeichen (^ bleibt ^):
 * - ^o+ … ^0o+ (nur für den Outlook-Betreff) entfällt samt Inhalt
 * - die Marken ^o-/^0o- (nicht in Outlook) und ^o>/^0o> (in Outlook in die Beschreibung
 *   verschieben) entfallen, ihr Inhalt bleibt
 */
export function printView(text) {
    return String(text ?? '')
        .replace(/\^o\+[\s\S]*?\^0o\+/g, '')
        .replace(/\^0?o[->]/g, '');
}

// In Excel stehen „Oder Bittmesse“ und „Maria am Samstag“ behelfsweise am Anfang der Messzeile
// (Kombi AD); im Generator gehören sie zu den Alternativen. Teilt AD in diese Zeilen und den Rest.
const MASS_LINE_ALTERNATIVES = /^((?:v\^tOder \^fBittmesse\^n|w\^tOder \^fhl\. Maria am Samstag\^n[\s\S]*?\^0w)\^p)+/;
export function splitMassLineAlternatives(massLine) {
    const m = massLine.match(MASS_LINE_ALTERNATIVES);
    if (!m) return { alternatives: '', mass: massLine };
    return { alternatives: '^p' + m[0].replace(/\^p$/, '').replace(/\^p(?=[vw]\^tOder)/g, '^p'), mass: massLine.slice(m[0].length) };
}

// Votivmesse „Maria, Mutter der Kirche“ in der Woche nach Pfingsten: seit 13.12.2026 nach neuer
// Regel (frei, an gebotenen Gedenktagen „ggf.“ nach der Messzeile, nicht an Festen und
// Hochfesten); in Excel noch nach den Tageswerten im Blatt MutterdKirche. Für den Vergleich wird
// die Zeile auf beiden Seiten entfernt.
export const withoutMotherOfChurch = (text) => text
    .replace(/\^pw\^tOder (ggf\. )?\^fVotivmesse Maria, Mutter der Kirche\^n\^be\^w\(vgl\.[^)]*\)\^0w/g, '');

/**
 * Hinweise in der Form von Excel (für den Vergleich mit Kombi F–M): jeder Hinweis in ^s … ^h,
 * ein Hinweis nur für die ICS in ^o+^s … ^h^0o+, Steuertext { raw } unverändert. Der Generator
 * selbst nummeriert die Hinweise (notes.js, renderNotes).
 */
export function excelNotesMarkup(items) {
    return items.map((item) => {
        if (typeof item === 'string') return `^s${item}^h`;
        if (item.raw !== undefined) return item.raw;
        return item.only === 'ics' ? `^o+^s${item.text}^h^0o+` : `^s${item.text}^h`;
    }).join('');
}

/**
 * Ohne die Marginalie mit dem Tag (^!(Tag)^0!^#, in ^o-…^0o- oder schon in Druckansicht). Excel setzt
 * sie nur bei der Vigil des 1. Adventssonntags; der Generator auch bei den anderen Vigilfeiern, der
 * Messe vom Letzten Abendmahl und „Am Ostertag“ (Benutzer 14.12.2026).
 */
export const withoutDayMargin = (text) => text.replace(/(\^o-)?\^!\(\d+\)\^0!\^#(\^0o-)?/g, '');

/**
 * Nummerierung der Hinweise wie bisher die Word-Makros (Sequenzfelder): je ^ö neu ab 1 (^s → „1.^t“);
 * steht nur ein Hinweis unter „Hinweis:“, entfällt die Nummer. Für den Vergleich mit dem Generator,
 * der selbst nummeriert. sign: '^' (Excel-Schreibweise) oder '£' (Druckfassung nach convDruck)
 */
export function numberNotes(text, sign = '^') {
    const close = sign === '^' ? '^n' : '¥f';
    return text.split(`${sign}ö`).map((part, i) => {
        if (i === 0) return part;
        const single = `${sign}fHinweis:${close} `;
        if (part.startsWith(single)) return part.replace(`${single}${sign}s`, `${sign}fHinweis:${close}°`);
        let n = 0;
        return part.split(`${sign}s`).map((piece, j) => (j === 0 ? piece : `${++n}.${sign}t${piece}`)).join('');
    }).join('');
}
