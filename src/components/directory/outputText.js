// Direktorium-Generator: Umwandlung der Steuerzeichen für die Ausgaben.
// Nachbildung der VBA-Funktionen convDruck und convApp aus Direktorium.xlsm.

const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const rep = (text, search, replacement) => text.split(search).join(replacement);

// Entfernt eine Passage samt Inhalt: ^z … ^0z (bzw. ¥r … ¥0r)
export function deletePassage(text, marker) {
    const sign = marker[0];
    const name = marker.slice(1);
    const pattern = new RegExp(`${escapeRegExp(sign + name)}([\\s\\S]*?)${escapeRegExp(sign + '0' + name)}`, 'g');
    return text.replace(pattern, '');
}

// Entfernt nur die Marken (^x und ^0x), der Inhalt bleibt
export function deleteMarker(text, marker) {
    if (marker.startsWith('^')) text = rep(text, '^0' + marker.slice(1), '');
    return rep(text, marker, '');
}

/**
 * Druckfassung (convDruck): entfernt Excel-Hilfsmarken und Passagen, die nicht gedruckt werden,
 * und schreibt die Steuerzeichen für die Word-Makros um (^ → £, ^0 → ¥, ^n → ¥f).
 */
export function toPrintMarkup(text) {
    if (!text) return '';
    text = rep(text, '^MBI', 'MB°I');
    text = deleteMarker(text, '^<');
    for (const m of ['^z', '^o2', '^o+', '^b+']) text = deletePassage(text, m);
    for (const m of ['^o-', '^o>', '^o1', '^b-', '^ol', '^oe']) text = deleteMarker(text, m);
    text = rep(text, '^!', '£r');
    text = rep(text, '^0!', '¥r');
    text = rep(text, '^n', '¥f');
    text = rep(text, '^0', '¥');
    text = rep(text, '^', '£');
    text = rep(text, '£lo-', '£l');
    text = rep(text, '¥,°', ', ');
    text = rep(text, '£bs', '°– ');
    return text;
}

/**
 * App-Fassung (convApp): „Morgen“ wird „Heute“, dann Druckfassung, dann die Steuerzeichen der
 * App (£x → ¥x, ¥x → ¥0x); Hinweise für die Redaktion (^! … ^0!) entfallen.
 */
export function toAppMarkup(text) {
    if (!text) return '';
    text = rep(text, 'Morgig', 'Heutig');
    text = rep(text, 'morgig', 'heutig');
    text = rep(text, 'Morgen', 'Heute');
    text = rep(text, 'morgen', 'heute');
    text = toPrintMarkup(text);
    text = rep(text, '¥', '¥0');
    text = rep(text, '£', '¥');
    text = rep(text, '¥ö', '');
    text = rep(text, '¥#', '');
    text = rep(text, '¥°', '°');
    return deletePassage(text, '¥r');
}

/**
 * Marginalie mit dem Tag im Monat vor einem Abschnitt, der im Druck auf eine neue Seite rutschen
 * kann (Vigilfeiern, Messe vom Letzten Abendmahl, Am Ostertag). ^!…^0! ist eine rot markierte
 * Prüfstelle: Ob die Marginalie nötig ist, entscheidet erst die Endredaktion in Word. Nur im Druck
 * (^o-…^0o-).
 * @param {object} frame  Tagesgerüst des Tages, dessen Datum am Rand stehen soll
 */
export const dayMargin = (frame) => `^o-^!(${frame.dayOfMonth})^0!^#^0o-`;
