// Direktorium-Generator, Baustein 6: die Messe (mass)
//
// Entspricht Res_Messe im Blatt Kal bzw. Spalte AD im Blatt Kombi von Direktorium.xlsm,
// dazu Spalte AE (Messe_Ergänzung aus dem Blatt Monat).
//
// Welche Messe gilt, folgt derselben Auswahl wie der Titel (getCelebratedSaint):
//   - wird die Feier des Datums gefeiert: ihre Messe (calendarMasses.mass), an gebotenen
//     Gedenktagen mit der Präfation der Osterzeit, danach „ – Off vom Ged“ (office.js) und ggf.
//     die Votivmesse (getVotiveAfterMass)
//   - Wochentage der Fastenzeit und vom 17. bis 31.12. mit Kommemoration: Messe vom Tag mit
//     „Tg vom Tag oder vom Hl“
//   - Wochentage im Advent (bis 16.12.), in der Weihnachts- und in der Osterzeit: Messe vom Tag,
//     ggf. „oder vom Hl“ (Messe_ohnePräf), Votivmesse, Präfation der Zeit, Zusatz (Messe_mitPräf)
//   - sonst die Messe vom Kirchenjahr (churchYearMasses bzw. die Regeln unten)
//
// Steuerzeichen: siehe data/churchYear.js; ^oe Einzug im Druck, ^p neuer Absatz, Farbe am
// Absatzanfang (v, w, r, g, (w) = Farbe nach Wahl).

import { getDayFrame, daySources } from './dayFrame.js';
import { churchYearMasses, weekdayChoices, calendarMasses } from './data/masses.js';
import { chrismMassDay } from './data/yearData.js';
import { monthDays } from './data/monthDays.js';
import { saints } from './data/saints.js';
import { churchYearKey, getCelebratedSaint } from './header.js';
import { sundayCycle, alternativesKind, votiveMassPermission, firstFridayExemption, resolveReferences, getVotiveAfterMass, getAlternatives, isRogationDay } from './alternatives.js';
import { renderNotes } from './notes.js';
import { EASTER_DAY_NOTES } from './data/references.js';
import { getOfficeParts, memorialDetail } from './office.js';

const addDays = (date, n) => {
    const d = new Date(`${date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() + n);
    return d.toISOString().slice(0, 10);
};
const MONTHS = ['Jan.', 'Feb.', 'März', 'Apr.', 'Mai', 'Juni', 'Juli', 'Aug.', 'Sep.', 'Okt.', 'Nov.', 'Dez.'];
const dayText = (frame) => `${frame.dayOfMonth}. ${MONTHS[Number(frame.date.slice(5, 7)) - 1]}`;

/** Zwischen Christi Himmelfahrt und Pfingsten (Excel Kj_Rang P) */
const afterAscension = ({ season, week, dayOfWeek }) => season === 'o' && (week === 7 || (week === 6 && dayOfWeek >= 5));

/** Präfation der Zeit an Wochentagen */
function seasonPreface(frame) {
    const info = frame.liturgicalInfo;
    if (info.season === 'a') return ', AdvPräf';
    if (info.season === 'o') return afterAscension(info) ? ', Oster-°oder°HifPräf' : ', OsterPräf';
    if (info.season === 'w') return frame.dayOfMonth < 6 ? ', WeihnPräf' : ', Präf°Ersch°oder°Weihn';
    return '';
}

/**
 * Votivmesse an den Gebetstagen um den ersten Freitag in der Messzeile (SC_Votiv, SC_VotivPräf):
 * Priesterdonnerstag und Herz-Mariä-Samstag nach „Ms vom Tag“, Herz-Jesu-Freitag nach der Präfation.
 */
function inlineVotive(frame) {
    const day = frame.liturgicalInfo.aroundFirstFriday;
    const permission = votiveMassPermission(frame);
    if (!day || permission === 'no' || firstFridayExemption(frame)) return { afterDay: '', afterPreface: '' };
    const ggf = permission === 'conditional' ? 'ggf.°' : '';
    return day === 5
        ? { afterDay: '', afterPreface: `, oder ${ggf}Votivmesse,°Herz^-Jesu^-Präf` }
        : { afterDay: ` oder ${ggf}Votivmesse`, afterPreface: '' };
}

const SEASON_COLOR = { a: 'v', w: 'w', o: 'w', q: 'v', j: 'g' };

/** Farbe einer Feier des Datums (MM-TT): r, wenn farbe der oblig-Source mit r beginnt, sonst w */
function saintColor(mmdd, frame, options) {
    const sources = daySources(`${frame.date.slice(0, 4)}-${mmdd}`, options);
    return /^r/.test(sources.oblig?.Laudes?.farbe ?? '') ? 'r' : 'w';
}

/** Farbe am Anfang einer Messzeile ersetzen; Doppelangaben (w/r, r/w, v/s) bleiben */
const withColor = (text, color) => text.replace(/^[wr](?=[\s^])/, color);

/**
 * Liturgische Farbe am Anfang der Messzeile (in Excel teils über Kal Titel-Ergänzung ermittelt).
 * - Feier des Datums mit eigener Messzeile (gebotener Gedenktag, Fest, Hochfest): rot, wenn farbe
 *   in calendar.json mit r beginnt, sonst weiß (auch Marienfeiern: Blau gilt im Direktorium nicht)
 * - Tage des Kirchenjahres: Farbe der Zeit; in Klammern, wenn bei den Alternativen eine andere
 *   Farbe wählbar ist: im Advent bei jedem wählbaren Gedenktag, in der Osterzeit bei einem roten
 *   Gedenktag und an den Bitttagen (Bittmesse violett); im Jahreskreis an Werktagen (Messe nach
 *   Wahl), an Sonntagen ohne Klammer
 * @param {object} frame
 * @param {object} options  { calendar, diocese }
 */
export function massColor(frame, options = {}) {
    const saint = getCelebratedSaint(frame);
    if (saint) return saintColor(saint, frame, options);
    const { season, dayOfWeek } = frame.liturgicalInfo;
    const color = SEASON_COLOR[season];
    if (season === 'j') return dayOfWeek === 0 ? color : `(${color})`;
    if (season === 'w') return color;
    const alternatives = getAlternatives(frame, options).join('');
    const colors = [...alternatives.matchAll(/\^p([a-z])(?:\/[a-z])?\^t/g)].map((m) => m[1]);
    return colors.some((c) => c !== color) || (season === 'o' && isRogationDay(frame.liturgicalInfo)) ? `(${color})` : color;
}

/**
 * Messe vom Tag an Wochentagen im Advent (bis 16.12.), in der Weihnachts- und in der Osterzeit
 * (Kal Messe bzw. Kj_Messe der Wochentage)
 */
function weekdayMass(frame, options) {
    const info = frame.liturgicalInfo;
    const entry = calendarMasses[frame.date.slice(5)] ?? {};
    const option = alternativesKind(frame) === 'alternatives' ? entry.option ?? '' : '';
    const addition = alternativesKind(frame) === 'alternatives' ? entry.addition ?? '' : '';
    const rogation = isRogationDay(info);
    const votive = inlineVotive(frame);
    const color = massColor(frame, options);

    const day = info.season === 'w'
        ? `^fMs^n vom ${dayText(frame)}${frame.dayOfMonth < 6 ? ' (Tg°vor Ersch)' : frame.dayOfMonth === 7 ? ' (Tg°nach Ersch)' : ''}`
        : option || addition || rogation || votive.afterDay ? '^fMs^n vom Tag' : '^fMs vom Tag^n';
    return `${color}^t${day}${option}${rogation ? ' oder vom Bitttag' : ''}${votive.afterDay}${seasonPreface(frame)}`
        + `${addition}${votive.afterPreface}`
        + (rogation ? ', Wettersegen:°^<MB°566f°oder°568^v,1^0v' : '');
}

/**
 * Messe vom Wochentag der Fastenzeit („Ms eig, FastPräf“) mit Kommemoration, ergänzt um
 * „Tg vom Tag oder vom/von der/von einem der Hl(l)“ (Kal Messe_Fastenzeit)
 */
function commemorationMass(frame) {
    const entry = calendarMasses[frame.date.slice(5)];
    const preface = frame.liturgicalInfo.week === 5 ? ', LeidPräf°I°oder°KreuzPräf' : ', FastPräf';
    return `v^t^fMs eig^n, Tg°vom Tag${entry.option}${preface}${entry.addition ?? ''}`;
}

// Gebetswoche für die Einheit der Christen (18.–25.1.)
const CHRISTIAN_UNITY = '^pg^tOder ^fVotivmesse um die Einheit der Christen^n, ^<MB°1040^_1047/²1062^_1069, Gl,°Cr, ^fbes.°Fürbitten^n, eig°Präf, FSS, LL°und°Ev°vom°So oder aus den AuswL ^<ML°VIII°110–130';
const LENT_SUNDAY_PREFACE = (frame) => (sundayCycle(frame) === 'A' ? '^feig°Präf^n' : 'FastPräf I oder II bzw. eig°Präf');

/**
 * Messen vom Kirchenjahr, die aus Regeln folgen; Schlüssel wie churchYear (churchYearKey).
 * Rückgabe: Text oder Funktion (frame) => Text
 */
const CHURCH_YEAR_RULES = {
    holyFamily: (frame) => {
        const { dayOfWeek } = frame.liturgicalInfo;
        const intercessions = { 26: '^fFürbitten für die verfolgten Christen^n, ', 28: '^fFürbitten für die ungeborenen Kinder^n, ' }[frame.dayOfMonth] ?? '';
        const end = frame.dayOfMonth === 31 ? ''
            : dayOfWeek === 0 ? ' – ^f2.°Vp°vom°F – 2.°Kp°vom°So^n' : ' – ^f1.°oder°2.°Kp°vom°So^n';
        return `w^t^fMs eig^n (^<MB°44/²42), Gl,°${dayOfWeek === 5 ? '^fohne°Cr^n, ' : 'Cr, '}${intercessions}`
            + `WeihnPräf°(bes.°II), in°den Hg°I^_III eig°Einschub wie Weihnachten, FSS:°^<MB°534${end}`;
    },
    'a-2-0': 'v^t^fMs eig^n, Cr, AdvPräf III, FSS:°^<MB°532',
    'q-2-0': 'v^t^fMs eig^n, Cr, eig°Präf, FSS:°^<MB°540',
    'q-3-0': (f) => `v^t^fMs eig^n, Cr, ${LENT_SUNDAY_PREFACE(f)}, FSS:°^<MB°540`,
    'q-4-0': (f) => `v/ros^t^fMs eig^n, Cr, ${LENT_SUNDAY_PREFACE(f)}, FSS:°^<MB°540`,
    'q-5-0': (f) => `v^t^fMs eig^n, Cr, ${LENT_SUNDAY_PREFACE(f)}, FSS:°^<MB°540`,
    'q-6-0': 'r^t^fFeier des Einzugs Christi in Jerusalem^n, ^oePalmweihe, Evangelium ({Perik_Palm}) ^oeund Palmprozession oder feierl. oder einf. Einzug^pr^t^fMs eig^n°(nach Prozession oder feierlichem Einzug folgt das Tg), ^oePassion, Cr, eig°Präf, FSS:°^<MBO°14^_16,°^<MBI°226°bzw.°^<MBkl°540',
    'q-6-4': '{Messe_Gründ}',
    'q-6-5': '{Messe_Karfr}',
    // Hinweise zum Ostertag (nur im Druck) zwischen Osternacht und Tagesmesse, nummeriert
    'o-1-0': () => `{Messe_ONacht}^o1^bx^h${renderNotes(EASTER_DAY_NOTES, 'print', { heading: 'Hinweise^o+ zum Ostertag^0o+' })}^0o1{Messe_OTag}`,
    'o-7-0': 'w^tMs eig, Gl,°Cr, Oster- oder HifPräf, FSS:°^<MB°542 oder°544, Entlassungsruf:°^<MB°531',
    pentecostMonday: '{Messe_PfMo}',
    trinity: 'w^t^fMs eig^n (^<MB°250), Gl,°Cr, eig°Präf, FSS:°^<MB°552 – LL°und°Ev:°{ML_Dreif}^l^oe^f2.°Vp°vom°H^n°–°^f2.°Kp°vom°So^n',
    corpusChristi: 'w^t^fMs eig^n (^<MB°255), Gl, n.B. Sequenz, Cr, EuchPräf°II, FSS:°^<MB°540 oder ²1030 bzw. ^<MBErg¹°28 – LL°und°Ev:°{ML_Fronl}^l^oe^f2.°Vp°vom°H^n°–°^f2.°Kp°vom°So^n',
    sacredHeart: 'w^t^fMs eig^n (^<MB°257), Gl,°Cr, eig°Präf, FSS:°^<MB°552 – ^wLL°und°Ev:°{ML_HerzJ}^0w^l^oe^f2.°Vp°vom°H^n – ^f2.°Kp°vom°So^n',
    // fällt ein gebotener Gedenktag auf den Tag (Irenäus 28.6., Antonius 13.6.): „Oder“ mit dessen Messe
    immaculateHeart: (frame, options = {}) => {
        const mmdd = frame.date.slice(5);
        const saint = saints[mmdd];
        const base = 'w^t^fMs vom Ged^n (^<MB°679f), ^feig°Ev^n°(^<ML°V°689f/ᴺ706f), MarPräf';
        if (frame.celebration.rankDate !== 2 || !saint?.header) return base;
        const detail = saint.officeDetail ?? memorialDetail(mmdd, options.calendar);
        return `${base}^l^oe^kOder:^0k^p^oe${saint.header.trimEnd()}^p${withColor(saintMass(mmdd, frame), saintColor(mmdd, frame, options))} – Off°vom°Ged${detail ? `,°${detail}` : ''}`;
    },
    baptism: 'w^t^fMs eig^n (^<MB°72/²70), Gl,°Cr, eig°Präf, FSS:°^<MB°548^_553 – ^wLL°und°Ev:°{ML_Tauf}^0w',
};

/** Messe vom Kirchenjahr (Kj_Messe) */
function churchYearMass(frame, options) {
    const info = frame.liturgicalInfo;
    const key = churchYearKey(frame);
    const rule = CHURCH_YEAR_RULES[key];
    if (rule) return typeof rule === 'function' ? rule(frame, options) : rule;
    if (churchYearMasses[key] !== undefined) return churchYearMasses[key];
    const { season, week, dayOfWeek } = info;
    // Wochentage im Jahreskreis: Messe nach Wahl
    if (weekdayChoices[key] !== undefined) return `${massColor(frame, options)}^t^fMs^n nach Wahl, ^wz.B.:°${weekdayChoices[key]}^0w`;
    if (dayOfWeek === 0 && season === 'j') {
        const mmdd = frame.date.slice(5);
        return 'g^t^fMs eig^n, Gl,°Cr, SoPräf, FSS' + (mmdd >= '01-18' && mmdd <= '01-25' ? CHRISTIAN_UNITY : '');
    }
    if (dayOfWeek === 0 && season === 'o') return 'w^t^fMs eig^n, Gl,°Cr, OsterPräf, FSS:°^<MB°542, Entlassungsruf:°^<MB°531';
    if (season === 'q' && week === 6 && dayOfWeek <= 3) {
        return 'v^t^fMs eig^n, LeidPräf II oder KreuzPräf' + (dayOfWeek === chrismMassDay(Number(frame.date.slice(0, 4))) ? '{Chrisam_Messe}' : '');
    }
    if (season === 'q') return week === 5 ? 'v^t^fMs eig^n, LeidPräf°I°oder°KreuzPräf' : 'v^t^fMs eig^n, FastPräf';
    if (season === 'a' || season === 'o') return weekdayMass(frame, options);
    return '';
}

/** Messe einer Feier des Heiligenkalenders (Kal Messe) */
export const saintMass = (mmdd, frame) => (CALENDAR_RULES[mmdd] ? CALENDAR_RULES[mmdd](frame) : calendarMasses[mmdd]?.mass ?? '');

/** Messe der Feier des Datums */
function celebrationMass(frame, options) {
    // bei Verlegung die Feier des ursprünglichen Datums
    let text = withColor(saintMass(getCelebratedSaint(frame), frame), massColor(frame, options));
    // gebotene Gedenktage in der Osterzeit: Präfation der Zeit
    if (frame.celebration.rankDate === 2 && frame.liturgicalInfo.season === 'o' && !text.includes('Präf')) text += seasonPreface(frame);
    return text;
}

const onSunday = (frame, text) => (frame.liturgicalInfo.dayOfWeek === 0 ? text : '');
const octaveVespers = (frame) => (frame.liturgicalInfo.dayOfWeek === 6 ? '' : `^l^fVp von der WeihnOktav^n (${dayText(frame)}) – ^f1.°oder°2.°Kp°vom°So^n`);

/** Messen der Feiern des Datums, die aus Regeln folgen (Kal Messe, Formeln) */
const CALENDAR_RULES = {
    '02-02': (f) => `w^t^fMs eig^n, Gl,${onSunday(f, '°Cr,')} eig°Präf, in°den Hg°I^_III eig°Einschub, FSS:°^<MB°548/I`,
    '02-04': () => 'w^t^fMs eig^n, Gl, Präf°Ht, FSS:°^<MB°560{Ms_02_04}',
    '02-14': (f) => 'w      ^wᴰ^0w^t^fMs vom Fest^n, Gl, ^fFürbitten für Europa^n, Präf°Ht°oder°Hll, FSS:°^<MB°560^p^t^kOder:^0k^l'
        + (f.liturgicalInfo.season === 'q'
            ? `^fVom Wochentag${f.liturgicalInfo.week === 0 ? ' nach Aschermittwoch^n' : '^n – 1. Woche der Fastenzeit'}^lmit Komm des ^fhl. Valentin^n, Bi, Märt (^<FD){Dir_Komm}^pv^t^fMs vom Wt^n, Tg vom Tag oder aus dem Com Märt Nr.°6, FastPräf`
            : '^fHl. Valentin^n, Bi, Märt (^<FD), ^fGed^n^pr^t^fMs vom Hl^n (Com Märt Nr. 6), Präf Märt{Ms_02_14}'),
    '03-19': (f) => `w^t^fMs eig^n${f.celebration.transfer ? ' (^<MB°646)' : ''}, Gl,°Cr, Präf hl. Josef, n.B.°Hg°I, FSS:°^<MB°560`,
    '03-25': (f) => `w^t^fMs eig^n${f.celebration.transfer ? ' (^<MB°649)' : ''}, Gl,°Cr (Kniebeugung bei den Worten „Et°incarnatus est°…“ bzw. „hat°Fleisch angenommen°…“ bzw. „empfangen durch den Hl.°Geist°…“), eig°Präf, in°den Hg°I^_III eig°Einschub, FSS:°^<MB°554`,
    '04-07': () => 'w^t^fMs vom Hl^n',
    '04-11': () => 'r^t^fMs vom Hl^n',
    '04-27': () => 'w^t^fMs vom Hl^n',
    '05-02': () => 'w^t^fMs vom Hl^n',
    '05-26': () => 'w^t^fMs vom Hl^n',
    '06-01': () => 'r^t^fMs vom Hl^n',
    '06-03': () => 'r^t^fMs von den Hll^n',
    '06-05': () => 'r^t^fMs eig^n, Gl,°Cr,°eig°Präf, eig°FSS{Ms_06_05}',
    '06-13': () => 'w^t^fMs vom Hl^n',
    '06-21': () => 'w^t^fMs vom Hl^n',
    '07-22': () => 'w^t^fMs eig^n, Gl, ^feig°Präf^n, FSS:°^<MB°560{Ms_07_22}',
    '08-06': (f) => `w^t^fMs eig^n, Gl,${onSunday(f, '°Cr,')} eig°Präf, FSS:°^<MB°548/I`,
    '08-09': () => 'r^t^fMs eig^n, Gl, ^fFürbitten für Europa^n, Präf°Ord°oder°Hll, FSS:°^<MB°560{Ms_08_09}',
    '08-14': () => 'w^t^fMs aus dem Com Kirchweihe B^n (^<MB°882), Gl,°eig°Präf, FSS:°MB°562{Ms_08_14}',
    '08-17': () => 'r^t^fMs vom Hl^n',
    '09-14': (f) => `r^t^fMs eig^n, Gl,${onSunday(f, '°Cr,')} eig°Präf oder LeidPräf I, FSS:°^<MB°540 oder 548/I oder 566`,
    '09-20': () => 'r^t^fMs von den Hll^n',
    '09-23': () => 'w^t^fMs vom Hl^n',
    '09-28': () => 'w^t^fMs eig^n, Gl, Präf°Jgfr, FSS:°^<MB°560{Ms_09_28li}',
    '11-02': (f) => `v/s^t^f3 Ms nach Wahl eig^n (^<MB°826–829), ${onSunday(f, '^fkein Gl, aber°Cr^n, ')}Präf von den Verstorbenen, FSS:°^<MB°564{Ms_11_02}`,
    '11-09': (f) => `w^t^fMs aus dem Com Kirchweihe 2B^n (^<MB°882), Gl,${onSunday(f, '°Cr,')}°eig°Präf, FSS:°^<MB°562`,
    '11-10': () => 'w^t^fMs vom Hl^n',
    '11-19': () => 'w^t^fMs eig^n (MB 844/²846 ^fmit Gl^n), eig°Präf, FSS:°^<MB°560{Ms_11_19}',
    '11-24': () => 'r^t^fMs von den Hll^n ',
    '12-16': () => 'w^t^fMs eig^n, Gl, Präf Ht, FSS:°^<MB°560{Ms_12_16}',
    '12-25': () => '{Weihn_Messe}',
    '12-26': (f) => 'r^t^fMs eig^n, Gl,°Cr, ^fFürbitten für die verfolgten Christen^n, WeihnPräf°(bes.°III), n.B.°Hg°I, in°den Hg°I^_III eig°Einschub wie Weihnachten, FSS:°^<MB°560°oder°534' + octaveVespers(f),
    '12-27': (f) => 'w^t^fMs eig^n, Gl, WeihnPräf (bes. I oder III), n.B.°Hg°I, in°den Hg°I^_III eig°Einschub wie Weihnachten, FSS:°^<MB°558 oder 534' + octaveVespers(f),
    '12-28': (f) => 'r^t^fMs eig^n, Gl, ^fFürbitten für die ungeborenen Kinder^n, WeihnPräf°(bes.°III), in°den Hg°I^_III eig°Einschub wie Weihnachten, FSS:°^<MB°534' + octaveVespers(f),
};

// Kasten mit Messbuch und Lektionar (Blatt Anhang) nach „ – Off vom Ged“
const BOX_AFTER_OFFICE = { '04-27': '{Ms_04_27}', '08-17': '{Ms_08_17}', '09-20': '{Ms_09_20}', '09-23': '{Ms_09_23}', '11-24': '{Ms_11_24}' };

/** Tage vom 29. bis 31.12. und im Januar bis zur Taufe des Herrn: Messe nach dem Datum */
function datedWeekdayMass(frame) {
    const mmdd = frame.date.slice(5);
    const { dayOfWeek } = frame.liturgicalInfo;
    if (mmdd === '12-29' || mmdd === '12-30') {
        return `w^t^fMs vom Tag^n, Gl, ${mmdd === '12-29' ? 'Tg°vom Tag oder vom Hl, ' : ''}WeihnPräf, in°den Hg°I^_III eig°Einschub wie Weihnachten${dayOfWeek === 6 ? '' : ' – ^f1.°oder°2.°Kp°vom°So^n'}`;
    }
    return null;
}

/** Rang des Tages: Feier des Datums oder Tag des Kirchenjahres */
const effectiveRank = (frame) => (getCelebratedSaint(frame) ? frame.celebration.rankDate : frame.liturgicalInfo.rank_wt);
// Hochfest: Feier des Datums im Rang eines Hochfestes oder Hochfest des Kirchenjahres; die
// Sonntage im Advent, in der Fasten- und Osterzeit haben zwar denselben Rang, sind aber keine Hochfeste
const isSolemnity = (frame) => {
    if (getCelebratedSaint(frame)) return frame.celebration.rankDate >= 5;
    const info = frame.liturgicalInfo;
    return info.rank_wt >= 5 && (info.dayOfWeek !== 0 || !!info.aroundPentecost || !!info.aroundEpiphany || info.swdCombined === 'o-8-0');
};
// Hochfeste ohne Erste Vesper bzw. mit höherem Rang als jeder Sonntag (Weihnachten, Triduum)
const NO_COMPETING_VESPERS = ['q-6-4', 'q-6-5', 'q-6-6', 'o-1-0'];

/**
 * Folgen zwei Hochfeste (bzw. ein Sonntag im Advent, in der Fasten- oder Osterzeit und ein
 * Hochfest) aufeinander, steht beim ersten „2. Vp vom So“ bzw. „2. Vp vom H“: Nur dann könnte
 * unklar sein, ob die 1. Vesper des folgenden Hochfestes zu feiern ist.
 */
function secondVespers(frame) {
    // innerhalb der Osteroktav: jeder Tag hat den Rang eines Hochfestes, ohne 1. Vesper des folgenden
    if (/^o-1-[1-6]$/.test(frame.liturgicalInfo.swdCombined)) return '';
    const tomorrow = getDayFrame(addDays(frame.date, 1));
    if (effectiveRank(frame) < 5 || !isSolemnity(tomorrow)) return '';
    if (NO_COMPETING_VESPERS.includes(tomorrow.liturgicalInfo.swdCombined) || tomorrow.date.endsWith('-12-25')) return '';
    // Tage der Osteroktav und Karwoche sind keine Hochfeste mit eigener 1. Vesper
    if (/^(o-1|q-6)-[1-6]$/.test(tomorrow.liturgicalInfo.swdCombined) && !getCelebratedSaint(tomorrow)) return '';
    return frame.liturgicalInfo.dayOfWeek === 0 && !getCelebratedSaint(frame)
        ? '^l^oe^f2.°Vp°vom°So – 2.°Kp°vom°So^n'
        : '^l^oe^f2.°Vp°vom°H^n°–°^f2.°Kp°vom°So^n';
}

/**
 * Messe des Tages (Res_Messe), ohne Messe_Ergänzung
 * @param {object} frame    Tagesgerüst aus getDayFrame
 * @param {object} options  { calendar }: calendar.json (für office.js)
 */
export function getMassLine(frame, options = {}) {
    const info = frame.liturgicalInfo;
    const mmdd = frame.date.slice(5);
    let text;
    if (churchYearKey(frame) === 'holyFamily') {
        text = churchYearMass(frame, options);
    } else if (getCelebratedSaint(frame)) {
        text = celebrationMass(frame, options);
    } else if (info.dayOfWeek !== 0 && (datedWeekdayMass(frame) !== null)) {
        text = datedWeekdayMass(frame);
    } else if (info.dayOfWeek !== 0 && calendarMasses[mmdd]?.mass && ((mmdd >= '12-10' && mmdd <= '12-31') || mmdd <= '01-12')
        && !frame.liturgicalInfo.aroundEpiphany) {
        // Wochentage vom 17. bis 31.12. (Messe nach dem Datum) und Kal-Einträge im Advent
        text = calendarMasses[mmdd].mass;
    } else if (info.dayOfWeek !== 0 && ['a', 'o'].includes(info.season) && alternativesKind(frame) === 'alternatives'
        && (calendarMasses[mmdd]?.option || calendarMasses[mmdd]?.addition)) {
        text = weekdayMass(frame, options);
    } else if (alternativesKind(frame) === 'commemoration' && calendarMasses[mmdd]?.option) {
        text = commemorationMass(frame);
    } else if (info.dayOfWeek !== 0 && info.season === 'w' && mmdd < '02-01') {
        text = weekdayMass(frame, options);
    } else {
        text = churchYearMass(frame, options);
    }
    if (!text.includes('2.°Vp')) text += secondVespers(frame);
    const office = getOfficeParts(frame, options);
    return resolveReferences(text + (office.withMass ? ` – ${office.withMass}` : '') + (BOX_AFTER_OFFICE[getCelebratedSaint(frame)] ?? '') + getVotiveAfterMass(frame), frame);
}

/** Ergänzung zur Messe nach der Stellung im Monat (Monat_Messe_Ergänzung, Kombi AE) */
export function getMassAddition(frame) {
    const { ordinal, ordinalLast } = frame.liturgicalInfo.date;
    const text = (monthDays[ordinal]?.massAddition ?? '') + (monthDays[ordinalLast]?.massAddition ?? '');
    return resolveReferences(text, frame);
}
