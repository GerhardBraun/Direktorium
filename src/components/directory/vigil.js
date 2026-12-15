// Direktorium-Generator: Vigilfeiern (Daten in data/vigils.js)
//
// Die Vigil ist ein zusätzlicher Eintrag am Vorabend eines Hochfestes: Einleitung, Hinweise und die
// Zeile „abends: …“. Sie gehört zum Vorabend (getVigil, im Tageseintrag des Vortags):
//   - Druck: nach dem Tageseintrag des Vortags, also vor dem Festtag (Excel Kombi N des Festtags)
//   - App: beim Vortag (Excel Ausgabe T/U), ICS: an den Vortag angehängt
// Am Festtag selbst stehen einige der Hinweise noch einmal, nur in der ICS (vigilDayNotes; Excel
// oplus_… in Kombi F bzw. J).

import { vigils } from './data/vigils.js';
import { getDayFrame } from './dayFrame.js';
import { getCelebratedSaint } from './header.js';
import { resolveReferences, sundayCycle } from './alternatives.js';
import { lectionaryYear } from './office.js';
import { renderNotes } from './notes.js';
import { dayMargin } from './outputText.js';

const addDays = (date, n) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};
const value = (x, feast) => (typeof x === 'function' ? x(feast) : x);
const applies = (note, feast) => typeof note === 'string' || !note.when || note.when(feast);

/**
 * Vigil des Festtags (frame des Festtags) oder undefined. Hochfeste des Kalenders zählen an dem
 * Tag, an dem sie gefeiert werden, auch wenn sie verlegt sind (z. B. Geburt Johannes des Täufers
 * am 23.6.2022 wegen des Herz-Jesu-Festes, am 25.6.2038 wegen Fronleichnam).
 */
function vigilOf(frame) {
    return vigils.find((v) => (v.code ? frame.code === v.code : getCelebratedSaint(frame) === v.date));
}

/** Hat dieser Tag (Festtag) eine Vigil am Vorabend? */
export const hasVigil = (frame) => Boolean(vigilOf(frame));

// Festtag mit den Angaben, die die Texte brauchen
function feastContext(frame) {
    const dow = frame.liturgicalInfo.dayOfWeek;
    return {
        ...frame,
        nextSundayWeek: getDayFrame(addDays(frame.date, 7 - dow)).liturgicalInfo.week,
        sundayCycle: sundayCycle(frame),
        lectionaryYear: lectionaryYear(frame),
    };
}

/**
 * Vigil am Abend dieses Tages
 * @param {object} frame  Tagesgerüst des Vortags
 * @returns {{key: string, intro: string, heading: string, notes: Array, liturgy: string}|null}
 */
export function getVigil(frame) {
    const feastFrame = getDayFrame(addDays(frame.date, 1));
    const vigil = vigilOf(feastFrame);
    if (!vigil) return null;
    const feast = feastContext(feastFrame);
    const resolve = (text) => resolveReferences(text, feastFrame);
    const notes = vigil.notes
        .filter((n) => (typeof n === 'string' || n.eve !== false) && applies(n, feast))
        .map((n) => {
            const text = resolve(typeof n === 'string' ? n : value(n.text, feast));
            return typeof n !== 'string' && n.ics === false ? { text, except: 'ics' } : text;
        });
    const compline = frame.liturgicalInfo.dayOfWeek === 6 ? '1.°Kp°vom°So' : '^f1.°Kp°vom°So^n';
    return {
        key: vigil.key,
        intro: resolve(value(vigil.intro, feast) ?? ''),
        icsIntro: resolve(value(vigil.icsIntro, feast) ?? ''),
        heading: vigil.heading,
        notes,
        // am Anfang die Marginalie mit dem Tag des Vorabends (Prüfstelle für die Endredaktion)
        liturgy: dayMargin(frame) + resolve(value(vigil.liturgy, frame).replace('{compline}', compline)),
    };
}

/**
 * Hinweise am Festtag, die schon am Vorabend standen – nur in der ICS (Excel oplus_…); „morgen“
 * wird dort zu „heute“ (^< entfällt). Bei der Adventszeit steht davor die Einleitung.
 * @param {object} frame  Tagesgerüst des Festtags
 * @returns {Array} Hinweise ({ text, only: 'ics' } bzw. { raw, only: 'ics' })
 */
export function vigilDayNotes(frame) {
    const vigil = vigilOf(frame);
    if (!vigil) return [];
    const feast = feastContext(frame);
    const resolve = (text) => resolveReferences(text, frame).replace(/\^</g, '');
    const items = vigil.notes
        .filter((n) => typeof n !== 'string' && n.day && applies(n, feast))
        .map((n) => ({ text: resolve(typeof n.day === 'string' ? n.day : value(n.text, feast)), only: 'ics' }));
    const intro = value(vigil.icsIntro, feast);
    return intro ? [{ raw: resolve(intro), only: 'ics' }, ...items] : items;
}

/**
 * Druckfassung der Vigil (wie Excel Kombi N): Einleitung, Hinweise (Überschrift „Hinweise:“;
 * in der ICS die eigene Überschrift), Zeile „abends: …“, Leerzeile
 * @param {object|null} vigil  aus getVigil
 * @param {'print'|'ics'} [output]
 */
export function renderVigil(vigil, output = 'print') {
    if (!vigil) return '';
    const notes = renderNotes(vigil.notes, output, { heading: output === 'ics' ? vigil.heading : 'Hinweise' });
    return `${vigil.intro}${output === 'ics' ? '^l' : ''}${notes}${vigil.liturgy}^p^p`;
}
