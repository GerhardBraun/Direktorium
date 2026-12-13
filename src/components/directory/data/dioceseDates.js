// Direktorium: Termine des Bistums, die von Jahr zu Jahr wechseln können
// (in Direktorium.xlsm im Blatt Mottos, Zeile 3; künftig hier zusammen mit den anderen
// Bistumsterminen wie Bonifatiusfest und Priestertag)
//
// Chrisammesse: ihr eigentlicher Platz ist der Gründonnerstag; im Bistum Fulda wird sie auf
// den Dienstag der Karwoche verlegt. weekday: 1 = Montag … 3 = Mittwoch (Excel: Chrisam_Termin,
// nur Montag bis Mittwoch der Karwoche); years: abweichender Wochentag in einzelnen Jahren.

export const dioceseDates = {
    chrismMass: { weekday: 2, years: {} },
};

/** Wochentag der Chrisammesse in der Karwoche des Jahres */
export const chrismMassWeekday = (year) => dioceseDates.chrismMass.years[year] ?? dioceseDates.chrismMass.weekday;
