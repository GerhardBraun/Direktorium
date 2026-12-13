// Nachbau des Word-Makros „Outlook“ (#Makros.docx, Direktorium.dotm)
// mit den Hilfsmakros „OutlookFußnoten“, „AAe_Sequenzfelder“ und „OutlookASCII“.
//
// Eingabe: die Spalten „Beginnt am“ … „Endet um“ des Blattes Ausgabe, so wie Excel sie
// als CSV speichert (Trenner „;“, Felder in þ…þ, Ende der Beschreibung mit ÿ markiert).
// Ausgabe: der Text der Outlook-CSV, wie ihn das Makro in Word erzeugt hat
// (Trenner „,“, Felder in "…", Zeilenumbrüche innerhalb der Felder als CRLF).
//
// Die Schritte folgen der Reihenfolge im Makro, denn spätere Ersetzungen bauen auf
// früheren auf. Wo die fertige Outlook-CSV von 2027 von Hand nachgebessert wurde,
// ist die Nachbesserung als Regel eingebaut (jeweils als „Korrektur“ kommentiert).
//
// Interne Darstellung wie in Word:
//   PARA  = Absatzmarke (^p): trennt die Datensätze (Tage)
//   LINE  = manueller Zeilenumbruch (^l): Zeilenwechsel innerhalb eines Feldes

const PARA = '\r';
const LINE = '\v';

// Sonderzeichen über ihren Code, damit sie im Quelltext sichtbar bleiben
const U = (hex) => String.fromCodePoint(parseInt(hex, 16));
const NBSP = U('00A0');              // geschütztes Leerzeichen (in Excel als ° geschrieben)
const INVISIBLE = [U('200B'), U('200C'), U('200D'), U('2060'), U('FEFF')];   // Nullbreite Zeichen
const NB_HYPHEN = U('2011');         // geschützter Bindestrich

// Word „Alle ersetzen“: nicht überlappend von links nach rechts, Groß-/Kleinschreibung beachten
const rep = (text, search, replacement) => text.split(search).join(replacement);
const del = (text, search) => rep(text, search, '');

// Word-Platzhaltersuche „A*B“ (MatchWildcards): * passt auf möglichst wenige Zeichen
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const delWildcard = (text, start, end) =>
    text.replace(new RegExp(escapeRegExp(start) + '[\\s\\S]*?' + escapeRegExp(end), 'g'), '');

// OutlookFußnoten: Passagen £b+…¥b+ ans Ende des Tages verschieben (vor ÿ, mit Leerzeile),
// Passagen £b-…¥b- (Vigilmessen) ans Ende des Vortags.
// (Im Makro „Outlook“ ist der Aufruf auskommentiert; in der fertigen CSV sind die
// Fußnoten aber verschoben, deshalb gehört der Schritt hierher.)
function moveFootnotes(text) {
    // 1. Durchgang: Vigilmessen nach oben
    for (let i = text.indexOf('£b-'); i >= 0; i = text.indexOf('£b-')) {
        const j = text.indexOf('¥b-', i);
        if (j < 0) break;
        const passage = text.slice(i + 3, j);
        text = text.slice(0, i) + text.slice(j + 3);
        const k = text.lastIndexOf('ÿ', i);
        if (k < 0) break;
        text = text.slice(0, k) + passage + text.slice(k);
    }
    // 2. Durchgang: Fußnoten nach unten
    for (let i = text.indexOf('£b+'); i >= 0; i = text.indexOf('£b+')) {
        const j = text.indexOf('¥b+', i);
        if (j < 0) break;
        const passage = text.slice(i + 3, j);
        text = text.slice(0, i) + text.slice(j + 3);
        const k = text.indexOf('ÿ', i);
        if (k < 0) break;
        text = text.slice(0, k) + '£l£l' + passage + text.slice(k);
    }
    return text;
}

// AAe_Sequenzfelder: ¥s wird zu einem SEQ-Feld (fortlaufende Nummer der Hinweise),
// £ö setzt die Nummerierung auf 0 zurück (verborgenes Feld, erscheint nicht im Text).
function sequenceFields(text) {
    let counter = 0;
    return text.replace(/¥s|£ö/g, (m) => {
        if (m === '£ö') { counter = 0; return ''; }
        counter += 1;
        return String(counter);
    });
}

// OutlookASCII, Teil 1: hochgestellte Zeichen der Buchangaben (immer nötig)
const SUPERSCRIPT_MAP = [
    [U('1D3A'), 'N:'],   // ᴺ Neuausgabe
    [U('1D52'), '°'],    // ᵒ nicht identifizierter Geburtsort
    [U('2074'), ':4'], [U('2075'), ':5'], [U('2076'), ':6'],
    [U('2077'), ':7'], [U('2078'), ':8'], [U('2079'), ':9'],
    [U('1DA0'), ':f'],   // ᶠ (Auflage „f.“)
    [':f:f', ':f'],
];

// OutlookASCII, Teil 2: Buchstaben, die der ANSI-Zeichensatz nicht kennt (nur für die CSV)
const LETTER_MAP = [
    ['Č', 'C'], ['Ł', 'L'], ['Ř', 'R'], ['Ś', 'S'], ['Ź', 'Z'], ['Ż', 'Z'], ['Ž', 'Z'],
    ['ą', 'a'], ['ć', 'c'], ['ę', 'e'], ['ı', 'i'], ['đ', 'd'], ['ń', 'n'], ['ł', 'l'],
    ['ř', 'r'], ['ś', 's'], ['š', 's'], ['ș', 's'], ['ť', 't'], ['ź', 'z'], ['ż', 'z'], ['ž', 'z'],
];

const HR_MAP = [
    ['HR²:f', 'HR (ab 2. Aufl.)'], ['HR³:f', 'HR (ab 3. Aufl.)'],
    ['HR:4:f', 'HR (ab 4. Aufl.)'],
    ['HR:5:f', 'HR (ab 5. Aufl.)'], ['HR:5', 'HR (ab 5. Aufl.)'],
    ['HR:6:f', 'HR (ab 6. Aufl.)'], ['HR:6', 'HR (ab 6. Aufl.)'],
    ['HR:7:f', 'HR (ab 7. Aufl.)'], ['HR:7', 'HR (ab 7. Aufl.)'],
    ['HR:8:f', 'HR (ab 8. Aufl.)'], ['HR:8', 'HR (ab 8. Aufl.)'],
    ['HR:9:f', 'HR (ab 9. Aufl.)'], ['HR:9', 'HR (ab 9. Aufl.)'],
];

/**
 * Wendet das Makro „Outlook“ auf den ganzen Text an (alle Tage zusammen, weil
 * Fußnoten-Verschiebung und Hinweis-Nummerierung über Datensatzgrenzen wirken).
 * @param {string} csvText  Excel-CSV (Datensätze durch Zeilenende getrennt)
 * @param {object} opts
 * @param {string} opts.stand  Datum für die Fußzeile „Stand:“ (TT.MM.JJJJ)
 * @param {boolean} [opts.ansi=true]  auf den ANSI-Zeichensatz reduzieren (für den
 *        Outlook-Import der CSV nötig; für eine direkt erzeugte ICS nicht)
 * @returns {string}  Outlook-CSV ohne Kopfzeile, Zeilenende CRLF
 */
export function outlookMacro(csvText, { stand, ansi = true }) {
    let t = csvText.replace(/^\s+/, '').replace(/\r\n|\n/g, PARA);
    if (t.startsWith(U('FEFF'))) t = t.slice(1);

    // Trennzeichen Semikolon durch Komma ersetzen (ƒ steht in Excel für ein Semikolon im Text)
    t = rep(t, ',', '÷');
    t = rep(t, ';', ',');
    t = rep(t, 'ƒ', ';');
    t = rep(t, '÷', ',');
    // Verschiebung vom Titel in die Beschreibung
    // Korrektur: fehlt im Betreff das schließende ^0o>, wird es vor dem Feldende ergänzt
    // (sonst entsteht ein zusätzliches Feld, und Outlook schneidet die Beschreibung ab)
    t = t.replace(/\^o>([^þ\r]*?)þ,þ/g, (m, inner) => (inner.includes('^0o>') ? m : `^o>${inner}^0o>þ,þ`));
    t = rep(t, '^bdþ,þ', 'þ,þ^bd');
    t = del(t, '^0o>^o>');
    t = del(t, '^0o>þ,þ');
    t = rep(t, '^o>', 'þ,þ');
    t = del(t, '^0b-^b-');
    t = del(t, '^0w^w');
    // z- und o-Minus-Markierungen samt Inhalt löschen
    t = delWildcard(t, '^z', '^0z');
    t = delWildcard(t, '^o-', '^0o-');
    t = delWildcard(t, '^o1', '^0o1');

    // Steuerzeichen-Markierung wechseln
    t = rep(t, '^0b', '¥b');
    t = rep(t, '^0', '£');
    t = rep(t, '^', '£');
    // Zeichenformatierungen löschen
    for (const code of ['£f', '£n', '£k', '£v', '£w', '£!', '£qh', '£qf', '£o+', '£o2', '£lo-', '£loe']) {
        t = del(t, code);
    }
    // besondere Ersetzungen
    t = rep(t, '£<MBI', 'MB I');
    t = rep(t, '£,°', ',°');
    t = rep(t, '£-', '-');
    t = rep(t, '£_', '–');
    t = rep(t, '£°', NBSP);
    t = rep(t, '°', NBSP);
    t = rep(t, '£a£t', '+ ');   // Malteserkreuz für Applikationspflicht
    t = rep(t, 'morgen', 'heute');
    t = rep(t, 'Morgen', 'Heute');
    t = rep(t, 'morgig', 'heutig');
    t = rep(t, 'Morgig', 'Heutig');
    t = rep(t, ' – Psalt', LINE + 'Psalt');
    t = del(t, '£<');
    const DL = 'Für die heutige Feier eigens angegebene Messtexte oder Lesungen';
    t = rep(t, '£be', '£oe£bx' + DL + '£by');
    t = rep(t, '£bd', ' ££bx' + DL + '£by');
    t = rep(t, '£bf', '£oe££bxDie zur heutigen Eigenfeier unserer Diözese gehörigen Messtexte und Lesungen£by');
    t = rep(t, '££bx', '(siehe DOWNLOAD-Hinweis unten)£oe£b+HINWEIS ZUM DOWNLOAD VON ERGÄNZUNGSHEFTEN' + LINE);
    t = rep(t, '£by', ' finden sich auch in den Ergänzungsheften zum Messbuch und zum Lektionar, die zum Download bereitstehen unter www.direktorium.bistum-fulda.de.¥b+');
    t = rep(t, '£bs', '£oe');   // Trennung zwischen Stellenangaben: neue Zeile mit Einzug
    t = rep(t, '£bl', '£oe');   // Trennung zwischen Lesungen: neue Zeile mit Einzug

    // Vigilmessen und Fußnoten
    t = moveFootnotes(t);
    // Korrektur: Hinweis auf die Ergänzungshefte ohne Fußnote (£be) als eigene eingerückte
    // Zeile; übrig gebliebene Druck-Markierungen £bx/¥bx löschen
    t = del(t, '£bx');
    t = del(t, '¥bx');
    t = rep(t, '¥b+', '£oe');

    // Zeilenumbrüche und Absatzformate
    t = rep(t, '£l', LINE);
    t = rep(t, '£p', LINE);
    t = rep(t, '£h', LINE);
    t = rep(t, '£j', LINE + LINE);
    t = rep(t, '£ol', LINE);
    t = rep(t, '£oe', LINE + '        ');
    t = rep(t, '£+k', LINE);
    // Einzüge bei Farbbezeichnungen
    t = rep(t, LINE + '(w)£t', LINE + '(w)  ');
    t = rep(t, LINE + '(g)£t', LINE + '(g)   ');
    t = rep(t, LINE + '(v)£t', LINE + '(v)   ');
    t = rep(t, LINE + 'w£t', LINE + 'w     ');
    t = rep(t, LINE + 'g£t', LINE + 'g      ');
    t = rep(t, LINE + 'v£t', LINE + 'v      ');
    t = rep(t, LINE + 'r£t', LINE + 'r       ');

    // Sequenzfelder (Nummerierung der Hinweise)
    t = rep(t, '£os+', '£s');
    t = rep(t, 'Hinweis: £s', 'Hinweis:' + LINE);
    t = rep(t, '£s', '¥s. ');
    t = sequenceFields(t);

    // Tab, Zeilenumbruch und Trenner am Feldanfang löschen
    t = rep(t, 'þ£t', 'þ');
    t = rep(t, 'þ – ', 'þ');
    t = rep(t, 'þ, ', 'þ');
    t = rep(t, 'þ ', 'þ');
    // Korrektur: dasselbe mit geschütztem Leerzeichen (°) statt Leerzeichen
    t = t.replace(new RegExp(`þ[ ${NBSP}]*(?:[–,][ ${NBSP}]+)?(?=[^ ${NBSP}])`, 'g'), 'þ');
    t = rep(t, 'þ' + LINE + LINE, 'þ');
    t = rep(t, 'þ' + LINE + LINE, 'þ');
    t = rep(t, 'þ' + LINE, '"');
    t = rep(t, LINE + '£t', LINE);
    t = rep(t, LINE + ' – ', LINE);
    t = rep(t, LINE + ', ', LINE);
    t = rep(t, ' – ' + LINE, LINE);

    // OutlookASCII
    for (const ch of INVISIBLE) t = del(t, ch);
    t = rep(t, NB_HYPHEN, '-');
    for (const [a, b] of SUPERSCRIPT_MAP) t = rep(t, a, b);
    if (ansi) for (const [a, b] of LETTER_MAP) t = rep(t, a, b);
    for (const [a, b] of HR_MAP) t = rep(t, a, b);

    // Leerzeilen reduzieren
    t = rep(t, LINE.repeat(5), LINE + LINE);
    t = rep(t, LINE.repeat(4), LINE + LINE);
    t = rep(t, LINE.repeat(3), LINE + LINE);
    t = rep(t, LINE + LINE + '  ', LINE + '  ');
    t = rep(t, LINE + '£t', LINE);
    t = rep(t, LINE + LINE + 'ÿ', 'ÿ');
    t = rep(t, LINE + 'ÿ', 'ÿ');
    t = rep(t, '£tÿ', 'ÿ');
    t = rep(t, ' – ÿ', 'ÿ');
    // Anführungszeichen bei Feldbezeichnern
    t = rep(t, '£t', '   ');
    t = rep(t, 'þ', '"');
    // Fußzeile
    t = rep(t, 'ÿ', LINE + LINE + '__________' + LINE
        + 'Fehlermitteilungen und andere Rückmeldungen gerne an: direktorium@bistum-fulda.de'
        + LINE + 'Stand: ' + stand + '"');

    // Text aus Word in den Editor: Absatzmarke und manueller Zeilenumbruch werden zu CRLF,
    // das geschützte Leerzeichen wird zum gewöhnlichen Leerzeichen;
    // Korrektur: Leerzeichen am Zeilenende entfallen
    t = t.replace(/[\r\v]/g, '\r\n');
    t = rep(t, NBSP, ' ');
    t = t.replace(/ +\r\n/g, '\r\n');
    // Speichern im ANSI-Zeichensatz
    return ansi ? toAnsi(t) : t;
}

// Zeichen außerhalb von 0x00–0x7F und 0xA0–0xFF, die Windows-1252 trotzdem kennt
const CP1252_EXTRA = new Set('€‚ƒ„…†‡ˆ‰Š‹ŒŽ‘’“”•–—˜™š›œžŸ');
const isAnsi = (ch) => {
    const c = ch.codePointAt(0);
    return c < 0x80 || (c >= 0xA0 && c <= 0xFF) || CP1252_EXTRA.has(ch);
};
// kombinierende Akzente (U+0300 bis U+036F)
const COMBINING = new RegExp(`[${U('0300')}-${U('036F')}]`, 'g');

/**
 * Wie der Editor beim Speichern als „ANSI“: nicht darstellbare Buchstaben ohne Akzent
 * (č → c), was dann noch fehlt, als „?“.
 */
export function toAnsi(text) {
    for (const [a, b] of LETTER_MAP) text = rep(text, a, b);
    let out = '';
    for (const ch of text) {
        if (isAnsi(ch)) { out += ch; continue; }
        const base = ch.normalize('NFD').replace(COMBINING, '');
        out += [...base].every(isAnsi) ? base : '?';
    }
    return out;
}
