// Direktorium-Generator, Baustein 1: das Tagesgerüst
//
// Für jeden Tag die Stellung im Kirchenjahr (Kürzel, Psalterwoche) und die festen
// Bestandteile des Tageseintrags, die nicht von der Feier abhängen:
// Tag im Monat und Wochentag.
//
// Entspricht in Direktorium.xlsm den Spalten Datum/Kürzel (lk) sowie „Tag“, „WT“ und
// „Trennung“ im Blatt Kombi.
//
// Steuerzeichen für die Druckfassung (Word-Makro AA_Direktorium):
//   ^#  nach dem Tag im Monat: Absatzformat für die Marginalie
//   ^f … ^n  Fettdruck (hier: der Wochentag)

import { getLiturgicalInfo } from '../dataHandlers/LitCalendar.js';
import { getCelebrationDates, classifyDay, hasMarianMemorial } from '../dataHandlers/CelebrationRules.js';

const WEEKDAYS = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];

const pad = (n) => String(n).padStart(2, '0');

/** Datum als JJJJ-MM-TT (Schlüssel der Tageseinträge) */
export const isoDate = (y, m, d) => `${y}-${pad(m)}-${pad(d)}`;

/** Alle Tage eines Jahres als JJJJ-MM-TT */
export function daysOfYear(year) {
    const days = [];
    for (let d = new Date(Date.UTC(year, 0, 1)); d.getUTCFullYear() === year; d.setUTCDate(d.getUTCDate() + 1)) {
        days.push(isoDate(year, d.getUTCMonth() + 1, d.getUTCDate()));
    }
    return days;
}

/**
 * Sources des Kalendertages aus calendar.json (AAA und Diözese, Verweise aufgelöst), soweit
 * options.calendar übergeben ist
 * @param {string} date  JJJJ-MM-TT
 * @param {object} options  { calendar, diocese }
 */
export function daySources(date, { calendar, diocese = 'Fulda' } = {}) {
    const [, m, d] = date.split('-').map(Number);
    const sources = { ...calendar?.AAA?.[m]?.[d], ...calendar?.[diocese]?.[m]?.[d] };
    // Verweis auf einen anderen Eintrag (Laudes.referenz „Diözese-Monat-Tag-Source“, z. B.
    // „AAA-6-5-oblig“): Laudes des Verweisziels als Grundlage, wie getReferenceData im
    // BrevierDataProcessor (dort mit deepMerge aller Horen)
    for (const [source, entry] of Object.entries(sources)) {
        const ref = entry?.Laudes?.referenz?.split('-');
        if (ref?.length !== 4) continue;
        const target = calendar?.[ref[0]]?.[ref[1]]?.[ref[2]]?.[ref[3]];
        if (target) sources[source] = { ...entry, Laudes: { ...target.Laudes, ...entry.Laudes } };
    }
    return sources;
}

/**
 * Tagesgerüst für ein Datum
 * @param {string} date  JJJJ-MM-TT
 * @param {object} [options]  an getLiturgicalInfo weitergereicht (diocese, delaySolemnity);
 *   calendar (Inhalt von calendar.json) für den Ausschluss von Maria am Samstag an Marienfeiern
 * @returns {{date: string, code: string, weekOfPsalter: number, dayOfMonth: number,
 *            weekday: string, liturgicalInfo: object, celebration: object}}
 *   celebration: welche Feier gilt (wie im BrevierDataProcessor, s. CelebrationRules.js)
 *     date      JJJJ-MM-TT der Feier; bei Verlegung das ursprüngliche Datum
 *     rankDate  rank_date dieser Feier
 *     transfer  Art der Verlegung oder null
 *     branch, saintAsOptional, marianSaturday  aus classifyDay
 */
export function getDayFrame(date, options = {}) {
    const [y, m, d] = date.split('-').map(Number);
    // getLiturgicalInfo erwartet ein Datum in Ortszeit
    const today = new Date(y, m - 1, d);
    const info = getLiturgicalInfo(today, options);
    const { dateToRead, transfer } = getCelebrationDates(today, options);
    const rankDate = getLiturgicalInfo(dateToRead, options).rank_date;
    return {
        date,
        code: info.swdCombined,             // z. B. 'w-2-3' (Excel: lk)
        weekOfPsalter: info.weekOfPsalter,  // 1–4
        dayOfMonth: d,
        weekday: WEEKDAYS[info.dayOfWeek],
        liturgicalInfo: info,
        celebration: {
            date: isoDate(dateToRead.getFullYear(), dateToRead.getMonth() + 1, dateToRead.getDate()),
            rankDate,
            transfer,
            ...classifyDay(info, rankDate, { marianMemorial: hasMarianMemorial(daySources(date, options)) }),
        },
    };
}

/** Tag im Monat und Wochentag in der Druckfassung, z. B. „1^#^fFr^n“ */
export const renderDayAndWeekday = (frame) => `${frame.dayOfMonth}^#^f${frame.weekday}^n`;
