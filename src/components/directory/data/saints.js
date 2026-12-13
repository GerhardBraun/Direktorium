// Direktorium-Generator: Daten zu den Feiern des Heiligenkalenders (Diözese Fulda)
//
// Schlüssel: Monat-Tag ('MM-TT'). Enthalten sind bisher die Feiern ab dem gebotenen
// Gedenktag (rank_date >= 2), deren Titel das Direktorium führt, wenn sie den Tag des
// Kirchenjahres verdrängen (Blatt Kal, Spalte Titel), und die Titel-Zusätze nach Datum.
//
// header: Titel in der Druckfassung, ohne ^a (Applikationspflicht): das setzt header.js nach Regel.
// headerAddition: Titel-Zusatz nach Datum (Kal_Titel_Zusatz), z. B. Welttage; beginnt mit „ – “.
// office: Angaben zum Stundengebet, wenn sie von der Regel abweichen (s. office.js);
//   officeTransferred: dasselbe, wenn das Hochfest verlegt ist;
//   officeDetail: Zusatz zu „Off vom Ged“ bei gebotenen Gedenktagen (z. B. „Ben eig“), nur wenn er
//                 nicht aus calendar.json folgt (Inv, LuV, BuM; s. memorialOffice in office.js)
// Steuerzeichen: siehe churchYear.js
//
// Erstausstattung aus Kal 2025–2030 (der in diesen Jahren häufigste Titel); weitere Felder
// (Offizium, Messe …) folgen mit den nächsten Bausteinen.

export const saints = {
    '01-01': {
        header: '^tNeujahr – Oktavtag von Weihnachten^l^qhHochfest der Gottesmutter Maria^n^lNamensgebung des Herrn – ^fWeltfriedenstag^n',
    },
    '01-02': {
        header: '^t^fHl. Basilius der Große u. hl. Gregor von Nazianz^n, Bi, Kl, ^fGed^n',
        office: ' – {psalt}°–°Off°vom°Ged,°BuM°eig',
    },
    '01-06': {
        header: '^t^qhErscheinung des Herrn^n, ^fHochfest^n',
        office: {
            I: '^lLektionar°zum°StB°I/1,°159 – Te°Deum – Kl.°Hore:°eig Ant°und°Ps',
            II: '^lLektionar°zum°StB°II/1,°185 – Te°Deum – Kl.°Hore:°eig Ant°und°Ps',
        },
    },
    '01-17': { header: '^t^fHl. Antonius^n, Mönchsvater, ^fGed^n' },
    '01-21': { header: '^t^fHl. Agnes^n, Jgfr, Märt, ^fGed^n', office: ' – LuV°eig' },
    '01-24': { header: '^t^fHl. Franz von Sales^n, Bi, Ordgr, Kl, ^fGed^n' },
    '01-25': {
        header: '^t^qfBekehrung des hl. Apostels Paulus^n, ^fFest^n',
        office: '^lTe°Deum – Kl.°Hore:°eig°Ant, Ps vom°Wt',
    },
    '01-26': { header: '^t^fHl. Timotheus und hl.°Titus^n, Bi, ^fGed^n' },
    '01-28': { header: '^t^fHl. Thomas von Aquin^n, Ordpr, Kl, ^fGed^n' },
    '01-31': { header: '^t^fHl. Johannes Bosco^n, Pr, Ordgr, ^fGed^n' },
    '02-02': {
        header: '^t^qfDarstellung des Herrn^n, ^fFest – Welttag°des°gottgeweihten°Lebens^n',
        office: {
            weekday: '^lTe°Deum – Kl.°Hore: Ant°u.°Ps°vom°Wt',
            sunday: ' – Te°Deum – Kl.°Hore: Ant°u.°Ps°vom°So°der°I.°Woche',
        },
    },
    '02-04': { header: '^t^qfHl. Rabanus Maurus^n, Bi, ^fFest^n (^<FD)' },
    '02-05': { header: '^t^fHl. Agatha^n, Jgfr, Märt, ^fGed^n' },
    '02-06': { header: '^t^fHll. Paul Miki und Gefährten^n, Märtt, ^fGed^n' },
    '02-08': { headerAddition: ' – ^fWeltgebetstag°gegen°den°Menschenhandel^n' },
    '02-10': { header: '^t^fHl. Scholastika^n, Jgfr, ^fGed^n' },
    '02-11': { headerAddition: ' – ^fWelttag°der°Kranken^n' },
    '02-14': {
        header: '^t^qfHl. Cyrill (Konstantin)^n, Mönch, und ^qfhl.°Methodius^n, Bi, Glbb, ^fPatrone Europas^n, ^fFest^n°(GK/RK)',
        office: '^lOff: BuM eig, sonst Com – {rule}',
    },
    '02-22': { header: '^t^qfKathedra Petri^n, ^fFest^n' },
    '02-23': { header: '^t^fHl. Polykarp^n, Bi, Märt, ^fGed^n' },
    '02-24': {
        header: '^t^qfHl. Matthias^n, Ap, ^fFest^n°(RK; GK:°14.°Mai)',
        office: ' – Off:°BuM°eig,°sonst°Com – {rule}',
    },
    '03-07': { header: '^t^fHl. Perpetua und hl. Felizitas^n, Märt, ^fGed^n' },
    '03-19': {
        header: '^t^qhHl. Josef, Bräutigam der Gottesmutter Maria^n, ^fSchutzpatron der Kirche, Hochfest^n',
        officeTransferred: '^l^fOff vom H^n (^<StB°II°1074) – {rule}',
    },
    '03-25': {
        header: '^t^qhVerkündigung des Herrn^n, ^fHochfest^n',
        officeTransferred: '^l^fOff vom H^n (^<StB°II°1085) – {rule}',
    },
    '04-07': { header: '^t^fHl. Johannes Baptist de la Salle^n, Pr, Ordgr, ^fGed^n' },
    '04-11': { header: '^t^fHl. Stanislaus^n, Bi, Märt, ^fGed^n' },
    '04-25': { header: '^t^qfHl. Markus^n, Evangelist, ^fFest^n' },
    '04-27': {
        header: '^t^fHl. Petrus Kanisius^n, ^f2.°Apostel°der°Deutschen^n, Ordpr,°Kl, ^fGed^n°(RK/^<FD;°GK:°21.°Dez.)',
    },
    '04-29': {
        header: '^t^qfHl. Katharina von Siena^n, Ord, Kl, Patronin°Europas, ^fFest^n°(GK/RK)',
        office: '^lOff: BuM eig, sonst Com – {rule}',
    },
    '05-02': { header: '^t^fHl. Athanasius^n, Bi, Kl, ^fGed^n' },
    '05-03': { header: '^t^qfHl. Philippus und hl. Jakobus^n, App, ^fFest^n' },
    '05-24': { headerAddition: ' – ^fWeltgebetstag für°die°kath.°Kirche°in°China^n' },
    '05-26': { header: '^t^fHl. Philipp Neri^n, Pr, ^fGed^n' },
    '06-01': { header: '^t^fHl. Justin^n, Märt, ^fGed^n' },
    '06-03': { header: '^t^fHll. Karl Lwanga und°Gefährten^n, Märtt, ^fGed^n' },
    '06-05': {
        header: '^t^qhHl. Bonifatius^n, Bi, Märt, Glb in Deutschland, „Apostel°der°Deutschen“, ^fHauptpatron°der°Diözese^n – ^fHochfest^n°(^<FD/RK/GK)',
    },
    '06-11': {
        header: '^t^fHl. Barnabas^n, Ap, ^fGed^n',
        office: ' – Inv°und°LuV°eig – Hy°zur°Lh°aus°dem°Com°oder°vom°Wt – Kl.°Hore:°Hy,°Ant°u.°Ps°vom°Wt,°sonst°eig',
    },
    '06-13': { header: '^t^fHl. Antonius von Padua^n, Ordpr, Kl, ^fGed^n' },
    '06-21': { header: '^t^fHl. Aloisius Gonzaga^n, Ord, ^fGed^n' },
    '06-24': { header: '^t^qhGeburt des hl. Johannes des Täufers^n, ^fHochfest^n' },
    // Irenäus: keine eigene Vesper (am 28.6. immer die Erste Vesper von Petrus und Paulus),
    // deshalb nur „Ben eig“ statt BuM
    '06-28': { header: '^t^fHl. Irenäus^n, Bi, Märt, Kl, ^fGed^n ', officeDetail: 'Ben°eig' },
    '06-29': { header: '^t^qhHl. Petrus und hl. Paulus^n, App, ^fHochfest^n' },
    '07-02': { header: '^t^qfMariä Heimsuchung^n, ^fFest^n°(RK; GK: 31. Mai)' },
    '07-03': { header: '^t^qfHl. Thomas^n, Ap, ^fFest^n' },
    '07-11': {
        header: '^t^qfHl. Benedikt von Nursia^n, Vater des abendländischen Mönchtums, Patron Europas, ^fFest^n°(GK/RK)',
        office: '^bsOff: Hy zur Lh wie zur Vp und BuM eig, sonst Com – {rule}',
    },
    '07-15': { header: '^t^fHl. Bonaventura^n, Ord, Bi, Kl, ^fGed^n' },
    '07-22': { header: '^t^qfHl. Maria Magdalena^n, Apostelin der Apostel, ^fFest^n' },
    '07-23': {
        header: '^t^qfHl. Birgitta von Schweden^n, Ordgr, Patronin Europas, ^fFest^n (GK/RK)',
        office: '^lOff: Or°eig, sonst°Com°Ord (StB°III°1244ff°bzw.°1221ff) – ^l{rule}',
    },
    '07-25': { header: '^t^qfHl. Jakobus^n, Ap, ^fFest^n' },
    '07-26': { header: '^t^fHl. Joachim und hl. Anna^n, Eltern°der°Gottesmutter°Maria, ^fGed^n ' },
    // Stadt Fulda: Hochfest der Stadtpatrone als zweite Feier, s. localCelebrations.js
    '07-29': {
        header: '^t^fHll. Marta, Maria und Lazarus von Betanien^n, ^fGed^n',
        office: '°– BuM°eig',
    },
    '07-31': { header: '^t^fHl. Ignatius von Loyola^n, Pr, Ordgr, ^fGed^n' },
    '08-01': { header: '^t^fHl. Alfons Maria von Liguori^n, Bi, Ordgr, Kl, ^fGed^n' },
    '08-04': {
        header: '^t^fHl. Johannes Maria Vianney^n, Pfarrer von Ars, Pr, ^fGed^n',
        office: ' – Off°vom°Ged',
    },
    '08-06': {
        header: '^t^qfVerklärung des Herrn^n, ^fFest^n^l(^kim Dom zu Fulda:^0k ^fHochfest^n)',
    },
    '08-08': { header: '^t^fHl. Dominikus^n, Pr, Ordgr, ^fGed^n' },
    '08-09': {
        header: '^t^qfHl. Theresia Benedicta vom Kreuz^n ^f(Edith Stein)^n, Jgfr, Märt, ^fPatronin Europas^n, ^fFest^n°(RK/GK)',
        office: '^lOff: ^<StB°III (²2010), S.°1368, oder:°Ergänzungsheft°1995,°S.°19^_28, oder:°Com°Märt°(S.°1110ff) oder Ord°(S.°1244ff) – ^l{rule}',
    },
    '08-10': { header: '^t^qfHl. Laurentius^n, Diak, Märt, ^fFest^n' },
    '08-11': { header: '^t^fHl. Klara von Assisi^n, Jgfr, Ordgr, ^fGed^n' },
    '08-14': {
        header: '^t^qfWeihetag der Fuldaer Kathedrale^n, ^fFest^n (^<FD)',
        office: '^lOff: Com Kirchweihe – {rule}',
    },
    '08-15': { header: '^t^qhMariä Aufnahme in den Himmel^n, ^fHochfest^n' },
    '08-17': {
        header: '^t^fHl. Maximilian Maria Kolbe^n, Ordpr, Märt, ^fGed^n (^<FD; RK/GK:°14.°Aug.)',
    },
    '08-20': { header: '^t^fHl. Bernhard von Clairvaux^n, Abt, Kl, ^fGed^n°(GK/RK)' },
    '08-21': { header: '^t^fHl. Pius X.^n, Pp, ^fGed^n' },
    '08-22': { header: '^t^fMaria Königin^n, ^fGed^n', office: '^lOff°vom°Ged, Inv und BuM eig' },
    '08-24': { header: '^t^qfHl. Bartholomäus^n, Ap, ^fFest^n' },
    '08-27': { header: '^t^fHl. Monika^n, Mutter des hl. Augustinus, ^fGed^n' },
    '08-28': { header: '^t^fHl. Augustinus^n, Bi, Kl, ^fGed^n' },
    '08-29': {
        header: '^t^fEnthauptung des hl. Johannes des Täufers^n, ^fGed^n',
        office: '^lOff°vom°Ged, Inv und LuV eig',
    },
    '09-01': {
        headerAddition: ' – ^l^fWeltgebetstag°zur°Bewahrung°der°Schöpfung – Beginn°der°„Ökumenischen°Schöpfungszeit“^n (bis°zum°4.10.)',
    },
    '09-03': { header: '^t^fHl. Gregor der Große^n, Pp, Kl, ^fGed^n' },
    '09-08': {
        header: '^t^qfMariä Geburt^n, ^fFest^n',
        office: '^lTe°Deum – Kl.°Hore:°eig°Ant, Ps vom°Wt',
    },
    '09-13': { header: '^t^fHl. Johannes Chrysostomus^n, Bi, Kl, ^fGed^n' },
    '09-14': { header: '^t^qfKreuzerhöhung^n, ^fFest^n' },
    '09-15': {
        header: '^t^fGedächtnis der Schmerzen Mariens^n',
        office: '^lOff°vom°Ged, Inv und LuV eig',
    },
    '09-16': {
        header: '^t^fHl. Kornelius^n, Pp, und ^fhl.°Cyprian°von°Karthago^n,°Bi, Märtt, ^fGed^n',
    },
    '09-20': {
        header: '^t^fHll. Andreas Kim Taegon^n, Pr, und ^fPaulus Chong Hasang und°Gefährten^n, Märtt, ^fGed^n',
        office: '^lOff: ^<StB°III°(²2010),°S.°1365°bzw.°1370, oder Ergänzungsheft°1995,°S.°5^_8',
    },
    '09-21': {
        header: '^t^qfHl. Matthäus^n, Ap, Evangelist, ^fFest^n',
        office: '^lOff: BuM eig, sonst Com – {rule}',
    },
    '09-23': {
        header: '^t^fHl. Pius von Pietrelcina (Pater Pio)^n, Ordpr, ^fGed^n',
        office: '^lOff: ^<StB°III°(²2010),°S.°1371',
    },
    '09-27': { header: '^t^fHl. Vinzenz von Paul^n, Pr, Ordgr, ^fGed^n' },
    '09-28': { header: '^t^qfHl. Lioba^n, Jgfr, Äbtissin, ^fFest^n (^<FD/RK)' },
    '09-29': {
        header: '^t^qfHll. Erzengel Michael, Gabriel und Raphael^n, ^fFest^n',
        office: '^lTe°Deum – Kl.°Hore:°eig°Ant, Ps vom°Wt',
    },
    '09-30': { header: '^t^fHl. Hieronymus^n, Pr, Kl, ^fGed^n  ' },
    '10-01': {
        header: '^t^fHl. Theresia vom Kinde Jesus (von Lisieux)^n, Ord,°Kl, ^fPatronin der Weltmission^n, ^fGed^n',
    },
    '10-02': {
        header: '^t^fHeilige Schutzengel^n, ^fGed^n',
        office: ' – Inv,°Hy°zur°Lh°und°LuV°eig – Kl.°Hore:°Hy,°Ant°u.°Ps°vom°Wt,°sonst°eig',
    },
    '10-03': { headerAddition: ' – ^fTag°der°deutschen°Einheit^n' },
    '10-04': { header: '^t^fHl. Franz von Assisi^n, Ordgr, ^fGed^n' },
    '10-07': { header: '^t^fUnsere Liebe Frau vom Rosenkranz^n, ^fGed^n' },
    '10-15': { header: '^t^fHl. Theresia von Jesus (von Avila)^n, Ord, Kl, ^fGed^n' },
    '10-17': { header: '^t^fHl. Ignatius von Antiochien^n, Bi, Märt, ^fGed^n' },
    '10-18': { header: '^t^qfHl. Lukas^n, Evangelist, ^fFest^n' },
    '10-28': { header: '^t^qfHl. Simon und hl. Judas^n, App, ^fFest^n' },
    '11-01': { header: '^t^qhAllerheiligen^n, ^fHochfest^n' },
    '11-02': {
        header: '^t^fAllerseelen^n',
        office: {
            weekday: '^l^fOff^n vom Tag und vom Gedächtnis der Verstorbenen (^<StB°III°971°und°1269ff; zur°Vp°vgl.°^<GL°655ff)',
            sunday: '^l^fOff^n vom 31.°So.°im°Jkr. – Psalt:°III.°Woche – Te°Deum. In der Feier mit dem Volk können Ld°und°Vp von Allerseelen genommen werden (^<StB°III°971 mit 1269ff bzw. 1295ff; zur°Vp°vgl.°^<GL°655ff).',
        },
    },
    '11-04': { header: '^t^fHl. Karl Borromäus^n, Bi, ^fGed^n' },
    '11-09': {
        header: '^t^qfWeihetag der Lateranbasilika^n, ^fFest^n',
        office: '^lOff: Com Kirchweihe – Te°Deum – Kl.°Hore:°Ant°u.°Ps°vom°{psSunday}',
    },
    '11-10': { header: '^t^fHl. Leo der Große^n, Pp, Kl, ^fGed^n' },
    '11-11': { header: '^t^fHl. Martin von Tours^n, Bi, ^fGed^n' },
    '11-12': { header: '^t^fHl. Josaphat^n, Bi, Märt, ^fGed^n' },
    '11-18': { headerAddition: ' – ^fGebetstag°für°Opfer°sexuellen°Missbrauchs^n' },
    '11-19': {
        header: '^t^qfHl. Elisabeth von Thüringen^n, ^fZweitpatronin der Diözese^n, ^fFest^n°(^<FD/RK;°GK:°17.°Nov.)',
        office: '^lTe°Deum – Kl.°Hore: eig°Ant (^<FD,°dt.°und°lat.°Text), Ps°vom°Wt',
    },
    '11-21': {
        header: '^t^fUnsere Liebe Frau in Jerusalem^n (Darstellung°der°sel.°Jgfr.°Maria), ^fGed^n',
    },
    '11-22': { header: '^t^fHl. Cäcilia^n, Jgfr, Märt, ^fGed^n' },
    '11-24': {
        header: '^t^fHll. Andreas Dung-Lac^n, Pr, ^fund°Gefährten^n (117°Märtt), ^fGed^n',
        office: '^lOff: ^<StB°III°(²2010),°S.°1367 bzw. 1374 oder Ergänzungsheft°1995,°S.°12ff',
    },
    '11-30': { header: '^t^qfHl. Andreas^n, Ap, ^fFest^n' },
    '12-03': { header: '^t^fHl. Franz Xaver^n, Ordpr, Glb, ^fGed^n' },
    '12-07': { header: '^t^fHl. Ambrosius^n, Bi, Kl, ^fGed^n ' },
    '12-08': {
        header: '^t^qhHochfest der ohne Erbsünde empfangenen Jungfrau und Gottesmutter Maria^n',
    },
    '12-13': { header: '^t^fHl. Luzia^n, Jgfr, Märt, ^fGed^n', office: ' – BuM°eig' },
    '12-14': { header: '^t^fHl. Johannes vom Kreuz^n, Ordpr, Kl, ^fGed^n' },
    '12-16': { header: '^t^qfHl. Sturmius^n, ^fGründerabt von Fulda^n, ^fFest^n (^<FD)' },
    '12-25': {
        header: '^t^qhHochfest der Geburt des Herrn^n – ^fWeihnachten, Hochfest°mit°Oktav^n',
        office: '^lOff eig – Te°Deum – Kl.°Hore:°eig°Ant°u. Ps',
    },
    '12-26': {
        header: '^t^qfHl. Stephanus^n, Erster Märtyrer, ^fFest^n',
        headerAddition: ' – ^f2.°Weihnachtsfeiertag^n – ^fGebetstag für°die°verfolgten und bedrängten°Christen^n',
    },
    '12-27': { header: '^t^qfHl. Johannes^n, Ap, Evangelist, ^fFest^n' },
    '12-28': { header: '^t^qfUnschuldige Kinder^n, Märtt, ^fFest^n' },
};
