// Direktorium-Generator, Baustein 8: Angaben zum Abend (evening)
//
// Entspricht Kal_abends (Spalte Y im Blatt Kal) bzw. Spalte AF im Blatt Kombi von Direktorium.xlsm.
// Zwei Teile (Daten in data/evenings.js):
//   1. Abend des Tages selbst: an Hochfesten des Kalenders „2. Vp vom H – 2. Kp vom So“, am
//      Samstag „Abendmessen vom H“, an Festen des Herrn am Samstag bzw. Sonntag eigene Angaben;
//      folgt auf das Hochfest ein Tag höheren oder gleichen Ranges (Sonntag im Advent, in der
//      Fasten- oder Osterzeit, Hochfest des Kirchenjahres), steht stattdessen dessen Vorabend
//   2. Vorabend des folgenden Tages: Sonntag, Hochfest bzw. Fest des Herrn aus dem Kalender oder
//      aus dem Kirchenjahr („abends: ggf. Vorabendmesse … – 1. Vp … – 1. Kp vom So“)
// Dazu vom 17. bis 23.12. die O-Antiphon zum Magnificat und am Montag nach einem Sonntag
// 19.11. die Feier der hl. Elisabeth als Möglichkeit („Oder ggf.“).

import { getDayFrame } from './dayFrame.js';
import { churchYearKey, getCelebratedSaint } from './header.js';
import { resolveReferences } from './alternatives.js';
import { calendarMasses } from './data/masses.js';
import { saintMass } from './mass.js';
import { saints } from './data/saints.js';
import { localCelebrationOn } from './data/localCelebrations.js';
import { sundayEve, calendarEves, churchYearEves, calendarEvenings, SECOND_VESPERS_H } from './data/evenings.js';

const addDays = (date, n) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

/** Schlüssel nach dem Wochentag: saturday, sunday, sonst weekday */
const dayKey = (frame) => ({ 0: 'sunday', 6: 'saturday' })[frame.liturgicalInfo.dayOfWeek] ?? 'weekday';

/** Wert nach Wochentag (Objekt), Funktion des Tagesgerüsts oder Text */
function pick(value, frame) {
    if (typeof value === 'function') return value(frame);
    if (value && typeof value === 'object') return value[dayKey(frame)] ?? '';
    return value ?? '';
}

/** Rang des Tages: Feier des Datums oder Tag des Kirchenjahres */
const effectiveRank = (frame) => (getCelebratedSaint(frame) ? frame.celebration.rankDate : frame.liturgicalInfo.rank_wt);

// Farbe der Vorabendmesse vom Sonntag (Gaudete, Laetare: v/ros; Palmsonntag: r)
const SUNDAY_COLOR = { a: 'v', q: 'v', o: 'w', j: 'g' };
const SPECIAL_SUNDAY_COLOR = { 'a-3-0': 'v/ros', 'q-4-0': 'v/ros', 'q-6-0': 'r' };
// Sonntage ohne Vorabend im Direktorium (1. Advent: Beginn des Kirchenjahres; Ostern, Pfingsten:
// eigene Angaben bei der Vigil)
const NO_SUNDAY_EVE = ['a-1-0', 'o-1-0', 'o-8-0'];

/**
 * Vorabend des folgenden Tages (Kj_Vorabend bzw. HC_Vorabend)
 * @param {object} tomorrow  Tagesgerüst des folgenden Tages
 * @param {boolean} afterSolemnity  heute ist ein Hochfest des Kalenders („So!“)
 */
function eveOf(tomorrow, afterSolemnity) {
    const saint = getCelebratedSaint(tomorrow);
    if (saint && calendarEves[saint] !== undefined) {
        const eve = pick(calendarEves[saint], tomorrow);
        return eve === 'vigil' ? '' : eve;
    }
    if (saint && tomorrow.celebration.rankDate >= 4) return '';
    const key = churchYearKey(tomorrow);
    if (churchYearEves[key] !== undefined) return churchYearEves[key];
    const info = tomorrow.liturgicalInfo;
    if (info.dayOfWeek !== 0 || NO_SUNDAY_EVE.includes(tomorrow.code)) return '';
    const color = SPECIAL_SUNDAY_COLOR[tomorrow.code] ?? SUNDAY_COLOR[info.season];
    return sundayEve(color, afterSolemnity && ['a', 'q'].includes(info.season) ? '!' : '');
}

/** Abend des Tages selbst (Kal_abends ohne Vorabend) */
function ownEvening(frame, tomorrow) {
    const saint = getCelebratedSaint(frame);
    if (!saint) return null;
    if (calendarEvenings[saint] !== undefined) {
        const text = pick(calendarEvenings[saint], frame);
        if (text) return text;
    }
    if (frame.celebration.rankDate < 5) return null;
    // folgt ein Tag mindestens gleichen Ranges, steht dessen Vorabend
    if (effectiveRank(tomorrow) >= 5) return eveOf(tomorrow, true) || SECOND_VESPERS_H;
    return SECOND_VESPERS_H;
}

/** Am Montag nach einem Sonntag 19.11.: Elisabeth von Thüringen als Möglichkeit */
function elisabethOnMonday(frame) {
    if (!frame.date.endsWith('-11-20') || frame.liturgicalInfo.dayOfWeek !== 1) return '';
    const s = saints['11-19'];
    return `^l^l^kOder ggf.^0k ${s.header}${s.office}${saintMass('11-19', frame)}`;
}

/**
 * Vorabend eines Sonderfalls am folgenden Tag (data/localCelebrations.js, Feld eve): nach dem
 * Vorabend des gewöhnlichen Tages mit eigener Überschrift (^p^p^t: Leerzeile, Überschrift am Einzug –
 * in allen Ausgaben sicher); am Vorabend eines Sonntags ggf. nur
 * als Ergänzung des gewöhnlichen Vorabends („… vom So bzw. vom folg H“, die Komplet ist in
 * beiden Fällen die 1. Kp vom So)
 */
function withLocalEve(text, tomorrow) {
    const eve = localCelebrationOn(tomorrow.date)?.eve;
    if (!eve) return text;
    if (eve.amendRegularOnSunday && tomorrow.liturgicalInfo.dayOfWeek === 0) {
        return text.replace('Vorabendmesse vom So^n', 'Vorabendmesse vom So bzw. vom folg H^n')
            .replace('1.°Vp°vom°So^n', '1.°Vp°vom°So°bzw.°vom°folg°H^n');
    }
    return `${text}^p^p^t${eve.label}${eve.text}`;
}

/**
 * Angaben zum Abend (Kal_abends)
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string}
 */
export function getEvening(frame) {
    const tomorrow = getDayFrame(addDays(frame.date, 1));
    const own = ownEvening(frame, tomorrow);
    // an Hochfesten und Sonntagen höheren Ranges kein Vorabend des folgenden Tages (z. B. Fastensonntag
    // vor dem verlegten Hochfest des hl. Josef); nicht in der Osteroktav (Weißer Sonntag) und nicht
    // vor Weihnachten (4. Adventssonntag am 24.12.)
    const outranks = effectiveRank(frame) >= 5 && !/^o-1-/.test(frame.code) && !tomorrow.date.endsWith('-12-25');
    let text = withLocalEve(own ?? (outranks ? '' : eveOf(tomorrow, false)), tomorrow);
    const mmdd = frame.date.slice(5);
    if (mmdd >= '12-17' && mmdd <= '12-23') text += `^lAnt zum Magn: ^f${calendarMasses[mmdd].oAntiphon}^n`;
    text += elisabethOnMonday(frame);
    return resolveReferences(text, frame);
}
