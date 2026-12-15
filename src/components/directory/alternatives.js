// Direktorium-Generator, Baustein 5: Alternativen (alternatives)
//
// Die wählbaren Feiern eines Tages („Oder hl. …“), in der Fastenzeit die Kommemoration
// („n. B. Komm des hl. …“). Entspricht Res_Ergänzung im Blatt Kal bzw. Spalte AA im Blatt Kombi
// von Direktorium.xlsm. Welche Angabe gilt, hängt vom Rang des Tages im Kirchenjahr ab
// (Excel: Kj_Rang):
//   - Sonntage, Hochfeste und Feste des Kirchenjahres (rank_wt ab 3), Pfingstmontag und Herz Mariä
//     (Excel H/F/G): keine Alternativen aus dem Kalender
//   - Wochentage der Fastenzeit (rank_wt 2, Excel Q): Kommemoration
//   - sonst: die nichtgebotenen Gedenktage des Datums
// Dazu kommen die Votivmessen „Maria, Mutter der Kirche“ (Blatt MutterdKirche), die Votivmessen an
// Priesterdonnerstag, Herz-Jesu-Freitag und Herz-Mariä-Samstag (Blatt HerzJesu), die Bittmesse und
// Maria am Samstag (in Excel behelfsweise am Anfang der Messe).

import { getDayFrame, daySources } from './dayFrame.js';
import { hasMarianMemorial } from '../dataHandlers/CelebrationRules.js';
import { optionalMemorials } from './data/optionalMemorials.js';
import { references } from './data/references.js';
import { lectionaryYear } from './office.js';
import { getCelebratedSaint } from './header.js';
import { localCelebrationOn } from './data/localCelebrations.js';
import { missalBox } from './missalBox.js';
import { dayMargin } from './outputText.js';

/** Welche Angabe aus dem Kalender gilt: 'alternatives', 'commemoration' oder null */
export function alternativesKind(frame) {
    const { rank_wt, season, dayOfWeek, aroundPentecost } = frame.liturgicalInfo;
    if (dayOfWeek === 0 || rank_wt >= 3 || [61, 66].includes(aroundPentecost)) return null;
    // verlegtes Hochfest verdrängt die nichtgebotenen Gedenktage des Tages
    if (frame.celebration.transfer && frame.celebration.branch === 'oblig') return null;
    if (season === 'q' && rank_wt === 2) return 'commemoration';
    return 'alternatives';
}

/**
 * Lesejahr der Sonntage (A, B, C; Excel Lj_So); das Kirchenjahr beginnt mit dem 1. Advent
 */
export function sundayCycle(frame) {
    const { season } = frame.liturgicalInfo;
    const month = Number(frame.date.slice(5, 7));
    const year = Number(frame.date.slice(0, 4)) + ((month === 12 && season !== 'j') || (month === 11 && season === 'a') ? 1 : 0);
    return 'ABC'[(year - 1) % 3];
}

/**
 * Platzhalter auflösen: Verweise (data/references.js; { I, II } nach dem Jahr des Lektionars
 * zum Stundenbuch, { A, B, C } nach dem Lesejahr der Sonntage), auch innerhalb der Verweise.
 * Noch nicht erfasste Angaben (z. B. {Ms_…}, Kasten aus dem Blatt Anhang) bleiben stehen.
 */
export function resolveReferences(text, frame) {
    return text.replace(/\{([\wÄÖÜäöüß]+)\}/g, (all, name) => {
        if (name === 'Lj_So') return sundayCycle(frame);
        // Marginalie mit dem Tag im Monat (Prüfstelle für die Endredaktion)
        if (name === 'Marg_Tag') return dayMargin(frame);
        // Kasten mit Messbuch, Lektionar und Perikopen (missalBox.js)
        if (name.startsWith('Ms_')) {
            const box = missalBox(name.slice(3), frame);
            return box === undefined ? all : resolveReferences(box, frame);
        }
        const ref = references[name];
        if (ref === undefined) return all;
        const value = typeof ref !== 'object' ? ref : 'A' in ref ? ref[sundayCycle(frame)] : ref[lectionaryYear(frame)];
        return resolveReferences(value, frame);
    });
}

/** Rang der Feier, die an diesem Tag gilt (0: Tag des Kirchenjahres) */
const celebratedRank = (frame) => (getCelebratedSaint(frame) ? frame.celebration.rankDate : 0);

/**
 * Sind Votivmessen erlaubt? (Hinweis Dir_Votiv)
 * - 'no': Tage des Kirchenjahres ab rank_wt 2 (Fastenzeit, 17.–31.12., Oktaven, Hochfeste),
 *   Feste und Hochfeste des Datums, Pfingstmontag, Herz Mariä und die Hochfeste nach Pfingsten
 * - 'conditional' („ggf.“, „nur bedingt erlaubt“): gebotene Gedenktage, Wochentage des Advents,
 *   der Weihnachtszeit und der Osterzeit
 * Gilt eine Feier nur in bestimmten Kirchen (localCelebrations.js), betrifft das nur deren
 * Eintrag; für den gewöhnlichen Tag gilt die Regel wie sonst.
 * - 'yes'
 */
export function votiveMassPermission(frame) {
    const { rank_wt, season } = frame.liturgicalInfo;
    const rank = celebratedRank(frame);
    if (rank_wt >= 2 || rank >= 3 || frame.celebration.branch === 'aroundPentecost') return 'no';
    if (rank === 2 || ['a', 'w', 'o'].includes(season)) return 'conditional';
    return 'yes';
}

/**
 * Ist der Gebetstag um den ersten Freitag in der Feier des Tages enthalten? (Blatt HerzJesu)
 * - Priesterdonnerstag am Gründonnerstag
 * - Herz-Jesu-Freitag am Karfreitag oder am Herz-Jesu-Fest
 * - Herz-Mariä-Samstag am Gedenktag des Unbefleckten Herzens Mariä (wenn nicht am 5.6. von
 *   Bonifatius verdrängt) und am Rosenkranzfest (7.10.): die beiden Mariengedenktage, die in den
 *   ersten acht Tagen eines Monats liegen und mit dem Herz-Mariä-Samstag zusammenfallen können
 * @returns {string|null} Hinweis (SC_Hinweise) oder null
 */
export function firstFridayExemption(frame) {
    const { aroundFirstFriday, swdCombined, aroundPentecost } = frame.liturgicalInfo;
    const mmdd = frame.date.slice(5);
    if (aroundFirstFriday === 4 && swdCombined === 'q-6-4') return 'Der Priesterdonnerstag ist in der Feier des Gründonnerstags enthalten.';
    if (aroundFirstFriday === 5 && swdCombined === 'q-6-5') return 'Der Herz^-Jesu^-Freitag ist in der Feier des Karfreitags enthalten.';
    if (aroundFirstFriday === 5 && aroundPentecost === 65) return 'Der Herz^-Jesu^-Freitag ist in der Feier des Herz^-Jesu^-Festes enthalten.';
    if (aroundFirstFriday === 6 && ((aroundPentecost === 66 && mmdd !== '06-05') || mmdd === '10-07')) {
        return 'Wegen des Mariengedenktages erübrigt sich die Wahl der Votivmesse.';
    }
    return null;
}

const VOTIVE_FIRST_FRIDAY = {
    // Priesterdonnerstag
    4: (ggf) => `^pw^tOder ${ggf}^fMs um Priesterberufe^n ^w(^<MB°1035f/²1057),^l^oeL°und°Ev vom°Tag oder aus°den°AuswL^0w`,
    // Herz-Jesu-Freitag
    5: (ggf) => `^pw^tOder ${ggf}^fVotivmesse vom ${ggf ? 'hl.' : 'heiligsten'} Herzen Jesu^n^l^oe^w(^<MB°1100f/²1132f oder 257ff), Herz^-Jesu^-Präf,^l^oeL°und°Ev°vom°Tag oder aus°den°AuswL^0w`,
    // Herz-Mariä-Samstag
    6: (ggf) => `^pw^tOder ${ggf}^fVotivmesse vom Unbefleckten Herzen Mariä^n, ^w^<MBm°und°^<MLm°Nr.°28,°eig°Präf^0w`,
};

/**
 * Votivmesse an Priesterdonnerstag, Herz-Jesu-Freitag, Herz-Mariä-Samstag (SC_Titel).
 * An gebotenen Gedenktagen steht sie nicht bei den Alternativen, sondern nach der Messzeile
 * („Ms vom Hl – Off vom Ged“, dann „Oder ggf. Votivmesse …“): getVotiveAfterMass.
 */
function firstFridayVotive(frame) {
    const make = VOTIVE_FIRST_FRIDAY[frame.liturgicalInfo.aroundFirstFriday];
    const permission = votiveMassPermission(frame);
    if (!make || permission === 'no' || firstFridayExemption(frame)) return '';
    return make(permission === 'conditional' ? 'ggf.°' : '', frame);
}

const PERMISSION_TEXT = { yes: 'erlaubt', conditional: 'nur bedingt erlaubt{Dir_Votiv}', no: 'nicht erlaubt' };

/**
 * Hinweis zu den Gebetstagen um den ersten Freitag (SC_Hinweise, Baustein notes).
 * Fällt das Allg. Kirchweihfest (5.11.) auf einen Do/Fr/Sa, gilt die Erlaubnis nur dort, wo nicht
 * das Hochfest der Kirchweihe begangen wird.
 * Thema und Intention des Priesterdonnerstags (PrDo_Leitwort, PrDo_Intention) sind
 * Jahresdaten; sie werden mit dem Baustein notes ergänzt (options.priestThursday).
 */
export function firstFridayNote(frame, options = {}) {
    const day = frame.liturgicalInfo.aroundFirstFriday;
    if (!day) return [];
    const exemption = firstFridayExemption(frame);
    const permission = votiveMassPermission(frame);
    const kirchweihe = frame.date.endsWith('-11-05') && localCelebrationOn(frame.date)?.id === 'kirchweihe';
    const allowed = kirchweihe
        ? `Wo nicht das Hochfest der Kirchweihe begangen wird, ist die Votivmesse ${PERMISSION_TEXT[permission]}`
        : `Die Votivmesse ist ${PERMISSION_TEXT[permission]}`;
    let text;
    if (day === 4) {
        const { theme, intention } = options.priestThursday?.(frame.date) ?? {};
        text = `^fZum Priesterdonnerstag (monatl. Gebetstag für geistliche Berufe):^n ${exemption ?? `${allowed}.`}`
            + ' – Fürbitte(n) um Priesterberufungen.'
            + (theme ? ` – Thema: ${theme}.` : '') + (intention ? ` Intention: ${intention}.` : '');
    } else if (day === 5) {
        text = exemption ?? `^fZum°Herz^-Jesu^-Fr:^n ${allowed}${permission !== 'no' && frame.liturgicalInfo.season !== 'j' ? ', dann mit Herz^-Jesu^-Präfation.' : '.'}`;
    } else {
        text = `^fZum Herz^-Mariä^-Sa:^n ${exemption ?? `${allowed}.`}`;
    }
    return [resolveReferences(text, frame)];
}

const MDK_SEE_NOTE = (tuesday) => `^be^o-^w(vgl. den Hinweis zum ${tuesday ? 'heutigen Dienstag' : 'Dienstag dieser Woche'})^0w^0o-^o+MB°²1141ff oder MBm und MLm Nrr.°25–27^oeL: Gen 3,9–15.20 oder Apg 1,12–14^oeAPs:°Ps°87,1b–\uFEFF3+5.6–\uFEFF7°(R:°3)^oeEv:°Joh°19,25–34^oe(ML°IV°403°od.°657/vgl.°314/663,°Nr.°5/vgl.°673 bzw.°ᴺ403°od.°671/vgl.°316/674,°Nr.°5/683)^h^0o+`;

/**
 * Votivmesse „Maria, Mutter der Kirche“ (Blatt MutterdKirche): In Deutschland wird am
 * Pfingstmontag nur in der Messe der Pfingstmontag gefeiert; der gesamtkirchliche gebotene
 * Gedenktag kann in der Woche danach mit der Votivmesse nachgeholt werden (das Stundengebet
 * betrifft das nicht). Ausgeschlossen an Festen und Hochfesten; an einem gebotenen Gedenktag
 * „ggf.“ (wie die Votivmessen um den ersten Freitag oder die Bittmesse, nach der Messzeile).
 * Nicht am 24.5. (Maria, Hilfe der Christen).
 * @returns {0|1|2|null}  null: nicht in der Woche nach Pfingsten; 0: nicht möglich;
 *   1: „ggf.“; 2: frei
 */
export function motherOfChurchPermission(frame) {
    const { dayOfWeek } = frame.liturgicalInfo;
    if (dayOfWeek < 2 || !getMonday(frame)) return null;
    const rank = celebratedRank(frame);
    if (rank >= 3 || frame.date.endsWith('-05-24')) return 0;
    return rank === 2 ? 1 : 2;
}

const motherOfChurchVotive = (frame, ggf) => `^pw^tOder ${ggf ? 'ggf. ' : ''}^fVotivmesse Maria, Mutter der Kirche^n${MDK_SEE_NOTE(frame.liturgicalInfo.dayOfWeek === 2)}`;

/** Ist der Montag dieser Woche der Pfingstmontag? */
function getMonday(frame) {
    const d = new Date(`${frame.date}T00:00:00Z`);
    d.setUTCDate(d.getUTCDate() - (frame.liturgicalInfo.dayOfWeek - 1));
    return getDayFrame(d.toISOString().slice(0, 10)).liturgicalInfo.aroundPentecost === 61;
}

/**
 * Alternativen des Tages (Res_Ergänzung)
 * @param {object} frame  Tagesgerüst aus getDayFrame
 * @returns {string[]}  Teile in der Reihenfolge von Excel: Kalender, Mutter der Kirche,
 *   Gebetstage um den ersten Freitag
 */
export function getAlternatives(frame, options = {}) {
    const kind = alternativesKind(frame);
    const entry = optionalMemorials[frame.date.slice(5)];
    const calendarPart = kind && entry?.[kind] ? resolveReferences(entry[kind], frame) : '';
    const votive = celebratedRank(frame) === 2 ? '' : firstFridayVotive(frame);
    return [calendarPart, motherOfChurchPermission(frame) === 2 ? motherOfChurchVotive(frame, false) : '', votive, rogationMass(frame), marianSaturday(frame, options)];
}

/**
 * Kommemoration in der Weihnachtsoktav (29. und 31.12., nicht am Sonntag = Fest der Heiligen
 * Familie): eigene Zeile nach dem Titel (in Excel im Titel, Res_Titel)
 * @param {object} frame  Tagesgerüst
 * @returns {string}
 */
export function getOctaveCommemoration(frame) {
    const text = optionalMemorials[frame.date.slice(5)]?.octave;
    return text && frame.liturgicalInfo.dayOfWeek !== 0 ? resolveReferences(text, frame) : '';
}

/** Bitttage: Montag bis Mittwoch vor Christi Himmelfahrt (Excel Kj_Rang B) */
export const isRogationDay = ({ season, week, dayOfWeek }) => season === 'o' && week === 6 && dayOfWeek >= 1 && dayOfWeek <= 3;

const ROGATION_MASS = (ggf) => `^pv^tOder ${ggf}^fBittmesse^n`;

/**
 * Bittmesse an den Bitttagen (Messe in besonderen Anliegen, wie die Votivmessen um den ersten
 * Freitag): von einer Feier ab gebotenem Gedenktag ausgeschlossen; am gebotenen Gedenktag bei
 * besonderer pastoraler Dringlichkeit „ggf.“ erlaubt (dann nach der Messzeile, s.
 * getVotiveAfterMass; Präzisierung gegenüber Excel). Sonst steht sie an jedem Bitttag als eigene
 * Alternative. In Excel stand die Zeile am Anfang der Messe (Kal Messe), wenn auch ein nichtgebotener
 * Gedenktag wählbar ist, sonst am Ende des Titels (Kombi U, in ^o> … ^0o>).
 */
function rogationMass(frame) {
    if (!isRogationDay(frame.liturgicalInfo) || celebratedRank(frame) >= 2) return '';
    return ROGATION_MASS('');
}

/**
 * Maria am Samstag (Kj, Zelle R167; in Excel am Anfang der Messe): an Samstagen im Jahreskreis,
 * wenn keine Feier ab gebotenem Gedenktag gilt und keine andere Marienfeier des Datums wählbar ist
 * (CelebrationRules: classifyDay → marianSaturday, hasMarianMemorial). Auch am Samstag vor
 * Dreifaltigkeit (in Excel fehlte er, weil die Tage nach Pfingsten dort als o-8/o-9 geführt waren).
 * Die Marienfeier wird hier noch einmal geprüft, falls das Tagesgerüst ohne calendar erstellt wurde.
 */
export function isMarianSaturday(frame, options = {}) {
    return !!frame.celebration.marianSaturday && !hasMarianMemorial(daySources(frame.date, options));
}
const SATURDAY_OF_MARY = '^pw^tOder ^fhl. Maria am Samstag^n, ^fGed^n^l^oe^w^fMs^n: Com Maria, MarPräf, oder nach Wahl aus MBm –^l^oe^fL u. Ev^n vom Tag oder aus den AuswL bzw. aus MLm^0w';
const marianSaturday = (frame, options) => (isMarianSaturday(frame, options) ? SATURDAY_OF_MARY : '');

/** Votivmesse bzw. Bittmesse nach der Messzeile (an gebotenen Gedenktagen, s. firstFridayVotive, rogationMass) */
export const getVotiveAfterMass = (frame) => (celebratedRank(frame) === 2
    ? (motherOfChurchPermission(frame) === 1 ? motherOfChurchVotive(frame, true) : '') + firstFridayVotive(frame) + (isRogationDay(frame.liturgicalInfo) ? ROGATION_MASS('ggf.°') : '')
    : '');
