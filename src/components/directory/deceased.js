// Direktorium-Generator: Gedenken der Verstorbenen.
// Nachbildung der berechneten Spalten im Blatt Verstorbene (E, AE, AI–AS); die Rohdaten stehen in
// data/deceased.js.
//
// Ausgaben:
//   deceasedOfDay      Direktorium, Tageseintrag (Spalte AK): Verstorbene der letzten 30 Jahre
//                      und die fett ausgezeichneten, je ^+k (eigenes Absatzformat)
//   deceasedOfDayApp   App/ICS, alle Verstorbenen des Tages (Spalte AP)
//   deceasedOfDayOutlook  Outlook-Block „ZUM GEDÄCHTNIS DER VERSTORBENEN“ (Spalte AO)
//   chronologicalList  Verzeichnis nach Sterbejahr (Spalte AL)
//   alphabeticalList   Verzeichnis nach Namen (Spalte AM)
//   deceasedRegister   Totenverzeichnis nach Kalendertagen (Spalte AN)
//   deceasedAppData    Daten für Deceased.ts der App (Spalten AQ, AR, AS, E)
import { deceased } from './data/deceased.js';
import { toAppMarkup } from './outputText.js';

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August',
    'September', 'Oktober', 'November', 'Dezember'];

const parts = (iso) => iso.split('-').map(Number);
const isLeapYear = (y) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
const pad = (n) => String(n).padStart(2, '0');

// „5.°Januar°2000“ (Excel: TEXT(…;"T.°MMMM°jjjj"))
const longDate = (iso, sep = '°') => {
    const [y, m, d] = parts(iso);
    return `${d}.${sep}${MONTHS[m - 1]}${sep}${y}`;
};

// Nur Verstorbene, die ausgegeben werden (nicht die Lebenden, nicht die in Excel mit x markierten)
const listed = (p) => !p.living && !p.excluded;
const deathYear = (p) => Number(p.died.slice(0, 4));

// Spalte E: erreichtes Lebensalter (vollendete Jahre)
export function ageOf(p) {
    if (!p.born || !p.died) return null;
    const [by, bm, bd] = parts(p.born);
    const [dy, dm, dd] = parts(p.died);
    return dy - by - (dm < bm || (dm === bm && dd < bd) ? 1 : 0);
}

// Spalte AI: Namenszeile, z. B. „P.°Dr.°Hans°Muster°OSB,°Pfr.i.R.,°GR,°Fulda“
export function nameLine(p) {
    let name = [p.religious, p.doctor, p.first, p.last, p.diocese, p.order].filter(Boolean).join('°');
    if (p.bold && name) name = `^f${name}^0f`;
    return [name, p.prof, p.dr, p.office, p.studienrat, p.monsignor, p.councillor, p.canon, p.titles,
        p.residence].filter(Boolean).join(',°').replace(/ {2,}/g, ' ').trim();
}

// Spalte AE: heutiger Name und Postleitzahl des Geburtsorts. Kein Zusatz bei PLZ mit x und wenn
// beides fehlt (Geburtsorte im Bistum Fulda haben keine Angaben); bei PLZ mit ? nur ᵒ.
export function birthPlaceAddition(p) {
    const postcode = p.postcode ?? '';
    if (postcode.includes('x')) return '';
    if (postcode.includes('?')) return 'ᵒ';
    const addition = [p.birthPlaceToday, p.postcode].filter(Boolean).join(',°');
    return addition ? ` (${addition})` : '';
}

// Spalte AJ: „20.°März°1878°in°Küllstedt (D^-37359)“
export function birthLine(p) {
    if (!p.born) return '';
    return `${longDate(p.born)}°in°${p.birthPlace ?? ''}${birthPlaceAddition(p)}`;
}

// Tag im Jahr des Direktoriums (Excel Spalte A): der 29.2. steht in anderen Jahren am 28.2.
function dayInYear(p, year) {
    const md = p.died.slice(5);
    return md === '02-29' && !isLeapYear(year) ? '02-28' : md;
}

// Verstorbene eines Kalendertags in der Reihenfolge des Blatts (nach Sterbedatum)
function ofDay(isoDate) {
    const year = Number(isoDate.slice(0, 4));
    const md = isoDate.slice(5);
    return deceased.filter((p) => listed(p) && dayInYear(p, year) === md)
        .sort((a, b) => a.died.localeCompare(b.died));
}

/**
 * Spalte AK: Verstorbene des Tages im Direktorium, z. B. „2024 †^tErwin°Bednarczyk …^+k“.
 * Genannt werden die im Jahr des Direktoriums und den 30 Jahren davor Verstorbenen sowie alle
 * fett ausgezeichneten (Bischöfe).
 */
export function deceasedOfDay(isoDate) {
    const year = Number(isoDate.slice(0, 4));
    return ofDay(isoDate)
        .filter((p) => (deathYear(p) <= year && deathYear(p) > year - 31) || p.bold)
        .map((p) => `${deathYear(p)} †^t${nameLine(p)}^+k`)
        .join('');
}

// Spalte AP: alle Verstorbenen des Tages (App, ICS)
export function deceasedOfDayApp(isoDate) {
    return ofDay(isoDate).map((p) => `${deathYear(p)} †^t${nameLine(p)}^+k`).join('');
}

// Spalte AO: Block für den Outlook-Kalender, neuester Todesfall zuerst
export function deceasedOfDayOutlook(isoDate) {
    const persons = ofDay(isoDate).reverse();
    if (!persons.length) return '';
    const indent = '^l             ';
    return '^l^lZUM GEDÄCHTNIS DER VERSTORBENEN^l' + persons.map((p) =>
        `${deathYear(p)} † ${nameLine(p)},${indent}* ${birthLine(p)}${p.grave ? `${indent}Grab: ${p.grave}` : ''}^l`,
    ).join('');
}

// Spalte AL: ein Eintrag des Verzeichnisses nach Sterbejahr (ohne Jahresüberschrift)
export function chronologicalEntry(p) {
    return `${nameLine(p)}^+n*^t${birthLine(p)}^+d†^t${longDate(p.died)} in°${p.place ?? ''}`
        + ` – Grab:°${p.grave ?? ''}^+d^+q`;
}

// Verzeichnis nach Sterbejahr; vor dem ersten Eintrag eines Jahres die Jahreszahl (^+j)
export function chronologicalList() {
    let last = null;
    return deceased.filter(listed)
        .sort((a, b) => a.died.localeCompare(b.died))
        .map((p) => {
            const head = deathYear(p) === last ? '' : `${deathYear(p)}^+j`;
            last = deathYear(p);
            return head + chronologicalEntry(p);
        }).join('');
}

// Sortierschlüssel wie Spalte G (ID): „Nachname>Vorname“
const sortKey = (p) => `${p.last ?? ''}>${p.first ?? ''}`.replace(/\^-/g, '-').replace(/°/g, ' ');

// Spalte AM: ein Eintrag des alphabetischen Verzeichnisses (ohne Buchstabenüberschrift)
export function alphabeticalEntry(p) {
    const [y, m, d] = parts(p.died);
    return [
        (p.bold ? '^f' : '') + (p.last ?? ''),
        (p.first ?? '').replace(/°/g, ' ') + (p.bold ? '^n' : ''),
        p.order,
        p.alphabeticalAddition,
    ].filter(Boolean).join(', ') + `^y${pad(d)}.${pad(m)}.${y}^+a`;
}

// Alphabetisches Verzeichnis; vor dem ersten Namen eines Buchstabens der Buchstabe (^+b)
export function alphabeticalList() {
    let last = null;
    return deceased.filter(listed)
        .sort((a, b) => sortKey(a).localeCompare(sortKey(b), 'de') || a.died.localeCompare(b.died))
        .map((p) => {
            const letter = (p.last ?? '').charAt(0);
            const head = letter === last ? '' : `${letter}^+b`;
            last = letter;
            return head + alphabeticalEntry(p);
        }).join('');
}

// Spalte AN: ein Eintrag des Totenverzeichnisses (ohne Überschriften)
export function registerEntry(p) {
    return `${deathYear(p)}^t${nameLine(p)}, ^+p*^t${birthLine(p)}`
        + `${p.grave ? `^+gGrab:°${p.grave}` : ''}^+g`;
}

// Totenverzeichnis nach Kalendertagen: Monatsname (^+m) und Tag (^+t) als Überschriften
export function deceasedRegister() {
    let lastMonth = null;
    let lastDay = null;
    return deceased.filter(listed)
        .sort((a, b) => a.died.slice(5).localeCompare(b.died.slice(5)) || a.died.localeCompare(b.died))
        .map((p) => {
            const [, m, d] = parts(p.died);
            let head = '';
            if (`${m}-${d}` !== lastDay) {
                head = '^+q' + (m === lastMonth ? '' : `${MONTHS[m - 1]}^+m`) + `${d}. ${MONTHS[m - 1]}^+t`;
            }
            lastMonth = m;
            lastDay = `${m}-${d}`;
            return head + registerEntry(p);
        }).join('');
}

// Spalten AQ, AR, AS: Fassungen für die App
export const appName = (p) => toAppMarkup(nameLine(p)).replace(/,°/g, ', ');
export const appGrave = (p) => toAppMarkup(p.grave ?? '');
export const appBirth = (p) => toAppMarkup(birthLine(p));

/**
 * Daten für Deceased.ts: deceasedData[Monat][Tag] = [{ year, birthdate, name, birth, grave, age }],
 * nur bis zum Stichtag Verstorbene (wie bisher der Konverter). Die im Direktorium ausgeschlossenen
 * (excluded: heilig- und seliggesprochene Päpste) stehen im Gedenkbuch der App.
 */
export function deceasedAppData(until = new Date().toISOString().slice(0, 10)) {
    const data = {};
    for (const p of deceased.filter((x) => !x.living && x.died <= until)
        .sort((a, b) => a.died.slice(5).localeCompare(b.died.slice(5)) || a.died.localeCompare(b.died))) {
        const [y, m, d] = parts(p.died);
        ((data[m] ??= {})[d] ??= []).push({
            year: y,
            birthdate: p.born ?? '',
            name: appName(p),
            birth: appBirth(p),
            grave: appGrave(p),
            age: ageOf(p) ?? 0,
        });
    }
    return data;
}
