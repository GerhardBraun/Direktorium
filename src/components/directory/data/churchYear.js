// Direktorium: Angaben aus dem Kirchenjahr, die nicht aus Regeln folgen
// (entspricht den Einzeleinträgen im Blatt Kj von Direktorium.xlsm)
//
// Schlüssel: das Kürzel der App (swdCombined, z. B. 'q-6-4'); bewegliche Feiern, deren
// Kürzel von Jahr zu Jahr wechselt, unter einem Namen (siehe churchYearKey in header.js).
// Die Datenbank wird nach Bedarf erweitert:
//   header          Titel (Kj_Titel)
//   headerAddition  Titel-Zusatz (Kj_Titel_Zusatz), beginnt mit „ – “
//
// Die Titel stehen ohne ^a (Applikationspflicht, im Druck ein Kreuz): das setzt header.js
// nach Regel (hasApplicationDuty).
//
// Steuerzeichen (Word-Makro AA_Direktorium): ^a Applikationspflicht, ^t Tabulator,
// ^f … ^n fett, ^qh Absatzformat Hochfest, ^qf Absatzformat Fest, ^l Zeilenwechsel,
// ° geschütztes Leerzeichen

export const churchYear = {
    // Advent und Weihnachtszeit
    'a-3-0': { header: '^t^f3.°Adventssonntag (Gaudete)^n' },
    holyFamily: {
        header: '^t^qfFest der Hl. Familie^n ^fJesus, Maria, Josef^n – ^fSonntag in der Weihnachtsoktav^n – ^fFamiliensonntag^n',
        office: ' – {psalt} – Te°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°So°der°I.°Woche',
    },
    // am 2.1. (nach Neujahr) bzw. 7.1. (nach Erscheinung) ohne Erste Vesper: Verweis auf die Seite im StB am Tag
    'w-2-0': {
        header: '^t^f2. Sonntag nach Weihnachten^n',
        office: {
            afterSolemnity: '^l{psalt} – Off:°^<StB°I°249ff – Te°Deum',
        },
    },
    baptism: { header: '^t^qfTaufe des Herrn^n, ^fFest^n', office: {
        afterSolemnity: '^l^fOff^n:°^<StB°I°327 – Te°Deum – Kl.°Hore:°eig°Ant, Ps°vom°So°der°{psaltRoman}.°Woche',
        default: ' – Te°Deum – Kl.°Hore:°eig°Ant, Ps°vom°So°der°{psaltRoman}.°Woche',
    } },

    // Fastenzeit und Karwoche
    'q-0-3': {
        header: '^t^fAschermittwoch – Fast- und Abstinenztag^n',
        office: ' – {psalt}; ^wzu den Ld können auch die Ant u. Ps vom Freitag der III.°Woche genommen werden.^0w',
    },
    'q-0-4': { header: '^t^fVom Wochentag^n nach Aschermittwoch' },
    'q-0-5': { header: '^t^fVom Wochentag^n nach Aschermittwoch' },
    'q-0-6': { header: '^t^fVom Wochentag^n nach Aschermittwoch' },
    'q-4-0': { header: '^t^f4. Fastensonntag (Laetare)^n' },
    'q-6-0': { header: '^t^qhPalmsonntag vom Leiden des Herrn^n' },
    'q-6-1': { header: '^t^fMontag der Karwoche^n' },
    'q-6-2': { header: '^t^fDienstag der Karwoche^n' },
    'q-6-3': { header: '^t^fMittwoch der Karwoche^n' },
    'q-6-4': {
        header: '^t^qhGründonnerstag^n oder ^fHoher Donnerstag^n',
        office: '^l^fOff vom Tag^n. Zur Lh können auch die Ant u.°Ps vom Freitag der°III.°Woche genommen werden.',
    },
    'q-6-5': { header: '^t^qhKarfreitag^n – ^fFast- und Abstinenztag^n', office: ' – ^fOff°eig^n' },
    'q-6-6': { header: '^t^fKarsamstag^n', office: ' – ^fOff°eig^n' },

    // Osterzeit
    'o-1-0': {
        header: '^t^qhHochfest der Auferstehung des Herrn^n – ^fOstersonntag^n',
        office: '',
    },
    'o-1-1': { header: '^t^fOstermontag^n' },
    'o-1-2': { header: '^t^fDienstag der Osteroktav^n' },
    'o-1-3': { header: '^t^fMittwoch der Osteroktav^n' },
    'o-1-4': { header: '^t^fDonnerstag der Osteroktav^n' },
    'o-1-5': { header: '^t^fFreitag der Osteroktav^n' },
    'o-1-6': { header: '^t^fSamstag der Osteroktav^n' },
    'o-2-1': { header: '^t^fVom Wochentag^n – 2.°Woche°der°Osterzeit' },
    ascension: {
        header: '^t^qhChristi Himmelfahrt^n, ^fHochfest^n',
        office: '^lTe°Deum°–°Kl.°Hore:°eig°Ant°und°Ps',
    },
    'o-8-0': {
        header: '^t^qhPfingstsonntag^n, ^fHochfest^n',
        office: '^lTe°Deum°–°Kl.°Hore:°eig°Ant°und°Ps',
    },

    // Feiern nach Pfingsten
    pentecostMonday: {
        header: '^t^fPfingstmontag – Maria,°Mutter°der°Kirche,°Ged^n',
        office: '^l^fOff vom Ged^n (Com Maria, Montag der {week}.°Woche im°Jahreskreis) – {psalt}',
    },
    trinity: {
        header: '^t^qhDreifaltigkeitssonntag^n, ^fHochfest^n',
        office: {
            I: '^lLektionar°zum°StB°I/5,°218 – Te°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°So°der°I.°Woche',
            II: '^lLektionar°zum°StB°II/5,°237 – Te°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°So°der°I.°Woche',
        },
    },
    corpusChristi: {
        header: '^t^qhHochfest des Leibes und Blutes Christi^n ^f(Fronleichnam)^n',
        office: {
            I: '^lLektionar°zum°StB°I/5,°222 – Te°Deum – Kl.°Hore:°eig°Ant,°ErgPs',
            II: '^lLektionar°zum°StB°II/5,°241 – Te°Deum – Kl.°Hore:°eig°Ant,°ErgPs',
        },
    },
    sacredHeart: {
        header: '^t^qhHeiligstes Herz Jesu^n, ^fHochfest – Weltgebetstag°für°die°Heiligung°der°Priester^n',
        office: {
            I: '^lLektionar°zum°StB°I/5,°228 – Te°Deum – Kl.°Hore:°eig°Ant,°ErgPs',
            II: '^lLektionar°zum°StB°II/5,°247 – Te°Deum – Kl.°Hore:°eig°Ant,°ErgPs',
        },
    },
    immaculateHeart: {
        header: '^t^fUnbeflecktes Herz Mariä^n, ^fGed^n',
        office: {
            I: '^l^fOff^n: ^<StB III 783; Lektionar°zum°StB°I/5,°252a',
            II: '^l^fOff^n: ^<StB III 783; Lektionar°zum°StB°II/5,°272',
        },
    },

    // Jahreskreis
    'j-34-0': {
        header: '^t^qhChristkönigssonntag^n, ^fHochfest^n^l(letzter (34.) Sonntag im Jahreskreis) – ^fDiözesaner°Weltjugendtag^n',
        office: ' – Te°Deum – Kl.°Hore:°eig°Ant,°Ps°vom°So°der°I.°Woche',
    },

    // Titel-Zusätze (Osterzeit: Pfingstnovene ab dem Freitag nach Christi Himmelfahrt)
    'o-2-0': {
        headerAddition: ' – ^fWeißer°Sonntag – Sonntag°der°Göttlichen°Barmherzigkeit^n',
        office: ' – Off°eig°–°Te°Deum',
    },
    'o-4-0': { headerAddition: ' – ^fWeltgebetstag°für°geistliche°Berufe^n' },
    'o-6-0': { headerAddition: ' – „^fBittsonntag^n“' },
    'o-6-5': { headerAddition: ' – 1.°Tag°der°Pfingstnovene' },
    'o-6-6': { headerAddition: ' – 2.°Tag°der°Pfingstnovene' },
    'o-7-0': { headerAddition: ' – 3.°Tag°der°Pfingstnovene' },
    'o-7-1': { headerAddition: ' – 4.°Tag°der°Pfingstnovene' },
    'o-7-2': { headerAddition: ' – 5.°Tag°der°Pfingstnovene' },
    'o-7-3': { headerAddition: ' – 6.°Tag°der°Pfingstnovene' },
    'o-7-4': { headerAddition: ' – 7.°Tag°der°Pfingstnovene' },
    'o-7-5': { headerAddition: ' – 8.°Tag°der°Pfingstnovene' },
    'o-7-6': { headerAddition: ' – 9.°Tag°der°Pfingstnovene' },
    'j-33-0': { headerAddition: ' – ^fVolkstrauertag^n – ^fWelttag°der°Armen^n' },
};
