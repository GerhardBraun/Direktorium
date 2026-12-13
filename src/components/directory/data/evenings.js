// Direktorium: Angaben zum Abend (Excel: Kombi AF = Kal Y „Kal_abends“)
//
// Zwei Arten von Angaben:
// - Vorabend: steht am Tag VOR der Feier („abends: ggf. Vorabendmesse …, 1. Vp …“);
//   Excel: Kj_Vorabend (beim folgenden Tag des Kirchenjahres) bzw. Kal Z „HC_Vorabend“ (beim
//   folgenden Hochfest oder Fest des Herrn aus dem Kalender)
// - Abend des Tages selbst: 2. Vesper am Hochfest, „Abendmessen vom H“ am Samstag usw. (Kal Y)
//
// Werte: Text oder Objekt { weekday, saturday, sunday } nach dem Wochentag des Tages, an dem die
// Angabe steht (fehlt ein Schlüssel, steht dort nichts); Funktionen erhalten das Tagesgerüst.
// Steuerzeichen: ^k … ^0k „abends:“ (Absatzformat), ^oe Einzug, ^bs Trenner, ^o+ … ^0o+ nur ICS

// Vorabend eines Sonntags: Farbe nach dem Sonntag; „So!“, wenn am Samstag ein Hochfest war
// (die 1. Vesper ist dann trotzdem vom Sonntag)
export const sundayEve = (color, exclaim = '') => `^p${color}^t^kabends:^0k ggf. ^fVorabendmesse vom So^n – ^oe^f1.°Vp°vom°So${exclaim}^n°–°1.°Kp°vom°So`;

const EVE_H = '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n – ^oe^f1.°Vp°vom°folg°H^n°–°^f1.°Kp°vom°So^n';
const EVE_H_PLAIN = '^pw^t^kabends:^0k ggf.°Vorabendmesse°vom°H – ^oe^f1.°Vp°vom°folg°H^n°–°^f1.°Kp°vom°So^n';
const EVE_DOM = '^l^l^oe^kIm Dom zu Fulda:^0k ^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n – ^oe^f1.°Vp°vom°folg°H^n°–°^f1.°Kp°vom°So^n';

/**
 * Vorabend der Hochfeste und Feste des Herrn aus dem Kalender (Kal Z), Schlüssel MM-TT der
 * Feier (bei Verlegung des ursprünglichen Datums); weekday/saturday/sunday nach dem Wochentag
 * der Feier selbst. 'vigil': Vigilmesse (in Excel ^z, noch nicht ausgearbeitet) – kein Eintrag.
 */
export const calendarEves = {
    '01-01': EVE_H,
    '01-06': '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n – ^oe^f1.°Vp°vom°folg°H^n (StB°I°283)°–°^f1.°Kp°vom°So^n',
    '02-02': {
        sunday: '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°F^n – ^oe^f1.°Vp°vom°folg°F^n°–°1.°Kp°vom°So',
    },
    // bei Verlegung mit den Seiten der verlegten Feier
    '03-19': (f) => `^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n${f.celebration.transfer ? '°(^<MB°646)' : ''} – ^oe^f1.°Vp°vom°folg°H^n${f.celebration.transfer ? '°(^<StB°II°1071)' : ''}°–°^f1.°Kp°vom°So^n`,
    '03-25': (f) => `^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n${f.celebration.transfer ? '(^<MB°649) ' : ''} – ^oe^f1.°Vp°vom°folg°H^n${f.celebration.transfer ? '°(^<StB°II°1080)' : ''}°–°^f1.°Kp°vom°So^n`,
    '06-05': EVE_H_PLAIN,
    '06-24': 'vigil',
    '06-29': 'vigil',
    // Verklärung des Herrn: am Sonntag Fest (bzw. im Dom Hochfest), sonst nur im Dom Hochfest
    '08-06': {
        sunday: '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°F°bzw.°H^n – ^oe^f1.°Vp°vom°folg°F°bzw.°H^n°–°1.°Kp°vom°So',
        weekday: EVE_DOM, saturday: EVE_DOM,
    },
    // Weihetag der Kathedrale (im Dom Hochfest)
    '08-14': {
        sunday: '^pg^t^kabends:^0k ggf.°^fVorabendmesse°vom°So^n^pw^t^kIm Dom zu Fulda:^0k ggf.°^fVorabendmesse°vom°H^n – ^oe^f1.°Vp°vom°So°bzw.°folg°H^n°–°1.°Kp°vom°So',
        weekday: EVE_DOM, saturday: EVE_DOM,
    },
    '08-15': 'vigil',
    '09-14': {
        sunday: '^pr^t^kabends:^0k ggf.°^fVorabendmesse°vom°F^n – ^oe^f1.°Vp°vom°folg°F^n°–°1.°Kp°vom°So',
    },
    '11-01': EVE_H_PLAIN,
    '11-09': {
        sunday: '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°F°bzw.°H^n – ^oe^f1.°Vp°vom°folg°F°bzw.°H^n°–°1.°Kp°vom°So',
    },
    '12-08': EVE_H_PLAIN,
    '12-25': '{Weihn_Vorabend}',
};

/**
 * Vorabend von Tagen des Kirchenjahres (Kj_Vorabend), Schlüssel: Kürzel oder Name aus
 * churchYearKey (header.js). Die gewöhnlichen Sonntage ergeben sich aus sundayEve.
 */
export const churchYearEves = {
    'a-4-0': '^pv^t^kabends:^0k ggf. ^fVorabendmesse vom So^n^o+ (MB°35/²33)^0o+ – ^oe^f1.°Vp°vom°4.°AdvSo^n°(StB°I°125)°–°1.°Kp°vom°So',
    'w-2-0': '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom So^n^o+ (^<MB°52/²50)^0o+ – ^oe^f1.°Vp°vom°So^n°(StB°I°248)°–°1.°Kp°vom°So',
    // Fest der Heiligen Familie (in Excel fehlerhaft: „Vorabendmesse vom ^o-F^0o-^o+Bistum!L8“)
    holyFamily: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom F^n – ^oe^f1.°Vp°vom°folg°F^n°–°1.°Kp°vom°So',
    baptism: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom F^n^o+ (^<MB°72/²70, {ML_Tauf})^0o+ – ^oe^f1.°Vp°vom°folg°F^n°(^<StB°I°325)°–°1.°Kp°vom°So',
    ascension: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom H^n – ^oe^f1.°Vp°vom°folg°H^n°–°^f1.°Kp°vom°So^n',
    trinity: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom ^o-H^0o-^o+folg H (^<MB°250, {ML_Dreif})^0o+^n – ^l^oe^f1.°Vp°vom°folg°H^n°(^<StB°III°73) – 1.°Kp°vom°So',
    corpusChristi: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom ^o-H^0o-^o+folg H (^<MB°255, {ML_Fronl})^0o+^n – ^oe^f1.°Vp°vom°folg°H^n°(^<StB°III°88)°–°^f1.°Kp°vom°So^n',
    sacredHeart: '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom ^o-H^0o-^o+folg H (^<MB°257, {ML_HerzJ})^0o+^n – ^oe^f1.°Vp°vom°folg°H^n°(^<StB°III°105)°–°^f1.°Kp°vom°So^n',
    'j-34-0': '^pw^t^kabends:^0k ggf. ^fVorabendmesse vom H^n – ^oe^f1.°Vp°vom°folg°H^n°–°1.°Kp°vom°So',
};

const SECOND_VESPERS_H = '^bs2.°Vp°vom°H°–°2.°Kp°vom°So';
// an gebotenen Feiertagen am Samstag: die Abendmessen sind vom Hochfest
const EVENING_MASSES_H = ' – ^fAbendmessen°vom°H^n^bs^f2.°Vp°vom°H^n°–°^f2.°Kp°vom°So^n';
const SECOND_VESPERS_F = '^bs2.°Vp°vom°F°–°2.°Kp°vom°So';

/**
 * Abend des Tages selbst (Kal Y), Schlüssel MM-TT der Feier. Bei Hochfesten ohne Eintrag gilt
 * SECOND_VESPERS_H (s. evening.js).
 */
export const calendarEvenings = {
    '01-01': { saturday: EVENING_MASSES_H },
    '01-06': { saturday: EVENING_MASSES_H },
    '08-15': { saturday: EVENING_MASSES_H },
    '11-01': { saturday: EVENING_MASSES_H },
    '02-02': {
        saturday: ' – ^oe^fAbendmessen°vom°F^bs^oe^f2.°Vp°vom°F^n°–°^f1.°Kp°vom°So^n',
        sunday: SECOND_VESPERS_F,
    },
    '08-06': {
        saturday: ' – ^oe^fAbendmessen°vom°F^bs^f2.°Vp°vom°F^n°–°^f1.°Kp°vom°So^n',
        sunday: SECOND_VESPERS_F,
    },
    '09-14': {
        saturday: ' – ^oe^fAbendmessen°vom°F^bs^f2.°Vp°vom°F^n°–°^f1.°Kp°vom°So^n',
        sunday: SECOND_VESPERS_F,
    },
    '11-09': {
        saturday: '^bs^fAbendmessen°vom°F^bs^f2.°Vp°vom°F^n°–°^f1.°Kp°vom°So^n',
        sunday: SECOND_VESPERS_F,
    },
    '11-02': {
        saturday: '^l^oe^f1.°Vp°vom°So^n. Wird die Vp mit dem Volk gefeiert, kann die Vp von Allerseelen (StB°III°971°mit°1295ff) genommen werden (vgl.°^<GL°655ff). – ^f1.°Kp°vom°So^n',
        weekday: ' – ^f2.°Kp°vom°So^n',
    },
};

export { SECOND_VESPERS_H };
