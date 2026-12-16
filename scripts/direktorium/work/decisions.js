// Entscheidungen zu den Namensformen (aus den Entscheidungslisten), angewandt von
// build-saint-info.mjs auf die Arbeitsdatenbank. Schlüssel: Diözese|Monat|Tag|Source.
//   Dir_Name, Dir_Genitiv, Kalenderzuordnung  überschreiben die vorgefüllten Werte
//   buttonException  Button der App bleibt bewusst anders als die Ableitung (Sonderfall)
//   cancelExtra      Zusatzsatz zum Entfall-Hinweis (z. B. Liedvorschlag)

export const decisions = {
    // 2.1.: „der Große“ entfällt im Genitiv
    'AAA|1|2|oblig': { Dir_Genitiv: 'der hll. Basilius und Gregor von Nazianz' },
    'Fulda|2|12|d1': {
        cancelExtra: 'Auch in den Sonntagsmessen können aber die passenden Strophen ^<GL°877^v,6+8^0v des Bonifatiusliedes gesungen werden.',
    },
    // 15.3.: Zacharias gehört zu d11 im Fuldaer Kalender („im Dom zu Fulda“)
    'AAA|3|15|n1': { Dir_Name: '^fHl. Klemens Maria Hofbauer^n, Ordpr', Kalenderzuordnung: 'RK' },
    'Fulda|3|15|d11': { Dir_Name: '^fHl. Zacharias^n, Pp' },
    'AAA|5|1|n1': { Dir_Genitiv: 'des hl. Josef des Arbeiters' },
    // [ürdige]: im Druck „Ehrw.“, sonst ausgeschrieben
    'AAA|5|25|n1': { Dir_Name: '^fHl. Beda der Ehrw[ürdige]^n, Ordpr, Kl' },
    'Fulda|7|7|d11': { buttonException: true },
    'AAA|7|12|n1': { buttonException: true, Dir_Genitiv: 'der hll. Louis und Marie Zelie Martin' },
};
