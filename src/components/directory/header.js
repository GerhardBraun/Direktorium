// Direktorium-Generator, Baustein 2: der Titel des Tages (header)
//
// Grundsätzlich kommt der Titel aus dem Kirchenjahr (Blatt Kj): für die meisten Tage nach
// wenigen Regeln, für einzelne Tage aus der Datenbank churchYear.
//
// Steuerzeichen: siehe data/churchYear.js

import { churchYear } from './data/churchYear.js';
import { saints } from './data/saints.js';

// Bewegliche Feiern, deren Kürzel von Jahr zu Jahr wechselt, unter festem Namen
const AROUND_PENTECOST = {
    40: 'ascension',
    61: 'pentecostMonday',
    60: 'trinity',
    64: 'corpusChristi',
    65: 'sacredHeart',
    66: 'immaculateHeart',
};
const AROUND_EPIPHANY = {
    holyFamily: 'holyFamily',
    67: 'baptism',
};

/** Schlüssel des Tages in der Datenbank churchYear */
export function churchYearKey(frame) {
    const info = frame.liturgicalInfo;
    return AROUND_PENTECOST[info.aroundPentecost] ?? AROUND_EPIPHANY[info.aroundEpiphany] ?? frame.code;
}

// Bezeichnung der Woche bzw. des Sonntags je Zeit im Kirchenjahr
const WEEKDAY_TITLE = {
    a: (w) => `^t^fVom Wochentag^n – ${w}.°Woche°im°Advent`,
    q: (w) => `^t^fVom Wochentag^n – ${w}.°Woche°der°Fastenzeit`,
    o: (w) => `^t^fVom Wochentag^n – ${w}.°Woche°der°Osterzeit`,
    j: (w) => `^t^fVom Wochentag^n – ${w}.°Woche°im°Jahreskreis`,
};
const SUNDAY_TITLE = {
    a: (w) => `^t^f${w}.°Adventssonntag^n`,
    q: (w) => `^t^f${w}. Fastensonntag^n`,
    o: (w) => `^t^f${w}. Sonntag der Osterzeit^n`,
    j: (w) => `^t^f${w}. Sonntag im Jahreskreis^n`,
};

/**
 * Titel aus dem Kirchenjahr (Kj_Titel)
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string}
 */
export function getChurchYearHeader(frame) {
    const entry = churchYear[churchYearKey(frame)];
    if (entry?.header) return entry.header;

    const { season, week, dayOfWeek } = frame.liturgicalInfo;
    // 29.–31. Dezember: Tage der Weihnachtsoktav (Sonntag: Fest der Heiligen Familie, s. o.)
    if (frame.date.slice(5, 7) === '12' && frame.dayOfMonth > 28 && dayOfWeek !== 0) {
        return `^t^f${frame.dayOfMonth - 24}. Tag der Weihnachtsoktav^n`;
    }
    if (season === 'w') {
        // Wochentage der Weihnachtszeit; im Januar ab dem 7. „nach Erscheinung“
        const afterEpiphany = frame.date.slice(5, 7) === '01' && frame.dayOfMonth > 6;
        return `^t^fVom Wochentag ${afterEpiphany ? 'nach Erscheinung' : 'i.°d.°Weihnachtszeit'}^n`;
    }
    return dayOfWeek === 0 ? SUNDAY_TITLE[season](week) : WEEKDAY_TITLE[season](week);
}

/**
 * Titel einer Feier aus dem Heiligenkalender (Kal_Titel)
 * @param {string} date  JJJJ-MM-TT oder MM-TT
 * @returns {string|undefined}
 */
export function getSaintHeader(date) {
    return saints[date.slice(-5)]?.header;
}

/**
 * Gilt heute die Feier des Heiligenkalenders (statt des Tages im Kirchenjahr)?
 * Grundlage für Titel, Offizium und Messe (Res_… im Blatt Kal):
 * - branch 'oblig': die Feier des Datums (bei Verlegung: des ursprünglichen Datums)
 * - Erscheinung des Herrn (66), auch wenn auf den Sonntag verlegt
 * - Allerseelen am Sonntag (für das Direktorium; Stundengebet vom Sonntag, Messe von Allerseelen)
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string|null}  Schlüssel 'MM-TT' in saints, sonst null
 */
export function getCelebratedSaint(frame) {
    const { branch, date } = frame.celebration;
    if (branch === 'oblig') return date.slice(5);
    if (branch === 'epiphany' && frame.liturgicalInfo.aroundEpiphany === 66) return '01-06';
    if (branch === 'obligOnSunday' && date.endsWith('11-02')) return '11-02';
    return null;
}

/**
 * Titel des Tages (Res_Titel).
 * Welche Feier gilt, entscheiden dieselben Regeln wie im BrevierDataProcessor
 * (frame.celebration, s. CelebrationRules.js):
 * - branch oblig: die Feier des Heiligenkalenders verdrängt den Tag des Kirchenjahres;
 *   bei Verlegung (frame.celebration.transfer) die Feier des ursprünglichen Datums
 * - branch epiphany: Erscheinung des Herrn (auch wenn auf den Sonntag verlegt)
 * - Allerseelen verdrängt auch den Sonntag: Das Stundengebet ist dann zwar vom Sonntag,
 *   die Messe aber von Allerseelen; das Direktorium führt Allerseelen als Titel
 * - sonst der Titel aus dem Kirchenjahr (auch bei Herz Mariä bzw. Mutter der Kirche,
 *   wenn ein gebotener Gedenktag zum nichtgebotenen wird, und bei Kommemoration)
 * - Ein Fest oder Hochfest am Pfingstmontag verdrängt zwar Mutter der Kirche, der Titel
 *   nennt aber vorweg den Pfingstmontag
 * Vorangestellt wird ggf. ^a (Applikationspflicht, s. withApplicationMarker).
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string}
 */
export function getHeader(frame) {
    const saint = getCelebratedSaint(frame);
    const saintHeader = saint && getSaintHeader(saint);
    const { aroundPentecost } = frame.liturgicalInfo;

    if (!saintHeader) return withApplicationMarker(frame, getChurchYearHeader(frame));
    if (aroundPentecost === 61) return withApplicationMarker(frame, `^t^fPfingstmontag^n – ${saintHeader.replace(/^\^t/, '')}`);
    return withApplicationMarker(frame, saintHeader);
}

// Kirchlich gebotene Feiertage mit festem Datum
const HOLY_DAYS_BY_DATE = ['01-01', '08-15', '11-01', '12-25', '12-26'];

/**
 * Applikationspflicht (als ^a, im Druck ein Kreuz; betrifft nur die Messfeier,
 * deshalb nur im Direktorium, nicht im Stundengebet der App):
 * an allen Sonntagen und den kirchlich gebotenen Feiertagen
 * (1.1., Erscheinung, Ostermontag, Christi Himmelfahrt, Pfingstmontag, Fronleichnam,
 * 15.8., 1.11., 25.12., 26.12.).
 * Erscheinung, Himmelfahrt und Fronleichnam über aroundEpiphany/aroundPentecost,
 * damit auch eine Verlegung auf den Sonntag berücksichtigt ist.
 * @param {object} info  getLiturgicalInfo für den Tag
 * @returns {boolean}
 */
export function hasApplicationDuty(info) {
    return info.dayOfWeek === 0
        || HOLY_DAYS_BY_DATE.includes(info.date?.mmdd)
        || info.aroundEpiphany === 66
        || info.swdCombined === 'o-1-1'
        || [40, 61, 64].includes(info.aroundPentecost);
}

/**
 * Marker ^a für die Applikationspflicht (an Sonntagen und gebotenen Feiertagen),
 * vom Word-Makro durch ein Kreuz ersetzt; steht immer am Anfang des Titels,
 * also unmittelbar nach dem Wochentag.
 * @param {object} frame   Tagesgerüst aus getDayFrame
 * @param {string} header  Titel ohne ^a
 * @returns {string}
 */
export function withApplicationMarker(frame, header) {
    return hasApplicationDuty(frame.liturgicalInfo) ? '^a' + header : header;
}
