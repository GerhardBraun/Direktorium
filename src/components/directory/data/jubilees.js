// Direktorium-Generator, Baustein 9: Jubiläen (Kombi M, Excel Blatt Jubiläen)
//
// Geburtstage und Jahrestage von Papst und Bischöfen. Hinweis am Jahrestag (vor dem Tag, deshalb
// „Morgen ist der …“), wenn die Zahl der Jahre durch every teilbar ist (1: jährlich,
// 5: alle 5 Jahre), nicht im Jahr des Ereignisses selbst.
//   date      Datum des Ereignisses (JJJJ-MM-TT)
//   every     Rhythmus in Jahren
//   occasion  Anlass („Geburtstag“, „Jahrestag der Priesterweihe“ …)
//   person    „von Bischof …“, „unseres Bischofs …“
//   text      statt des Punktes am Ende (Excel: Spalte I), optional

export const jubilees = [
    { date: '1970-01-15', every: 1, occasion: 'Geburtstag', person: 'von Bischof Michael' },
    { date: '1943-02-15', every: 1, occasion: 'Geburtstag', person: 'von Bischof em. Heinz Josef Algermissen' },
    { date: '1954-02-20', every: 1, occasion: 'Geburtstag', person: 'von Weihbischof Karlheinz Diez' },
    { date: '2025-05-08', every: 1, occasion: 'Jahrestag der Wahl', person: 'von Papst Leo' },
    { date: '2025-05-18', every: 1, occasion: 'Jahrestag der Amtseinführung', person: 'von Papst Leo' },
    { date: '2019-03-31', every: 1, occasion: 'Jahrestag der Amtseinführung', person: 'unseres Bischofs Michael' },
    { date: '1997-05-11', every: 5, occasion: 'Jahrestag der Priesterweihe', person: 'unseres Bischofs Michael' },
    { date: '2018-06-05', every: 5, occasion: 'Jahrestag der Emeritierung', person: 'von Bischof em. Heinz Josef Algermissen' },
    { date: '2014-12-12', every: 5, occasion: 'Jahrestag der Bischofsweihe', person: 'von Papst Leo' },
    { date: '1969-07-19', every: 5, occasion: 'Jahrestag der Priesterweihe', person: 'von Bischof em. Heinz Josef Algermissen' },
    { date: '2000-07-23', every: 5, occasion: 'Todestag', person: 'von Erzbischof Johannes Dyba' },
    { date: '2013-09-08', every: 5, occasion: 'Jahrestag der Bischofsweihe', person: 'unseres Bischofs Michael' },
    { date: '1996-09-21', every: 5, occasion: 'Jahrestag der Bischofsweihe', person: 'von Bischof em. Heinz Josef Algermissen' },
    { date: '2004-09-26', every: 5, occasion: 'Jahrestag der Bischofsweihe', person: 'von Weihbischof Karlheinz Diez' },
    { date: '1982-06-19', every: 5, occasion: 'Jahrestag der Priesterweihe', person: 'von Papst Leo' },
    { date: '2018-12-13', every: 1, occasion: 'Jahrestag der Ernennung', person: 'unseres Bischofs Michael' },
    { date: '1955-09-14', every: 1, occasion: 'Geburtstag', person: 'von Papst Leo' },
    { date: '1978-10-10', every: 5, occasion: 'Jahrestag der Priesterweihe', person: 'von Weihbischof Karlheinz Diez' },
];
