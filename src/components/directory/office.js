// Direktorium-Generator, Baustein 4: Angaben zum Stundengebet (office)
//
// Wie beim Titel entscheidet der Rangvergleich, ob die Angaben vom Tag des Kirchenjahres
// oder von der Feier des Heiligenkalenders kommen (Res_Offizium im Blatt Kal,
// Spalte Z im Blatt Kombi von Direktorium.xlsm).
//
// Grundsätzlich nach Regeln (siehe unten); abweichende Angaben stehen in den Daten:
//   churchYear[…].office   für den Tag des Kirchenjahres (Kj_Offizium)
//   saints[…].office       für die Feier des Heiligenkalenders (Kal_Offizium)
// Ein Eintrag office: '' bedeutet ausdrücklich „keine Angabe“.
//
// Steuerzeichen: siehe data/churchYear.js

import { churchYear } from './data/churchYear.js';
import { saints } from './data/saints.js';
import { churchYearKey, getCelebratedSaint } from './header.js';
import { getDayFrame } from './dayFrame.js';

const addDays = (date, n) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};

const ROMAN = ['', 'I', 'II', 'III', 'IV'];
/** „Psalt: II. Woche“ (Excel: Psalt) */
export const psalterWeek = (frame) => `Psalt:°${ROMAN[frame.weekOfPsalter]}.°Woche`;

/**
 * Jahr I/II des Lektionars zum Stundenbuch (wie yearI2 im BrevierDataProcessor):
 * Mit dem 1. Advent beginnt das Jahr, das nach dem folgenden Kalenderjahr zählt;
 * gerade Jahre: II, ungerade: I
 */
export const lectionaryYear = (frame) => {
    const month = Number(frame.date.slice(5, 7));
    const year = Number(frame.date.slice(0, 4)) + (month > 10 && frame.liturgicalInfo.season !== 'j' ? 1 : 0);
    return year % 2 === 0 ? 'II' : 'I';
};

/**
 * Regel für den Tag des Kirchenjahres
 * - Sonntage (außer Fastenzeit): Psalterwoche, Te Deum; 3. bzw. 4. Advent am 17. bzw. 24.12.
 *   mit dem Offizium vom Tag
 * - Sonntage der Fastenzeit: Psalterwoche (ohne Te Deum)
 * - 24. Dezember (Wochentag): Offizium eigen
 * - Osteroktav (Wochentage): Offizium eigen, Te Deum
 * - 29.–31. Dezember (Oktavtage): Offizium eigen, Te Deum, Kleine Horen vom Wochentag
 * - Wochentage nach Erscheinung (ab 7. Januar): Offizium vom Tag, Invitatorium von Erscheinung
 * - sonst keine Angabe
 */
function churchYearOfficeRule(frame) {
    const { season, week, dayOfWeek } = frame.liturgicalInfo;
    const month = frame.date.slice(5, 7);
    const day = frame.dayOfMonth;
    if (dayOfWeek === 0) {
        if (season === 'q') return ` – ${psalterWeek(frame)}`;
        if (season === 'a' && day === 17) {
            return `^l${psalterWeek(frame)} – ^fOff°vom°17.°Dez.^n°(StB°I°141) außer: Or°vom°3.°AdvSo°(StB°I°103)°–°Te°Deum`;
        }
        if (season === 'a' && day === 24) return `^l${psalterWeek(frame)} – ^fOff°vom°24.°Dez.^n°(StB°I°170) – Te°Deum`;
        return `^l${psalterWeek(frame)}°–°Te°Deum`;
    }
    if (month === '12' && day === 24) return ' –°Off°eig°(24.°Dez.)';
    if (season === 'o' && week === 1) return ' – Off°eig°–°Te°Deum';
    if (month === '12' && day > 28) return '^lOff eig – Te°Deum – Kl.°Hore:°Ant°u.°Ps°vom°Wt';
    if (season === 'w' && month === '01' && day > 6) {
        return `^l^fOff^n vom ${day}.°Jan., Inv°von°Ersch°(StB°I°371)`;
    }
    return '';
}

/**
 * Regel für die Feier des Heiligenkalenders, nach Rang
 * - gebotener Gedenktag (2): siehe memorialOffice
 * - Fest (3): Te Deum, Kleine Horen vom Wochentag (in der Osterzeit mit Hinweis)
 * - Fest des Herrn (4): Te Deum, Kleine Horen mit eigenen Antiphonen, Psalmen vom Wochentag
 *   bzw. am Sonntag vom Sonntag der I. Woche
 * - Hochfest (5, 6): Te Deum, Kleine Horen mit eigenen Antiphonen, Ergänzungspsalmodie
 *   bzw. am Sonntag Psalmen vom Sonntag der I. Woche
 */
function saintOfficeRule(frame) {
    const { rankDate } = frame.celebration;
    const { dayOfWeek, season } = frame.liturgicalInfo;
    const sunday = dayOfWeek === 0;
    if (rankDate === 3) {
        return season === 'o'
            ? ' – Te°Deum – Kl.°Hore:°Ant°u.°Ps°vom°Wt°(Osterzeit)'
            : '^lTe°Deum – Kl.°Hore:°Ant°u.°Ps°vom°Wt';
    }
    if (rankDate === 4) {
        return sunday
            ? ' – Te°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°So°der°I.°Woche'
            : '^lTe°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°Wt';
    }
    if (rankDate >= 5) {
        return `^lTe°Deum – Kl.°Hore:°eig°Ant,°${sunday ? 'Ps°vom°So°der°I.°Woche' : 'ErgPs'}`;
    }
    return '';
}

/**
 * Angaben aus den Daten auflösen:
 * - Objekt { weekday, sunday }: nach Wochentag; Objekt { I, II }: nach Jahr des Lektionars;
 *   Objekt { afterSolemnity, default }: afterSolemnity, wenn der Vortag der 1. bzw. 6. Januar
 *   ist (Hochfest, die Erste Vesper entfällt; der Verweis auf die Seite im Stundenbuch, der
 *   sonst bei der Ersten Vesper am Vorabend steht, kommt dann zum Tag), sonst default
 *   (fehlt default: die Regel)
 * - Platzhalter: {rule} die Angabe nach Regel (ohne einleitendes „^l“ bzw. „ – “),
 *   {psalt} „Psalt: II. Woche“, {psaltRoman} „II“, {week} Woche im Kirchenjahr,
 *   {psSunday} „So der I. Woche“ am Sonntag, sonst „Wt“
 */
function resolve(value, frame, rule) {
    if (value && typeof value === 'object' && 'afterSolemnity' in value) {
        const before = addDays(frame.date, -1).slice(5);
        const key = ['01-01', '01-06'].includes(before) ? 'afterSolemnity' : 'default';
        return key in value ? resolve(value[key], frame, rule) : rule(frame);
    }
    if (value && typeof value === 'object') {
        const key = 'I' in value ? lectionaryYear(frame)
            : frame.liturgicalInfo.dayOfWeek === 0 ? 'sunday' : 'weekday';
        return resolve(value[key], frame, rule);
    }
    const sunday = frame.liturgicalInfo.dayOfWeek === 0;
    return (value ?? '')
        .replace('{rule}', () => rule(frame).replace(/^(\^l| – )/, ''))
        .replace('{psalt}', () => psalterWeek(frame))
        .replace('{psaltRoman}', () => ROMAN[frame.weekOfPsalter])
        .replace('{week}', () => String(frame.liturgicalInfo.week))
        .replace('{psSunday}', () => (sunday ? 'So°der°I.°Woche' : 'Wt'));
}

/**
 * Hat der Tag wenigstens in einer Hore Psalmen vom Wochentag?
 * Nicht: Hochfeste, Feste des Herrn am Sonntag (Psalmen vom So der I. Woche),
 * die Osteroktav mit dem Weißen Sonntag, Allerseelen an einem Wochentag.
 * Allerseelen am Sonntag: Offizium vom Sonntag. Fest der Hl. Familie: zwar Psalmen
 * vom So der I. Woche, aber es beginnt ohnehin die I. Psalterwoche.
 * Feste und Feste des Herrn an Wochentagen: Kleine Horen mit Psalmen vom Wochentag.
 */
export function hasWeekdayPsalms(frame) {
    const info = frame.liturgicalInfo;
    const sunday = info.dayOfWeek === 0;
    const saint = getCelebratedSaint(frame);
    if (saint === '11-02') return sunday;
    if (saint && saints[saint]?.header) {
        const { rankDate } = frame.celebration;
        return rankDate < 4 || (rankDate === 4 && !sunday);
    }
    const key = churchYearKey(frame);
    if (key === 'holyFamily') return true;
    if (key === 'baptism') return false;
    const code = info.swdCombined;
    if (code.startsWith('o-1-') || ['o-2-0', 'o-8-0', 'j-34-0', 'q-6-5', 'q-6-6'].includes(code)) return false;
    if ([40, 60, 64, 65].includes(info.aroundPentecost) || info.aroundEpiphany === 66) return false;
    return !['12-25', '01-01'].includes(frame.date.slice(5));
}

/**
 * Hinweis „Psalt: II. Woche“: am ersten Tag der Woche, der wenigstens in einer Hore
 * Psalmen vom Wochentag hat; das ist in der Regel der Sonntag, nach Tagen mit eigenen
 * Psalmen (Ostern, Pfingsten, Hochfest am Sonntag …) der nächste Tag.
 * Außerdem immer am Aschermittwoch (Beginn mit der IV. Woche), am 26.12. und am 2.1.
 * (erster Tag nach Weihnachten bzw. Neujahr, an dem der Hinweis ansteht).
 */
export function hasPsalterHint(frame, options = {}) {
    const special = (f) => f.code === 'q-0-3' || ['12-26', '01-02'].includes(f.date.slice(5));
    if (special(frame)) return true;
    if (!hasWeekdayPsalms(frame)) return false;
    for (let n = 1; n <= frame.liturgicalInfo.dayOfWeek; n++) {
        const before = getDayFrame(addDays(frame.date, -n), options);
        if (special(before) || hasWeekdayPsalms(before)) return false;
    }
    return true;
}

/** Hinweis auf die Psalterwoche an den Anfang der Angaben setzen */
export function withPsalterHint(frame, text) {
    const psalt = psalterWeek(frame);
    if (!text) return `^l${psalt}`;
    if (text.startsWith(' – ')) return ` – ${psalt}°–°${text.slice(3)}`;
    // folgt eine eigene Zeile, steht der Hinweis davor in eigener Zeile (bzw. am Titel, s. getOfficeParts)
    if (text.startsWith('^l')) return `^l${psalt}${text}`;
    return `^l${psalt}${text}`;
}

/**
 * Zusatz zu „Off vom Ged“ aus den Texten des Stundengebets (calendar.json, Diözese
 * vor Gesamtkalender): Inv (eigene Invitatoriumsantiphon), LuV (Laudes und Vesper mit
 * Psalmen vom Fest: farbe …LuV… oder eigene Antiphonen), sonst BuM (eigene Antiphonen
 * zu Benedictus und Magnificat)
 */
export function memorialDetail(mmdd, calendar, diocese = 'Fulda') {
    if (!calendar) return '';
    const [m, d] = mmdd.split('-').map(Number);
    const hour = (name) => ({
        ...(calendar.AAA?.[m]?.[d]?.oblig?.[name] || {}),
        ...(calendar[diocese]?.[m]?.[d]?.oblig?.[name] || {}),
    });
    const laudes = hour('Laudes'), vesper = hour('Vesper');
    const parts = [];
    if (hour('Invitatorium').ant0) parts.push('Inv');
    if (/LuV/.test(laudes.farbe || '') || (laudes.ant1 && vesper.ant1)) parts.push('LuV');
    else if (laudes.antev && vesper.antev) parts.push('BuM');
    return parts.length ? `${parts.join('°und°')}°eig` : '';
}

/**
 * „Off vom Ged“ an gebotenen Gedenktagen, ggf. mit Zusatz (officeDetail in saints,
 * sonst aus calendar.json); null, wenn kein gebotener Gedenktag gefeiert wird oder die
 * Angaben eigens in saints stehen
 */
export function memorialOffice(frame, { calendar } = {}) {
    const saint = getCelebratedSaint(frame);
    const entry = saint && saints[saint];
    if (!entry?.header || frame.celebration.rankDate !== 2 || 'office' in entry) return null;
    const detail = entry.officeDetail ?? memorialDetail(saint, calendar);
    return `Off°vom°Ged${detail ? `,°${detail}` : ''}`;
}

/**
 * Angaben zum Stundengebet, aufgeteilt nach dem Ort im Druck:
 *   line      eigene Zeile bzw. Anschluss an den Titel (Res_Offizium)
 *   withMass  an die Messzeile anzuhängen („ – Off vom Ged“): an gebotenen Gedenktagen,
 *             wenn die Messzeile kurz ist und kein Hinweis auf die Psalterwoche ansteht
 *             (dann beides in eigener Zeile: „Psalt: I. Woche – Off vom Ged“);
 *             lang ist sie zwischen Christi Himmelfahrt und Pfingsten („Oster- od. HifPräf“)
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @param {object} [options]  calendar: Inhalt von calendar.json (für „BuM eig“ usw.)
 *   psalterHintOnly  line ist nur der Hinweis auf die Psalterwoche („^lPsalt: II. Woche“): Im Druck
 *             schließt er mit „ – “ an den Titel an, wenn der Titel länger als eine Zeile ist und
 *             der Hinweis noch in dessen letzte Zeile passt (entscheidet der Druck-Renderer;
 *             in App und ICS ohne Bedeutung)
 *   psalterHintFirst  line beginnt mit dem Hinweis auf die Psalterwoche in eigener Zeile, danach folgt
 *             eine weitere Zeile („^lPsalt: II. Woche^lOff: …“); für den Anschluss an den Titel
 *             gilt dieselbe Regel wie bei psalterHintOnly (Excel: „… – Psalt: II. Woche^lOff: …“)
 * @returns {{line: string, withMass: string, psalterHintOnly: boolean, psalterHintFirst: boolean}}
 */
export function getOfficeParts(frame, options = {}) {
    let line = baseOffice(frame);
    let withMass = '';
    const memorial = memorialOffice(frame, options);
    const hint = hasPsalterHint(frame) && !/Psalt/.test(line);
    if (memorial) {
        const { season, week, dayOfWeek } = frame.liturgicalInfo;
        const longMassLine = season === 'o' && (week === 7 || (week === 6 && dayOfWeek >= 5));
        if (hint) return { line: `^l${psalterWeek(frame)} – ${memorial}`, withMass, psalterHintOnly: false, psalterHintFirst: false };
        if (longMassLine) line = ` – ${memorial}`;
        else withMass = memorial;
    }
    if (hint) line = withPsalterHint(frame, line);
    const psalt = `^l${psalterWeek(frame)}`;
    return { line, withMass, psalterHintOnly: line === psalt, psalterHintFirst: hint && line.startsWith(`${psalt}^l`) };
}

/** Angaben zum Stundengebet in eigener Zeile (Res_Offizium), s. getOfficeParts */
export const getOffice = (frame, options) => getOfficeParts(frame, options).line;

/**
 * Angaben aus Daten oder Regel, ohne Hinweis auf die Psalterwoche und ohne „Off vom Ged“
 * (Res_Offizium)

 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string}
 */
function baseOffice(frame) {
    const saint = getCelebratedSaint(frame);
    if (saint && saints[saint]?.header) {
        const entry = saints[saint];
        if (frame.celebration.transfer && 'officeTransferred' in entry) {
            return resolve(entry.officeTransferred, frame, saintOfficeRule);
        }
        return 'office' in entry ? resolve(entry.office, frame, saintOfficeRule) : saintOfficeRule(frame);
    }
    const entry = churchYear[churchYearKey(frame)];
    return entry && 'office' in entry
        ? resolve(entry.office, frame, churchYearOfficeRule)
        : churchYearOfficeRule(frame);
}
