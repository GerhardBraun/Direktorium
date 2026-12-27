// Direktorium-Generator, Baustein 9: Hinweise zum Datum des Heiligenkalenders (Kombi J)
//
// Excel: Blatt Kal, Spalten AD (Kal_Hinweise), AE (Hinweis_Datum) und AF (Hinweis_Feier), dazu die
// Blöcke im Blatt Verweise (_02_02_Hinw, Hinw_Allerseelen, Weihn_Hinw, Hl_Fam_Hinw usw.).
// Schlüssel: Datum der Feier (MM-TT). Die Hinweise stehen vor dem Tag, zu dem sie gehören, und
// sind deshalb mit „morgen“ formuliert. Bei einem verlegten Hochfest stehen sie an dem Tag, an dem
// es gefeiert wird (s. notes.js).
//
// Wert: Text oder Funktion (frame, ctx) => Text; ctx (s. notes.js):
//   year, dow, date       Jahr, Wochentag (0 = Sonntag … 6 = Samstag) und Datum des Tages
//   nextWeek              Woche im Jahreskreis des folgenden Tages
//   dayMonth(date, sep)   „T. MMMM“ eines Datums (JJJJ-MM-TT); sep: Zeichen statt des Leerzeichens
//   sundayOnOrAfter(n)    Sonntag an oder nach dem Tag + n Tagen (JJJJ-MM-TT)
//   seniorsDay            Welttag der Großeltern und Senioren (4. Sonntag im Juli)
//   firstWeekdayInOrdinaryTime   Tag im Januar, an dem die Wochentage im Jahreskreis beginnen
//   unityWeek             Jahresdaten: { theme, ref } der Gebetswoche für die Einheit der Christen
//   after(text, marker)   Text nach dem Marker (Excel TEXTAFTER), nach Auflösen der Verweise
//
// Nicht hier, sondern nach Regeln in notes.js: Hinweise zur Verlegung eines Hochfestes, „Wegen des
// Hochfestes entfällt morgen die Verpflichtung zum Freitagsopfer“, Märtyrer-Gedenktage in der
// Osterzeit (MärtOst), Bonifatiusfest und Priestertag; die Hinweise zur Kirchweihe am 5.11. stehen
// in localCelebrations.js. Noch nicht umgesetzt: Vigilfeiern (Excel oplus_Joh, oplus_PP,
// oplus_Mar am 24.6., 29.6. und 15.8.).
//
// Platzhalter {…}: data/references.js. Steuerzeichen: s. notes.js.

/**
 * Hinweise zum Fest der Heiligen Familie (Excel Hl_Fam_Hinw): am Sonntag in der Weihnachtsoktav
 * (Hinweise zum Kirchenjahr, s. notes.js) oder, wenn kein Sonntag in die Oktav fällt, am 30.12.
 */
export const holyFamilyNotes = (ctx, onFriday) => [
    onFriday ? 'Das Fest der Heiligen Familie wird in diesem Jahr am 30. Dezember gefeiert, da in die Weihnachtsoktav kein Sonntag fällt.' : '',
    (onFriday ? 'An diesem Fest wird auch der ^fFamilientag^n begangen. ' : 'Am morgigen ^fFest der hl. Familie^n wird der ^fFamiliensonntag^n begangen. ')
    + '^fLeitthema und Arbeitshilfen unter www.ehe-familie-kirche.de^n. Diözesen, Gemeinden, Verbände und kirchliche Einrichtungen sind eingeladen, sich mit eigenen Veranstaltungen und Initiativen zum Jahresthema einzubringen und das Jahresmotto ggf.°an einem anderen Sonntag im Kirchenjahr aufzugreifen.',
    'Zum morgigen ^fFest der hl. Familie^n ist es angebracht, eine ^ffeierliche Segnung der Kinder^n zu halten. Ein Vorschlag findet sich im '
    + ctx.after('{Ben_Kinder}', 's.°')
    + '. Es können aber auch Familien oder Familienteile gesegnet werden, etwa nach der Homilie oder im Anschluss an die hl. Messe (vgl. {Ben_Fam}: Segnung einer Familie durch den Priester).  – Fürbitten für die Familien.',
];

export const saintNotes = {
    '01-01': (f, ctx) => [
        // Hinweis für die Schlussredaktion (nur im Druck): Formatvorlage Fz_Lekt für die Fußzeile
        { raw: '^!Leerzeichen mit FV Fz_Lekt^0!^h' },
        'Morgen ist der ^f'
        + (ctx.year - 1967)
        + '. Welttag des Friedens^n (Papstwort zum Welttag, Arbeitshilfe, Fürbitten).',
        '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man morgen in einer Kirche oder Kapelle andächtig dem ^ffeierlichen Gesang des Hymnus „Veni, Creator Spiritus“^n (GL°341) bzw. ^f„Komm, Heil’ger Geist“^n (GL°342) beiwohnt.',
        'Das ^fMessformular „Zum Jahresbeginn“^n (^<MB°1061/²1088, Nr.°24) kann am morgigen Hochfest und an den Wochentagen der Weihnachtszeit nicht genommen werden{Dir_Votiv}, erst an den Wochentagen der Zeit im Jahreskreis ab dem '
        + ctx.firstWeekdayInOrdinaryTime
        + '. Jan.',
        'Am Schluss der Komplet steht in der Weihnachtszeit die Marianische Antiphon ^f„Alma Redemptoris Mater“^n (^<GL°666^v,1^0v) bzw. ^f„Erhabene Mutter des Erlösers“^n (vgl.°^<GL°530).',
    ],
    '01-06': (f, ctx) => [
        '^fDas Hochfest der Erscheinung des Herrn ist im Bistum Fulda kirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}.',
        '^fSegnungen zum Hochfest der Erscheinung des Herrn^n {Ben_Ersch}.',
        'Morgen kann vor dem Schlusssegen die ^ffeierliche Ankündigung der kirchlichen Hochfeste des neuen Jahres^n gesungen werden (siehe Hinweis auf der Homepage des Liturgischen Institutes Trier, www.liturgie.de).',
        ctx.dow === 6 ? '^fDie Vorabendmesse zum Fest der Taufe des Herrn kann morgen nicht gefeiert werden^n, da das Hochfest der Erscheinung des Herrn in der Rangordnung der liturgischen Tage höher steht als das Fest der Taufe des Herrn (s.°o.°Kap.°VII°A.°2.°I°2.°und°II°5.). ^fMorgige Abendmessen sind Messfeiern vom Hochfest.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '01-18': (f, ctx) => [
        'In der ^fWeltgebetswoche für die Einheit der Christen vom 18. bis 25. Januar^n'
        + (ctx.unityWeek?.theme ? ' unter dem ^fThema „' + ctx.unityWeek.theme + '“^n' : '')
        + (ctx.unityWeek?.ref ? ' (' + ctx.unityWeek.ref + ')' : '')
        + ' kann an beliebigen Wochentagen, auch am Sonntag, eine ^fVotivmesse um die Einheit der Christen^n gefeiert werden. Formular: Ms für besondere Anliegen Nr.°13°A,°B°oder°C (^<MB°1040^_1047/²1062^_1069), am Sonntag mit Gl, eig°Präf, Farbe:°grün. LL°und°Evv:°^<ML°VIII°110^_130. ^fIn den Fürbitten möge täglich um die Einheit aller Christen gebetet werden.^n',
    ],
    '01-21': ['^fDie hl. Agnes steht im ARK als gebotener Ged.^n Wenn nicht der Ged des hl. Meinrad begangen wird, sind daher im Off und in der Ms die Texte zum Ged der hl. Agnes zu nehmen.'],
    '01-25': ['Zum morgigen Fest passen die ^fLieder ^<GL°275^n (auch nach den Melodien ^<GL°484 oder ^<GL°81 singbar) ^fund ^<GL°873^v,3+4^0v^n (auch nach den Melodien von ^<GL°280 oder ^<GL°872 singbar). Für den Gesang des Hymnus aus dem Stundenbuch als Gemeindelied steht unter www.direktorium.bistum-fulda.de ein Liedblatt zum Download bereit.'],
    '01-27': ['^fMorgen^n ist der ^finternationale Gedenktag für die Opfer des Nationalsozialismus^n (und gegen weltweiten Antisemitismus). Gebet und Fürbitte.'],
    '02-02': (f, ctx) => [
        '^fMorgen am Fest der Darstellung des Herrn Kerzenweihe mit Prozession oder mit feierlichem Einzug^n wie im ^<MB°619/622 angegeben. – Gesänge zur Prozession: GL°372, GL°374, GL°38',
        'Zum morgigen Fest stehen im „Gotteslob“ die ^fLieder GL°374 und GL°765^n (letzteres auch nach den Melodien GL°872, 873 und 280 singbar) und der ^fKehrvers ^<GL°264^v,1+2^0v^n (lat. und deutsch).',
        '^fMorgen ist auch der Welttag des gottgeweihten Lebens.^n Fürbitten für alle Gottgeweihten: Ordensleute, Mitglieder der Säkularinstitute und Gesellschaften apostolischen Lebens, weiterer Geistlicher Gemeinschaften, für die gottgeweihten Jungfrauen und um Berufungen zum gottgeweihten Leben.',
        [6, 0, 1].includes(ctx.dow) ? '' : '^fMorgen Abend und an den folgenden Tagen kann nach den Messfeiern der Blasiussegen mit brennenden Kerzen erteilt werden.^n Die Blasiuskerzen erhalten eine eigene Segnung ({Ben_Blasius}).',
        ctx.dow === 6 ? '^fDie Vorabendmesse zum '
            + ctx.nextWeek
            + '. Sonntag im Jkr. kann morgen nicht gefeiert werden^n, da das Fest der Darstellung des Herrn in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr. (s.°o.°Kap.°VII°A.°2.°II°5.+6.). ^fMorgige Abendmessen sind Messfeiern vom Fest.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '02-04': (f, ctx) => {
        const hymns = 'die Hymnen zu Laudes und Vesper aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ nach den Melodien von ^<GL°81 oder ^<GL°484 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de). Ebenso eignet sich der dem hl. Rabanus Maurus zugeschriebene ^fHymnus „Veni Creator Spiritus“^n (GL°341 und 342, vgl. 351).';
        const app = 'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.';
        return [
            // am Sonntag als weiterer Absatz des ersten Hinweises (ohne eigene Nummer)
            ctx.dow === 0 ? app + '^hAuch in den Sonntagsmessen können aber ' + hymns : app,
            ctx.dow === 0 ? '' : 'Zum morgigen ^fFest des hl. Rabanus Maurus (^<FD)^n können ' + hymns,
            'Morgen findet zum '
            + (ctx.year - 2020)
            + '. Mal der ^f„Internationale Welttag der Geschwisterlichkeit aller Menschen“^n statt, den die Vereinten Nationen (UN) am 21. Dezember 2020 ausgerufen haben. Der Tag wurde in Anlehnung an das Unterzeichnungsdatum des ^fAbu-Dhabi-Dokumentes von Papst Franziskus und dem Großimam von Al-Azhar, Kairo/Ägypten, Ahmad Al-Tayyeb „Über die Brüderlichkeit aller Menschen für ein friedliches Zusammenleben in der Welt“ am 4. Februar 2019^n gewählt, greift die Anliegen und Ziele dieses Dokumentes auf und schreibt sie fort.',
        ];
    },
    '02-08': (f, ctx) => [
        'Morgen ist zum '
        + (ctx.year - 2014)
        + '. Mal der von Papst Franziskus im Januar 2015 ausgerufene ^fWeltgebets- und Aktionstag gegen den Menschenhandel (zur Verhinderung von Verbrechen gegen die Menschlichkeit)^n. Gebet, Besinnung und Fürbitte in diesem Anliegen. Vgl. hierzu Botschaft von Papst Franziskus zum Weltfriedenstag 2015 und Gebet zur hl. Josefine Bakhita vom 10.02.2019.',
    ],
    '02-11': (f, ctx) => ['Morgen ist der '
        + (ctx.year - 1992)
        + '. Welttag der Kranken (eingeführt vom hl. Papst Johannes Paul II. 1993 in Lourdes). ^fGebet und Fürbitte für die Kranken und alle in der Krankenfürsorge Tätigen^n. Papstbotschaft zum Welttag (www.vatican.va › Botschaften › Welttag der Kranken).'
        + (ctx.dow === 0 ? '' : ' Es eignen sich für diesen Tag auch ^fGottesdienste mit Spendung der hl. Krankensalbung^n.')],
    '02-12': ['Zum morgigen Gedenktag des hl. Gregor II. passen die Strophen ^<GL°877^v,6+8^0v des Bonifatiusliedes.'],
    '02-14': ['^fZum morgigen Fest der hll. Cyrill und Methodius^n ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°IV°und°V, Schott-Messbuch für die Wochentage I, StB°II°und°III und Lektionare zum StB I/2, I/4, II/2 und II/4) ggf. die Bezeichnung „Patrone Europas“ zu ergänzen und der Rang „Gedenktag“ durch „Fest“ zu ersetzen sowie in den Messbüchern vor dem Tagesgebet „Gloria“ und in den Lektionaren zum StB nach dem Responsorium zur 2.°Lesung „Te°Deum“ einzufügen.'],
    '03-12': ['Morgen kann in den Gottesdiensten an die ^fGründung des Klosters Fulda^n (und damit der Kirche von Fulda und der Stadt Fulda) mit der Errichtung des Kreuzes durch den hl. Sturmius im Auftrag des hl. Bonifatius am 12. März 744 erinnert und für das Bistum und die Stadt Fulda im Geist ihrer hll. Gründer und des hl. Benedikt in den Fürbitten besonders gebetet werden. Dazu passt die Strophe ^<GL°877^v,9^0v des Bonifatiusliedes.'],
    '03-19': ['Josefslied im GL°872, auch nach Melodie GL°280 singbar.'],
    '03-24': (f, ctx) => [ctx.dow === 0 ? '' : 'Morgen ist die Kommemoration des neuen Gedenktags des hl. Oscar Arnulfo Romero (ermordet am 24. März 1980, heiliggesprochen durch Papst Franziskus am 14. Oktober 2018) möglich. Das Tagesgebet kann vom hl. Oscar Arnulfo Romero (Commune Bischöfe oder Märtyrer) genommen werden.'],
    '04-07': (f, ctx) => [ctx.dow === 5 ? 'Der 7. April (des Jahres 30) gilt als der historische Todestag Jesu Christi: „Wahrscheinlich wurde die Eucharistie am 6. April des Jahres 30 eingesetzt, da Jesus ja – laut zuverlässigen Berechnungen – am darauf folgenden Tag, nämlich am 7. April, starb.“ (vgl.: Eucharistie – Sakrament des Neuen Lebens, hrsg. von der Theologisch-Historischen Kommission für das Heilige Jahr 2000, Regensburg 1999, S.°13) – (Titel der italienischen Originalausgabe: Eucaristia – Sacramento di Vita Nuova, Comitato Centrale del Grande Giubileo dell’Anno 2000, Città del Vaticano 1999)' : ''],
    '04-09': (f, ctx) => [ctx.dow === 0 ? 'Der 9. April (des Jahres 30) kann als der historische Tag der Auferstehung Jesu betrachtet werden. (vgl. entsprechenden Hinweis zum 7. April).' : ''],
    '04-11': ['^fZum morgigen Gedenktag des hl. Stanislaus^n, der früher nichtgebotener Gedenktag war, ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°IV, Schott-Messbuch für die Wochentage I, StB°II und Lektionare zum StB I/2, I/3, II/2 und II/3) die Bezeichnung „Gedenktag“ zu ergänzen.'],
    '04-25': ['Nach kirchlicher Tradition wird ^fvom Fest des hl. Markus (25.°April) bis zum Fest Kreuzerhöhung (14.°September) der Wettersegen für das Gedeihen der Feldfrüchte^n gebetet. In der Sorge um das tägliche Brot für alle und als Ausdruck der gegenseitigen Fürbitte soll der Wettersegen von den Gemeinden in Stadt und Land, vor allem in den ländlichen Gemeinden, gebetet werden ({Ben_Wetter}, und ^<MB°566ff). Siehe auch die entsprechenden Hinweise vor der Bittwoche.'],
    '04-26': ['Morgen ist der ^fGedenktag des hl. Papstes Kletus^n (auch Anaklet), der als zweiter Nachfolger des Apostels Petrus wohl von 76 bis 88 Bischof von Rom war. Er gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann sein Gedächtnis weiter geehrt werden.'],
    '04-29': ['^fZum morgigen Fest der hl. Katharina von Siena^n ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°IV, Schott-Messbuch für die Wochentage I, StB°II und Lektionare zum StB I/3 und II/3) ggf. die Bezeichnung „Patronin Europas“ zu ergänzen und der Rang „Gedenktag“ durch „Fest“ zu ersetzen sowie in den Messbüchern vor dem Tagesgebet „Gloria“ und in den Lektionaren zum StB nach dem Responsorium zur 2.°Lesung „Te°Deum“ einzufügen.'],
    '05-03': ['Morgen ist der ^fGedenktag des hl. Alexander^n, der um das Jahr 130 in Rom das Martyrium erlitten hat. Er gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann sein Gedächtnis weiter geehrt werden.'],
    '05-24': (f, ctx) => [
        'Morgen wird zum '
        + (ctx.year - 2007)
        + '. Mal der von Papst Benedikt XVI. am 20. Juni 2007 in seinem Brief an die Katholiken Chinas bekanntgegebene und auf den ^fGedenktag „Maria, Hilfe der Christen“^n am 24. Mai festgelegte ^fWeltgebetstag für die katholische Kirche in China^n begangen. – Gebet und Fürbitte im Anliegen, „dass die chinesischen Katholiken ihre Gemeinschaft des Glaubens an Jesus, unseren Herrn und in der Treue zum Papst erneuern und dass die Einheit unter ihnen immer tiefer und sichtbarer werde“ (Papst Benedikt XVI., 2007). Informationen, Gebete und Fürbitten unter www.china-zentrum.de, www.kirche-in-not.de. ',
    ],
    '05-26': ['Morgen ist der ^fGedenktag der hl. Brüder Johannes und Paulus^n, die zwischen 301 und 303 in Rom das Martyrium erlitten haben. Sie gehören zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann ihr Gedächtnis weiter geehrt werden.'],
    '06-05': [
        'Das bisher im Rang der liturgischen Feiern in den deutschen Diözesen unterschiedlich begangene ^fGedächtnis des hl.°Bonifatius^n (Ged oder Fest) wurde durch Dekret der KGS vom 9.°September°2005 (Prot.°N.°1402/05/L) ^ffür alle deutschen Diözesen einheitlich in den Rang eines Festes erhoben^n. Im Bistum Fulda bleibt es Hochfest des Eigenkalenders. In den allgemeinen liturgischen Büchern (^<MB°und ^<MBkl, ^<ML°V, Schott-Messbuch für die Wochentage°I, ^<StB°III und Lektionare zum StB I/5 und II/5) ist die Bezeichnung „Gedenktag“ durch „^fFest^n“ zu ersetzen, in den Messbüchern „^fGloria^n“ und in den Lektionaren zum StB nach dem Responsorium zur 2.°Lesung „^fTe°Deum^n“ einzufügen.',
        'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
        'Ein Liedblatt mit einem weiteren Hymnus zum hl. Bonifatius aus dem Stundenbuch steht für den Gesang als Gemeindelied unter www.direktorium.bistum-fulda.de zum Download bereit.',
    ],
    // Excel: Kal AF (Hinweis_Feier)
    '06-22': ['Der hl. Papst Johannes Paul II. hat den ^fhl. Thomas Morus^n am 31. Oktober 2000 mit einem Apostolischen Schreiben zum ^fPatron der Regierenden und der Politiker^n ernannt. Darin schreibt er: „Vom Leben und Martyrium des heiligen Thomas Morus geht eine Botschaft aus, welche die Jahrhunderte durchzieht und zu den Menschen aller Zeiten von der unveräußerlichen Würde des Gewissens spricht.“'],
    '06-26': ['Morgen ist der ^fGedenktag der hl. Brüder Johannes und Paulus^n, die zwischen 301 und 303 in Rom das Martyrium erlitten haben. Sie gehören zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann ihr Gedächtnis weiter geehrt werden.'],
    // Excel: Kal AF (Hinweis_Feier)
    '06-28': ['Papst Franziskus hat am 21. Januar 2022 den ^fhl.°Irenäus von Lyon^n zum ^fKirchenlehrer mit dem Titel „Doctor unitatis“ („Lehrer der Einheit“)^n erklärt.'],
    '07-11': [
        '^fZum morgigen Fest des hl. Benedikt^n ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°V, Schott-Messbuch für die Wochentage II, StB°II und Lektionare zum StB I/6 und II/6) ggf. die Bezeichnung „Patron Europas“ zu ergänzen und der Rang „Gedenktag“ durch „Fest“ zu ersetzen sowie in den Messbüchern vor dem Tagesgebet „Gloria“ und in den Lektionaren zum StB nach dem Responsorium zur 2.°Lesung „Te°Deum“ einzufügen.',
        'Zum morgigen Fest des hl. Benedikt kann der ^fHymnus zur Vesper^n (^<StB°III°828) nach den Melodien der Lieder ^<GL°81 oder ^<GL°484 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).',
    ],
    '07-22': ['Mit Dekret der KGS vom 3. Juni 2016 (Prot. N. 257/16) hat Papst Franziskus ^fden bisherigen gebotenen Gedenktag der hl. Maria Magdalena zum Fest erhoben und damit das liturgische Gedächtnis dieser Heiligen dem liturgischen Rang der Apostelfeste^n (ausgenommen das Hochfest Peter und Paul) ^fgleichgestellt aufgrund ihrer Eigenschaft als „Apostelin der Apostel“^n. In den liturgischen Büchern (^<MB°und ^<MBkl, ^<ML°V, Schott-Messbuch für die Wochentage II, StB°III und Lektionare zum StB I/6 und II/6) ist daher zur Feier des Festes der hl. Maria Magdalena ^fdie Bezeichnung „Apostelin der Apostel“ zu ergänzen und der Rang „Gedenktag“ durch „Fest“ zu ersetzen^n, in den Messbüchern ^f„Gloria“^n und in den Lektionaren zum StB nach dem Responsorium zur 2. Lesung ^f„Te°Deum“^n einzufügen.'],
    '07-23': ['^fZum morgigen Fest der hl. Birgitta von Schweden^n ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°V, Schott-Messbuch für die Wochentage II, StB°II und Lektionare zum StB I/6 und II/6) ggf. die Bezeichnung „Patronin Europas“ zu ergänzen und der Rang „Gedenktag“ durch „Fest“ zu ersetzen sowie in den Messbüchern vor dem Tagesgebet „Gloria“ und in den Lektionaren zum StB nach dem Responsorium zur 2.°Lesung „Te°Deum“ einzufügen.'],
    '07-26': (f, ctx) => [
        'Zum Gedenktag der hll. Joachim und Anna vgl. den Hinweis zum „Welttag der Senioren“ vor dem '
        + ctx.dayMonth(ctx.seniorsDay, '°')
        + '.',
    ],
    '07-29': [
        'In allen Kirchen und Gemeinden der Stadt Fulda wird morgen das Hochfest der hll. Stadtpatrone Simplicius, Faustinus und Beatrix gefeiert. Besondere Fürbitten in den Hochfestmessen der Gemeinden und Kirchen Fuldas für alle, die in Fulda leben, arbeiten und sich aufhalten.',
        'Nutzer der Stundenbuch-App des DLI finden die vollständigen ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders als Hochfest in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
        'Morgen kann außerhalb Fuldas der neue ^ferweiterte Gedenktag der hll. Marta, Maria und Lazarus^n gefeiert werden. Er wurde von Papst Franziskus am 26. Januar 2021 in den Römischen Generalkalender eingefügt. „Im Haus von Bethanien erlebte der Herr Jesus den Familiensinn und die Freundschaft von Marta, Maria und Lazarus; deshalb heißt es im Johannesevangelium, dass er sie liebte. Marta nahm ihn in Gastfreundschaft großzügig auf, Maria hörte aufmerksam auf sein Wort, und Lazarus stieg auf den Befehl dessen, der den Tod erniedrigt hatte, sogleich aus dem Grab. Die Unsicherheit, die in der Überlieferung der lateinischen Kirche bezüglich der Identität Marias – der Magdalena, der Christus nach seiner Auferstehung erschien, der Schwester der Marta und der Sünderin, deren Sünden der Herr vergeben hatte – bestand und die den Ausschlag dafür gab, dass allein Marta am 29. Juli im Römischen Kalender verehrt wird, ist in neueren Studien und Zeiten gelöst worden, wie das erneuerte Römische Martyrologium bezeugt, das an diesem Tag auch Marias und Lazarus’ gedenkt. Auch in einigen partikularen Kalendern werden die drei Geschwister an diesem Tag gefeiert. In Anbetracht des wichtigen Zeugnisses für das Evangelium, das sie gaben, indem sie den Herrn Jesus in ihrem Haus aufnahmen, ihm aufmerksam zuhörten und glaubten, dass er die Auferstehung und das Leben ist, hat Papst Franziskus deshalb auf Vorschlag dieses Dikasteriums (Kongregation für den Gottesdienst und die Sakramentenordnung) angeordnet, dass der Gedenktag der Heiligen Marta, Maria und Lazarus am 29. Juli in den Römischen Generalkalender aufgenommen wird.“',
    ],
    '08-06': (f, ctx) => [
        'Das morgige Fest der Verklärung des Herrn wird ^fim Dom zu Fulda als Titularfest im Rang eines Hochfestes^n begangen'
        + (ctx.dow === 0 ? '' : ': Kl.°Hore:°eig°Ant,°ErgPs – Ms°mit°Gl°und°Cr – 2.°Kp°vom°So')
        + '.',
        'Zum morgigen Fest bzw. Hochfest passen besonders die Lieder ^<GL°363 (auch nach der Melodie von ^<GL°375 singbar) und ^<GL°368^v,5+6^0v (auch nach der Melodie von ^<GL°329 singbar).',
        ctx.dow === 6 ? '^fDie Vorabendmesse zum '
            + ctx.nextWeek
            + '. Sonntag im Jkr. kann morgen nicht gefeiert werden^n, da das Fest der Verklärung des Herrn in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr. (s.°o.°Kap.°VII°A.°2.°II°5.+6.). ^fMorgige Abendmessen sind Messfeiern vom Fest.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '08-09': [
        'Zur Feier des Stundengebetes und der hl. Messe am Fest der hl. Theresia Benedicta vom Kreuz: In den beiden älteren Ergänzungsheften (1994 zum MB und 1995 zum StB) ist das „selig“ durch „heilig“ zu ersetzen. Die Bezeichnungen „Patronin Europas“ und „Fest“ sowie das Datum der Heiligsprechung (11.10.1998) in den Einführungen sind zu ergänzen. Im Ergänzungsheft 1995 zum StB ist jeweils nach den vier Responsorien nach den vier als 2. Lesung ausgewählten möglichen Texten „Te°Deum“ einzufügen.',
        '^fVon der hl. Edith Stein gedichtete Lieder^n sind ^<GL°439 (auch nach der Melodie von ^<GL°395 singbar) und ^<GL°822 (mit geringfügiger Anpassung auch nach der Melodie von ^<GL 94 singbar, wenn auf die zweite Silbe jeder Textzeile jeweils die beiden Viertelnoten der Melodie gesungen werden).',
    ],
    '08-12': ['Der Gedenktag der hl. Johanna Franziska von Chantal ist wegen des neuen Gedenktages Unserer Lieben Frau in Guadalupe vom bisherigen 12.°Dezember auf den 12.°August verlegt worden (vgl.°oben,°Kap.°I.A.1,°Nr.°11, und ^<MBkl°2007, S.°745).'],
    '08-14': (f, ctx) => [
        '^fDer Gedenktag des hl. Maximilian Maria Kolbe^n (im RK und GK am 14. Aug.) wird im Bistum Fulda ^fam 17. August^n gefeiert'
        + (ctx.dow === 4 ? ', entfällt aber in diesem Jahr' : '')
        + '.',
        'Das Weihefest der Fuldaer Kathedrale wird ^fim Dom zu Fulda als Hochfest der eigenen Kirchweihe^n begangen; alles wie ^o-unten^0o-^o+oben^0o+ angegeben, außer: Kl.°Hore:°Ant°aus dem Com, ErgPs – Ms aus dem Com Kirchweihe A (^<MB°878/²879) mit Gl°und°Cr, in den Hg°I^_III eig°Einschub.',
        'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
    ],
    '08-17': ['^fZum morgigen Gedenktag des hl. Maximilian Kolbe^n, der früher nichtgebotener Gedenktag war, ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°VI, Schott-Messbuch für die Wochentage II, StB°III und Lektionare zum StB I/6 und II/6) am 14. August die Bezeichnung „Gedenktag“ zu ergänzen.'],
    '08-22': (f, ctx) => [
        'Morgen findet zum '
        + (ctx.year - 2018)
        + '. Mal der ^f„Internationale Gedenktag für Opfer von Gewalt wegen ihrer Religion oder ihres Glaubens“^n statt. Er wurde bei der UN-Vollversammlung am 28. Mai 2019 verabschiedet und auf den 22. August gelegt. ^f(Fürbitt^-)Gebet^n für alle Opfer (und auch Verursacher) religiöser Gewalt, für Religions-, Glaubens- und Gewissensfreiheit weltweit.',
        ctx.dow === 0 ? '' : 'Am Schluss der Komplet kann morgen passenderweise die ^fMarianische Antiphon „Ave Regina caelorum“^n (^<GL°666^v,2^0v) bzw. ^f„Ave, du Himmelskönigin“^n (vgl.°^<GL°868) gewählt werden.',
    ],
    '09-01': ['Papst Franziskus hat im August 2015 einen künftig jährlich am 1.°September stattfindenden ^f„Weltgebetstag zur Bewahrung der Schöpfung“^n ins Leben gerufen (Mitteilung des Vatikan vom 10.08.2015). Er wird gemeinsam mit den orthodoxen Kirchen begangen, die ihn schon seit 1988 am 1.°September haben.'],
    '09-05': ['Morgen wird in Würdigung des Wirkens der hl. Mutter Teresa der von den Vereinten Nationen am 17. Dezember 2012 ausgerufene „Internationale Welttag der Nächstenliebe“ begangen.'],
    '09-08': ['Zum morgigen Fest Mariä Geburt steht im Gesangbuch das ^fLied ^<GL°869^n (auch nach der Melodie von GL°236 oder GL°282 singbar).'],
    '09-12': ['Zum Gedenktag Mariä Namen passen die Lieder GL°524 und^°856^v,1^0v („Maria mit Namen …“, ggf.°auch weitere Strophen).'],
    '09-14': (f, ctx) => [
        'Ein Liedblatt mit dem Hymnus zum morgigen Fest aus dem Stundenbuch steht für den Gesang als Gemeindelied unter www.direktorium.bistum-fulda.de zum Download bereit.',
        ctx.dow === 6 ? '^fDie Vorabendmesse zum '
            + ctx.nextWeek
            + '. Sonntag im Jkr. kann morgen nicht gefeiert werden^n, da das Fest Kreuzerhöhung in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr. (s.°o.°Kap.°VII°A.°2.°II°5.+6.). ^fMorgige Abendmessen sind Messfeiern vom Fest.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '09-15': ['Zum Gedenktag der Schmerzen Mariens passen die Lieder ^<GL°532, 521^v,4^0v und 860^v,3^0v.'],
    '09-23': ['Morgen ist der ^fGedenktag des hl. Papstes Linus^n, der als erster Nachfolger des Apostels Petrus wahrscheinlich ab dem Jahr 67 Bischof von Rom war und im Jahr 79 das Martyrium erlitt. Er gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann sein Gedächtnis weiter geehrt werden.'],
    '09-28': [
        'Die ^fGedenktage des hl. Wenzel und der hll. Laurentius Ruiz und°Gefährten^n können im Bistum Fulda nicht begangen werden, weil im Diözesankalender auf den 28. September das Fest der hl.°Lioba fällt.',
        'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
        'Zum morgigen ^fFest der hl. Lioba^n kann der Hymnus zur Vesper aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ nach der Melodie von ^<GL°489 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).',
    ],
    '09-29': ['Zum Fest der hll. Erzengel Michael, Gabriel und Raphael passt das Lied ^<GL°539. Für den Gesang der Hymnen aus dem Stundenbuch als Gemeindelied steht unter www.direktorium.bistum-fulda.de ein Liedblatt zum Download bereit.'],
    '10-01': [
        'Im Oktober werden ^fRosenkranzandachten^n gehalten und wird den Gläubigen das ^fRosenkranzgebet^n besonders empfohlen. Für die ^fWeltmission^n möge besonders gebetet werden.',
        '^fMitbrüder, die in den letzten drei Monaten des vorigen Jahres verstorben sind^n, können wegen des Redaktionsschlusses des Direktoriums im folgenden Kalendarium an ihrem 1. Todestag leider nicht genannt werden.',
    ],
    '10-02': ['Zum Gedenktag der hll.^°Schutzengel passen die Lieder ^<GL°540 und ^<GL°870. Für den Gesang des Hymnus aus dem Stundenbuch als Gemeindelied steht unter www.direktorium.bistum-fulda.de ein Liedblatt zum Download bereit.'],
    '10-03': [
        'Morgen am ^f„Tag der deutschen Einheit“^n möge in den Fürbitten auch für diese Anliegen gebetet werden. Es kann eine geeignete Votivmesse gewählt werden (siehe unten). Auch ökumenische Gottesdienste oder ggf.°Gebetstreffen der Religionen und gemeinsame Begegnungen eignen sich für diesen Tag. Vgl. hierzu: Arbeitshilfe Nr. 170 der DBK: Leitlinien für das Gebet bei Treffen von Christen, Juden und Muslimen. Eine Handreichung der deutschen Bischöfe. 2., überarbeitete und aktualisierte Auflage 24. Juni 2008.',
        'Morgen am ^f„Tag der Offenen Moschee“^n der Muslime in Deutschland möge in den Fürbitten auch für respektvolle Begegnungen, den notwendigen und aufrichtigen Dialog und das ehrliche und gute Zusammenwirken von Christen und Muslimen für den Schutz und die Förderung von sozialer Gerechtigkeit, der sittlichen Güter sowie des Friedens und der (Religions-)Freiheit für alle Menschen gebetet werden.',
    ],
    '10-04': [
        'Morgen endet die „Ökumenische Schöpfungszeit“ (vgl. Hinweis zum 1.°September).',
        'Morgen eignet sich das Lied zum Sonnengesang des hl.^°Franz von Assisi ^<GL°466 oder das Gebet dazu ^<GL°19^v,2^0v mit dem Kehrvers GL°559.',
    ],
    '10-09': ['^fZum Gedenktag des hl. Johannes Leonardi^n: Der Heilige wurde von Papst Benedikt XVI. 2006 zum Patron der Apotheker ernannt.'],
    '10-16': ['Morgen ist der Welternährungstag der Vereinten Nationen (UN), auch „Welthungertag“ genannt, und der „Welttag des Brotes“. Papstbotschaft dazu unter www.vativan.va › Botschaften › Welternährungstag '],
    '11-01': (f, ctx) => [
        '^fDas Hochfest Allerheiligen ist im Bistum Fulda kirchlich gebotener Feiertag.^n Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}.',
        'Finden zu Allerheiligen und Allerseelen auf den Friedhöfen ^fTotengedächtnisse^n statt, soll in ihnen die österliche Auferstehungshoffnung zum Ausdruck kommen. Für die ^fGräbersegnung^n {Ben_Gräber}.',
        'Auf die ^fGewinnung der vollkommenen Ablässe vom 1. bis 8.°November^n kann nochmals hingewiesen werden (vgl. Hinweis vor dem '
        + ctx.dayMonth(ctx.sundayOnOrAfter(-7))
        + ').',
    ],
    '11-02': (f, ctx) => [
        ctx.dow === 0 ? '^fDas Hochfest der Kirchweihe als „Sollemnitas externa“ am allgemeinen Kirchweihsonntag^n (1.°Sonntag im November) kann in diesem Jahr ^fmorgen nicht, aber am kommenden Sonntag, dem 9. November^n, gefeiert werden. Es kann auch am kommenden Sonntag das Gedächtnis und die Feier der eigenen Kirchweihe mit der Feier der Liturgie des Weihefestes der Lateranbasilika auf geeignete Weise mitbedacht und verknüpft werden.' : '',
        '^fAn Allerseelen darf jeder Priester dreimal zelebrieren.^n Dabei darf er für die 2. und 3.°Messe ein Stipendium annehmen, das ungekürzt an den Generalvorstand des Bonifatiuswerkes abzuführen ist. Wer für die 2. und/oder 3.°Messe kein Stipendium hat, möge in der Intention des Bonifatiuswerkes zelebrieren und dies dorthin melden. Wer von diesen Möglichkeiten keinen Gebrauch macht, muss, wenn er mehrmals zelebriert, seine 2.°Messe für alle verstorbenen Christgläubigen, die 3.°nach der Meinung des Papstes applizieren.',
        '^fAn Allerseelen^n empfiehlt es sich, bei den Messfeiern oder bei Andachten für die Verstorbenen die ^fOsterkerze im Altarraum^n aufzustellen und zu entzünden.',
        'Allerseelen steht liturgisch im Rang eines Hochfestes, ohne jedoch Hochfest zu sein{Dir_Allerseelen}.',
        ctx.dow === 6 ? '^fDie Vorabendmesse zum '
            + ctx.nextWeek
            + '. Sonntag im Jkr. bzw. zum Hochfest der Kirchweihe kann morgen nicht gefeiert werden^n, da Allerseelen in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr. und das Hochfest der Kirchweihe{Dir_Rang}. ^fMorgige Abendmessen sind Messfeiern von Allerseelen.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '11-09': (f, ctx) => [
        ctx.dow === 6 ? '^fDie Vorabendmesse zum '
            + ctx.nextWeek
            + '. Sonntag im Jkr. kann morgen nicht gefeiert werden^n, da das Weihefest der Lateranbasilika in der Rangordnung der liturgischen Tage höher steht als die Sonntage im Jkr. (s.°o.°Kap.°VII°A.°2.°II°5.+6.). ^fMorgige Abendmessen sind Messfeiern vom Fest.^n Dies bitte in den Gottesdienstordnungen so veröffentlichen.' : '',
    ],
    '11-11': ['Für eine Kinder- und Lichtersegnung bei Martinsfeier und Martinszug {Ben_Martin}. – Im Gesangbuch steht das passende Lied°GL°545.'],
    '11-18': (f, ctx) => [
        'Papst Franziskus hat angeregt, jährlich einen ^fGebetstag für Opfer sexuellen Missbrauchs^n zu begehen. Die Deutsche Bischofskonferenz hat für Deutschland erstmals 2018 festgelegt, diesen ^fGebetstag im zeitlichen Umfeld des durch den Europarat initiierten „Europäischen Tages zum Schutz von Kindern vor sexueller Ausbeutung und sexuellem Missbrauch“^n zu begehen. Dieser findet bereits seit 2015 jeweils ^fam 18. November^n statt. Ziel des europäischen Tages ist es, Impulse für einen verbesserten Kinderschutz zu geben und die Gesellschaft weiterhin für die Thematik des sexuellen Kindesmissbrauchs zu sensibilisieren. Mit dem Gebetstag für die Opfer sexuellen Missbrauchs unterstützen die deutschen Bischöfe das Anliegen von Papst Franziskus, der den nationalen Bischofskonferenzen seine Bitte zur Einrichtung eines „Tages des Gebetes und der Buße für die Opfer sexuellen Missbrauchs“ übermittelt hatte. Liturgische Materialien sind unter www.dbk.de/themen/sexueller-missbrauch/gebetstag/ abrufbar.',
        ctx.dow === 0 ? '' : '^fZum morgigen Gedenktag der Weihe der Basiliken St. Peter und St. Paul in Rom^n eignet sich das Lied ^fGL°873, bes. Str.°3+4^n, auch nach Melodie GL°280 singbar.',
    ],
    '11-19': [
        'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
        'Zum Fest der hl. Elisabeth finden sich folgende ^fGesänge und Gebetstexte im Gotteslob^n: Lieder ^<GL°878 (auch nach der Melodie von ^<GL°543 singbar) und 879; Vesper zum Fest GL°955^_957; M^<orgen- und Abendlob zum Fest GL°958f; Gebetstext GL°962^v,4f^0v (eventuell als Fürbitten). Auch der Hymnus zur Vesper aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ kann nach der Melodie von ^<GL°339 oder 485 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).',
    ],
    '11-24': ['Morgen ist der ^fGedenktag des hl. Chrysogonus^n, der um das Jahr 303 das Martyrium erlitten hat. Er gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Gedenktag heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann sein Gedächtnis weiter geehrt werden.'],
    '12-01': [
        'Zum morgigen Gedenktag der Bischofsweihe des hl. Bonifatius passt die Strophe ^<GL°877^v,8^0v des Bonifatiusliedes. Für den Gesang des Hymnus aus den Eigenfeiern zum Stundengebet als Gemeindelied steht unter www.direktorium.bistum-fulda.de ein Liedblatt zum Download bereit.',
        'Morgen kann die ^fMesse vom hl. Charles de Foucauld^n gefeiert werden. Dazu passen ^fFürbitten für den christlich-islamischen Dialog^n.',
    ],
    '12-10': ['Morgen ist der internationale „Tag der Menschenrechte“, zu denen die Glaubens-, Gewissens- und Religionsfreiheit gehört.'],
    '12-13': ['^fDie hl. Luzia steht im ARK als gebotener Ged.^n Wenn nicht der Ged der hl. Odilia begangen wird, sind daher im Off und in der Ms die Texte zum Ged der hl. Luzia zu nehmen.'],
    '12-16': [
        'Nutzer der Stundenbuch-App des DLI finden die ^fTexte für das Stundengebet zur morgigen Eigenfeier des Diözesankalenders in der Datei ^<FD-Stundengebet.PDF^n{Dir_PDF}.',
        'Zum morgigen Fest des hl. Sturmius passt die Strophe ^<GL°877^v,9^0v des Bonifatiusliedes. Die Hymnen zu Laudes und Vesper aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ können nach den Melodien von ^<GL°81 oder ^<GL°484 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).',
    ],
    '12-17': [
        '^fDie Tage vom 17. bis 23. Dez.^n haben im Stundengebet ^fin allen Horen Eigentexte^n (^<StB°I°141ff); die ^fHymnen für diese Tage^n stehen nach dem Offizium des 4.°Adventssonntages (StB°I°132ff). Die Antiphonen zu den Psalmen der Laudes und Vesper richten sich nach dem Wochentag (vgl.°StB°I°139f), wie im Psalterium angegeben („... vor dem 24.°Dezember“). In der Vesper werden zum Magnificat ^fdie großen O^-Antiphonen^n gebetet. ',
        'Die O-Antiphonen werden in der Messfeier als Ruf vor dem Evangelium gesungen (vgl. GL°222 mit GL°173^v,1^0v oder 173^v,3^0v als Halleluja-Ruf in der passenden Tonart).',
        '^fDie Messfeier ist immer vom Kalendertag (^<MB°27ff/ᴺ25ff)^n, ausgenommen der 4.°Adventssonntag. Es wird vor allem die AdvPräf°V genommen.',
        '^fGedenktage von Heiligen^n, die auf einen Wochentag vom 17. bis 31. Dez. fallen, ^fkönnen kommemoriert werden^n {Dir_Komm}.',
    ],
    '12-24': (f, ctx) => [
        ctx.dow === 6 ? "" :
            '^fDas Stundenbuch enthält heute eine widersprüchliche Rubrik zur Wahl der Psalmen.^n Gemäß°dem°Vorbild der Liturgia Horarum werden ^fin allen Horen Psalmen und Canticum vom Wochentag^n genommen, in der Lesehore mit den Antiphonen vom Wochentag, in den Laudes mit den eigenen Antiphonen vom 24.°Dezember. In der Liturgia Horarum nicht vorgesehen ist die im Stundenbuch genannte ^fMöglichkeit, in Lesehore und Laudes stattdessen Antiphonen, Psalmen und Canticum vom Samstag der IV.°Woche (Stb°I°756ff.) zu nehmen^n. In den Kleinen Horen werden in jedem Fall die Psalmen vom Wochentag genommen.',
    ],
    '12-25': [
        'Morgen darf jeder Priester dreimal (kon)zelebrieren, jedoch nur zur jeweils entsprechenden Zeit: die erste Messe in der Nacht (Christmette), die zweite am M^<orgen (Hirtenmesse), die dritte am Tag (Festhochamt).',
        '^fEin vollkommener Ablass^n{Dir_Ablass} ist unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) verbunden mit dem ^fEmpfang des Apostolischen Segens^n, den der Bischof morgen Vormittag im Pontifikalamt im Dom zu Fulda spendet, und mit dem ^fEmpfang des Päpstlichen Segens „Urbi et orbi“ (auch über Fernsehen, Radio oder Internet)^n, den der Heilige Vater morgen Mittag in Rom spendet.',
        'Morgen ist der ^fGed der hl. Anastasia von Sirmium^n, die um das Jahr 304 das Martyrium erlitten hat. Sie gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Ged heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n kann ihr Gedächtnis weiter geehrt werden.',
        'Vor Beginn der Christmette kann die ^ffeierliche Ankündigung der Geburt des Herrn aus dem Römischen Martyrologium^n gesungen werden (siehe Hinweis auf der Homepage des Liturgischen Institutes Trier www.liturgie.de).',
    ],
    '12-26': [
        '^fDas Fest des hl. Stephanus ist als 2. Weihnachtsfeiertag kirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}. In den Messfeiern wird daher das Glaubensbekenntnis gebetet (bzw. gesungen).',
        'Seit dem Jahr 2003 trägt das Fest des hl. Stephanus in Deutschland auch den Charakter eines Gebetstages der Solidarität mit den verfolgten und bedrängten Christen aufgrund der Initiative der DBK in diesem Anliegen. Durch Beschluss der DBK vom Juni 2012 wurde er ab 2012 zum ^f„Gebetstag für verfolgte und bedrängte Christen“^n erklärt. Spezielle Fürbitten der DBK zum morgigen Gebetstag auf der Homepage der DBK www.dbk.de unter: Menü › Themen › Solidarität mit verfolgten Christen › Gebetstag.',
    ],
    '12-27': ['Zur ^fSegnung von Johanneswein^n am morgigen Fest {Ben_Wein}.'],
    '12-28': ['Morgen am Fest der Unschuldigen Kinder ^fGebet und Fürbitten^n in oder auch außerhalb der hl. Messe ^ffür den Schutz der ungeborenen Kinder/des menschlichen Embryos und eine neue diesbezügliche Mentalität und Gesetzgebung^n. An der Mariensäule unterhalb des Frauenberges in Fulda ist morgen um 18.30 Uhr gemeinsames Rosenkranzgebet in diesem Anliegen.'],
    '12-30': (f, ctx) => [ctx.dow === 5 ? holyFamilyNotes(ctx, true) : ''],
    '12-31': [
        '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man ^fmorgen zum Jahresschluss in einer Kirche oder Kapelle^n andächtig dem ^ffeierlichen Gesang des Hymnus „Dich, Gott, loben wir“ („Te°Deum“)^n beiwohnt.',
    ],
};
