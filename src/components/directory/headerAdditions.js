// Direktorium-Generator, Baustein 3: Titel-Zusätze (headerAdditions)
//
// Zusätze, die unabhängig von der Feier des Tages an den Titel angehängt werden, in dieser
// Reihenfolge (Spalten V–Y im Blatt Kombi von Direktorium.xlsm):
//   1. aus dem Kirchenjahr (churchYear.headerAddition): Weißer Sonntag, Pfingstnovene …
//   2. Gebetstage um den ersten Freitag im Monat (Blatt HerzJesu; aroundFirstFriday aus
//      LitCalendar): Priesterdonnerstag, Herz-Jesu-Freitag, Herz-Mariä-Samstag
//   3. nach der Stellung im Monat (monthDays, Schlüssel ordinal/ordinalLast aus LitCalendar):
//      Sonntag des Wortes Gottes, Erntedank …
//   4. nach Datum (saints.headerAddition): Welttage; dazu das Bonifatiusfest in Fulda
// Jeder Zusatz beginnt mit „ – “.

import { churchYear } from './data/churchYear.js';
import { saints } from './data/saints.js';
import { monthDays } from './data/monthDays.js';
import { churchYearKey } from './header.js';
import { getLiturgicalInfo } from '../dataHandlers/LitCalendar.js';

// Datumsrechnung in UTC (nur Kalendertage, keine Uhrzeit)
const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d));
/** Nächster Wochentag am oder nach dem Datum (Excel: WTab) */
const onOrAfter = (date, weekday) => utc(date.getUTCFullYear(), date.getUTCMonth() + 1,
    date.getUTCDate() + ((weekday - date.getUTCDay() + 7) % 7));

// Gebetstage um den ersten Freitag im Monat (liturgicalInfo.aroundFirstFriday)
const FIRST_FRIDAY_DAYS = {
    4: ' – ^fPriesterdonnerstag^n',
    5: ' – ^fHerz^-Jesu^-Freitag^n',
    6: ' – ^fHerz^-Mariä^-Samstag^n',
};

/**
 * Bonifatiusfest in Fulda (Blatt Bistum): Sonntag ab dem 2. Juni; fällt er auf Pfingsten,
 * dann der Pfingstmontag; ist er Dreifaltigkeitssonntag vor dem 4. Juni, eine Woche später.
 */
export function bonifatiusFestDate(year) {
    let date = onOrAfter(utc(year, 6, 2), 0);
    const code = (d) => getLiturgicalInfo(new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    const info = code(date);
    if (info.swdCombined === 'o-8-0') date = utc(year, 6, date.getUTCDate() + 1);
    else if (info.aroundPentecost === 60 && date.getUTCDate() < 4) date = utc(year, 6, date.getUTCDate() + 7);
    return date;
}
const BONIFATIUS_FEST = ' – ^fBonifatiusfest°in°Fulda^n';

/**
 * Titel-Zusätze des Tages
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string[]}  in der Reihenfolge der Ausgabe
 */
export function getHeaderAdditions(frame) {
    const [y, m, d] = frame.date.split('-').map(Number);
    const date = utc(y, m, d);
    // Stellung im Monat: vom Anfang und vom Ende gezählt (beides kann zutreffen)
    const { ordinal, ordinalLast } = frame.liturgicalInfo.date;
    const fromMonth = (monthDays[ordinal]?.headerAddition ?? '') + (monthDays[ordinalLast]?.headerAddition ?? '');
    const fromDate = (saints[frame.date.slice(5)]?.headerAddition ?? '')
        + (bonifatiusFestDate(y).getTime() === date.getTime() ? BONIFATIUS_FEST : '');
    return [
        churchYear[churchYearKey(frame)]?.headerAddition,
        FIRST_FRIDAY_DAYS[frame.liturgicalInfo.aroundFirstFriday],
        fromMonth,
        fromDate,
    ].filter(Boolean);
}

/** Titel-Zusätze in der Druckfassung */
export const renderHeaderAdditions = (frame) => getHeaderAdditions(frame).join('');
