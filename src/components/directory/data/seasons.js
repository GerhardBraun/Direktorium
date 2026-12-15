// Direktorium-Generator: Texte zur Jahreszeit (Excel Kj!H = Kj_Jahreszeit, Kombi O).
// Im Druck am Anfang des Tages, vor den Hinweisen (also am Ende des vorhergehenden Tages):
// Beginn einer Zeit des Kirchenjahres, Wechsel der Bände von Messlektionar, Stundenbuch und
// Lektionar zum Stundenbuch.
//
// Schlüssel: Kürzel des Tages (App-Schreibweise); 'pentecostMonday' über aroundPentecost 61.
//   text  Text oder Funktion (ly) => Text; ly = Jahr I/II des Lektionars zum Stundenbuch
//         (Excel Lj_W, gilt auch für die Wochentagsreihe des Messlektionars)
//   {month}  Stelle für die Monatsüberschrift, wenn der Tag ein Monatserster ist; sie steht dann
//         nur hier, nicht am Anfang des Tages (Pfingstmontag am 1.6.)
//   gap   Folgen Hinweise, steht dazwischen ein weiterer Absatz (^h); in Excel bedingt über
//         Kombi P (Überschrift der Hinweise)
// Die Advents- und die Weihnachtszeit beginnen mit der Vigil des 1. Adventssonntags (vigils.js).
// ^!LektStB …^0! (rot, nur im Druck): Stelle für die Formatvorlage Fz_Lekt (Fußzeile mit dem
// Band des Lektionars zum Stundenbuch), in der Schlussredaktion von Hand zuzuweisen.

const ORDINARY_TIME = '^fZEIT „IM JAHRESKREIS“^n';
const BREVIARY_BAND_III = '^fStB^n und ^fLitHor^n: ^fBand III^n^h';

const EASTER_SEASON = '^fOSTERZEIT^n^jDie Zeit der ^fFünfzig Tage vom Sonntag der Auferstehung bis Pfingstsonntag^n wird als ^f„der große Tag des Herrn“^n gefeiert. '
    + 'In diesen Tagen wird vor allem das ^f„Halleluja“^n gesungen, ^f^kder^0k Gesang der Osterzeit^n (vgl.°GOK°22); '
    + 'er sollte in dieser Zeit neben den charakteristischen ^fOsterliedern mit Halleluja^n (GL°318, 322, 324, 326, 328, 331, 332, 333, 337) als ^feigener Hallelujaruf^n in Erscheinung treten, '
    + 'etwa als Kehrvers zum Antwortpsalm, als Ruf vor dem Evangelium (GL°174^_176) und als österlicher Entlassungsruf: „Gehet hin in Frieden, Halleluja, Halleluja …“ in der gesungenen Form. '
    + '^fDie ersten acht Tage der Osterzeit bilden die Osteroktav und werden wie Hochfeste des Herrn begangen; während der Osteroktav Komplet vom So nach der 1. oder 2.°Vp mit eigenem Responsorium^n. '
    + '^fMarianische Antiphon während der ganzen Osterzeit: „Regina caeli“^n (GL°666^v,3^0v) oder ^f„Freu dich, du Himmelskönigin“^n (vgl.°GL°525).^h^h';

/** Band des Lektionars zum Stundenbuch mit Prüfstelle für die Fußzeile */
const lectionaryBand = (ly, band, weeks) => `^fLektionar zum StB ${ly}/${band}^n (${weeks})^!LektStB  ${ly}/${band}^0!^h`;

export const seasons = {
    // Montag nach Taufe des Herrn
    'j-1-1': {
        text: (ly) => `^fEnde der Weihnachtszeit^n^j${ORDINARY_TIME} (1. Teil)^lvom°Montag°nach°dem°Fest°der°Taufe°des°Herrn bis°zum°Dienstag°vor°dem°Aschermittwoch`
            + `^jPerikopen an den Wochentagen: ^fML V, Jahr ${ly}^n^h${BREVIARY_BAND_III}^fLektionar zum StB ${ly}/4^n^h`,
        gap: true,
    },
    // Aschermittwoch
    'q-0-3': {
        text: (ly) => '^fDIE QUADRAGESIMA – ÖSTERLICHE°BUSSZEIT°–°FASTENZEIT^n^jPerikopen an den Wochentagen: ^fML°IV^n^h'
            + `^fStB^n und ^fLitHor^n: Band II^h^fLektionar°zum°StB°${ly}/2^n^h`,
        gap: true,
    },
    // Palmsonntag
    'q-6-0': { text: '^fHEILIGE WOCHE – KARWOCHE^n^j' },
    // Ostersonntag
    'o-1-0': { text: (ly) => `${EASTER_SEASON}^fLektionar zum StB ${ly}/3^n^h` },
    // Ostermontag
    'o-1-1': { text: '^fEnde der Drei Österlichen Tage^n^j' },
    // Pfingstmontag; fällt er auf den 1.6., steht die Monatsüberschrift nach „Ende der Osterzeit“
    pentecostMonday: {
        text: (ly) => `^fEnde der Osterzeit^n^j{month}${ORDINARY_TIME} (2. Teil)^lvom Pfingstmontag bis vor der 1. Vesper vom 1.°Advent`
            + `^jPerikopen an den Wochentagen: ^fML V, Jahr ${ly}^n^h${BREVIARY_BAND_III}${lectionaryBand(ly, 5, 'bis zur 13. Woche i. Jkr.')}`,
        gap: true,
    },
    'j-14-0': { text: (ly) => lectionaryBand(ly, 6, '14.–20. Woche i. Jkr.'), gap: true },
    'j-18-0': { text: '^fOffizium: LitHor: Band IV^n^h', gap: true },
    'j-18-1': { text: (ly) => `Perikopen an den Wochentagen: ^fML VI, Reihe ${ly}^n^h`, gap: true },
    'j-21-0': { text: (ly) => lectionaryBand(ly, 7, '21.–27. Woche i. Jkr.'), gap: true },
    'j-28-0': { text: (ly) => lectionaryBand(ly, 8, '28.–34. Woche i. Jkr.'), gap: true },
};
