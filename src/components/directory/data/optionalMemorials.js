// Direktorium: nichtgebotene Gedenktage (Alternativen) und Kommemorationen nach Datum
// (entspricht im Blatt Kal von Direktorium.xlsm den Spalten „Titel-Ergänzung“ (P) und
// „Kommemoration“ (Q); erzeugt aus den Formeln der Mappe, 12.12.2026)
//
// Schlüssel 'MM-TT'; Felder:
//   alternatives    die wählbaren Feiern („^pw^tOder ^fhl. …^n, …, ^fGed^n“), je mit liturgischer
//                   Farbe am Anfang des Absatzes (w, r …)
//   commemoration   in der Fastenzeit: „^p^tn. B. Komm des …“
//   octave          in der Weihnachtsoktav (29. und 31.12.): Kommemoration in einer eigenen Zeile
//                   nach dem Titel („^ln. B. Komm des …“, Excel Kal → Res_Titel)
// Platzhalter:
//   {Dir_Komm} u. a.   Verweise auf die Hinweise im Direktorium (data/references.js)
//   {Ms_MM_TT…}        Angaben zur Messe aus dem Blatt Anhang (Baustein mass, noch nicht umgesetzt)
// Einträge in ^z … ^0z (vom Vorgänger übernommen) sind weggelassen, ebenso Korbinian (20.11.,
// in Excel ganz in ^z).

export const optionalMemorials = {
    '01-03': { alternatives: '^pw^tOder ^fHeiligster Name Jesu^n, ^fGed^n{Ms_01_03}' },
    '01-05': {
        alternatives: '^pw^tOder ^fMs vom hl. Johannes Nepomuk Neumann^n, Bi, Glb, ^fGed^n{Ms_01_05}',
    },
    '01-07': {
        alternatives: '^pw^tOder ^fhl. Valentin^n, Bi, ^fGed^n°(RK)^pw^tOder ^fhl. Raimund von Penyafort^n, Ordgr, ^fGed^n',
    },
    '01-08': { alternatives: '^pw^tOder ^fhl. Severin^n, Mönch in Norikum, ^fGed^n°(RK)' },
    '01-13': { alternatives: '^pw^tOder ^fhl. Hilarius^n, Bi, Kl, ^fGed^n' },
    '01-20': {
        alternatives: '^pr^tOder ^fhl. Fabian^n, Pp, Märt, ^fGed^n^pr^tOder ^fhl. Sebastian^n, Märt, ^fGed^n',
    },
    '01-21': { alternatives: '^pr^tOder ^fhl. Meinrad^n, Einsiedler, Märt, ^fGed^n°(RK)' },
    '01-22': {
        alternatives: '^pr^tOder ^fhl. Vinzenz^n, Diak, Märt, ^fGed^n^pw^tOder ^fMs vom hl. Vinzenz Pallotti^n, Pr,°Ordgr{Ms_01_22}',
    },
    '01-23': { alternatives: '^pw^tOder ^fsel. Heinrich Seuse^n, Ordpr, Myst, ^fGed^n°(RK)' },
    '01-27': { alternatives: '^pw^tOder ^fhl. Angela Merici^n, Jgfr, Ordgr, ^fGed^n' },
    '02-03': {
        alternatives: '^pw^tOder ^fhl. Ansgar^n, Bi, Glb, ^fGed^n°(RK/GK)^pr^tOder ^fhl. Blasius^n, Bi, Märt, ^fGed^n',
    },
    '02-05': { commemoration: '^p^tn. B. Komm der ^fhl. Agatha^n, Jgfr, Märt{Dir_Komm}' },
    '02-06': {
        commemoration: '^p^tn. B. Komm des ^fHl. Paul Miki und Gefährten^n, Märtt{Dir_Komm}',
    },
    '02-08': {
        alternatives: '^pw^tOder ^fhl. Hieronymus Ämiliani^n, Ordgr, ^fGed^n^pw^tOder ^fhl. Josefine Bakhita^n, Jgfr, ^fGed^n{Ms_02_08}',
        commemoration: '^p^tn. B. Komm des ^fhl. Hieronymus Ämiliani^n, Ordgr, oder der ^fhl. Josefine Bakhita^n, Jgfr,{Dir_Komm}',
    },
    '02-10': { commemoration: '^p^tn. B. Komm der ^fhl. Scholastika^n, Jungfrau{Dir_Komm}' },
    '02-11': {
        alternatives: '^pw^tOder ^fUnsere Liebe Frau in Lourdes^n, ^fGed^n^lOff:°BuM°eig – in der Marienmesse MarPräf',
        commemoration: '^p^tn. B. Komm ^fU.L.Frau in Lourdes^n{Dir_Komm}',
    },
    '02-12': {
        alternatives: '^pw^tOder ^fhl. Gregor II.^n, Pp, ^fGed^n (^<FD){Ms_02_12}',
        commemoration: '^p^tn. B. Komm des ^fhl. Gregor II.^n, Pp (^<FD){Dir_Komm}',
    },
    '02-17': {
        alternatives: '^pw^tOder ^fhll. Sieben Gründer des Servitenordens^n, ^fGed^n – Off:°Ben°eig',
        commemoration: '^p^tn. B. Komm der ^fhll. Sieben Gründer des Servitenordens^n{Dir_Komm}',
    },
    '02-21': {
        alternatives: '^pw^tOder ^fhl. Petrus Damiani^n, Bi, Kl, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Petrus Damiani^n, Bisch, Kl{Dir_Komm}',
    },
    '02-23': { commemoration: '^p^tn. B. Komm des ^fhl. Polykarp^n, Bi, Märt{Dir_Komm}' },
    '02-25': {
        alternatives: '^pw^tOder ^fhl. Walburga^n, Äbtissin, ^fGed^n°(RK)',
        commemoration: '^p^tn. B. Komm der ^fhl. Walburga^n, Äbtissin°(RK){Dir_Komm}',
    },
    '02-27': {
        alternatives: '^pw^tOder ^fhl. Gregor von Narek^n, Abt, Kl, ^fGed^n{Ms_02_27}',
        commemoration: '^p^tn. B. Komm des ^fhl. Gregor von Narek^n, Abt, Kl{Dir_Komm}',
    },
    '03-04': {
        alternatives: '^pw^tOder ^fhl. Kasimir^n, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Kasimir^n{Dir_Komm}',
    },
    '03-06': {
        alternatives: '^pw^tOder ^fhl. Fridolin von Säckingen^n, Mönch, Glb, ^fGed^n°(RK)',
        commemoration: '^p^tn. B. Komm des ^fhl. Fridolin von Säckingen^n, Mönch, Glb°(RK){Dir_Komm}',
    },
    '03-07': {
        commemoration: '^p^tn. B. Komm der ^fhll. Perpetua und Felizitas^n, Märt{Dir_Komm}',
    },
    '03-08': {
        alternatives: '^pw^tOder ^fhl. Johannes von Gott^n, Ordgr, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Johannes von Gott^n, Ordgr{Dir_Komm}',
    },
    '03-09': {
        alternatives: '^pr^tOder ^fhl. Bruno von Querfurt^n, Bi, Glb, Märt, ^fGed^n°(RK)^pw^tOder ^fhl. Franziska von Rom^n, Witwe, Ordgr, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Bruno von Querfurt^n, Bi, Glb, Märt°(RK), oder der ^fhl. Franziska von Rom^n, Ordgr{Dir_Komm}',
    },
    '03-13': { commemoration: '^p^tn. B. Komm der ^fhl. Paulina^n, Ord (^<FD){Dir_Komm}' },
    '03-14': {
        commemoration: '^p^tn. B. Komm der ^fhl. Mathilde^n, Königin°(RK/FD){Ms_03_14}{Dir_Komm}',
    },
    '03-15': {
        commemoration: '^p^tn. B. Komm des ^fhl. Klemens Maria Hofbauer^n, Ordpr°(RK), oder ^kim Dom zu Fulda^0k des ^fhl.°Zacharias^n, Pp (^<FD){Dir_Komm}',
    },
    '03-17': {
        commemoration: '^p^tn. B. Komm der ^fhl. Gertrud von Nivelles^n, Äbtissin°(RK), oder des ^fhl. Patrick^n, Bi, Glb{Dir_Komm}',
    },
    '03-18': { commemoration: '^p^tn. B. Komm des ^fhl. Cyrill von Jerusalem^n, Bi, Kl{Dir_Komm}' },
    '03-23': { commemoration: '^p^tn. B. Komm des ^fhl. Turibio von Mongrovejo^n, Bi{Dir_Komm}' },
    '03-24': {
        commemoration: '^p^tn. B. Komm des ^fhl. Oscar Arnulfo Romero^n, Bi, Märt{Dir_Komm}',
    },
    '03-26': { commemoration: '^p^tn. B. Komm des ^fhl. Liudger^n, Bi, Glb°(RK){Dir_Komm}' },
    '04-02': {
        alternatives: '^pw^tOder ^fhl. Franz von Paola^n, Einsiedler, Ordgr, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Franz von Paola^n, Einsiedler, Ordgr{Dir_Komm}',
    },
    '04-04': {
        alternatives: '^pw^tOder ^fhl. Isidor von Sevilla^n, Bi, Kl, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Isidor von Sevilla^n, Bi, Kl{Dir_Komm}',
    },
    '04-05': {
        alternatives: '^pw^tOder ^fhl. Vinzenz Ferrer^n, Ordpr, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Vinzenz Ferrer^n, Ordpr{Dir_Komm}',
    },
    '04-07': {
        commemoration: '^p^tn. B. Komm des ^fhl. Johannes Baptist de la Salle^n, Pr, Ordpr{Dir_Komm}',
    },
    '04-11': { commemoration: '^p^tn. B. Komm des ^fhl. Stanislaus^n, Bi, Märt{Dir_Komm}' },
    '04-13': {
        alternatives: '^pr^tOder ^fhl. Martin I.^n, Pp, Märt, ^fGed^n',
        commemoration: '^p^tn. B. Komm des ^fhl. Martin I.^n, Pp, Märt{Dir_Komm}',
    },
    '04-19': {
        alternatives: '^pw^tOder ^fhl. Leo IX.^n, Pp°(RK), ^fGed^n^pr^tOder ^fsel. Marcel Callo^n, Märt, ^fGed^n°(dD){Ms_04_19}',
    },
    '04-21': {
        alternatives: '^pw^tOder ^fhl. Konrad von Parzham^n, Ord, ^fGed^n°(RK)^pw^tOder ^fhl. Anselm^n, Bi, Kl, ^fGed^n',
    },
    '04-23': {
        alternatives: '^pr^tOder ^fhl. Adalbert^n, Bi, Glb, Märt, ^fGed^n°(RK/GK)^pr^tOder ^fhl. Georg^n, Märt, ^fGed^n ',
    },
    '04-24': {
        alternatives: '^pr^tOder ^fhl. Fidelis von Sigmaringen^n, Ordpr, Märt, ^fGed^n°(RK/GK)',
    },
    '04-28': {
        alternatives: '^pr^tOder ^fhl. Peter Chanel^n, Märt, Pr, ^fGed^n^pw^tOder ^fhl. Ludwig Maria Grignion de Montfort^n, Pr, ^fGed^n{Ms_04_28}',
    },
    '04-30': { alternatives: '^pw^tOder ^fhl. Pius V.^n, Pp, ^fGed^n' },
    '05-01': {
        alternatives: '^pw^tOder ^fhl. Josef der Arbeiter^n, ^fGed^n – ^oeInv°und°BuM°eig,°LuV°wie°am°19.°März, ^oen.B.°auch°Hymnen°(und°Ant°und°Ps) zu°Lh,°Ld°und°Vp wie°am°19.°März',
    },
    '05-04': {
        alternatives: '^pr^tOder ^fhl. Florian^n, Märt, und ^fhll. Märtyrer von Lorch^n, ^fGed^n°(RK)',
    },
    '05-05': { alternatives: '^pw^tOder ^fhl. Godehard^n, Bi, ^fGed^n°(RK/FD){Ms_05_05}' },
    '05-10': {
        alternatives: '^pw^tOder ^fhl. Johannes von Avila^n, Pr, Kl, ^fGed^n{Ms_05_10j}^pw^tOder ^fMs vom hl. Damian de Veuster^n, Ordpr{Ms_05_10d}',
    },
    '05-12': {
        alternatives: '^pr^tOder ^fhl. Nereus und hl.°Achilleus^n, Märtt, ^fGed^n^pr^tOder ^fhl. Pankratius^n, Märt, ^fGed^n',
    },
    '05-13': { alternatives: '^pw^tOder ^fUnsere Liebe Frau in Fatima^n, ^fGed^n{Ms_05_13}' },
    '05-16': { alternatives: '^pr^tOder ^fhl. Johannes Nepomuk^n, Pr, Märt, ^fGed^n°(RK)' },
    '05-18': { alternatives: '^pr^tOder ^fhl. Johannes I.^n, Pp, Märt, ^fGed^n' },
    '05-20': { alternatives: '^pw^tOder ^fhl. Bernhardin von Siena^n, Ordpr, ^fGed^n' },
    '05-21': {
        alternatives: '^pw^tOder ^fhl. Hermann Josef^n, Ordpr, Myst, ^fGed^n°(RK)^pr^tOder ^fhll. Christopher Magallanes, ^nPr, ^fund°Gefährten^n, Märtt, ^fGed^n{Ms_05_21c}^pw^tOder ^fMs vom hl. Karl Joseph Eugen von Mazenod^n, Bi, Ordgr{Ms_05_21e}',
    },
    '05-22': { alternatives: '^pw^tOder ^fhl. Rita von Cascia^n, Ord, ^fGed^n{Ms_05_22}' },
    '05-24': {
        alternatives: '^pw^tOder ^fhl. Maria, Hilfe der Christen^n, ^fGed^n^be^wVotivmesse: ^<MBm und ^<MLm°Nr.°42^0w',
    },
    '05-25': {
        alternatives: '^pw^tOder ^fhl. Beda der Ehrw.^n, Ordpr, Kl, ^fGed^n^pw^tOder ^fhl. Gregor VII.^n, Pp, ^fGed^n^pw^tOder ^fhl. Maria Magdalena von Pazzi^n, Ord, ^fGed^n',
    },
    '05-27': { alternatives: '^pw^tOder ^fhl. Augustinus von Canterbury^n, Bi, Glb, ^fGed^n' },
    '05-29': { alternatives: '^pw^tOder ^fhl. Paul VI.^n, Pp, ^fGed^n{Ms_05_29}' },
    '06-02': {
        alternatives: '^pr^tOder ^fhl. Marcellinus und hl.°Petrus^n, Märtt, ^fGed^n – n.B.°Hg°I',
    },
    '06-06': { alternatives: '^pw^tOder ^fhl. Norbert von Xanten^n, Bi, Ordgr, ^fGed^n°(RK/GK)' },
    '06-07': {
        alternatives: '^pr^tOder ^fhll. Eoban^n, Bi, ^fAdelar und übrige Gefährten des hl. Bonifatius^n, Märtt, ^fGed^n (^<FD) – BuM°eig{Ms_06_07}',
    },
    '06-09': { alternatives: '^pw^tOder ^fhl. Ephräm der Syrer^n, Diak, Kl, ^fGed^n' },
    '06-10': { alternatives: '^pw^tOder ^fhl. Bardo^n, Bi, ^fGed^n (^<FD){Ms_06_10}' },
    '06-15': { alternatives: '^pr^tOder ^fhl. Vitus^n, Märt, ^fGed^n°(RK)' },
    '06-16': { alternatives: '^pw^tOder ^fhl. Benno^n, Bi, ^fGed^n°(RK)' },
    '06-19': { alternatives: '^pw^tOder ^fhl. Romuald^n, Abt, Ordgr, ^fGed^n' },
    '06-22': {
        alternatives: '^pw^tOder ^fhl. Paulinus von Nola^n, Bi, ^fGed^n^pr^tOder ^fhl. John Fischer^n, Bi, und ^fhl. Thomas Morus^n, Märtt, ^fGed^n',
    },
    '06-26': {
        alternatives: '^pw^tOder ^fhl. Josefmaria Escrivá de Balaguer^n, Pr, ^fGed^n°(dD){Ms_06_26}',
    },
    '06-27': {
        alternatives: '^pw^tOder ^fhl. Heimerad^n, Pr, Einsiedler, ^fGed^n (^<FD){Ms_06_27}^pw^tOder ^fhl. Hemma von Gurk^n, ^fGed^n°(RK)^pw^tOder ^fhl. Cyrill von Alexandrien^n, Bi, Kl, ^fGed^n',
    },
    '06-30': {
        alternatives: '^pr^tOder ^fdie ersten hll. Märtyrer der Stadt Rom^n, ^fGed^n°– BuM°eig^pw^tOder ^fhl. Otto^n, Bi, Glb, ^fGed^n°(RK)',
    },
    '07-04': {
        alternatives: '^pw^tOder ^fhl. Ulrich^n, Bi, ^fGed^n°(RK)^pw^tOder ^fhl. Elisabeth^n, Königin von Portugal, ^fGed^n',
    },
    '07-05': { alternatives: '^pw^tOder ^fhl. Antonius Maria Zaccaria^n, Pr, Ordgr, ^fGed^n' },
    '07-06': { alternatives: '^pr^tOder ^fhl. Maria Goretti^n, Jgfr, Märt, ^fGed^n' },
    '07-07': {
        alternatives: '^pw^tOder ^fhl. Willibald^n, Bi, Glb, und ^fhl.°Wunibald^n, Abt,°Glb, ^fGed^n (RK/FD){Ms_07_07}',
    },
    '07-08': {
        alternatives: '^pr^tOder ^fhll. Kilian^n, Bi, ^fund°Gefährten^n, Glbb, Märtt, ^fGed^n°(RK/FD){Ms_07_08}',
    },
    '07-09': {
        alternatives: '^pr^tOder ^fhll. Augustinus Zhao Rong^n, Pr, ^fund°Gefährten^n, Märtt, ^fGed^n{Ms_07_09a}^pr^tOder ^kim Dom zu Fulda:^0k^l^oe^fÜbertragung des hl. Bonifatius^n, ^fGed^n°(^<FD){Ms_07_09b}',
    },
    '07-10': {
        alternatives: '^pr^tOder ^fhl. Knud^n, König von Dänemark, Märt, ^fhl.°Erich^n,°König°von°Schweden,°Märt, und ^fhl.°Olaf^n,°König°von°Norwegen, ^fGed^n°(RK)',
    },
    '07-12': {
        alternatives: '^pw^tOder ^fMs von den hll. Louis und Marie Zelie^n (Ludwig und Cäcilia) ^fMartin^n, Eheleute, Eltern°der°hl.°Theresia von Lisieux{Ms_07_12}',
    },
    '07-13': {
        alternatives: '^pw^tOder ^fhl. Heinrich II.^n, Kaiser, ^fund hl. Kunigunde^n, Kaiserin, ^fGed^n°(RK/GK/FD){Ms_07_13}',
    },
    '07-14': { alternatives: '^pw^tOder ^fhl. Kamillus von Lellis^n, Pr, Ordgr, ^fGed^n' },
    '07-16': {
        alternatives: '^pw^tOder ^fUnsere Liebe Frau auf dem Berge Karmel^n, ^fGed^n – BuM°eig',
    },
    '07-20': {
        alternatives: '^pr^tOder ^fhl. Margareta^n, Jgfr, Märt, ^fGed^n°(RK)^pr^tOder ^fhl. Apollinaris^n, Bi, Märt, ^fGed^n{Ms_07_20}',
    },
    '07-21': {
        alternatives: '^pw^tOder ^fhl. Laurentius von Brindisi^n, Ordpr, Kl, ^fGed^n°(GK/RK)',
    },
    '07-24': {
        alternatives: '^pr^tOder ^fhl. Christophorus^n, Märt, ^fGed^n°(RK)^pw^tOder ^fhl. Scharbel (Josef) Mahluf^n, Ordpr, ^fGed^n{Ms_07_24}',
    },
    '07-29': {
        alternatives: '{Ms_07_29m}^pr^tOder ^fhll. Simplicius, Faustinus und Beatrix^n, Märtt, ^fGed^n°(^<FD)^bf^w^fMs^n: ^<FDM 35ff – ^fL°und°Ev^n:°^<FDL°18ff^0w',
    },
    '07-30': { alternatives: '^pw^tOder ^fhl. Petrus Chrysologus^n, Bi, Kl, ^fGed^n' },
    '08-02': {
        alternatives: '^pw^tOder ^fhl. Eusebius^n, Bi, ^fGed^n ^pw^tOder ^fhl. Petrus Julianus Eymard^n, Pr, Ordgr, ^fGed^n{Ms_08_02}',
    },
    '08-05': {
        alternatives: '^pw^tOder ^fWeihetag der Basilika S. Maria Maggiore in°Rom^n („Maria°Schnee“), ^fGed^n – BuM°eig – Ms:°Com°Maria,°MarPräf',
    },
    '08-07': {
        alternatives: '^pr^tOder ^fhll. Xystus II.^n, Pp, ^fund°Gefährten^n, Märtt, ^fGed^n°– n.B.°Hg°I^pw^tOder ^fhl. Kajetan^n, Pr, Ordgr, ^fGed^n',
    },
    '08-12': {
        alternatives: '^pw^tOder ^fhl. Radegunde^n, Königin, Ord, ^fGed^n (^<FD){Ms_08_12r}^pw^tOder ^fhl. Johanna Franziska von Chantal^n, Ordgr, ^fGed^n (früher°am°12.°Dezember)^l^oe^w^fOff:^n StB I 824 bzw. StB°III°(²2010),°S.°1369; {LStB_Chant}^l^oe^fMs:^n ^<MB°864/²866f / ^<MBkl°745 – ^<ML°IV°410/°VI°ᴺ736^0w',
    },
    '08-13': {
        alternatives: '^pw^tOder ^fhl. Wigbert^n, Abt, ^fGed^n (^<FD){Ms_08_13}^pr^tOder ^fhl. Pontianus^n, Pp, ^fund hl.°Hippolyt^n, Pr, Märtt,°^fGed^n',
    },
    '08-16': {
        alternatives: '^pw^tOder ^fhl. Rochus^n, Pilger, ^fGed^n (^<FD){Ms_08_16}^pw^tOder ^fhl. Stephan I.^n, König von Ungarn, ^fGed^n',
    },
    '08-19': { alternatives: '^pw^tOder ^fhl. Johannes Eudes^n, Pr, Ordgr, ^fGed^n' },
    '08-23': { alternatives: '^pw^tOder ^fhl. Rosa von Lima^n, Jgfr, ^fGed^n' },
    '08-25': {
        alternatives: '^pw^tOder ^fhl. Ludwig^n, König von Frankreich, ^fGed^n^pw^tOder ^fhl. Josef von Calasanza^n, Pr, Ordgr, ^fGed^n',
    },
    '08-26': { alternatives: '^pw^tOder ^fsel. Johannes Paul I.^n, Pp, ^fGed^n' },
    '08-31': { alternatives: '^pr^tOder ^fhl. Paulinus von Trier^n, Bi, Märt, ^fGed^n°(RK)' },
    '09-05': { alternatives: '^pw^tOder ^fMs von der hl. Mutter Teresa^n, Ord, Ordgr{Ms_09_05}' },
    '09-09': {
        alternatives: '^pw^tOder ^fhl. Petrus Claver^n, Pr, ^fGed^n – ^fPatron°der°Menschenrechte^n{Ms_09_09}',
    },
    '09-12': {
        alternatives: '^pw^tOder ^fHeiligster Name Mariens (Mariä Namen)^n, ^fGed^n (GK/RK)^l^fOff^n: ^<StB°III°(²2010),°S.°890{Ms_09_12}',
    },
    '09-17': {
        alternatives: '^pw^tOder ^fhl. Hildegard von Bingen^n, Äbtissin, Myst, Kl, ^fGed^n°(RK/GK)^pw^tOder ^fhl. Robert Bellarmin^n, Ordpr, Bi, Kl, ^fGed^n',
    },
    '09-18': { alternatives: '^pr^tOder ^fhl. Lambert^n, Bi, Glb, Märt, ^fGed^n°(RK)' },
    '09-19': { alternatives: '^pr^tOder ^fhl. Januarius^n, Bi, Märt, ^fGed^n' },
    '09-22': { alternatives: '^pr^tOder ^fhll. Mauritius und°Gefährten^n, Märtt, ^fGed^n°(RK)' },
    '09-24': {
        alternatives: '^pw^tOder ^fhl. Rupert und hl.°Virgil^n, Bi, Glbb, ^fGed^n°(RK) – BuM°eig – eig°Präf',
    },
    '09-25': {
        alternatives: '^pw^tOder ^fhl. Nikolaus von Flüe^n, Einsiedler, Friedensstifter, ^fGed^n°(RK) – BuM°eig°–°eig°Präf',
    },
    '09-26': {
        alternatives: '^pr^tOder ^fhl. Kosmas und hl.°Damian^n, Ärzte, Märt, ^fGed^n°– n.B.°Hg°I',
    },
    '10-03': {
        alternatives: '^pw^tOder ^fMs um Frieden und Gerechtigkeit^n, ^w^<MB°1057ff/²1082f, L°und°Ev vom Tag oder aus den AuswL°(^<ML°VIII°201^_208)^0w^pw^tOder ^fMs^n: Tg°für Heimat und Vaterland und die bürgerliche Gemeinschaft ^<MB°1054/²1078, Gg°und°Sg°^<MB°1048/²1070, Präf und Hg „Jesus,°unser°Weg“ (Hg°für Messen für bes.°Anliegen°III), L°und°Ev vom Tag oder aus den AuswL°(^<ML°VIII°170^_200)',
    },
    '10-05': { alternatives: '^pw^tOder ^fhl. Maria Faustina Kowalska^n, Ord, ^fGed^n{Ms_09_05}' },
    '10-06': { alternatives: '^pw^tOder ^fhl. Bruno^n, Mönch, Einsiedler, Ordgr, ^fGed^n°(GK/RK)' },
    '10-09': {
        alternatives: '^pw^tOder ^fhl. Gunther von Thüringen^n, Einsiedler, ^fGed^n°(^<FD){Ms_10_09g}^pr^tOder ^fhll. Dionysius^n, Bi, ^fund°Gefährten^n, Märtt, ^fGed^n^pw^tOder ^fhl. Johannes Leonardi^n, Pr, Ordgr, ^fGed^n^pw^tOder ^fMs vom hl. John Henry Newman^n, Pr,°Kl{Ms_10_09j}',
    },
    '10-11': { alternatives: '^pw^tOder ^fhl. Johannes XXIII.^n, Pp, ^fGed^n{Ms_10_11}' },
    '10-14': { alternatives: '^pr^tOder ^fhl. Kallistus I.^n, Pp, Märt, ^fGed^n' },
    '10-16': {
        alternatives: '^pw^tOder ^fhl. Lullus^n, Bi, ^fGed^n (^<FD){Ms_10_16}^pw^tOder ^fhl. Margareta Maria Alacoque^n, Ord, ^fGed^n^pw^tOder ^fhl. Hedwig^n, Herzogin, ^fGed^n°(RK/GK) – BuM°eig^pw^tOder ^fhl. Gallus^n, Mönch, Einsiedler, Glb, ^fGed^n°(RK)',
    },
    '10-19': {
        alternatives: '^pr^tOder ^fhll. Johannes de Brébeuf, Isaac Jogues^n, Prr, ^fund°Gefährten^n, Märtt, ^fGed^n^pw^tOder ^fhl. Paul vom Kreuz^n, Pr, Ordgr, ^fGed^n',
    },
    '10-20': { alternatives: '^pw^tOder ^fhl. Wendelin^n, Einsiedler, ^fGed^n°(RK)' },
    '10-21': { alternatives: '^pr^tOder ^fhl. Ursula und°Gefährtinnen^n, Märtt, ^fGed^n°(RK)' },
    '10-22': { alternatives: '^pw^tOder ^fhl. Johannes Paul II.^n, Pp, ^fGed^n{Ms_10_22}' },
    '10-23': { alternatives: '^pw^tOder ^fhl. Johannes von Capestrano^n, Ordpr, ^fGed^n°(GK/RK)' },
    '10-24': { alternatives: '^pw^tOder ^fhl. Antonius Maria Claret^n, Bi, Ordgr, ^fGed^n ' },
    '10-26': { alternatives: '^pw^tOder ^fhl. Witta (Albuin)^n, Bi (^<FD), ^fGed^n{Ms_10_26}' },
    '10-31': { alternatives: '^pw^tOder ^fhl. Wolfgang^n, Bi, ^fGed^n°(RK)' },
    '11-03': {
        alternatives: '^pw^tOder ^fhl. Hubert^n, Bi, ^fGed^n°(RK)^pw^tOder ^fhl. Pirmin^n, Abt, Bi, Glb, ^fGed^n°(RK)^pw^tOder ^fhl. Martin von Porres^n, Ord, ^fGed^n – BuM°eig^pw^tOder ^fMs vom sel. Rupert Mayer^n, Ordpr^l^fOff:^n StB Ergänzungsheft 1995, S.°29^_31{Ms_11_03}',
    },
    '11-06': { alternatives: '^pw^tOder ^fhl. Leonhard^n, Einsiedler, ^fGed^n°(RK)' },
    '11-07': {
        alternatives: '^pw^tOder ^fhl. Willibrord^n, Bi, Glb, ^fGed^n°(RK) – BuM°eig°–°eig°Präf',
    },
    '11-15': {
        alternatives: '^pw^tOder ^fhl. Albert der Große^n, Bi, Kl, ^fGed^n°(RK/GK)^pw^tOder ^fhl. Leopold^n, Markgraf von Österreich, ^fGed^n°(RK)',
    },
    '11-16': { alternatives: '^pw^tOder ^fhl. Margareta^n, Königin von Schottland, ^fGed^n' },
    '11-17': {
        alternatives: '^pw^tOder ^fhl. Gertrud von Helfta^n, Ord, Myst, ^fGed^n°(RK;°GK:°16.°Nov.)',
    },
    '11-18': {
        alternatives: '^pw^tOder ^fWeihetag der Basiliken St.°Peter und St.°Paul zu Rom^n, ^fGed^n – BuM°eig – ^lMs:°^feig°L^n,°ApPräf°I, n.B.°Hg°I, FSS:°^<MB°556',
    },
    '11-23': {
        alternatives: '^pw^tOder ^fhl. Kolumban^n, Abt, Glb, ^fGed^n°(RK/GK)^pr^tOder ^fhl. Klemens I.^n, Pp, Märt, ^fGed^n – n.B.°Hg°I',
    },
    '11-25': {
        alternatives: '^pr^tOder ^fhl. Katharina von Alexandrien^n, Jgfr, Märt, ^fGed^n°(GK/RK)',
    },
    '11-26': { alternatives: '^pw^tOder ^fhl. Konrad und hl.°Gebhard^n, Bi, ^fGed^n°(RK)' },
    '12-01': {
        alternatives: '^pw^tOder ^fBischofsweihe des hl. Bonifatius^n, ^fGed^n (FD)^l^oeInv, BuM und Hy zu Lh und Vp eig{Ms_12_01b}^pw^tOder ^fMs vom hl. Charles de Foucauld^n, Pr{Ms_12_01c}',
    },
    '12-02': { alternatives: '^pr^tOder ^fhl. Luzius^n, Bi, Märt, ^fGed^n°(RK)' },
    '12-04': {
        alternatives: '^pr^tOder ^fhl. Barbara^n, Märt, ^fGed^n°(RK)^pw^tOder ^fhl. Johannes von Damaskus^n, Pr, Kl, ^fGed^n^pw^tOder ^fsel. Adolph Kolping^n, Pr, ^fGed^n (dD)^l^fOff^n: StB Ergänzungsheft 1995, S.°16^_18{Ms_12_04}',
    },
    '12-05': {
        alternatives: '^pw^tOder ^fhl. Anno^n, Bi, ^fGed^n°(RK)^pw^tOder ^kim Dom zu Fulda:^0k ^fhl.°Sola^n,°Pr,°Einsiedler,°^fGed^n°(^<FD){Ms_12_05}',
    },
    '12-06': { alternatives: '^pw^tOder ^fhl. Nikolaus^n, Bi, ^fGed^n' },
    '12-09': {
        alternatives: '^pr^tOder ^fsel. Liborius Wagner^n, Pr, Märt, ^fGed^n (^<FD) – BuM°eig{Ms_12_09l}^pw^tOder ^fhl. Johannes Didacus Cuauhtlatoatzin (Juan°Diego)^n, Laienapostel, Myst, ^fGed^n{Ms_12_09j}',
    },
    '12-10': { alternatives: '^pw^tOder ^fUnsere Liebe Frau von Loreto^n, ^fGed^n{Ms_12_10}' },
    '12-11': { alternatives: '^pw^tOder ^fhl. Damasus I.^n, Pp, ^fGed^n' },
    '12-12': { alternatives: '^pw^tOder ^fUnsere Liebe Frau in Guadalupe^n, ^fGed^n{Ms_12_12}' },
    '12-13': { alternatives: '^pw^tOder ^fhl. Odilia^n, Äbtissin, ^fGed^n°(RK)' },
    '12-23': { alternatives: '^ln.B. Komm des ^fhl. Johannes von Krakau^n, Pr{Dir_Komm}' },
    '12-29': { octave: '^ln. B. Komm des ^fhl. Thomas Becket^n, Bi, Märt{Dir_Komm}' },
    '12-31': { octave: '^ln. B. Komm des ^fhl. Silvester I.^n, Pp{Dir_Komm}' },
};
