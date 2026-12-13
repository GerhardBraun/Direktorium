// Übersetzung zwischen den Kürzeln der App (swdCombined) und den Kürzeln der Excel-Mappe (lk)
//
// Die Kürzel stimmen bis auf drei Abweichungen überein:
//   1. Fastenzeit: Excel f, App q
//   2. Feiern nach Pfingsten: Excel führt sie als Osterzeit (o-8-1, o-9-…), die App als Tag im
//      Jahreskreis und kennzeichnet sie über aroundPentecost
//   3. Weihnachtstage vor dem Sonntag nach Weihnachten: Excel zählt sie noch zur 4. Adventswoche
//      (a-4-…), die App führt sie als w-0-…
// Nur für den Abgleich mit den Excel-Daten (Kj ist nach lk geordnet).

const PENTECOST_CODES = {
    61: 'o-8-1',   // Pfingstmontag
    60: 'o-9-0',   // Dreifaltigkeitssonntag
    64: 'o-9-4',   // Fronleichnam
    65: 'o-9-5',   // Heiligstes Herz Jesu
    66: 'o-9-6',   // Unbeflecktes Herz Mariä
};

/** Excel-Kürzel (lk) aus dem Ergebnis von getLiturgicalInfo */
export function toExcelCode(info) {
    if (PENTECOST_CODES[info.aroundPentecost]) return PENTECOST_CODES[info.aroundPentecost];
    const code = info.swdCombined;
    if (code.startsWith('q-')) return 'f-' + code.slice(2);
    if (code.startsWith('w-0-')) return 'a-4-' + code.slice(4);
    return code;
}
