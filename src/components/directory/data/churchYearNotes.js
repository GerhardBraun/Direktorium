// Direktorium-Generator, Baustein 9: Hinweise zum Kirchenjahr (Kombi F, Excel Kj_Hinweise)
//
// Texte der Hinweise, die zu einem Tag des Kirchenjahres gehören (Excel: Blatt Kj, Spalte I, und
// die Blöcke im Blatt Verweise: Hinw_Ascherm, Hinw_Karwoche, Chrisam_Hinw, Hinw_Gründ,
// Hinw_Karfr, Hinw_ONacht, Hinw_WeißerSo, Hinw_PfMo, Hinw_PfDi, Messe_Jkr). Wann welcher Text
// steht und was sich von Jahr zu Jahr ändert (Nummer eines Welttags, Leitwort, Termin der
// Chrisammesse, Dauer der Dunkelheit in der Osternacht, Tage für die Votivmesse „Maria, Mutter
// der Kirche“), regelt notes.js (churchYearNotes).
//
// Die Hinweise stehen vor dem Tag, zu dem sie gehören, und sind deshalb mit „morgen“ formuliert.
// Platzhalter {…}: data/references.js. Steuerzeichen: s. notes.js.
//
// Noch nicht hier: die Blöcke nur für die ICS am 1. Adventssonntag (Excel oplus_Advent, mit
// dem Kasten zur Adventszeit) und an Pfingsten (oplus_Pfingsten).

// Aschermittwoch (Excel Hinw_Ascherm, Verweise A76–A96)
export const ASH_WEDNESDAY = [
    'Die Österliche Bußzeit dient der Vorbereitung auf die Feier des Todes und der Auferstehung Christi. Die Liturgie der Vierzig Tage bereitet die Gläubigen auf die Feier des Ostergeheimnisses durch Taufgedächtnis und tätige Buße vor. Zur Orientierung: ^fRundschreiben der Kongregation für den Gottesdienst: „Über die Feier von Ostern und ihre Vorbereitung“ (FOV)^n, in: VAS°Nr.°81 vom 16.°Januar°1988, hrsg. v. Sekr.°d.°DBK, S.°15^_46; oder in: ^<MBO°9*^_30*; oder in: „Arbeitshilfen“°Nr.°77, 11.°Auflage°2009, Die Messfeier – Dokumentensammlung. Auswahl für die Praxis, hrsg. v. Sekr.°d.°DBK, Nr.°XI., S.°261^_292; als PDF-Datei unter www.liturgie.de › Dokumente.',
    'Die Gläubigen mögen zu Beginn der Österlichen Bußzeit auf den im Jahre 1986 von den deutschen Bischöfen erlassenen ^fOrientierungsrahmen „Kirchliche Bußpraxis“^n und die darin enthaltenen ^fWeisungen zur Bußpraxis^n hingewiesen werden (in:°^<Handbuch Bistum Fulda, Gruppe 7, Fundstelle 3.6).',
    'Zur Feier der Österlichen Bußzeit möge die jährlich erscheinende ^fPapstbotschaft^n beachtet und so gut wie möglich umgesetzt werden.',
    '^fDas Halleluja unterbleibt^n überall im Offizium und in der Messe ^fbis zur Feier der Osternacht^n. ',
    '^fDer Altar soll nicht mit Blumen geschmückt werden, und die Orgel oder andere Musikinstrumente sollen nur die Gesänge begleiten. Beides streicht den Bußcharakter dieser Zeit hervor. Nur am 4.°Fastensonntag, an den Hochfesten und Festen ist eine Ausnahme davon erlaubt^n (CE°252). (Auch das „Fasten der Augen und Ohren“ in der Liturgie der österlichen Bußzeit ist wichtig und hat seine Bedeutung). Kirchenmusik, die für die Fasten- und Passionszeit geschaffen wurde oder dem Charakter dieser geprägten Zeit besonders gut entspricht, kann in eigens dafür gehaltenen kirchenmusikalischen (Passions-)Andachten oder Geistlichen Konzerten zu Gehör kommen.',
    '^fDie Gesänge^n, die bei Gottesdiensten, besonders bei der Messfeier, aber auch bei Andachten, gebraucht werden, ^fmüssen dieser Zeit angepasst sein und soweit wie möglich den liturgischen Texten entsprechen^n.',
    'An den Wochentagen empfiehlt sich eines der ^fSegensgebete über das Volk^n, ^<MB°568^_575, die aber nicht der Fastenzeit vorbehalten sind.',
    'Am Schluss der Komplet steht in der Fastenzeit bis zum Karsamstag einschl. die Marianische Antiphon ^f„Ave Regina caelorum“^n (^<GL°666^v,2^0v) bzw. ^f„Ave, du Himmelskönigin“^n (vgl.°^<GL°868).',
    '^fGedenktage von Heiligen können kommemoriert werden^n{Dir_Komm}.',
    '^fFrei gewählte Votivmessen, Messen für besondere Anliegen und gewöhnliche Totenmessen^n (ausgenommen beim Eintreffen der Todesnachricht, am Begräbnistag und am ersten Jahrestag; vgl.°AEM°337) ^fsind während der Fasten- und Osterzeit nicht gestattet. Dasselbe gilt auch für die Messen um geistliche Berufe und die Votivmessen zum Herz-Jesu-Freitag^n.',
    'Wird in der Fastenzeit eine ^fTrauung^n gehalten, so möge der Priester die Brautleute ersuchen, auf den ^fErnst und^n die ^fBedeutung dieser liturgischen Zeit^n Rücksicht zu nehmen (Die Feier der Trauung, ²1992, Nr.°31, Praenotanda°Nr.°32; Pastorale Einführung Nr.°22). ',
    'Die Volksandachten, die zur Fastenzeit gehören, wie z.B. die ^fKreuzwegandacht^n, sollen gepflegt und mit liturgischem Geist erfüllt werden, so dass die Gläubigen durch sie leichter zur Feier des Paschamysteriums Christi hingeführt werden. ',
    '^fDie österliche Bußzeit soll intensiv für die geistliche Vorbereitung der Taufbewerberinnen und Taufbewerber benutzt werden^n, besonders durch die Bußfeiern, durch Glaubensunterweisung und die Feier der Einschreibung (Zulassung) zu den Sakramenten der Eingliederung. ^fGemeinden, in denen es keine jugendlichen oder erwachsenen Taufbewerberinnen und Taufbewerber gibt, sollen dennoch für all jene beten, die in der kommenden Osternacht anderswo die Sakramente der Eingliederung in die Kirche empfangen werden^n. Die Osternacht soll die normale Zeit für die Sakramente der Eingliederung sein, da die ganze Eingliederung in die Kirche als erste sakramentale Teilhabe an Christi Tod und Auferstehung einen österlichen Charakter hat (vgl.°FOV°7f).',
    '^fDie Getauften sollen durch Buße und Katechesen auf die Erneuerung des Taufversprechens vorbereitet werden.^n Die Seelsorger sollen den Gläubigen erklären, welche Bedeutung für ihr geistliches Leben die Erneuerung des Taufversprechens hat. Getaufte Erwachsene, die noch keine Glaubensunterweisung und keine weiteren Sakramente empfangen haben, sollen ^fdurch Katechesen und Bußfeiern im Glauben unterwiesen und zum Empfang des Bußsakramentes geführt werden^n. Auch für Kinder im Schulalter, die noch nicht getauft, aber zur Glaubensunterweisung fähig sind, wie auch für getaufte Kinder, die zum ersten Mal zum Bußsakrament zugelassen werden sollen, ist die österliche Bußzeit die geeignete Zeit für Bußfeiern und Glaubensunterweisung. ^fEine gemeinschaftliche Bußfeier am Ende der Österlichen Bußzeit soll den einzelnen Gläubigen und der ganzen Gemeinde helfen, tiefer in das Paschamysterium einzugehen^n (vgl.°FOV°6^_10°und°37). ',
    '^fDie Gläubigen sollen aufgefordert werden, in der Fastenzeit das Bußsakrament zu empfangen^n, damit sie mit reinem Herzen die österlichen Geheimnisse mitfeiern können. Dabei ist es sehr angebracht, das Bußsakrament als gemeinschaftliche Feier der Versöhnung mit Bekenntnis und Lossprechung der Einzelnen zu spenden, wie es der Ritus vorsieht („Die°Feier°der°Buße“, S.°35ff.). ^fDie Priester sollen häufiger als sonst zur Spendung des Bußsakramentes zur Verfügung stehen, längere Zeiten für die Einzelbeichte vorsehen und so den Zugang zu diesem Sakrament erleichtern^n (vgl. FOV°15). Im Bußsakrament wird dem Christen, der seine Sünden bereut und aufrichtig bekennt, im Namen Gottes die Vergebung geschenkt; er wird mit Gott und der Kirche versöhnt. Jeder Christ soll sich regelmäßig prüfen, ob er in einer wichtigen Sache bewusst und freiwillig gegen Gott und gegen die Kirche, gegen seine Mitmenschen oder gegen sich selbst schuldig geworden ist. Wer sich in diesem Sinne einer schweren Sünde bewusst ist, soll diese möglichst bald, wenigstens aber innerhalb eines Jahres in der Feier des Bußsakramentes bereuen und aufrichtig bekennen, damit ihm im Namen Gottes die Vergebung zugesagt werden kann und so die volle Gemeinschaft mit Gott und der Kirche wieder hergestellt ist (vgl. can.°916). Er ist aber auch verpflichtet, allen angerichteten Schaden nach besten Kräften gutzumachen. Auch den Gläubigen, die keine schweren Sünden zu beichten haben, wird zur Erneuerung und Vertiefung der Bußgesinnung sowie zur sakramentalen Sündenvergebung die öftere Feier des Bußsakramentes empfohlen. Sie fördert zudem die Selbsterkenntnis und trägt zur inneren Reife bei.',
    '^fDie Priester sollen häufiger und intensiver das Wort Gottes verkündigen^n in Homilien während der Werktagsmesse, in Wortgottesdiensten, in Bußfeiern, in eigenen Fastenpredigten oder bei Hausbesuchen, wenn sie eine oder mehrere Familien besuchen. ^fDie Gläubigen sollen häufig an den Wochentagen die hl.°Messe mitfeiern, und wo sie das nicht tun können, wenigstens die liturgischen Lesungen der Tagesmesse lesen, allein oder mit ihrer Familie^n (vgl. FOV°13).',
    '^fDie Kirche empfiehlt den recht vorbereiteten und ehrfürchtigen Kommunionempfang bei jeder hl.°Messe. Jeder Gläubige aber soll wenigstens einmal im Jahr, nach Möglichkeit in der österlichen Zeit^n (zwischen Aschermittwoch und Pfingsten), ^fdie hl. Kommunion empfangen^n und durch diese volle Teilnahme an der Eucharistie seine Gemeinschaft mit der Kirche sichtbar machen (vgl. Weisung d. dt. Bischöfe zur kirchl. Bußpraxis, 24.11.1986, zuletzt veröffentlicht in: ^<Handbuch Bistum Fulda, Gruppe°7, Fundstelle°3.6, S.°5, letzter Abschnitt; can.°920°CIC; KKK°1417). ',
    '^fMorgen ist Fast- und Abstinenztag^n (vgl. cann.°1251ff°CIC; Handbuch Bistum Fulda, Gruppe°7, Fundstelle°3.6 Kirchliche Bußpraxis, Weisungen zur Bußpraxis S.°4,°Nr.°1). Das Abstinenzgebot mit dem „Fastenopfer“ nach der freien Verantwortung des einzelnen Christen sowie der Verzicht auf Fleischspeisen am Aschermittwoch und Karfreitag verpflichtet alle ab dem vollendeten 14.°Lebensjahr. Das Fastengebot (Verzicht auf Fleischspeisen, nur einmalige Sättigung am Tage) am Aschermittwoch und Karfreitag verpflichtet zwischen dem vollendeten 18. bis zum Beginn des 60.°Lebensjahres (vgl. can.°1252°CIC).',
    '^fMorgen Segnung und Austeilung der Asche^n. Diese kann auch außerhalb der Messfeier stattfinden in einem Wortgottesdienst gem. Rubrik ^<MB°80/²78.',
    '^fDen Gläubigen möge morgen die Bedeutung des Aschenkreuzes nahegebracht werden:^n „Am Aschermittwoch treten die Gläubigen, indem sie sich Asche auflegen lassen, in die Zeit ein, die zur Reinigung der Seele bestimmt ist. Dieses Zeichen der Buße, das aus biblischer Tradition stammt und im Gebrauch der Kirche bis auf uns gekommen ist, deutet an, dass der Mensch ein Sünder ist, der seine Schuld offen vor Gott bekennt; er gibt so seinem Willen zu innerer Umkehr Ausdruck, von der Hoffnung geleitet, dass der Herr ihm gnädig sein möge. Mit diesem Zeichen beginnt der Weg der Umkehr, deren Ziel der Empfang des Bußsakramentes vor dem Osterfest ist“ (FOV 21; vgl. CE°253).',
    '^fDer Aschermittwoch steht liturgisch im Rang eines Hochfestes^n{Dir_Ascherm}, ohne jedoch Hochfest zu sein.',
];

// 1. Fastensonntag: Zulassung zur Taufe, Frühjahrsquatember
export const LENT_1 = [
    'Morgen möge in allen Gottesdiensten besonders auch ^fder jugendlichen und erwachsenen Taufbewerberinnen und ^-bewerber unserer Diözese^n sowie der ganzen Kirche am Tag der ^fFeier ihrer Zulassung zur Taufe und den weiteren Initiationssakramenten^n durch den Bischof/die Bischöfe gedacht und in den Fürbitten für sie, ihre Begleiterinnen und Begleiter, ihre Angehörigen und Herkunftsgemeinden gebetet werden.',
    '^fIn der kommenden Woche^n werden die ^fFrühjahrsquatember^n an einem oder mehreren Tagen (nach Wahl) begangen als ^fTage religiöser Erneuerung. Thema: Buße^n. Vorschlag für die Wahl des Messformulars: Quatembermesse ^<MB°266 oder Messe um Nachlass der Sünden ^<MB°1082/²1112, FastPräf, Farbe:°violett. LL°und°Ev aus den AuswL für besondere Anliegen, ^<ML°VIII°303^_314.',
];

// 2. Fastensonntag
export const LENT_2 = [
    'Morgen werden die Teilnehmer an den Eucharistiefeiern (einschl. der Vorabendmessen) gezählt.',
    '^fZum Evangelium des morgigen Sonntags^n passen besonders die Lieder ^<GL°363 (auch nach der Melodie von ^<GL°375 singbar) und ^<GL°368^v,5+6^0v (auch nach der Melodie von ^<GL°329 singbar).',
];

// 3.–5. Fastensonntag, wenn nicht Lesejahr A
export const LECTIONARY_A_SUNDAY = ['^fMorgen können als LL und Ev die Texte vom Lesejahr°A genommen werden.^n Dann nimmt man bei den Messtexten die ^feig°Präf^n und den entsprechenden ^fKommunionvers^n.'];

// 5. Fastensonntag: Verhüllung der Kreuze und Bilder
export const LENT_5_VEILING = ['^fAb dem 5. Fastensonntag sollen nach altem Brauch Kreuze und Bilder (in Violett) verhüllt werden.^n Die Kreuze bleiben verhüllt bis zum Ende der Karfreitagsliturgie, die Bilder jedoch bis zum Beginn der Osternachtfeier.'];

// Wochentage der 5. Fastenwoche: Hymnen der Karwoche (Kj T85)
export const LENT_5_HYMNS = ['An den Wochentagen der 5.°Fastenwoche können zu Lesehore, Laudes und Vesper die Hymnen der Karwoche (^<StB°II°176ff) genommen werden.'];

// Lesungen vom Lesejahr A an einem Wochentag der 3.–5. Fastenwoche (Kj R71, R78, R85)
export const LENT_WEEK_READINGS = {
    3: 'L:°Ex°17^v,1^_7^0v; Ev:°Joh°4^v,5^_42^0v (siehe°ML°IV°161ff/ᴺ163ff). Dazu nimmt man die Messtexte vom Wochentag mit ^fPräf und Kommunionvers „Von der Samariterin“^n (^<MB°106f/²104f).',
    4: 'L:°Mi°7^v,7^_9^0v, Ev:°Joh°9^v,1^_41^0v (siehe°ML°IV°184ff/ᴺ186ff). Dazu nimmt man die Messtexte vom Wochentag mit ^fPräf und Kommunionvers „Vom Blindgeborenen“^n (^<MB°116f/²114f).',
    5: 'L:°2°Kön°4^v,18b^_21.32^_37^0v, Ev:°Joh°11^v,1^_45^0v (siehe°ML°IV°210ff/ᴺ212ff). Dazu nimmt man die Messtexte vom Wochentag mit ^fPräf und Kommunionvers „Von der Auferweckung des Lazarus“^n (^<MB°126f/²124f).',
};

// Palmsonntag (Excel Hinw_Karwoche, Verweise B76–B83)
export const HOLY_WEEK = [
    'Für die folgenden beiden Wochen kann das 1992 erschienene Stundenbuch und das 1996 erschienene Messbuch für Karwoche und Osteroktav verwendet werden.',
    'Von Sonntag bis Donnerstag gibt es im Offizium ^feigene Hymnen, Antiphonen und Texte von der Kurzlesung an^n.',
    'Das ^fGedächtnis des Einzuges unseres Herrn in Jerusalem^n soll ^fam Palmsonntag^n in allen Messen seinen Ausdruck finden: durch Prozession oder feierlichen Einzug vor dem Hauptgottesdienst, durch einfachen Einzug vor den anderen Messen. Der feierliche Einzug, nicht aber die Prozession kann wiederholt werden vor der einen oder anderen Messe mit großer Teilnehmerzahl. Der Priester trägt bei der Prozession Messgewand oder Vespermantel in Rot. Ritus siehe ^<MBI°[1]ff bzw. ^<MBO°3ff.',
    '^fKleinere Gottesdienstgemeinschaften mögen sich zur Feier des Triduum Paschale größeren anschließen^n (FOV°43).',
    '^fVon Gründonnerstag bis Ostermontag einschl. sind Messen ohne Gemeinde^n (vgl. FOV 47) (Privatzelebration, Messen für Einzelne oder kleine Gruppen) ^fund Beerdigungsmessen nicht gestattet^n (vgl. AEM°336). Über einen eigenen Wortgottesdienst bei einer Beerdigung {Dir_Tote}.',
    '^fDie Kirche empfiehlt den recht vorbereiteten und ehrfürchtigen Kommunionempfang bei jeder hl.°Messe. Jeder Gläubige aber soll wenigstens einmal im Jahr, nach Möglichkeit in der österlichen Zeit^n (zwischen Aschermittwoch und Pfingsten), ^fdie hl. Kommunion empfangen^n und durch diese volle Teilnahme an der Eucharistie seine Gemeinschaft mit der Kirche sichtbar machen (vgl. Weisung d. dt. Bischöfe zur kirchl. Bußpraxis, 24.11.1986, zuletzt veröffentlicht in: ^<Handbuch Bistum Fulda, Gruppe°7, Fundstelle°3.6, S.°5, letzter Abschnitt; can.°920°CIC; KKK°1417). ',
    '^fAm Ostersonntag im Hohen Dom zu Fulda Pontifikalamt mit Apostolischem Segen^n.',
    'Der früher am Palmsonntag begangene diözesane Weltjugendtag wurde von Papst Franziskus auf den jährlichen Christkönigssonntag verlegt. Morgen wird er nicht mehr gefeiert.',
];

// Chrisammesse (Excel Chrisam_Hinw, Verweise C76–C82) ohne C81 (nur am Gründonnerstag, s. churchYearNotes)
export const CHRISM_MASS = '^fMorgen Vormittag ist im Dom zu Fulda Chrisammesse^n (Ölweihemesse) mit eig Formular, Gl, eig Präf, Weihe der Öle, Farbe: weiß. ^fDiese Messe mit der Erneuerung der Weiheversprechen der Priester und Diakone feiert der Bischof in Konzelebration mit seinem Priesterkollegium.^n Sie soll ein Ausdruck der Verbundenheit zwischen dem Bischof und seinen Priestern sein. Daher empfiehlt es sich, ^fdass alle Priester nach Möglichkeit an dieser Messe teilnehmen.^n Zum Zeichen der Einheit sollen Priester aus allen Regionen des Bistums konzelebrieren (vgl.°^<MBI°[15], ^<MBO°339) und unter beiden Gestalten kommunizieren. ';

// Gründonnerstag, vor der Chrisammesse (Excel Hinw_Gründ, Verweise E76–E79)
export const HOLY_THURSDAY_1 = [
    '„Nach ältester Überlieferung der Kirche sind heute alle Messen ohne Gemeinde untersagt“ (FOV°47), also ^fkeine Privatzelebration, keine Messen für Einzelne oder für kleine Gruppen^n.',
    'Am Gründonnerstag darf ^fkeine Begräbnismesse^n gefeiert werden (vgl.°AEM°336). ',
    '^fDen Kranken darf^n während des ganzen Triduum Paschale an allen Tagen ^fdie hl. Kommunion gereicht werden^n, ^fam Karsamstag jedoch nur in Todesgefahr^n.',
    '^fAm Gründonnerstag sind Altarkreuz(e) und Prozessionskreuz weiß verhüllt^n. ',
];

// Gründonnerstag, nach der Chrisammesse (Verweise E81–E85)
export const HOLY_THURSDAY_2 = [
    'Die ^fMesse vom Letzten Abendmahl wird am Abend zwischen 16°Uhr und 21°Uhr gefeiert^n, zu einer Stunde, die für die Teilnahme der gesamten Ortsgemeinde am geeignetsten ist (FOV°46). In ihr sollen ^fgenügend Hostien auch für die Kommunionspendung am Karfreitag konsekriert^n werden.',
    '^fDie Orgel kann alle Lieder und Gesänge bis einschließlich des Gesanges zur Übertragung des Allerheiligsten „Pange lingua“ begleiten^n, danach schweigt sie bis vor dem Gloria der Osternachtfeier, das dann wieder mit der Orgel begleitet wird (vgl. hierzu: SCHOTT Liedvorschläge aus dem Gotteslob, hrsg. von Kurt Grahl, Freiburg°2014, S.°42 unten).',
    '^fDie Fußwaschung in den Abendmahlsfeiern^n kann nicht nur an Jungen und Männern, sondern auch an Mädchen und Frauen vorgenommen werden (Dekret der KGS vom 6.°Januar°2016 von Papst Franziskus)',
    '^fNach dem Abendmahlsamt mögen die Gläubigen eine angemessene Zeit hindurch nächtliche Anbetung vor dem hl.°Sakrament (ohne Monstranz!) halten^n, die nach Mitternacht jedoch ohne jede Feierlichkeit sein soll. ^fÖlbergandachten und Anbetungsstunden^n werden nach örtlichem Brauch gehalten. Zur Andacht: GL°286; GL°674^v,2^0v mit GL°675^v,3+6+8^0v; GL°676^v,1^0v; Abschluss: GL°682^v,1^0v.',
    '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man ^fnach der Abendmahlsmesse das „Tantum ergo“ andächtig betet oder singt^n.',
];

// Karfreitag (Excel Hinw_Karfr, Verweise G76–G84)
export const GOOD_FRIDAY = [
    'Morgen sind Messfeiern nicht gestattet. ',
    '^fMorgen ist strenger Fast- und Abstinenztag^n (vgl. cann.°1251f°CIC und Hinweis Nr. 18 vor Aschermittwoch).',
    '^fLesehore und Laudes sollen am Karfreitag gemeinsam mit der Gemeinde in der Kirche gefeiert werden (Trauermette)^n (vgl.°GL°307^v,1^_9^0v); liturgische Farbe: violett.',
    'Zu Beginn der Liturgiefeier am Karfreitag sollen der Altar und Altarraum ganz leer sein, ohne Kreuze, Leuchter und Tücher.',
    'Das in der Liturgiefeier am Karfreitag zur Kreuzenthüllung verwendete Kreuz kann rot verhüllt sein (nach römischem Vorbild in St. Peter).',
    'Bei einer ^fGrablegungsfeier am Karfreitag^n kann das Kreuz oder eine Statue mitgetragen werden. Das Allerheiligste darf jedoch nicht im „Heiligen Grab“ ausgesetzt werden (vgl. CE°1998, Nr.°331).',
    '^fDie hl. Kommunion^n darf nur während dieser Feier ausgeteilt werden. Den Kranken darf sie jedoch zu jeder Zeit gebracht werden.',
    '^fAm Karfreitag beginnt die Novene zur Göttlichen Barmherzigkeit^n zur Vorbereitung des Festes der göttlichen Barmherzigkeit am 2.°Sonntag der Osterzeit (^fBarmherzigkeitssonntag^n).',
    '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man die ^fLiturgie des Karfreitags^n andächtig mitfeiert und dabei an der ^fKreuzverehrung^n teilnimmt.',
];

// Karsamstag (Kj)
export const HOLY_SATURDAY = [
    '^fLesehore und Laudes sollen am Karsamstag gemeinsam mit der Gemeinde in der Kirche gefeiert werden (Trauermette)^n (vgl. GL°310^v,1^_10^0v); Farbe: violett.',
    'Morgen sind Messfeiern ohne die Osternachtfeier mit der Gemeinde nicht gestattet.',
    'Die hl. Kommunion kann ^fam Karsamstag nur als Wegzehrung für die Sterbenden^n gereicht werden.',
];

// Osternacht (Excel Hinw_ONacht, Verweise I76–I77)
export const EASTER_NIGHT_1 = ['^fDie Osternachtmesse ist die eigentliche Osterfeier^n. Mit der Teilnahme an dieser Messe ist die sogenannte Sonntagspflicht erfüllt, ganz gleich, ob die Osternachtfeier am Abend, um Mitternacht oder am M^<orgen stattfindet.'];

// Osternacht: Anfang des zweiten Hinweises, ergänzt um die Dauer der Dunkelheit (s. notes.js)
export const EASTER_NIGHT_TIME = '„‚^fDie ganze Feier der Osternacht findet in der Nacht statt^n; sie soll entweder nicht vor Einbruch der Dunkelheit beginnen oder nicht nach der M^<orgendämmerung des Sonntags enden.‘ ^fDiese Vorschrift ist streng einzuhalten.^n Gegenteilige Missbräuche und Gewohnheiten, die sich hier und dort eingebürgert haben, nämlich die Osternacht zu der Zeit zu feiern, zu der man die Vorabendmesse des Sonntags zu halten pflegt, werden verworfen“ (FOV°78; ^<MBO°101 und ^<MBI°[63], Hinweis Nr.°3; CE°333). ';

// Osternacht (Verweise I79–I86)
export const EASTER_NIGHT_2 = [
    'Es soll dafür gesorgt werden, dass alle Gläubigen, die an der Osternachtfeier teilnehmen, ^fKerzen für die Erneuerung des eigenen Taufversprechens^n haben.',
    'Das feierliche ^fHalleluja in der Osternacht^n soll dreimal vom Zelebranten mit aufsteigendem Ton gesungen werden. Nach dem dritten Mal folgen die Psalmverse und darauf wieder das Halleluja, vom Volk gesungen (CE°352).',
    '^fNeugetaufte Erwachsene sollen die hl. Kommunion unter beiden Gestalten empfangen^n und können vorweg besonders dazu eingeladen werden (CE°370).',
    '^fSpeisen (Brot, Eier, Fleisch)^n können nach dem Schlussgebet gesegnet werden, s. ^<MBO°174 oder {Ben_Speisen}.',
    '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man während der Feier der Osternacht sein ^fTaufbekenntnis^n nach einer rechtmäßig approbierten Formel erneuert.',
    '^fEin vollkommener Ablass^n ist ebenso verbunden mit dem ^fEmpfang des Apostolischen Segens^n, den der Bischof morgen Vormittag im Pontifikalamt im Dom zu Fulda spendet, und mit dem ^fEmpfang des Päpstlichen Segens „Urbi et orbi“ (auch über Fernsehen, Radio oder Internet)^n, den der Heilige Vater morgen Mittag in Rom spendet.',
    'Zur ^fOsterzeit^n kann eine ^fStatue des auferstandenen Christus^n an einem dafür geeigneten Platz im Altarraum oder in der Kirche aufgestellt werden.',
    // {EasterDayNotes}: die Hinweise zum Ostertag (references.js EASTER_DAY_NOTES), in notes.js eingesetzt
    { raw: '^ol^o2^bx^h{EasterDayNotes}^0o2' },
];

// Ostermontag
export const EASTER_MONDAY = [
    '^fDer Ostermontag ist in Deutschland kirchlich gebotener Feiertag im Rang eines Hochfestes.^n Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}. In den Messfeiern wird das Glaubensbekenntnis gebetet bzw. gesungen.',
    '^fDie Osterkerze^n hat bis Pfingsten ihren hervorgehobenen Platz im Altarraum. Sie brennt bei allen Gottesdiensten der Osterzeit.',
];

// Freitag der Osteroktav
export const EASTER_OCTAVE_FRIDAY = ['In der Osteroktav entfällt die Verpflichtung zum Freitagsopfer.'];

// 2. Sonntag der Osterzeit (Excel Hinw_WeißerSo, Verweise M76–M80)
export const WHITE_SUNDAY = [
    '^fDie Sonntage der Osterzeit^n sollen in ihrer festlichen Gestaltung das österliche 50-Tage-Fest zum Ausdruck bringen. Die vorgesehenen Messtexte dürfen nicht ersetzt werden bspw. durch Texte einer Messfeier, in der die Taufe, die Firmung oder ein anderes Sakrament bzw. Sakramentale gespendet werden (AEM°330).',
    '^fDas sonntägliche Taufgedächtnis^n (bis Pfingsten mit „Vidi aquam“, GL°125) soll an die Stelle des Allgemeinen Schuldbekenntnisses treten (Segnung und Austeilung des Weihwassers sowie Vergebungsbitte, ^<MB°1171/²1207).',
    '^fMorgen ist der Sonntag der Göttlichen Barmherzigkeit^n (eingeführt am 30.°April°2000). In den liturgischen Büchern ist die Bezeichnung „Sonntag der Göttlichen Barmherzigkeit“ zu ergänzen.',
    'Am Barmherzigkeitssonntag möge das Bild des Barmherzigen Jesus im Altarraum aufgestellt und verehrt und von allen Priestern die göttliche Barmherzigkeit verkündet werden.',
    'Mit der Feier des Barmherzigkeitssonntags hat der hl. Papst Johannes Paul II. 2002 einen ^fvollkommenen Ablass^n verbunden{Dir_Ablass}. Er wird unter den gewohnten Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet nach der Meinung des Hl. Vaters) den Gläubigen gewährt, die in einer Kirche oder einem Oratorium ^fan einer Feier zu Ehren der Göttlichen Barmherzigkeit teilnehmen^n oder wenigstens vor dem Allerheiligsten ^fdas Vaterunser und das Glaubensbekenntnis mit dem Zusatz einer kurzen Anrufung des barmherzigen Herrn Jesus (z.B. „Barmherziger Jesus, ich vertraue auf dich!“) beten^n.',
];

// Wochentage der Osterzeit: Commune für Märtyrer, Messformulare (Kj R105)
export const EASTER_WEEKDAYS = [
    '^fIm Commune für Märtyrer gibt es in der Osterzeit eigene Texte^n für die 1. Lesung der Lesehore mit ihrem Responsorium, für die Laudes und die Vesper sowie eigene Messformulare (MB°907ff,°Nr.°8^_10). In den übrigen Formularen wird den Antiphonen zum Introitus und zur Kommunion ein Halleluja angefügt, sofern nicht die Antiphon schon ein Halleluja enthält oder ihr Sinn dem widerstreitet.',
    'An jenen Wochentagen in der Osterzeit nach der Osteroktav, auf die kein Hochfest, Fest oder gebotener Gedenktag fällt, stehen für die Messfeier folgende Formulare zur Wahl:^h–°^fMesse vom Wochentag^n; ^h–°^fMesse eines/einer Heiligen^n, dessen/deren Gedächtnis vorgesehen oder der/die an diesem Tag im Martyrologium Romanum verzeichnet ist (AEM°316b); ^h–°^fMessen für ein besonderes Anliegen oder Votivmessen^n nur dann, wenn eine echte Notwendigkeit besteht oder die pastorale Situation es erfordert; in diesem Fall auch an Ged (AEM°333); ^h–°^fMarien-Messen^n (^<MBm°93^_119) nur in Marienwallfahrtskirchen („die Erlaubnis wird jedoch nur für auswärtige Priester gegeben oder sooft die Messe für Pilger gefeiert wird“), jedoch mit Tageslesungen (^<MBm,°Past.°Einf.°31); ^h–°eine ^fBegräbnismesse^n ist an allen Tagen möglich außer an den gebotenen Hochfesten und den Sonntagen der Osterzeit (AEM°336); ^h–°^fMessen für Verstorbene^n nach Eintreffen der Todesnachricht und am ersten Jahrestag – auch an Ged möglich (AEM°337).',
    'Wenn nicht anderes angegeben ist, wird während der Osterzeit in den Messfeiern immer eine der Osterpräfationen I^_V gewählt.',
];

// Weltgebetstag für geistliche Berufe, nach Nummer und Leitwort (s. churchYearNotes)
export const VOCATIONS_SUNDAY = '^n. Eine ^fbesondere Gestaltung der Gottesdienste^n unter Beachtung der angebotenen Hilfen für dieses wichtige Anliegen ist sehr angezeigt (Papstwort zum Weltgebetstag, Werkheft, Predigt, Fürbitten, Gebetsbildchen). Auch ^feucharistische Anbetungsstunden und/oder Vespergottesdienste^n können am Sonntagvorabend oder Sonntagabend in diesem Anliegen gehalten werden.';

// 6. Sonntag der Osterzeit: Bitttage
export const ROGATION_DAYS = [
    'In der folgenden Woche sollen die ersten drei Werktage (oder wenigstens einer) wenn möglich als ^fBitttag(e), auch mit Prozession^n, begangen werden{Dir_Bitttage}. Ihre Feier soll den unterschiedlichen örtlichen und menschlichen Gegebenheiten auch tatsächlich entsprechen. ^fMessformular für die Gemeindemesse:^n ^<MB°272 oder eine der „Messen für besondere Anliegen“, z. B. Nr. 22, 25 oder 35^_38 (^<MB°1057^_1079/²1082^_1109), OsterPräf, Farbe: violett. LL°u.°Evv: Perikopen für besondere Anliegen, ^<ML°VIII°(bes.°298^_302).',
    'Anstelle des Schlusssegens der Messfeier soll an den Bitttagen der ^fWettersegen^n (^<MB°566ff oder {Ben_Wetter}) oder eines der ^fSegensgebete über das Volk^n mit Schlusssegen (^<MB°569^_575) gebetet werden.',
    'Der Wettersegen kann in der Zeit bis zur Einbringung der Ernte an jedem Tag gebetet werden.',
];

// Christi Himmelfahrt
export const ASCENSION = [
    '^fDas Hochfest Christi Himmelfahrt ist kirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}.',
    'Schließt sich die Flurprozession an die morgige Messfeier an, dann ist diese ohne Entlassriten.',
];

// Freitag nach Christi Himmelfahrt: Pfingstnovene
export const PENTECOST_NOVENA = [
    '^fDie Tage zwischen den Hochfesten Christi Himmelfahrt und Pfingsten sollen im Gebet der Pfingstnovene^n (vgl. Apg°1^v,14^0v) ^fder Vorbereitung auf das Pfingstfest dienen.^n Weitere Informationen und ein Gebetsheft sind bei „Renovabis“ erhältlich oder unter www.pfingstnovene.de. Es möge in besonderer Weise für die ^fEinheit der Christen^n gebetet werden.',
    'In den Messfeiern bis Pfingsten kann anstelle der Himmelfahrts-Präfation auch eine Oster-Präfation genommen werden.',
    'An Sonn- und Werktagen bis zur 1. Vesper von Pfingsten ausschl. eigene Hymnen in allen Horen.',
];

// Montag der 7. Osterwoche: Sommerquatember
export const SUMMER_EMBER_DAYS = [
    'In der kommenden Woche werden die ^fSommerquatember^n an einem (oder mehreren) Tag(en) (nach Wahl) begangen als Tag(e) religiöser Erneuerung. ^fThema: Glaubenseinheit der Christen^n. Messformular: Quatembermesse, ^<MB°267, HifPräf, oder Nr. 13 A, B oder C aus den „Messen für besondere Anliegen“ (^<MB°1040^_1047/²1062^_1069), eig°Präf, Farbe: violett. LL u. Evv:°Perikopen für besondere Anliegen, ^<ML°VIII°110^_130.',
    '^fAm Pfingstsonntag endet die Zeit der Osterkommunion.^n',
];

// Pfingstmontag (Excel Hinw_PfMo, Verweise N76–N79)
export const PENTECOST_MONDAY_1 = [
    'Der ^fPfingstmontag^n ist in Deutschland ^fkirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}. In den Eucharistiefeiern wird daher das ^fGlaubensbekenntnis^n gebetet (bzw. gesungen).',
    'Am ^fPfingstmontag^n können ^fökumenische Gottesdienste^n gefeiert werden. Sie sind jedoch nicht zu den ortsüblichen Zeiten der Eucharistiefeiern gestattet. Eucharistiefeiern dürfen nicht durch ökumenische Gottesdienste ersetzt werden (vgl. RS°167; EE°30). Bewährt haben sich ökumenische Vespergottesdienste am Abend (ggf. auch am Abend des Pfingstsonntages) und ökumenische Wortgottesdienste am Spätvormittag (ab 11.30 Uhr) oder Nachmittag des Pfingstmontags (vgl. KA 1994, Nr. 151f.; Brief des em. Bischofs vom 15. Mai 2003 an alle Pfarrer und Dechanten; {Dir_PfMo}). – ^fFürbitten für die Einheit der Christen^n.',
];

// Pfingstmontag: Anfang des Hinweises zu „Maria, Mutter der Kirche“, ergänzt um die Tage für die
// Votivmesse (s. notes.js)
export const MOTHER_OF_CHURCH_DECREE = 'Mit Dekret vom 11. Februar 2018 hat die KGS die ^fliturgische Feier der seligen Jungfrau Maria als Mutter der Kirche im Rang eines gebotenen Gedenktages in den Römischen Generalkalender eingeführt^n. ^fAls Termin hierfür ist gesamtkirchlich der Pfingstmontag vorgesehen^n. In einer Notifikation vom 24. März 2018, in der die Kongregation auf ortskirchliche Gegebenheiten eingeht, ist klargestellt, dass für Deutschland die bisherige liturgische Ordnung durch den neuen Gedenktag nicht abgeschafft wird und die gewohnte liturgische Ordnung hier bestehen bleibt. Eine Verlegung des neuen Gedenktages ist in der Notifikation nicht vorgesehen. Eine abschließende Klärung des Umgangs der deutschen Bischöfe mit dem neuen Gedenktag ist zum Redaktionsschluss noch nicht erfolgt. Ohne dem Ergebnis vorzugreifen, wird auf die ^fMöglichkeit^n verwiesen, je nach pastoraler Situation ^fan einem der Wochentage in der Woche nach Pfingsten eine Votivmesse zu Maria, der Mutter der Kirche (^<MB°²1141ff; ^<MBm und ^<MLm Nr.°25^_27), zu feiern^n, sofern der Tag nicht bereits durch einen gebotenen Gedenktag oder ein Gedenken höheren Ranges belegt ist. – ';

// Pfingstmontag (Verweise N81)
export const PENTECOST_MONDAY_2 = ['Am Schluss der Komplet steht in der Zeit im Jahreskreis die Marianische Antiphon ^f„Salve Regina“^n (GL 666^v,4^0v) bzw. ^f„Sei gegrüßt, o Königin“^n (vgl.°^<GL°536) oder eine andere Marianische Antiphon. Nur die Ant „Regina caeli“ bzw. „O^°Himmelskönigin, frohlocke“ ist der Osterzeit vorbehalten.'];

// Dienstag nach Pfingsten (Excel Hinw_PfDi, Verweise P77–P85), nach dem Termin der Votivmesse
export const PENTECOST_TUESDAY = ' kann in unserem Bistum der neue^n gesamtkirchlich auf den Montag nach Pfingsten gelegte ^fGedenktag „Maria, Mutter der Kirche“ begangen werden mit der Feier der Votivmesse^n^o+.^0o+^o-:^h   ᴰ  MB ²1141ff oder MBm und MLm Nrr. 25–27 – L: Gen 3^v,9–15.20^0v^h       oder Apg 1^v,12–14^0v | APs: Ps 87^v,1b–﻿3+5.6–﻿7^0v (R: ^v3^0v) | ^h       Ev: Joh 19^v,25–34^0v (ML IV 403 od. 657/vgl. 314/663^v,5^0v/vgl. 673^h       bzw. ᴺ403 od. 671/vgl. 316/674^v,5^0v/683)^0o-';

// Dienstag nach Pfingsten: weitere Hinweise
export const PENTECOST_TUESDAY_MORE = ['^fIn der Zeit im Jahreskreis^n stehen an jenen Wochentagen, auf die kein Hochfest, Fest oder gebotener Gedenktag fällt, ^ffür die Messfeier folgende Texte zur Wahl^n:^h–°^fMesse vom Tag^n: die ^f34 Messformulare der Sonntage^n im Jkr., ^fWochentagsmessen^n (^<MB°275^_304), ^fTagesgebete^n (^<MB°305^_320), ^fGabengebete^n (^<MB°348^_351), ^fSchlussgebete^n (^<MB°525^_529) zur Auswahl. ^fVorschläge zur Auswahl^n von Tagesgebet°(Tg), Gabengebet°(Gg) und Schlussgebet°(Sg), die sich am Evangelium des Tages orientieren, sind bei der „Messe nach Wahl“ im Kalendarium jeweils angegeben (vgl. Werkbuch zum Gotteslob VIII/2: Die Wochentage während des Jahres, 1978). Die Seitenzahl bezieht sich auf das MB°II°1975 und MB°II,°2.°Auflage°1988.^h–°^fMarien-Messen^n (^<MBm°187^_297), (vgl.°AEM°316c, MBm, Past.°Einf.°37), vor allem das Gedächtnis Mariens am Samstag; ^h–°^fMessen eines/einer Heiligen^n, dessen/deren Gedächtnis vorgesehen oder der/die an diesem Tag im Martyrologium Romanum verzeichnet ist (vgl.°AEM°316c); ^h–°^fMessen für ein besonderes Anliegen oder Votivmessen^n – bei echter Notwendigkeit oder aus pastoraler Erfordernis auch an gebotenen Ged (AEM°333);^h–°eine ^fBegräbnismesse^n ist an allen Tagen möglich, außer an den gebotenen Hochfesten (AEM°336);^h–°^fMessen für Verstorbene nach Eintreffen der Todesnachricht und am ersten Jahrestag^n – auch an gebotenen Ged möglich (AEM°337); ^h–°^fMessen für bestimmte Verstorbene^n (sog. „tägliche Totenmesse“, AEM°337).'];

// Sonntägliches Taufgedächtnis (Kj I44)
export const BAPTISM_MEMORIAL = ['Das ^fsonntägliche Taufgedächtnis mit Segnung und Austeilung des Weihwassers^n (Asperges, GL°124) sowie Vergebungsbitte (^<MB°1171/²1207) kann in allen Sonntagsmessen – auch in den Vorabendmessen – in allen Kirchen und Kapellen vorgenommen werden. Dieser Ritus ersetzt das Allgemeine Schuldbekenntnis. Nach der Vergebungsbitte folgen, soweit vorgesehen, Kyrie und Gloria.'];

// Messfeier an den Wochentagen im Jahreskreis (Excel Messe_Jkr, Verweise Q76–Q84)
export const ORDINARY_TIME_MASSES = ['^fIn der Zeit im Jahreskreis^n stehen an jenen Wochentagen, auf die kein Hochfest, Fest oder gebotener Gedenktag fällt, ^ffür die Messfeier folgende Texte zur Wahl^n:^h–°^fMesse vom Tag^n: die ^f34 Messformulare der Sonntage^n im Jkr., ^fWochentagsmessen^n (^<MB°275^_304), ^fTagesgebete^n (^<MB°305^_320), ^fGabengebete^n (^<MB°348^_351), ^fSchlussgebete^n (^<MB°525^_529) zur Auswahl. ^fVorschläge zur Auswahl^n von Tagesgebet°(Tg), Gabengebet°(Gg) und Schlussgebet°(Sg), die sich am Evangelium des Tages orientieren, sind bei der „Messe nach Wahl“ im Kalendarium jeweils angegeben (vgl. Werkbuch zum Gotteslob VIII/2: Die Wochentage während des Jahres, 1978). Die Seitenzahl bezieht sich auf das MB°II°1975 und MB°II,°2.°Auflage°1988.^h–°^fMarien-Messen^n (^<MBm°187^_297), (vgl.°AEM°316c, MBm, Past.°Einf.°37), vor allem das Gedächtnis Mariens am Samstag; ^h–°^fMessen eines/einer Heiligen^n, dessen/deren Gedächtnis vorgesehen oder der/die an diesem Tag im Martyrologium Romanum verzeichnet ist (vgl.°AEM°316c); ^h–°^fMessen für ein besonderes Anliegen oder Votivmessen^n – bei echter Notwendigkeit oder aus pastoraler Erfordernis auch an gebotenen Ged (AEM°333);^h–°eine ^fBegräbnismesse^n ist an allen Tagen möglich, außer an den gebotenen Hochfesten (AEM°336);^h–°^fMessen für Verstorbene nach Eintreffen der Todesnachricht und am ersten Jahrestag^n – auch an gebotenen Ged möglich (AEM°337); ^h–°^fMessen für bestimmte Verstorbene^n (sog. „tägliche Totenmesse“, AEM°337).'];

// Marianische Antiphon im Jahreskreis
export const ORDINARY_TIME_COMPLINE = ['Am Schluss der Komplet steht in der Zeit im Jahreskreis die Marianische Antiphon ^f„Salve Regina“^n (GL 666^v,4^0v) bzw. ^f„Sei gegrüßt, o Königin“^n (vgl.°^<GL°536) oder eine andere Marianische Antiphon. Nur die Ant „Regina caeli“ bzw. „O^°Himmelskönigin, frohlocke“ ist der Osterzeit vorbehalten.'];

// Sonntag in der Gebetswoche für die Einheit der Christen
export const UNITY_VOTIVE = ['^fMorgen kann die Votivmesse für die Einheit der Christen gefeiert werden.^n'];

// Samstag vor dem 2./3. Februar: Blasiussegen
export const BLASIUS_1 = ['^fMorgen Abend und an den folgenden Tagen kann nach den Messfeiern der Blasiussegen mit brennenden Kerzen erteilt werden.^n Die Blasiuskerzen erhalten eine eigene Segnung ({Ben_Blasius}).'];

// Samstag nach dem Blasiustag: Blasiussegen am Sonntag
export const BLASIUS_2 = ['^fMorgen Abend und am Sonntag kann nach den Messfeiern noch einmal der Blasiussegen ^o+mit brennenden Kerzen ^0o+erteilt werden^n^o- (siehe Hinweis zum 2. Februar)^0o-.^o+ Die Blasiuskerzen erhalten eine eigene Segnung ({Ben_Blasius}).^0o+'];

// Fronleichnam
export const CORPUS_CHRISTI = [
    '^fDas Hochfest Fronleichnam ist kirchlich gebotener Feiertag^n. Es besteht ^fApplikations- sowie Sonn- und Feiertagspflicht^n{Dir_Appl}.',
    'Schließt sich die Fronleichnamsprozession an die morgige Messfeier an, dann ohne Entlassriten.',
    '^fEin vollkommener Ablass^n{Dir_Ablass} kann unter den üblichen Bedingungen (Beichte, entschlossene Abkehr von jeder Sünde, Kommunionempfang, Gebet in den Anliegen des Papstes) gewonnen werden, wenn man ^fan einer feierlichen eucharistischen Prozession teilnimmt^n oder ^fdas „Tantum ergo“ andächtig betet oder singt^n.',
];

// Herz-Jesu-Fest, nach der Nummer des Weltgebetstags (s. churchYearNotes)
export const SACRED_HEART = '. Weltgebetstag für die Heiligung der Priester^n. In den Fürbitten und/oder auch außerhalb der hl. Messe in eucharistischen Anbetungsstunden und/oder im Rosenkranzgebet möge in diesem Anliegen besonders gebetet werden. – Aktuelle Botschaft des Dikasteriums für den Klerus zum Welt-gebetstag unter www.clerus.org oder www.vatican.va › Die römische Kurie › Dikasterium für den Klerus.';

// Herz-Jesu-Fest: Freitagsopfer
export const SACRED_HEART_FRIDAY = ['Wegen des Hochfestes entfällt morgen die Verpflichtung zum Freitagsopfer.'];

// Unbeflecktes Herz Mariä
export const IMMACULATE_HEART = ['^fZum morgigen Gedenktag des Unbefleckten Herzens Mariä^n, der früher nichtgebotener Gedenktag war, ist in den älteren Ausgaben der liturgischen Bücher (^<MB und ^<MBkl, ^<ML°V, Schott-Messbuch für die Wochentage I, StB°III und Lektionare zum StB I/5 und II/5) die Bezeichnung „Gedenktag“ zu ergänzen.'];

// Herz Mariä und ein gebotener Gedenktag am selben Tag
export const IMMACULATE_HEART_EQUAL = ['^fWegen der Gleichrangigkeit^n der beiden gebotenen Gedenktage, die morgen zusammentreffen, ^fkann zwischen beiden frei gewählt werden.^n'];

// Welttag der Armen (33. Sonntag im Jahreskreis), nach der Nummer (s. churchYearNotes)
export const POOR_SUNDAY = '. „Welttag der Armen“.^n Zum Ende des „Heiligen Jahres der Barmherzigkeit“ hat Papst Franziskus mit dem Apostolischen Schreiben „Misericordia et misera“ vom 21.°November°2016 unter Kapitel°21 den 33.°Sonntag im Jahreskreis zum neuen „Welttag der Armen“ erklärt und dazu geschrieben: „Das wird die würdigste Vorbereitung für die Feier des Christkönigssonntags sein, denn Jesus Christus hat sich mit den Geringen und Armen identifiziert und wird uns nach den Werken der Barmherzigkeit richten (vgl.°Mt°25^v,31–46^0v). Es wird ein Tag sein, der den Gemeinden und jedem Getauften hilft, darüber nachzudenken, wie die Armut ein Herzensanliegen des Evangeliums ist und dass es keine Gerechtigkeit noch sozialen Frieden geben kann, solange Lazarus vor der Tür unseres Hauses liegt (vgl.°Lk°16^v,19–21^0v). Dieser Tag wird auch eine echte Form der Neuevangelisierung darstellen (vgl.°Mt°11^v,5^0v), durch die das Antlitz der Kirche in ihrer ständigen pastoralen Umkehr erneuert wird, um Zeugin der Barmherzigkeit zu sein.“';

// 33. Sonntag im Jahreskreis: weitere Hinweise
export const POOR_SUNDAY_MORE = [
    '^fMorgen ist Volkstrauertag.^n ^fBesondere Fürbitten^n für die Opfer und Verursacher der Kriege, von Gewalt und Terror in Vergangenheit und Gegenwart.',
    '^fJugendliche mögen besonders zur Feier des Christkönigssonntags und Weltjugendtages am kommenden Sonntag eingeladen werden.^n Papst Franziskus hat am Christkönigssonntag, dem 22.°November°2020, die diözesanen Weltjugendtage ab 2021 vom bisherigen Palmsonntag auf das Christkönigshochfest verlegt.',
];

// Buß- und Bettag (Mittwoch der 33. Woche)
export const REPENTANCE_DAY = ['Die Intention des ^fBuß- und Bettages^n, den unsere evangelischen Mitchristen morgen begehen, kann in den Fürbitten mitgetragen werden.'];

// Christkönigssonntag: diözesaner Weltjugendtag
export const YOUTH_DAY = ['^fMorgen wird der diözesane Weltjugendtag begangen.^n Papst Franziskus hat die diözesanen Weltjugendtage ab 2021 vom Palmsonntag auf das Christkönigshochfest verlegt. Jugendliche mögen besonders zur Feier des Christkönigsfestes und Weltjugendtages eingeladen werden.'];

// Freitag in der Weihnachtsoktav
export const CHRISTMAS_OCTAVE_FRIDAY = ['In der Weihnachtsoktav entfällt die Verpflichtung zum Freitagsopfer.'];

// Gründonnerstag mit Chrisammesse (Verweise C81, nur wenn die Chrisammesse am Gründonnerstag ist)
export const CHRISM_MASS_THURSDAY = 'Wer in der Chrisammesse (kon)zelebriert hat, darf auch in der Abendmahlsmesse (kon)zelebrieren. Über zweimalige Kommunion ';

// „Die Vorabendmesse zum Hochfest … kann morgen nicht gefeiert werden“: Hochfeste, die auf den
// Montag nach einem Sonntag im Advent, in der Fasten- oder Osterzeit fallen (Kj a-2-0, f-2-0 bis
// f-5-0, o-2-0); Schlüssel: Datum der Feier
export const SOLEMNITY_GENITIVE = {
    '03-19': 'des hl. Josef',
    '03-25': 'der Verkündigung des Herrn',
    '12-08': 'der Empfängnis Mariens',
};

// „Die Vigilmesse zum Hochfest … kann in diesem Jahr nicht gefeiert werden“ (Fronleichnam und
// Herz-Jesu-Fest am Vortag eines Hochfestes mit Vigilmesse); Schlüssel: Datum der Feier
export const VIGIL_GENITIVE = {
    '06-24': 'der Geburt des hl. Johannes des Täufers',
    '06-29': 'der hll. Apostel Petrus und Paulus',
};
