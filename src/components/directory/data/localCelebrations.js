// Direktorium: Feiern, die nur in bestimmten Kirchen bzw. Orten gelten
//
// An solchen Tagen hat der Tageseintrag ZWEI Feiern (s. dayEntry.js): den Sonderfall und den
// gewöhnlichen Tag (der sich aus den Bausteinen ergibt), jeweils mit Überschrift (label).
// In Direktorium.xlsm war das eine Behelfslösung: der jeweils zweite Fall stand am Ende der
// Messe (Kirchweihe) bzw. bei den Angaben zum Abend (Stadtpatrone Fulda).
//
// Felder:
//   dates(year)      Daten des Sonderfalls im Jahr (JJJJ-MM-TT)
//   order            'specialFirst': Sonderfall vor dem gewöhnlichen Tag; 'regularFirst': umgekehrt
//   label            Überschrift des Sonderfalls
//   regularLabel     Überschrift des gewöhnlichen Tages ('' = ohne Überschrift, wie sonst)
//   header           Titel des Sonderfalls (ohne ^a; das setzt dayEntry.js nach Regel);
//                    Objekt { weekday, sunday } bei Unterschied am Sonntag
//   office           Angaben zum Stundengebet; Objekt { weekday, sunday } wie bei header
//   mass             Messzeile (Baustein mass); Objekt { weekday, sunday } wie bei header;
//                    {Ms_…} = Kasten mit Messbuch und Lektionar (Blatt Anhang, folgt)
//   notes(date)      Hinweise (Baustein notes, noch nicht umgesetzt; wie in Kombi F–M vor dem Tag
//                    gedruckt und deshalb mit „morgen“ formuliert); {Dir_PDF} = Verweis auf die
//                    Datei FD-Stundengebet.PDF (Excel: Dir_PDF, im Druck „s. o. S. …“, in der ICS
//                    die Internetadresse)
//   eve              Vorabend (Baustein evening, s. evening.js), steht nach dem Vorabend des
//                    gewöhnlichen Tages:
//     label          Überschrift für die Erste Vesper des Sonderfalls am Vorabend
//     text           Angaben zum Vorabend des Sonderfalls
//     amendRegularOnSunday  am Vorabend eines Sonntags statt eigenem Eintrag die Angaben des
//                    gewöhnlichen Vorabends ergänzen
//                    („Vorabendmesse vom So bzw. vom folg H“, „1. Vp vom So bzw. vom folg H“;
//                    die Komplet ist in beiden Fällen die 1. Kp vom So)
//
// Steuerzeichen: siehe churchYear.js; ^k … ^0k Absatzformat für die Überschrift eines Falls

// Hinweise zum Kirchweihsonntag (Excel: Verweise!E100 = KwSo_Hinw)
const KIRCHWEIH_SUNDAY_NOTE = '^fMorgen ist der allgemeine Kirchweihsonntag^n für alle konsekrierten Kirchen im Bistum Fulda, die nicht ihren wirklichen Weihetag begehen und für die nicht ein anderer Sonntag als Kirchweihtag festgesetzt ist. '
    + '^fAlle Messen mit größerer Teilnehmerzahl können morgen als „Sollemnitas externa“ von der Kirchweihe gefeiert werden^n. '
    + 'In diesem Fall richtet sich auch das Stundengebet danach; Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.';
// am 9.11. (Weihetag der Lateranbasilika) zusätzlich
const KIRCHWEIH_LATERAN_NOTE = ' Es kann auch das Gedächtnis und die Feier der eigenen Kirchweihe in diesem Jahr mit der morgigen Feier der Liturgie des Weihetages der Lateranbasilika auf geeignete Weise mitbedacht und verknüpft werden.';
const APOSTLE_CANDLES_NOTE = 'Zur Feier des ^fHochfestes der Kirchweihe^n morgen ist es angebracht, die ^fApostelkerzen^n anzuzünden. Auch können die ^fApostelleuchter^n geschmückt werden.';

const pad = (n) => String(n).padStart(2, '0');
const iso = (year, month, day) => `${year}-${pad(month)}-${pad(day)}`;
const weekday = (year, month, day) => new Date(Date.UTC(year, month - 1, day)).getUTCDay();

/**
 * Allgemeines Kirchweihfest am 5.11. und allgemeiner Kirchweihsonntag: der Sonntag zwischen
 * dem 3. und dem 9.11. (nie Allerheiligen oder Allerseelen); ist der 5.11. ein Sonntag,
 * ist er selbst der Kirchweihsonntag (kein eigener Wochentag-Eintrag).
 * Fällt der Kirchweihsonntag auf den 9.11., ist der gewöhnliche Tag der Weihetag der
 * Lateranbasilika (Fest, verdrängt den Sonntag); geregelt wie an den anderen Kirchweihsonntagen.
 */
function kirchweihDates(year) {
    const dates = [];
    if (weekday(year, 11, 5) !== 0) dates.push(iso(year, 11, 5));
    for (let day = 3; day <= 9; day++) {
        if (weekday(year, 11, day) === 0) dates.push(iso(year, 11, day));
    }
    return dates.sort();
}

export const localCelebrations = [
    {
        id: 'kirchweihe',
        dates: kirchweihDates,
        order: 'specialFirst',
        label: '^kA. In allen konsekrierten Kirchen, die nicht ihren wirklichen Weihetag begehen und heute das Hochfest der Kirchweihe feiern:^0k',
        regularLabel: '^kB. In allen anderen Kirchen:^0k',
        header: {
            weekday: '^t^qhHochfest der Kirchweihe^n (^<FD)',
            sunday: '^t^qhHochfest der Kirchweihe^n (^<FD) – ^fKirchweihsonntag^n',
        },
        office: {
            weekday: '^lOff vom Com Kirchweihe – Te°Deum – Kl.°Hore:°Ant°aus°dem°Com,°ErgPs',
            sunday: '^lOff vom Com Kirchweihe – Te°Deum – Kl.°Hore:°Ant°aus°dem°Com,°Ps°vom°So°der°I.°Woche',
        },
        mass: 'w^t^fMs aus dem Com Kirchweihe A^n (^<MB°878/²879ff), Gl,°Cr, eig°Präf, in°den Hg°I^_III eig°Einschub, FSS:°^<MB°562{Ms_11_05w}^l^oe^f2.°Vp°vom°H°^_°2.°Kp°vom°So^n',
        // Excel: Hinweis zum Kirchweihsonntag nur bei Tag 3–8 (Kj!I377 „<9“ statt „<10“): am 9.11. fehlte er
        notes: (date) => (new Date(`${date}T00:00:00Z`).getUTCDay() === 0
            ? [KIRCHWEIH_SUNDAY_NOTE + (date.endsWith('-11-09') ? KIRCHWEIH_LATERAN_NOTE : ''), APOSTLE_CANDLES_NOTE]
            : [APOSTLE_CANDLES_NOTE]),
        eve: {
            // am 4.11. eigener Eintrag; am Samstag vor dem Kirchweihsonntag: amendRegularOnSunday
            label: '^kIn allen konsekrierten Kirchen, die nicht ihren wirklichen Weihetag begehen und morgen das Hochfest der Kirchweihe feiern:^0k',
            text: '^pw^t^kabends:^0k ggf.°^fVorabendmesse°vom°H^n – ^oe^f1.°Vp°vom°folg°H^n°(Com°Kirchweihe)°– ^f1.°Kp°vom°So^n',
            amendRegularOnSunday: true,
        },
    },
    {
        id: 'stadtpatroneFulda',
        dates: (year) => [iso(year, 7, 29)],
        order: 'regularFirst',
        label: '^kB. In allen Kirchen und Gemeinden der°Stadt°Fulda:^0k',
        regularLabel: '^kA. Außerhalb der Stadt Fulda:^0k',
        header: '^t^qhHochfest der hll. Simplicius, Faustinus und Beatrix^n, Märtt, Stadtpatrone (^<FD)',
        office: '^l^fOff^n Com Märtt, eig 2. L, Resp und Or, Te°Deum – Kl.°Hore:°Ant°aus°dem°Com,°ErgPs',
        // ᴰ: Hinweis auf das Ergänzungsheft der Diözese (wie in Excel)
        mass: 'r        ᴰ^t^fMs eig^n ^w(^<FDM°35^_37,°^<FDL°18^_21)^0w, Gl,°Cr, ^fFürbitten für Fulda^n, Präf°Hll°oder°Märtt, FSS:°^<MB°560 – ^f2.°Vp°vom°H^n°–°^f2.°Kp°vom°So^n',
        eve: {
            label: '^kNur in der Stadt Fulda:^0k',
            text: '^pr^t^kabends:^0k ggf.°^fVorabendmesse°zum°H^n – ^l^oe^f1.°Vp°vom°folg°H^n°(^<FD,°Com°Märtt, eig°Or) – ^f1.°Kp°vom°So^n',
        },
    },
    {
        // Kirchweihe des Domes (Weihetag der Fuldaer Kathedrale, im Bistum Fest): fällt der 14.8.
        // auf einen Sonntag, wird im Dom das Hochfest gefeiert, sonst überall der Sonntag
        // (Excel: Verweise, Messe_DomKirchweihe, am Ende der Sonntagsmesse)
        id: 'kirchweiheDom',
        dates: (year) => (weekday(year, 8, 14) === 0 ? [iso(year, 8, 14)] : []),
        order: 'regularFirst',
        label: '^kIm Dom zu Fulda:^0k',
        regularLabel: '',
        header: '^t^qhHochfest der Kirchweihe^n (^<FD)',
        office: '^l^fOff:^n Com Kirchweihe – Te°Deum – Kl.°Hore:°Ant°aus°dem°Com,°Ps°vom°So°der°I.°Woche',
        mass: 'w^t^fMs aus dem Com Kirchweihe 2A^n (^<MB°879), Gl,°Cr, eig°Präf, in°den Hg°I^_III eig°Einschub, FSS:°^<MB°562{Ms_08_14}',
        // Vorabend: in data/evenings.js (calendarEves['08-14']), weil der Dom das Hochfest auch an
        // einem Wochentag feiert
    },
];

/** Sonderfall an einem Datum (JJJJ-MM-TT) oder null */
export function localCelebrationOn(date) {
    const year = Number(date.slice(0, 4));
    return localCelebrations.find((c) => c.dates(year).includes(date)) || null;
}
