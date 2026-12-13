// Direktorium-Generator, Baustein 9: Hinweise nach der Stellung im Monat (Kombi G, Excel Blatt
// Monat, Spalte G Monat_Hinweise)
//
// monthNotes: Liste in der Reihenfolge des Blattes Monat; fallen zwei Einträge auf denselben Tag,
// stehen ihre Hinweise in dieser Reihenfolge. Schlüssel:
//   'M-N-W'      N-ter Wochentag W im Monat M (liturgicalInfo.date.ordinal)
//   'M-LN-W'     N-ter Wochentag W vom Monatsende (liturgicalInfo.date.ordinalLast)
//   'MM-TT+W'    erster Wochentag W an oder nach dem Datum MM-TT (Excel WTMonat mit Datum
//                bzw. wtab)
//   W: 0 = Sonntag … 6 = Samstag
// Wert: Text oder Funktion (frame, ctx) => Text; ctx: year, date, dayMonth(date, sep), addDays,
// mottos (Jahresdaten, s. yearData.js).
//
// Die Hinweise stehen vor dem Tag, zu dem sie gehören, und sind deshalb mit „morgen“ formuliert.
// Platzhalter {…}: data/references.js. Steuerzeichen: s. notes.js.

const WORD_OF_GOD = ' der „Sonntag des Wortes Gottes“^n begangen. Papst Franziskus hat diesen neuen Themensonntag mit dem Motu proprio „Aperuit illis“ am 30. September 2019, dem Gedenktag des hl. Hieronymus, zu Beginn des Jubiläumsjahres anlässlich seines 1600. Todestages, eingeführt. ^fDieser „Sonntag des Wortes Gottes“ soll der Feier, der Betrachtung und der Verbreitung des Wortes gewidmet sein.^n Näheres hierzu unter www.vatican.va › Apostolische Schreiben ›. Siehe auch den nachfolgenden Hinweis.';
const WORD_OF_GOD_MORE = ['^fMorgen^n ist der ^fÖkumenische Bibelsonntag^n, den in Deutschland viele christliche Gemeinden seit über 40 Jahren am letzten Sonntag im Januar begehen. In Anerkennung dieser sehr lebendigen Tradition hat die DBK das Anliegen des Papstes mit der ökumenischen Praxis in Deutschland verbunden und festgelegt, dass der ^fSonntag des Wortes Gottes künftig immer am letzten Sonntag im Januar^n gefeiert wird und ^fdamit der Ökumenische Bibelsonntag und der Sonntag des Wortes Gottes immer an einem gemeinsamen Termin begangen werden^n.'];
const CJZ = '(Diese Bezeichnung tritt seit 2024 an die Stelle der bisherigen „Woche der Brüderlichkeit“ und nimmt neben der christlichen jetzt auch die jüdische Zeitrechnung auf.) Material für jüdisch-christliche Gemeinschaftsfeiern wird herausgegeben vom Koordinierungsrat der Gesellschaften für Christlich-Jüdische Zusammenarbeit, www.deutscher^-koordinierungsrat.de.';
const SUMMER_TIME = ['^fIn der kommenden Nacht beginnt die Sommerzeit.^n'];
const SOLSTICE = ['^fZur Jahreszeit der Sommersonnenwende^n passt das Lied ^fGL°465^n (auch nach der Melodie GL°395 singbar).'];
const PORTIUNCULA = ['^fMorgen wird hingewiesen auf den Portiunkulaablass^n, einen vollkommenen Ablass{Dir_Ablass}, ^fder am 2. August oder am vorhergehenden oder am darauffolgenden Sonntag, jeweils vom Mittag des Vortages an, gewonnen werden kann^n. Er kann nur gewonnen werden in allen Pfarrkirchen und Pfarrkuratiekirchen sowie in den Kirchen und Kapellen, die dafür ein besonderes Indult besitzen, und in den Ordenskirchen der franziskanischen Ordensfamilien. – ^h^fZur Gewinnung des Ablasses gehören:^n ^ha) ^fdie allgemeinen Bedingungen^n: Beichte mit entschlossener Abkehr von jeder Sünde, Kommunionempfang und Gebet nach der Meinung des Hl. Vaters (z.B. Vaterunser und Glaubensbekenntnis oder ein anderes Gebet nach freier Wahl);^hb) ^fals besondere Bedingung^n: ein Kirchenbesuch mit Gebet (Vaterunser und Glaubensbekenntnis). ^hDieser Ablass kann auch den Verstorbenen zugewendet werden. Er kann aber nur einmal an diesem Ablasstag gewonnen werden.'];
const GRANDPARENTS = ' der ^f„Welttag der Großeltern und Senioren“^n begangen. Papst Franziskus hat ihn am 31. Januar 2021 ausgerufen und – in zeitliche Nähe zum Gedenktag der hll. Joachim und Anna, der Großeltern Jesu – auf den 4. Sonntag im Juli gelegt. ^!In seiner Angelus-Ansprache am 31. Januar 2021 sagte er:  „Der Heilige Geist weckt auch heute noch in den alten Menschen Gedanken und Worte der Weisheit: Ihre Stimme ist kostbar, weil sie das Lob Gottes singt und die Wurzeln der Völker bewahrt. Sie erinnern uns daran, dass das Alter ein Geschenk ist und dass die Großeltern das Bindeglied zwischen den Generationen sind, um die Lebens- und Glaubenserfahrung an die Jugend weiterzugeben. ... Es ist wichtig, dass sich die Großeltern mit den Enkeln treffen und die Enkel mit den Großeltern, denn – wie der Prophet Joël sagt – die Großeltern werden vor den Enkeln träumen, Illusionen [große Wünsche] haben, und die jungen Leute, die von ihren Großeltern gestärkt werden, sie werden vorwärts gehen, sie werden prophezeien.“ – ^0!Zur Feier des Welttages mögen das jährliche Leitwort und veröffentlichte Materialien (Vatikan, DBK) berücksichtigt werden.';
const CREATION = ['Ein ^f„Ökumenischer Schöpfungstag“^n wurde beim 2.^°Ökumenischen Kirchentag im Mai^°2010 in München feierlich deklariert und von den Mitgliedskirchen der Arbeitsgemeinschaft Christlicher Kirchen in Deutschland (ACK) offiziell auf den ^f1.^°Freitag im September^n gelegt. Je nach lokalen und regionalen Gegebenheiten können Gemeinden den „Ökumenischen Schöpfungstag“ auch an einem anderen Termin der ^f„Schöpfungszeit“ zwischen dem 1.^°September und dem 4.^°Oktober^n feiern. ^fBesondere Fürbitten und/oder Gottesdienste im Anliegen der Bewahrung der Schöpfung und des Klimaschutzes.^n Eine Arbeitshilfe zur Anregung für Gemeinden, in gemeinsamer ökumenischer Initiative die Schöpfung zu feiern, kann bei der ACK – Ökumenische Centrale, www.oekumene-ack.de oder www.schoepfungstag.info, bestellt werden. – Zur ökumenischen Schöpfungszeit eignen sich besonders die Lieder ^<GL°463 und°466.'];
const MEDIA = '. Welttag der sozialen Kommunikationsmittel^n (gesamtkirchl. am 7.^°So^°der^°Osterzeit) ^funter dem Leitwort: „Mit dem Herzen sprechen“^n. Papstwort zum Welttag, Fürbitten. Weitere Infos unter www.dbk.de  ›  Themen  ›  Welttag der sozialen Kommunikationsmittel°–°Mediensonntag)';
const MIGRANTS = '. Welttag des Migranten und Flüchtlings^n. Papst Franziskus hat diesen am 20. November 2018 vom bisherigen 19. Januar auf den letzten Sonntag im September verlegt. Papstbotschaft zum Welttag, besondere Fürbitten.';
const HARVEST = [
    '^fMorgen^n wird das ^fErntedankfest^n gefeiert. Es kann das ^fMessformular „Zum Erntedank“^n genommen werden. Dabei geschieht die ^fSegnung der Erntegaben durch das Gabengebet^n (vgl. {Ben_Ernte_Gg}). In allen Messen werden besondere Fürbitten gehalten (z.B. {Ben_Ernte_Fuerb}, jedoch ohne das Vaterunser vor dem Abschlussgebet). Es wird empfohlen, an die Hauptgottesdienste eine ^fkurze Dankandacht mit Te°Deum und sakramentalem Segen^n anzuschließen, wenn für diesen Anlass nicht noch eine eigene Feier vorgesehen ist. Erfolgt die Segnung der Erntegaben nicht in der Messfeier, sondern in einem eigenen Wortgottesdienst, kann die Segensfeier aus dem {Ben_Ernte}, genommen werden.',
    'In der kommenden Woche werden die ^fHerbstquatember^n (vgl.°GOK°45^_47) an einem (oder mehreren) festfreien Werktag(en) (nach Wahl) begangen als Tag(e) religiöser Erneuerung. ^fThema: Not in der Welt^n. Messformular: Quatembermesse, ^<MB°269, oder eine der „Messen für besondere Anliegen, z.°B. Nr.°15, 28, 29 oder 38 (^<MB°1050^_1079/²1072^_1109), Wt-Präf, Farbe: violett. L°u°Ev:°Perikopen für besondere Anliegen, ^<ML°VIII°144^_160; 252^_285. Durch Fasten, Buße und Werke der Nächstenliebe kann jeder Christ persönlich nach Erneuerung streben.',
];
const MISSION = ['^fMorgen wird der Weltmissionssonntag begangen.^n Im Hauptgottesdienst kann die ^fVotivmesse für die Ausbreitung des Evangeliums^n genommen werden. Papstbotschaft zum Weltmissionssonntag, Arbeitshilfe, besondere Fürbitten.'];
const ALL_SOULS_INDULGENCE = [
    '^fMorgen wird hingewiesen auf die vollkommenen Ablässe, die zu Allerheiligen und Allerseelen für Verstorbene gewonnen werden können.^n Zur Gewinnung gehören:^ha)°^fdie allgemeinen Bedingungen^n: sakramentale Beichte, Kommunionempfang und Gebet nach der Meinung des Hl. Vaters (Vaterunser und Glaubensbekenntnis). Diese Bedingungen können auch mehrere Tage vor oder nach dem Ablasstag erfüllt werden. Es muss aber jede Anhänglichkeit an eine Sünde ausgeschlossen sein;^hb) ^fdie besonderen Bedingungen^n:^h(1)°^fein Besuch in einer Kirche oder Kapelle^n am Allerseelentage, jeweils schon ab Mittag des Vortages, mit Gebet (Vaterunser und Glaubensbekenntnis); ^h(2)°^foder ein Friedhofsbesuch^n und dort Gebet für die Verstorbenen.^h^fDieser Ablass kann an jedem Tag vom 1. bis 8. November gewonnen werden.^n Man kann nicht mehrere vollkommene Ablässe an einem Tag gewinnen. Eine Beichte reicht aus, mehrere vollkommene Ablässe an verschiedenen Tagen zu gewinnen, nicht aber eine einzige Kommunion und nicht das einmalige Gebet nach der Meinung des Papstes. Fehlt die volle Disposition oder bleibt eine der Bedingungen unerfüllt, gewinnt man einen Teilablass für die Verstorbenen. Ein solcher kann in diesen und auch an den übrigen Tagen des Jahres durch Friedhofsbesuch wiederholt gewonnen werden (vgl. Enchiridion Indulgentiarum, 3. Aufl. 1986, pag. 74, n. 67, und pag. 52, n. 13).',
    '^fIn der kommenden Nacht endet die Sommerzeit.^n',
];
const COUNTING = ['Morgen werden die Teilnehmer an den Eucharistiefeiern (einschl. der Vorabendmessen) gezählt.'];
const DIASPORA = ['^fMorgen^n ist der ^fDiasporasonntag^n. – ^fBesondere Fürbitten^n für die Christen in der Zerstreuung.'];

export const monthNotes = [
    // 3. Sonntag im Jahreskreis
    ['1-L1-0', (f, ctx) => [`^fMorgen^n wird zum ^f${ctx.year - 2019}. Mal${WORD_OF_GOD}`, WORD_OF_GOD_MORE]],
    ['3-1-5', (f, ctx) => {
        const { motto, land } = ctx.mottos.worldDayOfPrayer ?? {};
        return [`Frauen aller Konfessionen laden morgen zum Weltgebetstag ${motto ? `unter dem Motto ${motto} ` : ''}ein${land ? `, den Frauen ${land} vorbereitet haben` : ''}.`];
    }],
    ['3-2-0', (f, ctx) => {
        const motto = ctx.mottos.christianJewish;
        return [`Morgen wird${motto ? ` unter dem Jahresthema ${motto}` : ''} das „^fJahr der christlich-jüdischen Zusammenarbeit ${ctx.year} – ${ctx.year + 3760}/${ctx.year + 3761}^n“ eröffnet. ${CJZ}`];
    }],
    ['3-L1-0', SUMMER_TIME],
    // Sonntag vor Sommeranfang
    ['06-15+0', SOLSTICE],
    // 2. Sonntag vor dem 2. August
    ['07-19+0', PORTIUNCULA],
    ['7-4-0', (f, ctx) => [`Morgen wird zum ${ctx.year - 2020}. Mal${GRANDPARENTS}`]],
    // Sonntag vor dem 2. August
    ['07-26+0', (f, ctx) => [`Am morgigen Sonntag kann vom Mittag des Vortages an der ^fPortiunkulaablass^n gewonnen werden, auch am 2. August oder dem darauffolgenden Sonntag vom Mittag des Vortages an (vgl. Hinweis vor dem ${ctx.dayMonth(ctx.addDays(ctx.date, -7), '°')}).`]],
    ['9-1-5', CREATION],
    ['9-2-0', (f, ctx) => [`Morgen ist in Deutschland der ^f${ctx.year - 1966}${MEDIA}`]],
    ['9-L2-0', (f, ctx) => [
        `Morgen ist der ^fCaritassonntag^n unter dem Jahresthema der Caritas für ${ctx.year}.`,
        `Morgen beginnt die ^fInterkulturelle Woche vom ${Number(ctx.date.slice(8))}.–${ctx.dayMonth(ctx.addDays(ctx.date, 7))}^n. Materialien können bezogen werden unter www.interkulturellewoche.de. Gemeinsames ökumenisches Hirtenwort im KA, besonderes Fürbittgebet.`,
    ]],
    // letzter Sonntag im September; fällt er auf den 29. oder 30., ist Erntedank erst eine Woche später
    ['9-L1-0', (f, ctx) => [
        `Morgen ist der ^f${ctx.year - 1914}${MIGRANTS}`,
        Number(ctx.date.slice(8)) < 29 ? '' : `Das Erntedankfest wird am Sonntag, dem ${ctx.dayMonth(ctx.addDays(ctx.date, 7))}, gefeiert.`,
    ]],
    ['10-1-0', HARVEST],
    ['10-4-0', MISSION],
    ['10-L1-0', ALL_SOULS_INDULGENCE],
    ['11-2-0', COUNTING],
    ['11-3-0', DIASPORA],
];
