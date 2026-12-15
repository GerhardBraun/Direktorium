// Direktorium-Generator: Text zur Jahreszeit des Tages (Excel Kombi O, Kj_Jahreszeit).
// Daten in data/seasons.js.

import { seasons } from './data/seasons.js';
import { lectionaryYear } from './office.js';

/**
 * Text zur Jahreszeit (ohne den Absatz vor den Hinweisen, s. renderSeason)
 * @param {object} frame  Tagesgerüst
 * @returns {{text: string, gap: boolean}|null}
 */
export function getSeason(frame) {
    const key = frame.liturgicalInfo.aroundPentecost === 61 ? 'pentecostMonday' : frame.code;
    const season = seasons[key];
    if (!season) return null;
    const text = typeof season.text === 'function' ? season.text(lectionaryYear(frame)) : season.text;
    return { text, gap: Boolean(season.gap) };
}

/** Enthält der Text die Stelle für die Monatsüberschrift? (dann nicht am Anfang des Tages) */
export const seasonTakesMonth = (season) => Boolean(season?.text.includes('{month}'));

/**
 * Druckfassung: folgen Hinweise, steht bei den meisten Texten ein weiterer Absatz dazwischen
 * @param {{text: string, gap: boolean}|null} season
 * @param {boolean} withNotes  folgen Hinweise?
 * @param {string} [month]  Monatsüberschrift (am Monatsersten) für die Stelle {month}
 */
export const renderSeason = (season, withNotes, month = '') => (season
    ? season.text.replace('{month}', month) + (season.gap && withNotes ? '^h' : '')
    : '');
