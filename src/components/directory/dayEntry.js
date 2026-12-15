// Direktorium-Generator: der Tageseintrag aus den Bausteinen
//
// Ein Tag hat in der Regel eine Feier; gilt an diesem Tag eine Feier nur in bestimmten
// Kirchen bzw. Orten (data/localCelebrations.js), hat er zwei, jeweils mit Überschrift (label).
// Reihenfolge wie im Blatt Kombi: Hinweise, Tag/Wochentag, Feier(n) mit Titel, Titel-Zusätzen,
// Stundengebet, Alternativen und Messe, Abend, Verstorbene.
// Bisher umgesetzt: Hinweise, Tag/Wochentag, Titel, Titel-Zusätze, Stundengebet, Alternativen,
// Messe, Abend, Verstorbene, Vigil am Vorabend eines Hochfestes. Der Abend gilt für den ganzen Tag (nach allen Feiern), auch der
// Vorabend eines Sonderfalls am folgenden Tag.

import { getDayFrame, renderDayAndWeekday } from './dayFrame.js';
import { getHeader, withApplicationMarker } from './header.js';
import { getHeaderAdditions } from './headerAdditions.js';
import { getOfficeParts } from './office.js';
import { getAlternatives, getOctaveCommemoration, resolveReferences } from './alternatives.js';
import { getMassLine, getMassAddition } from './mass.js';
import { getEvening } from './evening.js';
import { getNotes, renderNotes } from './notes.js';
import { deceasedOfDay } from './deceased.js';
import { getVigil, renderVigil } from './vigil.js';
import { getSeason, renderSeason, seasonTakesMonth } from './season.js';
import { localCelebrationOn } from './data/localCelebrations.js';

/** Wert nach Wochentag: Objekt { weekday, sunday } oder Text */
const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September',
    'Oktober', 'November', 'Dezember'];

const byWeekday = (value, frame) => (value && typeof value === 'object'
    ? value[frame.liturgicalInfo.dayOfWeek === 0 ? 'sunday' : 'weekday']
    : value ?? '');

/**
 * Liturgische Farbe einer Feier des Heiligenkalenders (calendar.json, Feld farbe:
 * r… rot, v… violett, sonst weiß)
 */
function saintColor(mmdd, calendar, diocese = 'Fulda') {
    const [m, d] = mmdd.split('-').map(Number);
    const farbe = calendar?.[diocese]?.[m]?.[d]?.oblig?.Laudes?.farbe ?? calendar?.AAA?.[m]?.[d]?.oblig?.Laudes?.farbe ?? '';
    return /^[rv]/.test(farbe) ? farbe[0] : 'w';
}

/**
 * Gebotener Gedenktag, dem ein nichtgebotener zugeordnet ist („Off und Ms von einem der Ged“,
 * in der Messzeile z. B. „w/r“): 21.1. Agnes/Meinrad, 13.12. Luzia/Odilia, 29.7. Marta/Simplicius
 * (Fulda), Mutter der Kirche bzw. Herz Mariä mit einem Heiligen als nichtgebotenem Gedenktag.
 * Die Titelzeile braucht dann wie die Zeile einer Alternative die liturgische Farbe – im Druck
 * sichtbar, wenn sie einen eigenen Absatz beginnt (nach der Überschrift eines Falls).
 * @returns {string|null}  Farbe (w, r, v) oder null
 */
function colorOfMemorialWithOption(frame, calendar, diocese = 'Fulda') {
    if (frame.celebration.saintAsOptional) return 'w';
    if (!calendar || frame.celebration.branch !== 'oblig' || frame.celebration.rankDate !== 2) return null;
    const mmdd = frame.celebration.date.slice(5);
    const [m, d] = mmdd.split('-').map(Number);
    const sources = { ...calendar.AAA?.[m]?.[d], ...calendar[diocese]?.[m]?.[d] };
    return Object.keys(sources).some((k) => /^[nd]\d$/.test(k)) ? saintColor(mmdd, calendar, diocese) : null;
}

/** Die Feier des gewöhnlichen Tages aus den Bausteinen */
function regularCelebration(frame, options) {
    return {
        regular: true,
        label: '',
        color: colorOfMemorialWithOption(frame, options.calendar),
        // Kommemoration in der Weihnachtsoktav: eigene Zeile nach dem Titel und seinen Zusätzen
        header: getHeader(frame),
        headerAdditions: [...getHeaderAdditions(frame), getOctaveCommemoration(frame)].filter(Boolean),
        office: getOfficeParts(frame, options),
        alternatives: getAlternatives(frame, options),
        mass: getMassLine(frame, options),
        massAddition: getMassAddition(frame),
    };
}

/** Die Feier eines Sonderfalls aus data/localCelebrations.js */
function specialCelebration(frame, special) {
    return {
        label: special.label,
        color: null,
        notes: special.notes ? special.notes(frame.date) : [],
        header: withApplicationMarker(frame, byWeekday(special.header, frame)),
        headerAdditions: [],
        office: { line: byWeekday(special.office, frame), withMass: '', psalterHintOnly: false, psalterHintFirst: false },
        alternatives: [],
        // Platzhalter (z. B. {Ms_11_05w}: Kasten mit Messbuch und Lektionar) auflösen
        mass: resolveReferences(byWeekday(special.mass, frame) ?? '', frame),
        massAddition: '',
        localCelebration: special.id,
    };
}

/**
 * Tageseintrag
 * @param {string} date  JJJJ-MM-TT
 * @param {object} [options]  diocese, delaySolemnity (an getDayFrame); calendar (Inhalt von
 *   calendar.json, für die Zusätze zu „Off vom Ged“)
 * @returns {{date: string, frame: object, dayAndWeekday: string, celebrations: object[], evening: string, notes: object[], deceased: string, vigil: object|null, season: object|null}}
 */
export function getDayEntry(date, options = {}) {
    const frame = getDayFrame(date, options);
    const regular = regularCelebration(frame, options);
    const special = localCelebrationOn(date);
    let celebrations = [regular];
    if (special) {
        const labelled = { ...regular, label: special.regularLabel ?? '' };
        const other = specialCelebration(frame, special);
        celebrations = special.order === 'specialFirst' ? [other, labelled] : [labelled, other];
    }
    return { date, frame, dayAndWeekday: renderDayAndWeekday(frame), celebrations, evening: getEvening(frame), notes: getNotes(frame, options), deceased: deceasedOfDay(date), vigil: getVigil(frame), season: getSeason(frame) };
}

/**
 * Druckfassung der bisher umgesetzten Teile (vorläufig, für die Prüfung):
 * Tag/Wochentag, dann je Feier Überschrift, Titel, Titel-Zusätze, Stundengebet, Alternativen
 * (Angaben zur Messe in den Alternativen, {Ms_…}, noch als Platzhalter).
 * Bei zwei Feiern: erste Überschrift nach Tabulator neben dem Wochentag, zweite nach Absatz und
 * Zeilenwechsel; der Titel danach in neuem Absatz. Dort fehlt die Abkürzung des Wochentags vor
 * ^a (Applikationspflicht): ^a steht deshalb mit zusätzlichem Einzug (fünf Leerzeichen) am
 * Anfang dieser Zeile, nicht hinter dem Wochentag. Hat die Feier eine liturgische Farbe für die
 * Titelzeile (colorOfMemorialWithOption), steht sie am Anfang des Absatzes.
 * Nach dem Abend schließt ^p den liturgischen Teil ab (Kombi AG); dann die Verstorbenen (^+k).
 * Am Vorabend eines Hochfestes folgt die Vigil (im Druck vor dem Festtag, Excel Kombi N des
 * Festtags); am 1. eines Monats steht vor dem Tag der Monatsname (^m, Excel ebenfalls in N).
 * Danach der Text zur Jahreszeit (Excel Kombi O), dann die Hinweise.
 */
export function renderDayEntry(entry) {
    // Messe in eigenem Absatz (Kombi AC: ^p)
    const mass = (c) => (c.mass ? `^p${c.mass}${c.massAddition}` : '');
    const parts = entry.celebrations.map((c, i) => {
        if (!c.label) return c.header + c.headerAdditions.join('') + c.office.line + c.alternatives.join('') + mass(c);
        const margin = c.header.startsWith('^a') ? '     ' : (c.color ?? '');
        return `${i === 0 ? '^t' : '^l'}${c.label}^p${margin}${c.header}${c.headerAdditions.join('')}${c.office.line}${c.alternatives.join('')}${mass(c)}`;
    });
    const month = entry.date.endsWith('-01') ? `${MONTHS[Number(entry.date.slice(5, 7)) - 1]}^m` : '';
    const notes = renderNotes(entry.notes);
    // Pfingstmontag am 1.6.: die Monatsüberschrift steht im Text zur Jahreszeit (nicht doppelt)
    const inSeason = seasonTakesMonth(entry.season);
    // Angaben zum Abend gehören zum gewöhnlichen Tag: bei zwei Feiern nach dessen Eintrag (am 29.7.
    // also vor „B. In … der Stadt Fulda“, wo das Hochfest eigene Angaben zur 2. Vesper hat)
    const regularIndex = entry.celebrations.findIndex((c) => c.regular);
    const liturgy = parts.map((part, i) => (i === regularIndex ? part + entry.evening : part)).join('^p');
    return (inSeason ? '' : month) + renderSeason(entry.season, notes !== '', month) + notes + entry.dayAndWeekday + liturgy + '^p' + entry.deceased
        + renderVigil(entry.vigil);
}
