// Direktorium-Generator, Baustein 9: Hinweise (notes)
//
// Entspricht den Spalten F–M im Blatt Kombi von Direktorium.xlsm (Q = TEXTVERKETTEN(F:M),
// Überschrift P = Hinweis(Q)). Die Hinweise stehen vor dem Tag, zu dem sie gehören, und sind
// deshalb mit „morgen“ formuliert.
//
// Hinweise stehen immer in Arrays, je Hinweis ein Eintrag (in den Daten wie hier); jede Funktion
// liefert ein Array, die Arrays der Quellen werden je Tag aneinandergefügt (noteItems löst dabei
// verschachtelte Arrays auf und übergeht leere Einträge). Die Ausgabe (renderNotes) nummeriert
// sie: ein Hinweis „Hinweis:“ in derselben Zeile, mehrere „Hinweise:“ und „1.“, „2.“ … (früher
// Sequenzfelder ^s/^ö der Word-Makros). Innerhalb eines Hinweises trennt ^h weitere Absätze
// ohne eigene Nummer (z. B. Aufzählungen „–°…“). Text bleiben nur Bausteine, aus denen der Code
// einen Hinweis zusammensetzt (z. B. CY.SACRED_HEART). Einträge außer Text:
//   { text, only: 'ics' }  Hinweis nur in der ICS (Excel ^o+ … ^0o+)
//   { raw }                Steuertext ohne Nummer, unverändert ausgegeben (z. B. ^!…^0! für die
//                          Schlussredaktion des Drucks, ICS-Block ^o2)
//
// Quellen in der Reihenfolge der Spalten:
//   F  churchYear   Hinweise zum Tag des Kirchenjahres (Kj_Hinweise), Texte in
//                   data/churchYearNotes.js
//   G  month        Hinweise nach der Stellung im Monat (Monat_Hinweise), Texte in
//                   data/monthNotes.js
//   H  sundayCancelled  „Die Liturgie zum N. Sonntag im Jkr. entfällt …“ (Kj_entfällt)
//   I  saintsCancelled  „Der Gedenktag … entfällt in diesem Jahr“ (Kal_entfällt)
//   J  saint        Hinweise zum Datum des Heiligenkalenders (Kal_Hinweise), mit Verlegungen,
//                   Freitagsopfer, Märtyrer-Gedenktagen in der Osterzeit, Bonifatiusfest,
//                   Priestertag; Sonderfälle (localCelebrations.js) an Wochentagen
//   (F) local       Sonderfälle am Sonntag (Excel: Kj_Hinweise, z. B. Kirchweihsonntag)
//   K  ordinations  Weihen im Dom zu Fulda (Blatt Bistum), Daten in data/yearData.js
//   L  firstFriday  Priesterdonnerstag, Herz-Jesu-Freitag, Herz-Mariä-Samstag (SC_Hinweise)
//   M  jubilees     Jubiläen (Blatt Jubiläen), Daten in data/jubilees.js

import { churchYearKey, getCelebratedSaint } from './header.js';
import { alternativesKind, firstFridayNote, motherOfChurchPermission, resolveReferences, sundayCycle } from './alternatives.js';
import { bonifatiusFestDate } from './headerAdditions.js';
import { getDayFrame } from './dayFrame.js';
import { cancellations } from './data/cancellations.js';
import { saintNotes, holyFamilyNotes } from './data/saintNotes.js';
import * as CY from './data/churchYearNotes.js';
import { monthNotes } from './data/monthNotes.js';
import { localCelebrationOn } from './data/localCelebrations.js';
import { priestThursday, unityWeeks, priestDays, chrismMassDay, easterNightDarkness, vocationsMottos, worldDayOfPrayerMottos, christianJewishMottos, ordinations } from './data/yearData.js';
import { hasVigil, vigilDayNotes } from './vigil.js';
import { jubilees } from './data/jubilees.js';
import { EASTER_DAY_NOTES } from './data/references.js';

const MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
const WEEKDAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
const toUtc = (iso) => new Date(`${iso}T00:00:00Z`);
const toIso = (d) => d.toISOString().slice(0, 10);
const addDays = (iso, n) => toIso(new Date(toUtc(iso).getTime() + n * 86400000));
const dowOf = (iso) => toUtc(iso).getUTCDay();
/** „T. MMMM“; sep: Zeichen zwischen Tag und Monat (z. B. ° für ein geschütztes Leerzeichen) */
const dayMonth = (iso, sep = ' ') => `${Number(iso.slice(8, 10))}.${sep}${MONTHS[Number(iso.slice(5, 7)) - 1]}`;
const sundayOnOrAfter = (iso) => addDays(iso, (7 - dowOf(iso)) % 7);

/**
 * H – Sonntag im Jahreskreis, der von einer Feier verdrängt wird (Kj_entfällt): von einem Fest
 * oder Hochfest des Kalenders (bei Allerseelen nur die Messfeier; das Stundengebet ist vom
 * Sonntag) oder vom Dreifaltigkeitssonntag.
 */
function sundayCancelled(frame) {
    const info = frame.liturgicalInfo;
    const saint = getCelebratedSaint(frame);
    if (info.dayOfWeek !== 0 || info.season !== 'j' || info.week === 1 || info.week === 34) return [];
    if (!saint && info.aroundPentecost !== 60) return [];
    return [`Die ${saint === '11-02' ? 'Messfeier' : 'Liturgie'} zum ${info.week}. Sonntag im Jkr. entfällt in diesem Jahr.`];
}

/**
 * Gedenktag des Unbefleckten Herzens Mariä, verdrängt von einem Fest oder Hochfest des Kalenders
 * (z. B. Bonifatius 5.6., Geburt Johannes des Täufers 24.6., Petrus und Paulus 29.6.); „in
 * unserem Bistum“, wenn die Feier aus dem Diözesankalender kommt. Die Votivmesse zum
 * Herz-Mariä-Samstag nennt der Hinweis zu den Gebetstagen (firstFridayNote).
 * (Excel: in Kj nur für eine Woche vorgesehen, dort vom Vorrang der Hochfeste unterdrückt;
 * im Druck 2027 von Hand ergänzt)
 */
function immaculateHeartCancelled(frame, { calendar, diocese = 'Fulda' } = {}) {
    if (frame.liturgicalInfo.aroundPentecost !== 66) return [];
    const saint = getCelebratedSaint(frame);
    if (!saint || frame.celebration.rankDate <= 2) return [];
    const [m, d] = saint.split('-').map(Number);
    const own = !!calendar?.[diocese]?.[m]?.[d]?.oblig;
    return [`Der ^fGedenktag des Unbefleckten Herzens Mariä^n entfällt${own ? ' in unserem Bistum' : ''} in diesem Jahr.`];
}

/**
 * I – Feiern des Heiligenkalenders, die in diesem Jahr entfallen (Kal_entfällt): das Datum hat
 * einen Eintrag in data/cancellations.js, seine Feier wird nicht gefeiert und auch nicht als
 * Möglichkeit (nichtgebotener Gedenktag, Kommemoration) angeboten. Hochfeste entfallen nicht,
 * sie werden verlegt.
 */
function saintsCancelled(frame, options) {
    const mmdd = frame.date.slice(5);
    const heart = immaculateHeartCancelled(frame, options);
    if (heart.length) return { items: heart, withNotes: 'after' };
    const entry = cancellations[mmdd];
    if (!entry) return null;
    if (getCelebratedSaint(frame) === mmdd) return null;
    if (['alternatives', 'commemoration'].includes(alternativesKind(frame))) return null;
    // Pfingstmontag (Mutter der Kirche) und Herz Mariä: ein gebotener Gedenktag wird zum
    // nichtgebotenen, entfällt also nicht (anders an Dreifaltigkeit und Herz Jesu)
    if (frame.celebration.saintAsOptional && [61, 66].includes(frame.liturgicalInfo.aroundPentecost)) return null;
    if ((frame.liturgicalInfo.rank_date ?? 0) >= 5) return null;
    const text = frame.liturgicalInfo.season === 'q' && entry.lent ? entry.lent : entry.text;
    return { items: noteItems(typeof text === 'function' ? text(frame) : text), withNotes: entry.withNotes ?? null };
}

/** Umgebung für die Funktionen in data/saintNotes.js */
function noteContext(frame, options) {
    const year = Number(frame.date.slice(0, 4));
    const ctx = {
        year,
        date: frame.date,
        dow: frame.liturgicalInfo.dayOfWeek,
        dayMonth,
        sundayOnOrAfter: (n) => sundayOnOrAfter(addDays(frame.date, n)),
        // 4. Sonntag im Juli
        seniorsDay: addDays(sundayOnOrAfter(`${year}-07-01`), 21),
        unityWeek: unityWeeks[year],
        after: (text, marker) => {
            const t = resolveReferences(text, frame);
            return t.slice(t.indexOf(marker) + marker.length);
        },
    };
    Object.defineProperty(ctx, 'nextWeek', { get: () => getDayFrame(addDays(frame.date, 1), options).liturgicalInfo.week });
    Object.defineProperty(ctx, 'firstWeekdayInOrdinaryTime', {
        get: () => {
            for (let day = 7; day <= 16; day++) {
                const iso = `${year}-01-${String(day).padStart(2, '0')}`;
                if (getDayFrame(iso, options).code === 'j-1-1') return day;
            }
            return '';
        },
    });
    return ctx;
}

const dateNotes = (mmdd, frame, ctx) => {
    const entry = saintNotes[mmdd];
    return noteItems(typeof entry === 'function' ? entry(frame, ctx) : entry);
};

const FRIDAY_NOTE = ['Wegen des Hochfestes entfällt morgen die Verpflichtung zum Freitagsopfer.'];

/**
 * Hinweise zur Verlegung eines Hochfestes am ursprünglichen Datum (Excel: Kal AE); to: Datum,
 * an dem es gefeiert wird. Am 19.3. nur bei Verlegung auf den Montag (bei Vorverlegung steht der
 * Hinweis am Tag der Feier, s. TRANSFER_CELEBRATION_NOTES).
 */
const TRANSFER_NOTES = {
    '03-19': (to, from) => (to > from ? [`^fDas Hochfest des hl. Josef wird in diesem Jahr auf den folgenden Montag, den ${dayMonth(to)} verlegt.^n`] : []),
    '03-25': (to, from) => [`^fDas Hochfest der Verkündigung des Herrn wird in diesem Jahr auf den ${addDays(from, 1) === to ? 'folgenden Montag' : 'Montag nach dem Weißen Sonntag'}, den ${dayMonth(to)}, verlegt.^n`],
    '06-05': (to) => [`Das Hochfest des hl. Bonifatius wird in diesem Jahr auf den ${dayMonth(to)} verlegt.`],
    '06-24': (to) => [`Das Hochfest der Geburt des hl. Johannes des Täufers wird in diesem Jahr auf den ${dayMonth(to)} verlegt.`],
    '06-29': (to) => [`Das Hochfest der hll. Petrus und Paulus wird in diesem Jahr auf den ${dayMonth(to)} verlegt.`],
    '12-08': (to) => [`Das Hochfest der Empfängnis Mariens wird in diesem Jahr auf den folgenden Montag, den ${dayMonth(to)}, verlegt.`],
};

/** Hinweise am Tag, an dem ein verlegtes Hochfest gefeiert wird (Excel: Kal AF), nach transfer */
const TRANSFER_CELEBRATION_NOTES = {
    josefBeforeHolyWeek: ['^fDas Hochfest des hl. Josef wird in diesem Jahr auf den morgigen Samstag vor dem Palmsonntag vorgezogen.^n'],
    afterEasterOctave: ['^fMorgen wird das Hochfest der Verkündigung des Herrn gefeiert^n, das in diesem Jahr auf den morgigen Montag nach dem Weißen Sonntag verlegt wurde.'],
};
TRANSFER_CELEBRATION_NOTES.afterEasterOctave2 = TRANSFER_CELEBRATION_NOTES.afterEasterOctave;

/** Datum, an dem das Hochfest des Datums mmdd gefeiert wird (Suche bis 3 Wochen danach) */
function transferTarget(frame, mmdd, options) {
    for (let n = -14; n <= 21; n++) {
        if (n === 0) continue;
        const date = addDays(frame.date, n);
        if (getCelebratedSaint(getDayFrame(date, options)) === mmdd) return date;
    }
    return null;
}

/**
 * Märtyrer-Gedenktage in der Osterzeit (Excel: MärtOst aus Kj!R112, in Kal AD): Hinweis auf die
 * eigenen Texte im Commune. Excel: im Druck nur, wenn auch der vorige Märtyrer-Gedenktag der
 * Liste in die Osterzeit fällt, sonst nur in der ICS (^o+). Eine Regel für die Wiederholung
 * etwa einmal je Doppelseite des Drucks folgt.
 */
const MARTYRS_EASTER = { '04-11': null, '04-13': '04-11', '04-23': null, '04-24': '04-23', '05-04': null, '05-12': null, '05-16': '05-12', '05-18': '05-16', '05-21': '05-18' };
const MARTYRS_EASTER_NOTE = '^fZu den Märtyrer-Gedenktagen in der Osterzeit^n gibt es im Commune eigene Texte für die 1. Lesung der Lesehore mit ihrem Responsorium (StB°II°1257f), für die Laudes (S.°1264f) und die Vesper (S.°1274f) sowie eigene Messformulare (MB°907ff, Nr.°8^_10).';
// Wochentage der 2. bis 5. Osterwoche (Excel: Rang „O“; nicht in der Osteroktav, an den
// Bitttagen, ab Christi Himmelfahrt und an Sonntagen)
const inEasterSeason = ({ liturgicalInfo: { season, week, dayOfWeek } }) => season === 'o' && week >= 2 && week <= 5 && dayOfWeek !== 0;
function martyrsEaster(frame, options) {
    const mmdd = frame.date.slice(5);
    if (!(mmdd in MARTYRS_EASTER) || !inEasterSeason(frame)) return [];
    const prev = MARTYRS_EASTER[mmdd];
    if (!prev) return [MARTYRS_EASTER_NOTE];
    const prevFrame = getDayFrame(`${frame.date.slice(0, 4)}-${prev}`, options);
    return [inEasterSeason(prevFrame) || prev === '04-11' ? MARTYRS_EASTER_NOTE : { text: MARTYRS_EASTER_NOTE, only: 'ics' }];
}

/**
 * Bonifatiusfest in Fulda und Tag der Priester und Diakone (Blatt Bistum, Bonif_Hinw, PrTag_Hinw).
 * Priestertag: Mittwoch nach dem Bonifatiusfest, abweichende Termine in data/yearData.js.
 */
function bonifatiusNotes(frame) {
    const year = Number(frame.date.slice(0, 4));
    const fest = toIso(bonifatiusFestDate(year));
    const notes = [];
    if (frame.date === fest) {
        const trinity = getDayFrame(fest).liturgicalInfo.aroundPentecost === 60;
        notes.push('^fMorgen^n wird auf dem Domplatz zu Fulda das ^fBonifatiusfest mit Eröffnung der Bonifatiuswallfahrt^n gefeiert. '
            + (trinity ? '^fAuch außerhalb Fuldas kann morgen als „Sollemnitas externa“^n{Dir_Soll_ext} ^fdas Hochfest des hl. Bonifatius gefeiert werden^n (wie unter 5.°Juni angegeben). Der Bezug zum Dreifaltigkeitshochfest kann gesanglich durch die Liedstrophe GL°Nr.°877,10 deutlich werden.' : '')
        );
    }
    const priestDay = priestDays[year] ?? { date: addDays(fest, (3 - dowOf(fest) + 7) % 7 || 7), eve: false };
    if (frame.date === (priestDay.eve ? addDays(priestDay.date, -1) : priestDay.date)) {
        notes.push(`Morgen ${priestDay.eve ? `Abend und am ${WEEKDAYS[dowOf(priestDay.date)]} ` : ''}findet der ^fTag der Priester und Diakone^n statt (siehe Einladung des Bischofs bzw. Generalvikars).`);
    }
    return notes;
}

/**
 * J – Hinweise zum Datum (Kal_Hinweise): Bonifatiusfest/Priestertag, Hinweise zum Datum (bei einem
 * verlegten Hochfest am Tag der Feier, am ursprünglichen Datum der Hinweis auf die Verlegung),
 * Freitagsopfer an Hochfesten, Märtyrer-Gedenktage in der Osterzeit.
 * @returns {{items: Array, celebration: Array}}  items: Hinweise zum Datum; celebration: zur Feier
 *   eines hierher verlegten Hochfestes und Freitagsopfer
 */
function saintDayNotes(frame, options) {
    const mmdd = frame.date.slice(5);
    const ctx = noteContext(frame, options);
    const celebrated = getCelebratedSaint(frame);
    const items = bonifatiusNotes(frame);
    const ownRank = frame.liturgicalInfo.rank_date ?? 0;
    if (ownRank >= 5 && celebrated !== mmdd && TRANSFER_NOTES[mmdd]) {
        const to = transferTarget(frame, mmdd, options);
        items.push(to ? TRANSFER_NOTES[mmdd](to, frame.date) : dateNotes(mmdd, frame, ctx));
    } else if (!(ownRank >= 5 && celebrated !== mmdd)) {
        items.push(dateNotes(mmdd, frame, ctx));
    }
    items.push(martyrsEaster(frame, options));
    // Hinweise zu einem hierher verlegten Hochfest und zum Freitagsopfer gehören zur Feier des
    // Tages und entfallen nicht mit den Hinweisen zum Datum (s. getNotes)
    const celebration = [];
    if (celebrated && celebrated !== mmdd && frame.celebration.transfer) {
        celebration.push(TRANSFER_CELEBRATION_NOTES[frame.celebration.transfer] ?? [], dateNotes(celebrated, frame, ctx));
    }
    // Hochfest mit Vigil: der Hinweis steht bei der Vigil (am Vorabend, am Festtag in der ICS)
    if (celebrated && frame.celebration.rankDate >= 5 && ctx.dow === 5 && !hasVigil(frame)) celebration.push(FRIDAY_NOTE);
    return { items: noteItems(items), celebration: noteItems(celebration) };
}

// --- F: Hinweise zum Kirchenjahr -------------------------------------------------------------

/** Aufzählung „A, B oder C“ */
const listOr = (items) => (items.length < 2 ? items.join('') : `${items.slice(0, -1).join(', ')} oder ${items.at(-1)}`);

/**
 * Tage für die Votivmesse „Maria, Mutter der Kirche“ in der Woche nach Pfingsten (Excel
 * MutterdKirche: MdK_Mo, MdK_Di), aus motherOfChurchPermission: frei bzw. „ggf.“ (an einem
 * gebotenen Gedenktag)
 * @param {string} monday  Datum des Pfingstmontags
 * @param {string} on      '' (Pfingstmontag: „Donnerstag oder Samstag (ggf. auch für Dienstag)“)
 *   oder 'am' (Dienstag: „Am°Donnerstag oder Samstag (ggf. auch am Dienstag)“)
 */
function motherOfChurchDays(monday, on, options) {
    const days = { 2: [], 1: [] };
    for (let n = 1; n <= 5; n++) {
        const date = addDays(monday, n);
        const permission = motherOfChurchPermission(getDayFrame(date, options));
        if (permission) days[permission].push(WEEKDAYS[dowOf(date)]);
    }
    // Pfingstmontag: „… für Donnerstag (ggf. auch für Dienstag) an“; Dienstag: „Am°Donnerstag
    // (ggf. auch am Dienstag) kann …“
    const pre = on ? 'am ' : 'für ';
    const optional = days[1].length ? `${days[2].length ? ' (ggf. auch ' : 'ggf. '}${pre}${listOr(days[1])}${days[2].length ? ')' : ''}` : '';
    const text = (days[2].length ? `${on ? 'am°' : ''}${listOr(days[2])}` : '') + optional;
    return on ? text.charAt(0).toUpperCase() + text.slice(1) : text;
}

/**
 * „Die Vorabendmesse zum Hochfest … kann morgen nicht gefeiert werden“: an einem Sonntag im
 * Advent, in der Fasten- oder Osterzeit, wenn am Montag ein Hochfest gefeiert wird (Excel: Kj
 * a-2-0, f-2-0 bis f-5-0, o-2-0)
 */
function solemnityEveNote(frame, options) {
    const { season, dayOfWeek } = frame.liturgicalInfo;
    if (dayOfWeek !== 0 || !['a', 'q', 'o'].includes(season)) return [];
    const next = getDayFrame(addDays(frame.date, 1), options);
    const saint = getCelebratedSaint(next);
    if (!saint || next.celebration.rankDate < 5 || !CY.SOLEMNITY_GENITIVE[saint]) return [];
    return [`^fDie Vorabendmesse zum Hochfest ${CY.SOLEMNITY_GENITIVE[saint]} kann morgen nicht gefeiert werden.^n`];
}

/** Fronleichnam, Herz-Jesu-Fest: am Vortag des 24.6. oder 29.6. entfällt deren Vigilmesse */
function vigilCancelledNote(frame, options) {
    const saint = getCelebratedSaint(getDayFrame(addDays(frame.date, 1), options));
    return CY.VIGIL_GENITIVE[saint] ? [`Die Vigilmesse zum Hochfest ${CY.VIGIL_GENITIVE[saint]} kann in diesem Jahr nicht gefeiert werden.`] : [];
}

/** Wird am Tag ein Fest oder Hochfest des Kalenders gefeiert (mit eigenen Lesungen)? */
const isFeast = (date, options) => {
    const f = getDayFrame(date, options);
    return !!getCelebratedSaint(f) && f.celebration.rankDate >= 3;
};

/**
 * Wochentage der 3. bis 5. Fastenwoche (Kj T71, T78, T85): Im Lesejahr B und C können die
 * Lesungen vom Lesejahr A am Sonntag genommen werden (Hinweis am Sonntag) oder, wenn nicht, an
 * einem beliebigen Tag der Woche (ohne die 2. Lesung des Sonntags) – nicht an einem Tag mit
 * einem Fest oder Hochfest, das eigene Lesungen hat: „(außer am …)“. Der Hinweis steht am
 * Montag, ist dort ein Fest oder Hochfest, am Dienstag. In der 5. Woche dazu (auch im
 * Lesejahr A) die Hymnen der Karwoche.
 */
function lentWeekNote(frame, options) {
    const { week, dayOfWeek } = frame.liturgicalInfo;
    const monday = addDays(frame.date, 1 - dayOfWeek);
    const noteDay = isFeast(monday, options) ? addDays(monday, 1) : monday;
    if (frame.date !== noteDay) return [];
    const notes = [...(week === 5 ? CY.LENT_5_HYMNS : [])];
    if (sundayCycle(frame) !== 'A') {
        const except = [0, 1, 2, 3, 4, 5].map((n) => addDays(monday, n))
            .filter((d) => d !== noteDay && isFeast(d, options));
        const exceptText = except.length
            ? `(außer am ${except.map((d, i) => (i < except.length - 1 && d.slice(5, 7) === except.at(-1).slice(5, 7) ? `${Number(d.slice(8))}.` : dayMonth(d))).join(' und ')}) `
            : '';
        notes.push(`Wenn am ${week}.°Fastensonntag die Lesungen vom Lesejahr°A nicht genommen wurden, können die folgenden Lesungen an einem beliebigen Tag dieser Woche ${exceptText}genommen werden: ${CY.LENT_WEEK_READINGS[week]}`);
    }
    return notes;
}

/** Chrisammesse (Chrisam_Hinw), am Gründonnerstag mit Verweise C81 */
function chrismNote(frame) {
    if (frame.liturgicalInfo.dayOfWeek !== 4) return [CY.CHRISM_MASS];
    const twice = resolveReferences('{Dir_zweimal}', frame).replace(/\)/g, '.');
    return [`${CY.CHRISM_MASS}${CY.CHRISM_MASS_THURSDAY}${twice}`];
}

/** Hinweise zum Kirchenjahr (Kombi F, Excel Kj_Hinweise) */
function churchYearNotes(frame, options) {
    const info = frame.liturgicalInfo;
    const { season, week, dayOfWeek } = info;
    const year = Number(frame.date.slice(0, 4));
    const mmdd = frame.date.slice(5);
    const key = churchYearKey(frame);
    const yesterday = () => getDayFrame(addDays(frame.date, -1), options);
    const notLectionaryA = () => (sundayCycle(frame) !== 'A' ? CY.LECTIONARY_A_SUNDAY : '');
    const notes = [];
    const add = (...items) => notes.push(...items);

    // Weihnachtszeit
    if (key === 'holyFamily' && dayOfWeek === 0) add(holyFamilyNotes(noteContext(frame, options), false));
    if (dayOfWeek === 5 && mmdd >= '12-26') add(CY.CHRISTMAS_OCTAVE_FRIDAY);
    // sonntägliches Taufgedächtnis: 2. Sonntag nach Weihnachten, sonst Taufe des Herrn; Dreifaltigkeit
    if (frame.code === 'w-2-0' || key === 'trinity') add(CY.BAPTISM_MEMORIAL);
    if (key === 'baptism' && dayOfWeek === 0
        && ![1, 2, 3, 4, 5, 6].some((d) => getDayFrame(`${year}-01-0${d}`, options).code === 'w-2-0')) add(CY.BAPTISM_MEMORIAL);

    // Zeit im Jahreskreis
    if (frame.code === 'j-1-1') {
        add(
            CY.ORDINARY_TIME_MASSES,
            `An den kommenden Wochentagen kann n.B. das ^fMessformular „Zum Jahresbeginn“^n (MB°1061/²1088,°Nr.°24) genommen werden${frame.dayOfMonth > 11 ? ', außer am 17.°Jan' : ''}.`,
            CY.ORDINARY_TIME_COMPLINE,
        );
    }
    if (dayOfWeek === 0 && mmdd >= '01-19' && mmdd <= '01-25') add(CY.UNITY_VOTIVE);
    // Blasiussegen: Samstag vor dem 1.–3. Februar bzw. am Samstag danach (5./6. Februar)
    if (dayOfWeek === 6 && addDays(frame.date, 1).slice(5) >= '02-01' && addDays(frame.date, 1).slice(5) <= '02-03') add(CY.BLASIUS_1);
    if (dayOfWeek === 6 && (mmdd === '02-05' || mmdd === '02-06')) add(CY.BLASIUS_2);

    // Fastenzeit und Karwoche
    if (frame.code === 'q-0-3') add(CY.ASH_WEDNESDAY);
    if (frame.code === 'q-1-0') add(CY.LENT_1);
    if (frame.code === 'q-2-0') add(CY.LENT_2);
    if (season === 'q' && week >= 3 && week <= 5) {
        if (dayOfWeek === 0) add(week === 5 ? CY.LENT_5_VEILING : '', notLectionaryA());
        else add(lentWeekNote(frame, options));
    }
    if (season === 'q' && week === 6) {
        if (dayOfWeek === 0) add(CY.HOLY_WEEK);
        if (dayOfWeek >= 1 && dayOfWeek <= 3 && dayOfWeek === chrismMassDay(year)) add(chrismNote(frame));
        if (dayOfWeek === 4) add(CY.HOLY_THURSDAY_1, chrismMassDay(year) === 4 ? chrismNote(frame) : '', CY.HOLY_THURSDAY_2);
        if (dayOfWeek === 5) add(CY.GOOD_FRIDAY);
        if (dayOfWeek === 6) add(CY.HOLY_SATURDAY);
    }

    // Osterzeit
    if (frame.code === 'o-1-0') {
        const dark = easterNightDarkness[year];
        add(
            CY.EASTER_NIGHT_1,
            CY.EASTER_NIGHT_TIME
                + (dark ? `^fIn diesem Jahr dauert die Dunkelheit ungefähr von ${dark[0]}°Uhr am Samstagabend bis Sonntag früh um ${dark[1]}°Uhr^n.` : ''),
            // ICS-Block mit den Hinweisen zum Ostertag (im Druck stehen sie bei der Messe des Ostertags)
            CY.EASTER_NIGHT_2.map((item) => (item.raw?.includes('{EasterDayNotes}')
                ? { raw: item.raw.replace('{EasterDayNotes}', renderNotes(EASTER_DAY_NOTES, 'ics')) }
                : item)),
        );
    }
    if (frame.code === 'o-1-1') add(CY.EASTER_MONDAY);
    if (frame.code === 'o-1-5') add(CY.EASTER_OCTAVE_FRIDAY);
    if (frame.code === 'o-2-0') add(CY.WHITE_SUNDAY);
    // Messformulare an den Wochentagen der Osterzeit: Montag nach dem Weißen Sonntag, oder
    // Dienstag, wenn am Montag ein Fest oder Hochfest gefeiert wird
    if (frame.code === 'o-2-1' && !(getCelebratedSaint(frame) && frame.celebration.rankDate >= 3)) add(CY.EASTER_WEEKDAYS);
    if (frame.code === 'o-2-2') {
        const monday = yesterday();
        if (getCelebratedSaint(monday) && monday.celebration.rankDate >= 3) add(CY.EASTER_WEEKDAYS);
    }
    if (frame.code === 'o-4-0') {
        const motto = vocationsMottos[year];
        add(`Morgen ist der ^f${year - 1963}. Weltgebetstag für geistliche Berufe${motto ? `^n unter dem ^fLeitwort ${motto}` : ''}${CY.VOCATIONS_SUNDAY}`);
    }
    if (frame.code === 'o-6-0') add(CY.ROGATION_DAYS);
    if (key === 'ascension') add(CY.ASCENSION);
    if (frame.code === 'o-6-5') add(CY.PENTECOST_NOVENA);
    if (frame.code === 'o-7-1') add(CY.SUMMER_EMBER_DAYS);

    // Woche nach Pfingsten und Herrenfeste
    if (key === 'pentecostMonday') {
        add(
            CY.PENTECOST_MONDAY_1,
            `${CY.MOTHER_OF_CHURCH_DECREE}^fDas bietet sich in diesem Jahr ${motherOfChurchDays(frame.date, '', options).replace(/^(?!ggf\.)/, 'für ')} an^n.`,
            CY.PENTECOST_MONDAY_2,
        );
    }
    if (dayOfWeek === 2 && yesterday().liturgicalInfo.aroundPentecost === 61) {
        add(`^f${motherOfChurchDays(addDays(frame.date, -1), 'am', options)}${CY.PENTECOST_TUESDAY}`, CY.PENTECOST_TUESDAY_MORE);
    }
    if (key === 'corpusChristi') add(CY.CORPUS_CHRISTI, vigilCancelledNote(frame, options));
    if (key === 'sacredHeart') add(`Morgen ist der ^f${year - 1994}${CY.SACRED_HEART}`, CY.SACRED_HEART_FRIDAY, vigilCancelledNote(frame, options));
    // nur, wenn der Gedenktag gefeiert wird (nicht verdrängt von einem Fest oder Hochfest)
    if (key === 'immaculateHeart' && !(getCelebratedSaint(frame) && frame.celebration.rankDate > 2)) {
        add(CY.IMMACULATE_HEART, info.rank_date === 2 ? CY.IMMACULATE_HEART_EQUAL : '');
    }

    // Ende des Kirchenjahres
    if (frame.code === 'j-33-0') add(`^fMorgen ist der ${year - 2016}${CY.POOR_SUNDAY}`, CY.POOR_SUNDAY_MORE);
    if (frame.code === 'j-33-3') add(CY.REPENTANCE_DAY);
    if (frame.code === 'j-34-0') add(CY.YOUTH_DAY);

    add(solemnityEveNote(frame, options));
    return noteItems(notes);
}

// --- K: Weihen, M: Jubiläen -----------------------------------------------------------------

const ORDINATIONS = {
    priests: {
        name: 'Priesterweihe',
        day: (sundayMasses) => `^fMorgen^n wird im Dom zu Fulda das ^fPontifikalamt mit Spendung der hl. Priesterweihe^n gefeiert. ^fIn den Fürbitten der ${sundayMasses}messen möge im ganzen Bistum auch für die Neupriester gebetet werden.^n Gläubige, besonders auch Jugendliche, sind zur Mitfeier der Priesterweihe nach Fulda eingeladen.`,
    },
    deacons: {
        name: 'Diakonenweihe',
        day: (sundayMasses) => `^fMorgen^n wird im Dom zu Fulda das ^fPontifikalamt mit Spendung der Diakonenweihe^n gefeiert. ^fIn den Fürbitten der ${sundayMasses}messen möge im ganzen Bistum auch für die neugeweihten Diakone gebetet werden.^n`,
    },
};

/**
 * K – Weihen im Dom zu Fulda (Blatt Bistum, WeiheP_Hinw … WeiheDEx_Hinw): am Tag der Weihe der
 * Hinweis auf das Pontifikalamt und die Fürbitten am folgenden Sonntag („Pfingstmessen“, wenn er
 * Pfingsten ist); am Sonntag davor (Excel: wtab(Weihe − 7, 0)) der Hinweis auf die
 * Weiheexerzitien in der kommenden Woche.
 */
function ordinationNotes(frame) {
    const year = Number(frame.date.slice(0, 4));
    const notes = [];
    for (const [kind, date] of Object.entries(ordinations[year] ?? {})) {
        const { name, day } = ORDINATIONS[kind];
        if (frame.date === sundayOnOrAfter(addDays(date, -7))) {
            notes.push(`In der kommenden Woche möge in den ^fFürbitten auch für die Weihekandidaten während ihrer Weiheexerzitien^n zur Vorbereitung auf die ^f${name} am kommenden ${WEEKDAYS[dowOf(date)]}^n gebetet werden.`);
        }
        if (frame.date === date) {
            const pentecost = getDayFrame(addDays(date, 1)).code === 'o-8-0';
            notes.push(day(pentecost ? 'Pfingst' : 'Sonntags'));
        }
    }
    return notes;
}

/**
 * M – Jubiläen (Blatt Jubiläen): „Morgen ist der N. Geburtstag von …“ am Jahrestag, wenn die
 * Zahl der Jahre durch den Rhythmus teilbar ist (nicht im Jahr des Ereignisses selbst)
 */
function jubileeNotes(frame) {
    const year = Number(frame.date.slice(0, 4));
    return jubilees
        .filter(({ date, every }) => {
            const years = year - Number(date.slice(0, 4));
            return date.slice(5) === frame.date.slice(5) && years > 0 && years % every === 0;
        })
        .map(({ date, occasion, person, text }) => `Morgen ist der ${year - Number(date.slice(0, 4))}. ${occasion} ${person}${text ?? '.'}`);
}

// --- G: Hinweise nach der Stellung im Monat --------------------------------------------------

/** Trifft der Schlüssel aus data/monthNotes.js auf den Tag zu? */
function monthKeyMatches(key, frame) {
    const { ordinal, ordinalLast } = frame.liturgicalInfo.date;
    if (key === ordinal || key === ordinalLast) return true;
    const m = key.match(/^(\d\d-\d\d)\+(\d)$/);
    if (!m) return false;
    const from = `${frame.date.slice(0, 4)}-${m[1]}`;
    return frame.date >= from && frame.date < addDays(from, 7) && dowOf(frame.date) === Number(m[2]);
}

/** Hinweise nach der Stellung im Monat (Kombi G, Excel Monat_Hinweise) */
function monthDayNotes(frame) {
    const year = Number(frame.date.slice(0, 4));
    const ctx = {
        year,
        date: frame.date,
        dayMonth,
        addDays,
        mottos: { worldDayOfPrayer: worldDayOfPrayerMottos[year], christianJewish: christianJewishMottos[year] },
    };
    return monthNotes
        .filter(([key]) => monthKeyMatches(key, frame))
        .map(([, value]) => (typeof value === 'function' ? value(frame, ctx) : value));
}

/** Hinweise der Sonderfälle (localCelebrations.js) */
function localNotes(frame) {
    const local = localCelebrationOn(frame.date);
    return local?.notes ? noteItems(local.notes(frame.date)) : [];
}

/**
 * Hinweise des Tages
 * @param {object} frame    Tagesgerüst aus getDayFrame
 * @param {object} options  { calendar }: calendar.json
 * @returns {{source: string, items: Array}[]}  in der Reihenfolge der Spalten F–M; items: die
 *   Hinweise der Quelle (Verweise aufgelöst)
 */
export function getNotes(frame, options = {}) {
    const cancelled = saintsCancelled(frame, options);
    const sunday = frame.liturgicalInfo.dayOfWeek === 0;
    const local = localNotes(frame);
    // J: in Excel nur, wenn kein „entfällt“ (I) ansteht; bei einigen Feiern stehen die Hinweise
    // zum Datum vor bzw. nach dem „entfällt“ (cancellations.withNotes)
    const day = saintDayNotes(frame, options);
    let saint = [...day.items, ...(sunday ? [] : local)];
    let cancelItems = cancelled?.items ?? [];
    if (cancelled) {
        if (cancelled.withNotes === 'before') cancelItems = [...saint, ...cancelItems];
        if (cancelled.withNotes === 'after') cancelItems = [...cancelItems, ...saint];
        saint = [];
    }
    saint.push(...day.celebration);
    // Hinweise der Vigil, am Festtag noch einmal (nur ICS): beim 1. Advent und Pfingsten mit den
    // Hinweisen zum Kirchenjahr (Excel F), sonst mit denen zum Datum (J)
    const vigilDay = vigilDayNotes(frame);
    const vigilInChurchYear = ['a-1-0', 'o-8-0'].includes(frame.code);
    if (!vigilInChurchYear) saint.unshift(...vigilDay);
    const notes = [
        { source: 'churchYear', items: [...(vigilInChurchYear ? vigilDay : []), ...churchYearNotes(frame, options)] },
        { source: 'local', items: sunday ? local : [] },
        { source: 'month', items: monthDayNotes(frame) },
        { source: 'sundayCancelled', items: sundayCancelled(frame) },
        { source: 'saintsCancelled', items: cancelItems },
        { source: 'saint', items: saint },
        { source: 'ordinations', items: ordinationNotes(frame) },
        { source: 'firstFriday', items: firstFridayNote(frame, { priestThursday, ...options }) },
        { source: 'jubilees', items: jubileeNotes(frame) },
    ];
    return notes
        .map((n) => ({ ...n, items: noteItems(n.items).map((item) => resolveNote(item, frame)) }))
        .filter((n) => n.items.length);
}

/**
 * Hinweise als flache Liste: verschachtelte Arrays werden aufgelöst, leere Einträge ('', null,
 * false) übergangen.
 */
export function noteItems(value) {
    if (Array.isArray(value)) return value.flatMap(noteItems);
    return value ? [value] : [];
}

/** Verweise {…} in einem Hinweis auflösen */
function resolveNote(item, frame) {
    if (typeof item === 'string') return resolveReferences(item, frame);
    if (item.text) return { ...item, text: resolveReferences(item.text, frame) };
    return { ...item, raw: resolveReferences(item.raw, frame) };
}

/**
 * Hinweise des Tages mit Überschrift und Nummerierung (wie bisher die Word- bzw. Outlook-Makros
 * mit den Sequenzfeldern): ein Hinweis „Hinweis:“ und der Text in derselben Zeile, mehrere
 * „Hinweise:“ in eigener Zeile und jeder Hinweis mit Nummer. Gezählt werden nur die Hinweise der
 * jeweiligen Ausgabe ({ only: 'ics' } nur in der ICS, { except: 'ics' } nicht in der ICS – auch
 * für Steuertexte); Steuertexte { raw } stehen unverändert an ihrer Stelle.
 * @param {object[]} notes   aus getNotes (oder Hinweise als Array)
 * @param {'print'|'ics'} output  Druck: „1.^t“ (Tabulator), Hinweis: geschütztes Leerzeichen;
 *   ICS: „1. “, nach „Hinweis:“ ein Zeilenwechsel
 * @param {{heading?: string}} [options]  eigene Überschrift (z. B. bei der Vigil „Hinweise zum
 *   Hochfest und zur Vigilmesse“), dann immer in eigener Zeile mit Nummern
 */
export function renderNotes(notes, output = 'print', { heading } = {}) {
    const isRaw = (item) => typeof item !== 'string' && item.raw !== undefined;
    const shown = (item) => typeof item === 'string'
        || ((item.only === undefined || item.only === output) && item.except !== output);
    const items = noteItems(notes.map((n) => n?.items ?? n)).filter(shown);
    const count = items.filter((item) => !isRaw(item)).length;
    // Steuertexte vor dem ersten Hinweis stehen vor der Überschrift
    const lead = items.findIndex((item) => !isRaw(item));
    const before = items.slice(0, lead < 0 ? items.length : lead).map((item) => item.raw).join('');
    if (!count) return before;
    let n = 0;
    const body = items.slice(lead).map((item) => {
        if (isRaw(item)) return item.raw;
        const text = typeof item === 'string' ? item : item.text;
        n++;
        if (count === 1 && !heading) return `${text}^h`;
        return `${n}.${output === 'print' ? '^t' : ' '}${text}^h`;
    }).join('');
    if (count === 1 && !heading) return `${before}^fHinweis:^n${output === 'print' ? '°' : '^l'}${body}`;
    return `${before}^f${heading ?? 'Hinweise'}:^n^h${body}`;
}
