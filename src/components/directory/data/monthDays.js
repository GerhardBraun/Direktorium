// Direktorium-Generator: Tage, die nach ihrer Stellung im Monat bestimmt werden
// (entspricht dem Blatt Monat von Direktorium.xlsm)
//
// Schlüssel: die Datumsformate aus LitCalendar (liturgicalInfo.date):
//   ordinal      'M-N-W'   N-ter Wochentag W im Monat M (z. B. '10-1-0' = 1. Sonntag im Oktober)
//   ordinalLast  'M-LN-W'  N-ter Wochentag W vom Monatsende (z. B. '9-L2-0' = vorletzter Sonntag
//                          im September)
//   W: 0 = Sonntag … 6 = Samstag
//
// headerAddition  Titel-Zusatz (Monat_Titel_Zusatz), beginnt mit „ – “
// massAddition    Ergänzung zur Messe (Messe_Ergänzung), eigener Absatz
//
// Die Datenbank wird nach Bedarf erweitert (Hinweise, Messe-Ergänzungen folgen später);
// bisher nur die Einträge mit Titel-Zusatz.
// Steuerzeichen: siehe churchYear.js

export const monthDays = {
    '1-L1-0': {
        headerAddition: ' – ^fSonntag°des°Wortes°Gottes^n – ^fÖkumenischer°Bibelsonntag^n',
    },
    '7-4-0': { headerAddition: ' – ^fWelttag°der°Großeltern°und°Senioren^n' },
    '9-1-5': { headerAddition: ' – ^fÖkumenischer°Schöpfungstag^n' },
    '9-2-0': { headerAddition: ' – ^fWelttag°der°sozialen°Kommunikationsmittel^n' },
    '9-L2-0': { headerAddition: ' – ^fCaritassonntag^n' },
    '9-L1-0': { headerAddition: ' – ^fWelttag°des°Migranten°und°Flüchtlings^n' },
    '10-1-0': {
        headerAddition: ' – ^fErntedanksonntag^n',
        massAddition: '^pw/g^tOder ^fMs zum Erntedank^n, ^<MB°1066f/²1094f, Gl,°Cr, bes. Fürbitten, SoPräf°V, n.B.°Hg°IV, FSS {Ben_Ernte_FSS} (= ^<MB°536f „An Neujahr“, jedoch ohne die Worte „im neuen Jahr“ im ersten Abschnitt) oder ^<MB°566f; LL und Ev vom So oder aus den AuswL ^<ML°VIII°245^_252; 286ff',
    },
    '10-4-0': {
        headerAddition: ' – ^fWeltmissionssonntag^n',
        massAddition: '^pg^tOder ^fVotivmesse für die Ausbreitung des Evangeliums^n (^<MB°1047ff/²1069ff), Gl,°Cr, bes.°Fürbitten, SoPräf°I°oder°III°oder°VIII oder Präf und Hg°„Jesus,°unser°Weg“ (Hg°für Messen für besondere Anliegen°III), FSS:°^<MB°552, L°und°Ev vom So oder aus den AuswL (^<ML°VIII°133^_144).',
    },
    '11-3-0': { headerAddition: ' – ^fDiasporasonntag^n' },
};
