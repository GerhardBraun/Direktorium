// Direktorium-Generator: Vigilfeiern – zusätzlicher Eintrag am Vorabend eines Hochfestes
// (Excel: Blatt Verweise, Zeilen 111–129, Spalten B–K; im Druck Kombi N des Festtags, in der App
// Ausgabe T/U des Vortags, in der ICS am Vortag angehängt).
//
// Je Vigil:
//   code / date   Festtag (Kürzel des Kirchenjahres bzw. MM-TT)
//   intro         Text vor den Hinweisen (Druck und App am Vorabend), Funktion (frame des Festtags)
//                 oder Text; icsIntro: der Teil davon, der am Festtag in der ICS steht
//   heading       Überschrift der Hinweise in der ICS (im Druck immer „Hinweise:“)
//   notes         Hinweise am Vorabend; je Eintrag Text oder { text, day, ics }:
//                   day: true  auch am Festtag (nur ICS), mit dem Wortlaut „morgen“, der in der
//                        ICS zu „heute“ wird; day: '…' dort mit eigenem Wortlaut
//                   ics: false am Vorabend nicht in der ICS (Excel ^o- … ^0o-)
//                   when(feast) Bedingung (frame des Festtags)
//                 Ein Eintrag mit eve: false steht nur am Festtag.
//   liturgy       Zeile „abends: …“; {compline}: „1.°Kp°vom°So“, fett, außer am Samstag
//                 (dann folgt die Sonntagskomplet ohnehin)
//
// ^< verhindert, dass „morgen“ in App und ICS zu „heute“ wird (am Vorabend gilt „morgen“).

// Beschreibung der Adventszeit (Excel Advent_Jahreszeit, Verweise A117–A121)
const ADVENT_SEASON = '^ol^fADVENTSZEIT^n^j'
    + 'Die Adventszeit hat einen dreifachen Charakter. Sie ist erstens Vorbereitungszeit auf die weihnachtlichen Hochfeste mit ihrem ^fGedächtnis des ersten Kommens des Gottessohnes^n zu den Menschen. '
    + 'Zweitens ist sie eine besondere Zeit der ^fAufmerksamkeit und Wachsamkeit für die Ankunft Christi heute^n, an jedem Tag, mitten im Alltag und im menschlichen Leben. '
    + 'Und drittens lenkt sie die Herzen zugleich durch dieses Gedenken an die erste Ankunft des Herrn, die Vorbereitung auf Weihnachten und sein tägliches neues (An-)Kommen hin zur ^fErwartung der Ankunft Christi am Ende der Zeiten^n. '
    + 'Unter allen drei Gesichtspunkten ist die Adventszeit ^feine Zeit wachsamer, hingebender und freudiger Erwartung^n.^h^h';

// Lesejahre des neuen Kirchenjahres (Verweise A123–A125; Lj_So_Adv, ML_So_Adv, Lj_W_Adv)
function adventYears(feast) {
    const sunday = feast.sundayCycle;
    const volume = ['I', 'II', 'III']['ABC'.indexOf(sunday)];
    return `Es°beginnt°das°^fLesejahr°${sunday}^n^lfür°die°Messperikopen°an°den Sonntagen°(^f^<ML°${sunday}/${volume}^n).^h`
        + `Es°beginnt°das°^fLesejahr°${feast.lectionaryYear}^n^lder°Lektionar-Faszikel°zum°StB (^fLektionar°zum°StB°${feast.lectionaryYear}/1^n).^h`
        + 'Perikopen an den Wochentagen: ^f^<ML°IV^n.^h^fStB^n und ^fLitHor^n: ^fBand I^n.^h';
}

// Osterkerze am Ende der Osterzeit (am Vorabend nicht in der ICS; dort am Pfingstsonntag)
const PENTECOST_EASTER_CANDLE = 'Zum ^fEnde der Osterzeit am Pfingstsonntagabend^n empfiehlt es sich, der ^fOsterkerze^n einen würdigen ^fPlatz beim Taufbecken^n zu geben. An ihr werden in der Tauffeier die Taufkerzen entzündet. Bei Begräbnissen kann die Osterkerze an den Sarg oder bei Begräbnismessen in den Altarraum gestellt und angezündet werden (vgl. FOV°99). Außer bei diesen beiden besonderen Feiern darf sie jedoch außerhalb der Osterzeit nicht angezündet werden und auch nicht im Altarraum stehen.';

const weekday = (frame) => frame.liturgicalInfo.dayOfWeek;

// Hochfest am Samstag: keine Vorabendmesse zum Sonntag am Abend des Hochfestes
const noSundayEveNote = (name) => ({
    text: (feast) => `^fDie Vorabendmesse zum ${feast.nextSundayWeek}. Sonntag im Jkr. kann m^<orgen nicht gefeiert werden^n, da ${name} in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr.{Dir_Rang}. ^fM^<orgige Abendmessen sind Messfeiern des Hochfestes.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.`,
    when: (feast) => weekday(feast) === 6,
    day: true,
});
// Hochfest am Freitag: kein Freitagsopfer
const FRIDAY_NOTE = {
    text: 'Wegen des Hochfestes entfällt m^<orgen die Verpflichtung zum Freitagsopfer.',
    when: (feast) => weekday(feast) === 5,
    day: true,
};
const HYMN_SHEET = {
    text: 'Für den Gesang des ^fHymnus aus dem Stundenbuch als Gemeindelied^n steht unter www.direktorium.bistum-fulda.de ein Liedblatt zum Download bereit.',
    day: true,
};
const SOLEMNITY_HEADING = 'Hinweise zum Hochfest und zur Vigilmesse';
const VIGIL_COMPLINE = '^bs^f1.°Vp°vom°folg°H^n°–°{compline}';

export const vigils = [
    {
        key: 'advent',
        code: 'a-1-0',
        // Druck/App am Vorabend: Ende des Kirchenjahres, Adventszeit, Beginn des neuen Kirchenjahres
        intro: (feast) => [
            'vor einer etwaigen Vorabendmesse und der Vesper:^l^fEnde des alten Kirchenjahres^n^j',
            ADVENT_SEASON,
            '^fBeginn des neuen Kirchenjahres^n^lmit der 1. Vesper bzw. der Vorabendmesse zum°1.°Adventssonntag^j',
            adventYears(feast),
        ].join(''),
        icsIntro: (feast) => ADVENT_SEASON + adventYears(feast),
        heading: 'Hinweise',
        notes: [
            { text: '^fDie Sonn- und Wochentage des Advent^n haben jeweils ein eigenes Offizium. Vor dem Off des 1.°AdvSo sind Hymnen für den ersten Teil der Adventszeit (bis 16.°Dezember) angegeben (^<StB°I°3ff).', day: true },
            { text: 'Am Schluss der Komplet steht in der Advents- und Weihnachtszeit die Marianische Antiphon ^f„Alma Redemptoris Mater“^n (^<GL°666^v,1^0v) bzw. ^f„Erhabene Mutter des Erlösers“^n (vgl.°^<GL°530).', day: true },
            { text: '^fDas „Gloria“ entfällt an den Sonntagen der Adventszeit.^n', day: true },
            { text: 'Sofern nichts anderes angegeben ist, wird bis zum 16.°Dez. in der Regel eine der Adventspräfationen°I^_IV genommen, vom 17.°bis 24.°Dez. aber vor allem Adventspräfation°V.', day: true },
            { text: 'Die ^fMarienmesse im Advent (Roratemesse)^n ist unter den in der Einführung zum ^<Direktorium {Dir_Votiv} genannten Voraussetzungen bis zum 16.°Dez. gestattet außer an Sonntagen, Hochfesten und Festen. ^<MB°890f mit den laufenden Tageslesungen, oder ^<MBm und MLm Nrr.°1^_3; Farbe: weiß.', day: true },
            { text: 'In der kommenden Woche werden die ^fWinterquatember^n an einem oder mehreren Tagen (nach Wahl) begangen als Tag(e) religiöser Erneuerung. ^fThema: Friede^n. Vorschlag für die Wahl des Messformulars: Quatembermesse, ^<MB°265, oder Nr.°17, 21 oder°22 aus den „Messen für besondere Anliegen“ (^<MB°1054^_1059/²1078^_1084), AdvPräf, Farbe: violett. LL und Evv: Perikopen für besondere Anliegen, ^<ML°VIII°201^_217.', day: true },
            { text: '^fDer Blumenschmuck und die Musik^n mögen im Advent sehr gemäßigt sein. Die Musik soll auf Weihnachten vorbereiten.', day: true },
            { text: 'Zur ^fSegnung des Adventskranzes/der (mitgebrachten) Adventskränze^n {Ben_Adv} oder ^<GL°24.', day: true },
        ],
        // Druck: Tag des Vorabends als Marginalie (rot markiert, ^!); ICS: Seite im Messbuch
        liturgy: '^olv^t^kabends:^0k ggf. ^fVorabendmesse vom So^n^o+  (^<MB°3/²1)^0o+^bs^f1.°Vp°vom°So^n°(^<StB°I°10ff) – 1.°Kp°vom°So',
    },
    {
        key: 'pentecost',
        code: 'o-8-0',
        intro: '^fHOCHHEILIGES PFINGSTFEST^n^j',
        heading: SOLEMNITY_HEADING,
        notes: [
            'Die ^fVorabendmesse zu Pfingsten^n kann durch eine vermehrte Zahl der Schriftlesungen zu einer ^fPfingstvigil^n erweitert werden (HR,°S.°5^_9°/°MBkl°1228^_1232). Diese Pfingstvigil kann auch als eigener Wortgottesdienst gehalten werden.',
            'Aus pastoralen Gründen können in der Vigilmesse auch die Perikopen vom Pfingstsonntag genommen werden.',
            { text: '^fM^<orgen endet die Zeit der Osterkommunion^n.', day: true },
            { eve: false, day: PENTECOST_EASTER_CANDLE },
            {
                text: '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man heute Abend oder m^<orgen in einer Kirche oder Kapelle andächtig dem feierlichen Gesang des ^fHymnus „Veni, Creator Spiritus“^n (GL°341) bzw. ^f„Komm, Heil’ger Geist“^n (GL°342) beiwohnt.',
                day: '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man heute in einer Kirche oder Kapelle andächtig dem feierlichen Gesang des ^fHymnus „Veni, Creator Spiritus“^n (GL°341) bzw. ^f„Komm, Heil’ger Geist“^n (GL°342) beiwohnt.',
            },
            { text: PENTECOST_EASTER_CANDLE, ics: false },
        ],
        liturgy: 'r^t^kabends:^0k ggf. ^fVigilmesse von Pfingsten^n, ^oeGl,°Cr, eig°Präf und in°den Hg°I^_III eig°Einschub wie m^<orgen, FSS:°^<MB°546, Entlassungsruf:°^<MB°531' + VIGIL_COMPLINE,
    },
    {
        key: 'johnBaptist',
        date: '06-24',
        heading: SOLEMNITY_HEADING,
        notes: [
            'Aus pastoralen Gründen können in der ^fVigilmesse vom Hochfest der Geburt des hl. Johannes des Täufers^n auch die Perikopen der Tagesmesse genommen werden.',
            { text: 'Zum m^<orgigen Hochfest der Geburt des hl. Johannes des Täufers passen die ^fLieder ^<GL°748^v,3^0v und ^<GL°871^n; letzteres kann auch nach der Melodie ^<GL°795 gesungen werden oder – ohne den Kehrvers, nur die Strophen – nach den Melodien ^<GL°236 oder ^<GL°282.', day: true },
            HYMN_SHEET,
            noSundayEveNote('das Hochfest der Geburt des hl. Johannes des Täufers'),
            FRIDAY_NOTE,
        ],
        liturgy: 'w^t^kabends:^0k ggf. ^fVigilmesse von der Geburt des hl. Johannes des Täufers^n, ^oeGl,°Cr, eig°Präf und in°den Hg°I^_III eig°Einschub wie m^<orgen, FSS:°^<MB°560' + VIGIL_COMPLINE,
    },
    {
        key: 'peterPaul',
        date: '06-29',
        heading: SOLEMNITY_HEADING,
        notes: [
            'Aus pastoralen Gründen können in der ^fVigilmesse vom Hochfest der hll. Petrus und Paulus^n auch die Perikopen der Tagesmesse genommen werden.',
            { text: 'Zum m^<orgigen Hochfest passt das ^fLied ^<GL°873, bes. Str.°3^n (auch nach der Melodie ^<GL°280 singbar).', day: true },
            HYMN_SHEET,
            noSundayEveNote('das Hochfest der hll. Apostel Petrus und Paulus'),
            FRIDAY_NOTE,
        ],
        liturgy: 'r^t^kabends:^0k ggf. ^fVigilmesse vom hl. Petrus und hl.°Paulus^n, ^oeGl,°Cr, eig°Präf wie m^<orgen, n.B.°Hg°I, FSS:°^<MB°556' + VIGIL_COMPLINE,
    },
    {
        key: 'assumption',
        date: '08-15',
        heading: SOLEMNITY_HEADING,
        notes: [
            { text: '^fDas Hochfest der Aufnahme Mariens in den Himmel ist im Bistum Fulda kirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}.', day: true },
            'Aus pastoralen Gründen können in der ^fVigilmesse vom Hochfest der Aufnahme Mariens in den Himmel^n auch die Perikopen der Tagesmesse genommen werden.',
            { text: 'Zur ^fKräutersegnung^n {Ben_Kräuter}.', day: true },
            {
                text: 'Am Schluss der Komplet kann heute und m^<orgen passenderweise die ^fMarianische Antiphon „Ave Regina caelorum“^n (^<GL°666^v,2^0v) bzw. ^f„Ave, du Himmelskönigin“^n (vgl.°^<GL°868) gewählt werden, n.B. auch in der gesamten Oktav bis zum Ged Maria Königin am 22.°August.',
                day: 'Am Schluss der Komplet kann heute passenderweise die ^fMarianische Antiphon „Ave Regina caelorum“^n (^<GL°666^v,2^0v) bzw. ^f„Ave, du Himmelskönigin“^n (vgl.°^<GL°868) gewählt werden, n.B. auch in der gesamten Oktav bis zum Ged Maria Königin am 22.°August.',
            },
            noSundayEveNote('das Hochfest der Aufnahme Mariens in den Himmel'),
            FRIDAY_NOTE,
        ],
        liturgy: 'w^t^kabends:^0k ggf. ^fVigilmesse von der Aufnahme Mariens in den Himmel^n, ^oeGl,°Cr, eig°Präf und in°den Hg°I^_III eig°Einschub wie m^<orgen, FSS:°^<MB°554' + VIGIL_COMPLINE,
    },
];
