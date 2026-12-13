// Direktorium: Hinweise „… entfällt in diesem Jahr“ zu den Feiern des Heiligenkalenders
// (Excel: Kal, Spalte AC „entfällt“, im Blatt Kombi Spalte I „Kal_entfällt“)
//
// Erzeugt aus Direktorium.xlsm; Schlüssel MM-TT der Feier.
//   text       Hinweis (Text oder Funktion des Tagesgerüsts), wenn die Feier(n) des Datums in diesem Jahr entfallen (s. notes.js)
//   lent       Fassung in der Fastenzeit (Kommemoration statt Gedenktag)
//   withNotes  die Hinweise zum Datum (data/saintNotes.js) stehen trotzdem, davor ('before') bzw.
//              danach ('after'); sonst entfallen sie mit der Feier
// {Name} = Verweis (data/references.js). ^o+ … ^0o+ nur ICS (z. B. „Ged^o+enktag^0o+“: im Druck
// abgekürzt).

export const cancellations = {
    '01-02': {
        text: ['Der ^fGedenktag der hll. Basilius und Gregor von Nazianz^n entfällt in diesem Jahr.'],
    },
    '01-03': {
        text: ['Der ^fGed^o+enktag^0o+ vom Heiligen Namen Jesus^n entfällt in diesem Jahr.'],
    },
    '01-05': {
        text: ['Der ^fGedenktag des hl. Johannes Nepomuk Neumann^n entfällt in diesem Jahr.'],
    },
    '01-07': {
        text: ['Die ^fGedenktage des hl. Valentin^n und ^fdes hl. Raimund von Penyafort^n entfallen in diesem Jahr.'],
    },
    '01-08': { text: ['Der ^fGedenktag des hl. Severin^n entfällt in diesem Jahr.'] },
    '01-13': { text: ['Der ^fGedenktag des hl. Hilarius^n entfällt in diesem Jahr.'] },
    '01-17': { text: ['Der ^fGedenktag des hl. Antonius^n entfällt in diesem Jahr.'] },
    '01-20': {
        text: ['Die ^fGedenktage des hl. Fabian^n und ^fdes hl. Sebastian^n entfallen in diesem Jahr.'],
    },
    '01-21': {
        text: ['Die ^fGedenktage des hl. Meinrad^n und ^fder hl. Agnes^n entfallen in diesem Jahr.'],
    },
    '01-22': {
        text: ['Die ^fGedenktage des hl. Vinzenz^n und ^fdes hl.°Vinzenz Pallotti^n entfallen in diesem Jahr.'],
    },
    '01-23': {
        text: ['Der ^fGed^o+enktag^0o+ des sel. Heinrich Seuse^n entfällt in diesem Jahr.'],
    },
    '01-24': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Franz von Sales^n entfällt in diesem Jahr.'],
    },
    '01-25': {
        text: ['Das ^fFest der Bekehrung des hl. Apostels Paulus^n entfällt in diesem Jahr.'],
    },
    '01-26': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Timotheus und Titus^n entfällt in diesem Jahr.'],
    },
    '01-27': {
        text: ['Der ^fGedenktag der hl. Angela Merici^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '01-28': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Thomas von Aquin^n entfällt in diesem Jahr.'],
    },
    '01-31': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes Bosco^n entfällt in diesem Jahr.'],
    },
    '02-03': {
        text: ['Die ^fGedenktage des hl. Ansgar^n und ^fdes hl. Blasius^n entfallen in diesem Jahr.'],
        withNotes: 'after',
    },
    '02-04': {
        text: ['Das ^fFest des Hl. Rabanus Maurus^n entfällt in diesem Jahr.'],
        withNotes: 'after',
    },
    '02-05': { text: ['Der ^fGedenktag der hl. Agatha^n entfällt in diesem Jahr; durch die ^fWahl des Hg°I^n kann ihr Gedenken dennoch berücksichtigt werden.'],
        lent: ['Die ^fKommemoration der hl. Agatha^n entfällt in diesem Jahr; durch die ^fWahl des Hg°I^n kann ihr Gedenken dennoch berücksichtigt werden.'] },
    '02-06': { text: ['Der ^fGedenktag der hll. Paul Miki und Gefährten^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hll. Paul Miki und Gefährten^n entfällt in diesem Jahr.'] },
    '02-08': { text: ['Die ^fGedenktage des hl. Hieronymus Ämiliani^n und ^f der hl. Josefine Bakhita^n entfallen in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Hieronymus Ämiliani^n und ^f der hl. Josefine Bakhita^n entfallen in diesem Jahr.'], withNotes: 'after' },
    '02-10': { text: ['Der ^fGedenktag der hl. Scholastika^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hl. Scholastika^n entfällt in diesem Jahr.'] },
    '02-11': { text: ['Der ^fGedenktag Unserer Lieben Frau in Lourdes^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration Unserer Lieben Frau in Lourdes^n entfällt in diesem Jahr.'], withNotes: 'after' },
    '02-12': { text: ['Der ^fGedenktag des hl. Gregor II.^n entfällt in diesem Jahr. Auch in den Sonntagsmessen können aber die passenden Strophen ^<GL°877^v,6+8^0v des Bonifatiusliedes gesungen werden.'],
        lent: ['Die ^fKommemoration des hl. Gregor II.^n entfällt in diesem Jahr. Auch in den Sonntagsmessen können aber die passenden Strophen ^<GL°877^v,6+8^0v des Bonifatiusliedes gesungen werden.'] },
    '02-14': { text: ['Das ^fFest der hll. Cyrill und Methodius^n und der ^fGedenktag des hl. Valentin^n entfallen in diesem Jahr.'],
        lent: ['Das ^fFest der hll. Cyrill und Methodius^n und die ^fKommemoration des hl. Valentin^n entfallen in diesem Jahr.'] },
    '02-17': { text: ['Der ^fGedenktag der hll. Sieben Gründer des Servitenordens^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hll. Sieben Gründer des Servitenordens^n entfällt in diesem Jahr.'] },
    '02-21': { text: ['Der ^fGed^o+enktag^0o+ des hl. Petrus Damiani^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Petrus Damiani^n entfällt in diesem Jahr.'] },
    '02-22': { text: ['Das ^fFest Kathedra Petri^n entfällt in diesem Jahr.'] },
    '02-23': { text: ['Der ^fGedenktag des hl. Polykarp^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm des hl. Polykarp^n entfällt in diesem Jahr.'] },
    '02-24': { text: ['Das ^fFest des hl. Matthias^n entfällt in diesem Jahr.'] },
    '02-25': { text: ['Der ^fGedenktag der hl. Walburga^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hl. Walburga^n entfällt in diesem Jahr.'] },
    '02-27': { text: ['Der ^fGed^o+enktag^0o+ des hl. Gregor von Narek^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Gregor von Narek^n entfällt in diesem Jahr.'] },
    '03-04': { text: ['Der ^fGedenktag des hl. Kasimir^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Kasimir^n entfällt in diesem Jahr.'] },
    '03-06': { text: ['Der ^fGedenktag des hl. Fridolin von Säckingen^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Fridolin von Säckingen^n entfällt in diesem Jahr.'] },
    '03-07': { text: ['Der ^fGedenktag der hll. Perpetua und Felizitas^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hll. Perpetua und Felizitas^n entfällt in diesem Jahr.'] },
    '03-08': { text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes von Gott^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Johannes von Gott^n entfällt in diesem Jahr.'] },
    '03-09': { text: ['Die ^fGedenktage des hl. Bruno von Querfurt^n und ^fder hl.°Franziska von Rom^n entfallen in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Bruno von Querfurt^n und ^fder hl.°Franziska von Rom^n entfallen in diesem Jahr.'] },
    '03-13': { text: ['Der ^fGedenktag der hl. Paulina^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ der hl. Paulina^n entfällt in diesem Jahr.'] },
    '03-14': { text: ['Der ^fGed^o+enktag^0o+ der hl. Mathilde^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ der hl. Mathilde^n entfällt in diesem Jahr.'] },
    '03-15': { text: ['Die ^fGedenktage des hl. Klemens Maria Hofbauer^n und ^fdes hl. Zacharias^n entfallen in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Klemens Maria Hofbauer^n und ^fdes hl. Zacharias^n entfallen in diesem Jahr.'] },
    '03-17': { text: ['Die ^fGedenktage der hl. Gertrud von Nivelles^n und ^fdes hl. Patrick^n entfallen in diesem Jahr.'],
        lent: ['Die ^fKommemoration der hl. Gertrud von Nivelles^n und ^fdes hl. Patrick^n entfallen in diesem Jahr.'] },
    '03-18': { text: ['Der ^fGed des hl. Cyrill von Jerusalem^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Cyrill von Jerusalem^n entfällt in diesem Jahr.'] },
    '03-23': { text: ['Der ^fGedenktag des hl. Turibio von Mongrovejo^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Turibio von Mongrovejo^n entfällt in diesem Jahr.'] },
    '03-24': { text: ['Der ^fGedenktag des hl. Oscar Arnulfo Romero^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Oscar Arnulfo Romero^n entfällt in diesem Jahr.'] },
    '03-26': { text: ['Der ^fGedenktag des hl. Liudger^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Liudger^n entfällt in diesem Jahr.'] },
    '04-02': { text: ['Der ^fGed^o+enktag^0o+ des hl. Franz von Páola^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Franz von Páola^n entfällt in diesem Jahr.'] },
    '04-04': { text: ['Der ^fGed^o+enktag^0o+ des hl. Isidor von Sevilla^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Isidor von Sevilla^n entfällt in diesem Jahr.'] },
    '04-05': { text: ['Der ^fGedenktag des hl. Vinzenz Ferrer^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Vinzenz Ferrer^n entfällt in diesem Jahr.'] },
    '04-07': { text: ['Der ^fGedenktag des hl. Johannes Baptist de la Salle^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Johannes Baptist de la Salle^n entfällt in diesem Jahr.'] },
    '04-11': { text: ['Der ^fGedenktag des hl. Stanislaus^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKomm^o+emoration^0o+ des hl. Stanislaus^n entfällt in diesem Jahr.'] },
    '04-13': { text: ['Der ^fGedenktag des hl. Martin I.^n entfällt in diesem Jahr.'],
        lent: ['Die ^fKommemoration des hl. Martin I.^n entfällt in diesem Jahr.'] },
    '04-19': {
        text: ['Die ^fGedenktage des hl. Leo IX.^n und ^fdes sel. Marcel Callo^n entfallen in diesem Jahr.'],
    },
    '04-21': {
        text: ['Die ^fGedenktage des hl. Konrad von Parzham^n und ^fdes hl. Anselm^n entfallen in diesem Jahr.'],
    },
    '04-23': {
        text: ['Die ^fGed^o+enktage^0o+ des hl. Adalbert^n und ^fdes hl. Georg^n entfallen in diesem Jahr.'],
    },
    '04-24': {
        text: ['Der ^fGedenktag des hl. Fidelis von Sigmaringen^n entfällt in diesem Jahr.'],
    },
    // in der Osteroktav bzw. am Weißen Sonntag mit Hinweis zum Feierlichen Schlusssegen
    '04-25': {
        text: (f) => [
            'Das ^fFest des hl. Markus^n entfällt in diesem Jahr.',
            'Nach kirchlicher Tradition wird ^fvom Fest des hl. Markus bis zum Fest Kreuzerhöhung (14.°September) der Wettersegen für das Gedeihen der Feldfrüchte^n gebetet. In der Sorge um das tägliche Brot für alle und als Ausdruck der gegenseitigen Fürbitte soll der Wettersegen von den Gemeinden in Stadt und Land, vor allem in den ländlichen Gemeinden, gebetet werden ({Ben_Wetter}, und ^<MB°566ff). Siehe auch die entsprechenden Hinweise vor der Bittwoche.'
            + (/^o-1-|^o-2-0$/.test(f.code) ? ' In der Osteroktav bis zum Weißen Sonntag sollte jedoch der FSS für die Osterzeit den Vorrang behalten, ggf.°auch an den Sonntagen der Osterzeit bis zum Hochfest Christi Himmelfahrt.' : ''),
        ],
    },
    '04-27': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Petrus Kanisius^n entfällt in diesem Jahr.'],
    },
    '04-28': {
        text: ['Die ^fGedenktage des hl. Peter Chanel^n und ^fdes hl. Ludwig Maria Grignion de Montfort^n entfallen in diesem Jahr.'],
    },
    '04-29': { text: ['Das ^fFest der hl. Katharina von Siena^n entfällt in diesem Jahr.'] },
    '04-30': { text: ['Der ^fGedenktag des hl. Pius V.^n entfällt in diesem Jahr.'] },
    '05-01': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Josef des Arbeiters^n entfällt in diesem Jahr.'],
    },
    '05-02': { text: ['Der ^fGedenktag des hl. Athanasius^n entfällt in diesem Jahr.'] },
    '05-03': {
        text: [
            'Das ^fFest der hll. Apostel Philippus und Jakobus^n entfällt in diesem Jahr.',
            'Morgen ist auch der ^fGed^o+enktag^0o+ des hl. Alexander^n, der um das Jahr 130 in Rom das Martyrium erlitten hat. Er gehört zu den seit alten Zeiten verehrten Heiligen, die im Römischen Messkanon genannt werden, deren Ged heute aber nicht mehr im ARK verzeichnet ist. Durch die ^fWahl des Hg°I^n können sowohl sein Gedächtnis als auch das Fest der beiden Apostel bedacht werden.',
        ],
    },
    '05-04': {
        text: ['Der ^fGedenktag des hl. Florian und der hll. Märtyrer von Lorch^n entfällt in diesem Jahr.'],
    },
    '05-05': { text: ['Der ^fGedenktag des hl. Godehard^n entfällt in diesem Jahr.'] },
    '05-10': {
        text: ['Die ^fGedenktage des hl. Johannes von Avila^n und ^fdes hl. Damian de Veuster^n entfallen in diesem Jahr.'],
    },
    '05-12': {
        text: ['Die ^fGedenktage der hll. Nereus und Achilleus^n und ^fdes hl. Pankratius^n entfallen in diesem Jahr.'],
    },
    '05-13': {
        text: ['Der ^fGedenktag Unserer Lieben Frau in Fatima^n entfällt in diesem Jahr.'],
    },
    '05-16': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes Nepomuk^n entfällt in diesem Jahr.'],
    },
    '05-18': { text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes I.^n entfällt in diesem Jahr.'] },
    '05-20': {
        text: ['Der ^fGedenktag des hl. Bernhardin von Siena^n entfällt in diesem Jahr.'],
    },
    '05-21': {
        text: ['Die ^fGedenktage des hl. Hermann Josef^n, ^fder hll. Christopher Magallanes und Gefährten^n und ^fdes hl. Karl Joseph Eugen von Mazenod^n entfallen in diesem Jahr.'],
    },
    '05-22': { text: ['Der ^fGedenktag der hl. Rita von Cascia^n entfällt in diesem Jahr.'] },
    '05-24': {
        text: ['Der ^fGed^o+enktag^0o+ „Maria, Hilfe der Christen“^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '05-25': {
        text: ['Die ^fGedenktage des hl. Beda des Ehrwürdigen, des hl. Gregor°VII.^n und ^fder hl. Maria Magdalena von Pazzi^n entfallen in diesem Jahr.'],
    },
    '05-26': {
        text: ['Der ^fGedenktag des hl. Philipp Neri^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '05-27': {
        text: ['Der ^fGedenktag des hl. Augustinus von Canterbury^n entfällt in diesem Jahr.'],
    },
    '05-29': { text: ['Der ^fGedenktag des hl. Paul VI.^n entfällt in diesem Jahr.'] },
    '06-01': {
        text: ['Der ^fGedenktag des hl. Justin^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-02': {
        text: ['Der ^fGedenktag der hll. Marcellinus und Petrus^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-03': {
        text: ['Der ^fGedenktag der hll. Karl Lwanga und°Gefährten^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-06': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Norbert von Xanten^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-07': {
        text: ['Der ^fGedenktag der hll. Eoban, Adelar und übrigen Gefährten des hl. Bonifatius^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-09': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Ephräm des Syrers^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-10': {
        text: ['Der ^fGedenktag des hl. Bardo^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-11': {
        text: ['Der ^fGedenktag des hl. Barnabas^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-13': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Antonius von Padua^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-15': { text: ['Der ^fGedenktag des hl. Vitus^n entfällt in diesem Jahr.'] },
    '06-16': { text: ['Der ^fGedenktag des hl. Benno^n entfällt in diesem Jahr.'] },
    '06-19': { text: ['Der ^fGedenktag des hl. Romuald^n entfällt in diesem Jahr.'] },
    '06-21': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Aloisius Gonzaga^n entfällt in diesem Jahr.'],
    },
    '06-22': {
        text: ['Die ^fGedenktage des hl. Paulinus von Nola^n und ^fder hll. John Fischer und Thomas Morus^n entfallen in diesem Jahr.'],
        withNotes: 'after',
    },
    '06-26': {
        text: ['Der ^fGedenktag des hl. Josefmaria Escrivá de Balaguer^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '06-27': {
        text: ['Die ^fGedenktage des hl. Heimerad^n, ^fder hl. Hemma von Gurk^n und ^fdes hl. Cyrill von Alexandrien^n entfallen in diesem Jahr.'],
    },
    '06-28': { text: ['Der ^fGedenktag des hl. Irenäus^n entfällt in diesem Jahr.'] },
    '06-30': {
        text: ['Die ^fGedenktage der ersten hll. Märtyrer der Stadt Rom^n und ^fdes hl. Otto^n entfallen in diesem Jahr.'],
    },
    '07-02': { text: ['Das ^fFest Mariä Heimsuchung^n entfällt in diesem Jahr.'] },
    '07-03': { text: ['Das ^fFest des hl. Apostels Thomas^n entfällt in diesem Jahr.'] },
    '07-04': {
        text: ['Die ^fGedenktage des hl. Ulrich^n und ^fder hl. Elisabeth von Portugal^n entfallen in diesem Jahr.'],
    },
    '07-05': {
        text: ['Der ^fGedenktag des hl. Antonius Maria Zaccaria^n entfällt in diesem Jahr.'],
    },
    '07-06': {
        text: ['Der ^fGed^o+enktag^0o+ der hl. Maria Goretti^n entfällt in diesem Jahr.'],
    },
    '07-07': {
        text: ['Der ^fGedenktag der hll. Willibald und Wunibald^n entfällt in diesem Jahr.'],
    },
    '07-08': {
        text: ['Der ^fGedenktag der hll. Kilian und Gefährten^n entfällt in diesem Jahr.'],
    },
    '07-09': {
        text: ['Die ^fGedenktage der hll. Augustinus Zhao Rong und Gefährten^n sowie ^fder Übertragung des hl. Bonifatius^n (im Dom zu Fulda) entfallen in diesem Jahr.'],
    },
    '07-10': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Knud, Erich und Olaf^n entfällt in diesem Jahr.'],
    },
    '07-11': {
        text: ['Das ^fFest des hl. Benedikt von Nursia^n entfällt in diesem Jahr. Auch in den Sonntagsmessen kann aber der ^fHymnus zur Vesper^n (^<StB°III°828) nach den Melodien der Lieder ^<GL°81 oder ^<GL°484 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).'],
    },
    '07-12': {
        text: ['Das ^fGedächtnis der hll. Louis und Marie Zelie (Ludwig und Cäcilia) Martin^n entfällt in diesem Jahr.'],
    },
    '07-13': {
        text: ['Der ^fGedenktag des hl. Heinrich II. und der hl. Kunigunde^n entfällt in diesem Jahr.'],
    },
    '07-14': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Kamillus von Lellis^n entfällt in diesem Jahr.'],
    },
    '07-15': { text: ['Der ^fGedenktag des hl. Bonaventura^n entfällt in diesem Jahr.'] },
    '07-16': {
        text: ['Der ^fGedenktag Unserer Lieben Frau vom Berge Karmel^n entfällt in diesem Jahr.'],
    },
    '07-20': {
        text: ['Die ^fGedenktage der hl. Margareta^n und ^fdes hl. Apollinaris^n entfallen in diesem Jahr.'],
    },
    '07-21': {
        text: ['Der ^fGedenktag des hl. Laurentius von Brindisi^n entfällt in diesem Jahr.'],
    },
    '07-22': { text: ['Das ^fFest der hl. Maria Magdalena^n entfällt in diesem Jahr.'] },
    '07-23': { text: ['Das ^fFest der hl. Birgitta von Schweden^n entfällt in diesem Jahr.'] },
    '07-24': {
        text: ['Die ^fGedenktage des hl. Christophorus^n und ^fdes hl. Scharbel Mahluf^n entfallen in diesem Jahr.'],
    },
    '07-25': {
        text: ['Das ^fFest des hl. Jakobus^n entfällt in diesem Jahr. Weil das Fest in diesem Jahr auf einen Sonntag fällt, ist in Santiago de Compostela/Spanien „Heiliges Jahr“.'],
    },
    '07-26': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Joachim und Anna^n entfällt in diesem Jahr.'],
    },
    '07-29': {
        text: [
            'Die ^fGedenktage der hll. Marta, Maria und Lazarus von Betanien^n sowie ^fder hll. Simplicius, Faustinus und Beatrix^n entfallen in diesem Jahr.',
            '^fIn allen Kirchen und Gemeinden der Stadt Fulda jedoch wird morgen das Hochfest der hll. Stadtpatrone Simplicius, Faustinus und Beatrix gefeiert^n; die Feier der Liturgie vom 17. So im Jahreskreis entfällt dort.',
        ],
    },
    '07-30': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Petrus Chrysologus^n entfällt in diesem Jahr.'],
    },
    '07-31': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Ignatius von Loyola^n entfällt in diesem Jahr.'],
    },
    '08-01': {
        text: ['Der ^fGedenktag des hl. Alfons Maria von Liguori^n entfällt in diesem Jahr.'],
    },
    '08-02': {
        text: ['Die ^fGedenktage des hl. Eusebius^n und ^fdes hl. Petrus Julianus Eymard^n entfallen in diesem Jahr.'],
    },
    '08-04': {
        text: ['Der ^fGedenktag des hl. Johannes Maria Vianney^n entfällt in diesem Jahr.'],
    },
    '08-05': {
        text: ['Der ^fGedenktag der Weihe der Basilika S. Maria Maggiore in Rom^n entfällt in diesem Jahr.'],
    },
    '08-07': {
        text: ['Die ^fGedenktage der hl. Xystus II. und Gefährten^n und ^fdes hl. Kajetan^n entfallen in diesem Jahr.'],
    },
    '08-08': { text: ['Der ^fGedenktag des hl. Dominikus^n entfällt in diesem Jahr.'] },
    '08-09': {
        text: ['Das ^fFest der hl. Theresia Benedicta vom Kreuz (Edith Stein)^n entfällt in diesem Jahr.'],
    },
    '08-10': { text: ['Das ^fFest des hl. Diakons Laurentius^n entfällt in diesem Jahr.'] },
    '08-11': { text: ['Der ^fGedenktag der hl. Klara^n entfällt in diesem Jahr.'] },
    '08-12': {
        text: ['Die ^fGedenktage der hl. Radegunde^n und ^fder hl. Johanna Franziska von Chantal^n entfallen in diesem Jahr.'],
    },
    '08-13': {
        text: ['Die ^fGedenktage des hl. Wigbert^n und ^fder hll. Pontianus und Hippolyt^n entfallen in diesem Jahr.'],
    },
    '08-14': {
        text: ['Das ^fFest der Kirchweihe der Fuldaer Kathedrale^n entfällt in diesem Jahr außerhalb des Domes. ^fIm Dom zu Fulda^n wird das ^fHochfest der Kirchweihe^n begangen; dort entfällt die Feier der Liturgie zum 20. So im Jahreskreis.'],
    },
    '08-16': {
        text: ['Die ^fGedenktage des hl. Rochus^n und ^fdes hl. Stephan^n entfallen in diesem Jahr.'],
    },
    '08-17': {
        text: ['Der ^fGedenktag des hl. Maximilian Maria Kolbe^n entfällt in diesem Jahr.'],
    },
    '08-19': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes Eudes^n entfällt in diesem Jahr.'],
    },
    '08-20': {
        text: ['Der ^fGedenktag des hl. Bernhard von Clairvaux^n entfällt in diesem Jahr.'],
    },
    '08-21': { text: ['Der ^fGedenktag des hl. Pius X.^n entfällt in diesem Jahr.'] },
    '08-22': {
        text: ['Der ^fGedenktag Maria Königin^n entfällt in diesem Jahr. Am Schluss der Komplet kann dennoch passenderweise die ^fMarianische Antiphon „Ave Regina caelorum“^n (^<GL°666^v,2^0v) bzw. ^f„Ave, du Himmelskönigin“^n (vgl.°^<GL°868) gewählt werden.'],
        withNotes: 'after',
    },
    '08-23': { text: ['Der ^fGedenktag der hl. Rosa von Lima^n entfällt in diesem Jahr.'] },
    '08-24': { text: ['Das ^fFest des hl. Bartholomäus^n entfällt in diesem Jahr.'] },
    '08-25': {
        text: ['Die ^fGedenktage des hl. Ludwig^n und ^fdes hl. Josef von Calasanza^n entfallen in diesem Jahr.'],
    },
    '08-26': { text: ['Der ^fGedenktag des hl. Johannes Paul I.^n entfällt in diesem Jahr.'] },
    '08-27': { text: ['Der ^fGedenktag der hl. Monika^n entfällt in diesem Jahr.'] },
    '08-28': { text: ['Der ^fGedenktag des hl. Augustinus^n entfällt in diesem Jahr.'] },
    '08-29': {
        text: ['Der ^fGedenktag der Enthauptung des hl. Johannes des Täufers^n entfällt in diesem Jahr.'],
    },
    '08-31': { text: ['Der ^fGedenktag des hl. Paulinus^n entfällt in diesem Jahr.'] },
    '09-03': {
        text: ['Der ^fGedenktag des hl. Papstes Gregors des Großen^n entfällt in diesem Jahr.'],
    },
    '09-05': {
        text: ['Der ^fGedenktag der hl. Mutter Teresa^n entfällt in diesem Jahr. In Würdigung ihres Wirkens wird aber der von den Vereinten Nationen am 17. Dezember 2012 ausgerufene „Internationale Welttag der Nächstenliebe“ begangen.'],
    },
    '09-08': {
        text: ['Das ^fFest Mariä Geburt^n entfällt in diesem Jahr. Auch in der Sonntagsmesse kann jedoch das passende Lied ^fGL 869^n gesungen werden (auch nach der Melodie von ^<GL°236 oder ^<GL°282 singbar).'],
    },
    '09-09': { text: ['Der ^fGedenktag des hl. Petrus Claver^n entfällt in diesem Jahr.'] },
    '09-12': {
        text: ['Der ^fGedenktag Mariä Namen^n entfällt in diesem Jahr. Auch in der Sonntagsmesse kann aber als passendes Lied GL°524 oder^°856^v,1^0v („Maria mit Namen …“, ggf.°auch weitere Strophen) gesungen werden.'],
    },
    '09-13': {
        text: ['Der ^fGedenktag des hl. Johannes Chrysostomus^n entfällt in diesem Jahr.'],
    },
    '09-15': {
        text: ['Die liturgische Feier des ^fGedächtnisses der Schmerzen Mariens^n entfällt in diesem Jahr. Auch in der Sonntagsmesse kann jedoch als passendes Lied ^<GL°532, 521^v,4^0v oder 860^v,3^0v gesungen werden.'],
    },
    '09-16': {
        text: ['Der ^fGedenktag der hll. Kornelius und Cyprian von Karthago^n entfällt in diesem Jahr.'],
    },
    '09-17': {
        text: ['Die ^fGedenktage der hl. Hildegard von Bingen^n und ^fdes hl. Robert Bellarmin^n entfallen in diesem Jahr.'],
    },
    '09-18': { text: ['Der ^fGedenktag des hl. Lambert^n entfällt in diesem Jahr.'] },
    '09-19': { text: ['Der ^fGedenktag des hl. Januarius^n entfällt in diesem Jahr.'] },
    '09-20': {
        text: ['Der ^fGedenktag der hll. Andreas Kim Taegon, Paulus Chong Hasang und°Gefährten^n entfällt in diesem Jahr.'],
    },
    '09-21': { text: ['Das ^fFest des hl. Matthäus^n entfällt in diesem Jahr.'] },
    '09-22': {
        text: ['Der ^fGedenktag der hll. Mauritius und Gefährten^n entfällt in diesem Jahr.'],
    },
    '09-23': {
        text: ['Der ^fGedenktag des hl. Pater Pio^n entfällt in diesem Jahr.'],
        withNotes: 'after',
    },
    '09-24': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Rupert und Virgil^n entfällt in diesem Jahr.'],
    },
    '09-25': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Nikolaus von Flüe^n entfällt in diesem Jahr.'],
    },
    '09-26': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Kosmas und Damian^n entfällt in diesem Jahr.'],
    },
    '09-27': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Vinzenz von Paul^n entfällt in diesem Jahr.'],
    },
    '09-28': {
        text: [
            'Das ^fFest der hl. Lioba^n und die ^fGed^o+enktage^0o+ der hll. Wenzel und Laurentius Ruiz und°Gefährten^n entfallen in diesem Jahr.',
            'Auch in den Sonntagsmessen kann der Hymnus zur Vesper der hl. Lioba aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ nach der Melodie von ^<GL°489 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).',
        ],
    },
    '09-29': {
        text: ['Das ^fFest der hll. Erzengel Michael, Gabriel und Rafael^n entfällt in diesem Jahr. Auch in der Sonntagsmesse kann jedoch das passende Lied ^<GL°539 gesungen werden.'],
    },
    '09-30': { text: ['Der ^fGedenktag des hl. Hieronymus^n entfällt in diesem Jahr.'] },
    '10-01': {
        text: ['Der ^fGedenktag der hl. Theresia vom Kinde Jesu (von Lisieux)^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '10-02': {
        text: ['Der ^fGedenktag der hll. Schutzengel^n entfällt in diesem Jahr. Auch in der Sonntagsmesse kann jedoch als passendes Lied ^<GL°540 oder ^<GL°870 gesungen werden.'],
    },
    '10-04': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Franz von Assisi^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '10-05': {
        text: ['Der ^fGedenktag der hl. Maria Faustina Kowalska^n entfällt in diesem Jahr.'],
    },
    '10-06': { text: ['Der ^fGedenktag des hl. Bruno^n entfällt in diesem Jahr.'] },
    '10-07': {
        text: ['Der ^fGedenktag Unserer Lieben Frau vom Rosenkranz^n entfällt in diesem Jahr.'],
    },
    '10-09': {
        text: ['Die ^fGedenktage des hl. Gunther von Thüringen^n, ^fder hll. Dionysius und Gefährten^n, ^fdes hl. Johannes Leonardi^n und ^fdes hl. John Henry Newman^n entfallen in diesem Jahr.'],
    },
    '10-11': { text: ['Der ^fGedenktag des hl. Johannes XXIII.^n entfällt in diesem Jahr.'] },
    '10-14': { text: ['Der ^fGedenktag des hl. Kallistus I.^n entfällt in diesem Jahr.'] },
    '10-15': {
        text: ['Der ^fGedenktag der hl. Theresia von Jesus (von Avila)^n entfällt in diesem Jahr.'],
    },
    '10-16': {
        text: ['Die ^fGedenktage des hl. Lullus^n, ^fder hl. Hedwig^n, ^fdes hl. Gallus^n und ^fder hl. Margareta Maria Alacoque^n entfallen in diesem Jahr.'],
        withNotes: 'before',
    },
    '10-17': {
        text: ['Der ^fGedenktag des hl. Ignatius von Antiochien^n entfällt in diesem Jahr.'],
    },
    '10-18': { text: ['Das ^fFest des hl. Evangelisten Lukas^n entfällt in diesem Jahr.'] },
    '10-19': {
        text: ['Die ^fGedenktage der hll. Johannes de Brébeuf, Isaac Jogues und Gefährten^n und ^fdes hl. Paul vom Kreuz^n entfallen in diesem Jahr.'],
    },
    '10-20': { text: ['Der ^fGedenktag des hl. Wendelin^n entfällt in diesem Jahr.'] },
    '10-21': {
        text: ['Der ^fGedenktag der hl. Ursula und°Gefährtinnen^n entfällt in diesem Jahr.'],
    },
    '10-22': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes Paul II.^n entfällt in diesem Jahr.'],
    },
    '10-23': {
        text: ['Der ^fGedenktag des hl. Johannes von Capestrano^n entfällt in diesem Jahr.'],
    },
    '10-24': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Antonius Maria Claret^n entfällt in diesem Jahr.'],
    },
    '10-26': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Witta (Albuin)^n entfällt in diesem Jahr.'],
    },
    '10-28': {
        text: ['Der ^fGedenktag der hll. Apostel Simon und Judas^n entfällt in diesem Jahr.'],
    },
    '10-31': { text: ['Der ^fGedenktag des hl. Wolfgang^n entfällt in diesem Jahr.'] },
    '11-03': {
        text: ['Die ^fGedenktage des hl. Hubert^n, ^fdes hl. Pirmin^n, ^fdes hl. Martin von Porres^n und ^fdes sel. Rupert Mayer^n entfallen in diesem Jahr.'],
    },
    '11-04': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Karl Borromäus^n entfällt in diesem Jahr.'],
    },
    '11-06': { text: ['Der ^fGedenktag des hl. Leonhard^n entfällt in diesem Jahr.'] },
    '11-07': { text: ['Der ^fGedenktag des hl. Willibrord^n entfällt in diesem Jahr.'] },
    '11-10': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Leo des Großen^n entfällt in diesem Jahr.'],
    },
    '11-11': {
        text: ['Der ^fGedenktag des hl. Martin^n entfällt in diesem Jahr.'],
        withNotes: 'after',
    },
    '11-12': { text: ['Der ^fGedenktag des hl. Josaphat^n entfällt in diesem Jahr.'] },
    '11-15': {
        text: ['Die ^fGedenktage des hl. Albert des Großen^n und ^fdes hl. Leopold^n entfallen in diesem Jahr.'],
    },
    '11-16': { text: ['Der ^fGedenktag der hl. Margareta^n entfällt in diesem Jahr.'] },
    '11-17': {
        text: ['Der ^fGed^o+enktag^0o+ der hl. Gertrud von Helfta^n entfällt in diesem Jahr.'],
    },
    '11-18': {
        text: ['Der ^fGedenktag der Weihe der Basiliken St. Peter und St. Paul zu Rom^n entfällt in diesem Jahr.'],
    },
    '11-19': {
        text: ['Das ^fFest der hl. Elisabeth von Thüringen, Zweitpatronin des Bistums,^n entfällt in diesem Jahr, ^fkann aber ggf.°am Montag, dem 20. November, nachgefeiert werden^n. Im Kontext des „Welttages der Armen“ kann ggf.°in der Predigt auf das Lebens- und Glaubenszeugnis der hl. Elisabeth Bezug genommen und ihr Name im Hochgebet eingefügt werden. Auch in der Sonntagsmesse kann als passendes Lied GL°878 (auch nach der Melodie von ^<GL°543 singbar) oder 879 gesungen und zu den Fürbitten der Gebetstext GL°962^v,4^0v verwendet werden.'],
    },
    '11-21': {
        text: ['Der ^fGedenktag Unsere Liebe Frau in Jerusalem^n entfällt in diesem Jahr.'],
    },
    '11-22': { text: ['Der ^fGedenktag der hl. Cäcilia^n entfällt in diesem Jahr.'] },
    '11-23': {
        text: ['Die ^fGedenktage des hl. Kolumban^n und ^fdes hl. Klemens I.^n entfallen in diesem Jahr.'],
    },
    '11-24': {
        text: ['Der ^fGedenktag der hll. Andreas Dung-Lac und Gefährten^n entfällt in diesem Jahr.'],
        withNotes: 'after',
    },
    '11-25': {
        text: ['Der ^fGedenktag der hl. Katharina von Alexandrien^n entfällt in diesem Jahr.'],
    },
    '11-26': {
        text: ['Der ^fGed^o+enktag^0o+ der hll. Konrad und Gebhard^n entfällt in diesem Jahr.'],
    },
    '11-30': { text: ['Das ^fFest des hl. Andreas^n entfällt in diesem Jahr.'] },
    '12-01': {
        text: ['Die ^fGedenktage der Bischofsweihe des hl. Bonifatius^n und ^fdes hl. Charles de Foucauld^n entfallen in diesem Jahr.'],
    },
    '12-02': { text: ['Der ^fGedenktag des hl. Luzius^n entfällt in diesem Jahr.'] },
    '12-03': { text: ['Der ^fGedenktag des hl. Franz Xaver^n entfällt in diesem Jahr.'] },
    '12-04': {
        text: ['Die ^fGedenktage der hl. Barbara^n, ^fdes hl. Johannes von Damaskus^n sowie ^fdes sel. Adolph Kolping^n entfallen in diesem Jahr.'],
    },
    '12-05': {
        text: ['Die ^fGedenktage des hl. Anno^n und ^fdes hl. Sola^n (im Dom zu Fulda) entfallen in diesem Jahr.'],
    },
    '12-06': { text: ['Der ^fGedenktag des hl. Nikolaus^n entfällt in diesem Jahr.'] },
    '12-07': { text: ['Der ^fGed^o+enktag^0o+ des hl. Ambrosius^n entfällt in diesem Jahr.'] },
    '12-09': {
        text: ['Die ^fGedenktage des sel.^°Liborius Wagner^n ^fund des hl.^°Johannes Didacus (Juan°Diego Cuauhtlatoatzin)^n entfallen in diesem Jahr.'],
    },
    '12-10': {
        text: ['Der ^fGedenktag Unserer Lieben Frau von Loreto^n entfällt in diesem Jahr.'],
        withNotes: 'before',
    },
    '12-11': { text: ['Der ^fGedenktag des hl. Damasus I.^n entfällt in diesem Jahr.'] },
    '12-12': {
        text: ['Der ^fGedenktag Unserer Lieben Frau in Guadalupe^n entfällt in diesem Jahr.'],
    },
    '12-13': {
        text: ['Die ^fGed^o+enktage^0o+ der hll. Odilia und Luzia^n entfallen in diesem Jahr.'],
    },
    '12-14': {
        text: ['Der ^fGed^o+enktag^0o+ des hl. Johannes vom Kreuz^n entfällt in diesem Jahr.'],
    },
    '12-16': {
        text: ['Das ^fFest des hl. Sturmius^n entfällt in diesem Jahr. Auch in den Sonntagsmessen können aber die Hymnen zu Laudes und Vesper aus den „Eigenfeiern der Diözese Fulda – Stundengebet“ nach den Melodien von ^<GL°81 oder ^<GL°484 als Gemeindelied gesungen werden (Liedblatt zum Download auf www.direktorium.bistum-fulda.de).'],
    },
    '12-23': {
        text: ['Die ^fKommemoration des hl. Johannes von Krakau^n entfällt in diesem Jahr.'],
    },
    '12-26': {
        text: ['Das ^fFest des hl. Stephanus^n entfällt in diesem Jahr, nicht aber der ^fmorgige Gebetstag für verfolgte Christen. Fürbitten^n hierzu unter www.dbk.de › Menü › Themen › Solidarität mit verfolgten Christen › Gebetstag.'],
    },
    '12-27': {
        text: ['Das ^fFest des hl. Johannes^n entfällt in diesem Jahr. Zur ^fSegnung von Johanneswein^n {Ben_Wein}.'],
    },
    '12-28': {
        text: ['Das ^fFest der Unschuldigen Kinder^n entfällt in diesem Jahr. Dennoch empfiehlt sich morgen in den ^fFürbitten^n und/oder auch außerhalb der hl. Messe ^ffür den Schutz der ungeborenen Kinder/des menschlichen Embryos und eine neue diesbezügliche Mentalität und Gesetzgebung^n zu beten. Gemeinsames Rosenkranzgebet in diesem Anliegen ist um 18.30 Uhr an der Mariensäule unterhalb des Frauenberges Fulda.'],
    },
    '12-29': {
        text: ['Die ^fKomm^o+emoration^0o+ des hl. Thomas Becket^n entfällt in diesem Jahr.'],
    },
    '12-31': {
        text: ['Die ^fKomm^o+emoration^0o+ des hl. Silvester I.^n entfällt in diesem Jahr.'],
    },
};
