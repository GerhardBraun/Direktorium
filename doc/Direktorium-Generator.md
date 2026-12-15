# Direktorium-Generator – Planung

Stand: 11.12.2026 · Entwurf zur Klärung

Ziel: Die Druckfassung, den Outlook-/Handy-Kalender (ICS) und die App-Daten des Direktoriums
aus **einer** Quelle erzeugen, und zwar mit Skripten statt mit den Formeln der Arbeitsmappe
`C:\Direktorium\Direktorium.xlsm`. Die Kalenderlogik der Stundenbuch-App wird dafür
mitbenutzt (und dabei verbessert), die Datenpflege wird zusammengeführt.

---

## 1. Ausgangslage

### 1.1 Datenfluss in der Arbeitsmappe

```
Jahre, Hl_Normaljahr, Hl_Schaltjahr, Kalender   (vorausberechnete Tabellen 2003–2050)
        │
        ▼
Kj  (Kirchenjahr: eine Zeile je Code w-1-5 … j-34-6, 397 Zeilen, 130 verschiedene Formeln)
Kal (Heiligenkalender: eine Zeile je Datum, 367 Zeilen, 336 verschiedene Formeln)
        │   Res_-Spalten: Auswahl Kj ↔ Kal nach Rang
        ▼
Kombi  (Bausteine je Tag zusammensetzen; dazu Monat, Bistum, HerzJesu, MutterdKirche,
        Jubiläen, Mottos, Verweise, StB, Verstorbene …)
        │
        ▼
Ausgabe  ── convDruck()   → Spalte „Druck“      → Word-Makro AA_Direktorium
         ── convOutlook() → Betreff/Beschreibung → CSV → Word-Makro „Outlook“ (quartalsweise)
                                                  → CSV (ANSI) → Outlook-Import → ICS-Export
         ── convApp()     → Liturgie, Hinweise … → converter.py → Direktorium.ts
```

### 1.2 Blätter und ihre Rolle

| Blatt | Rolle | künftig |
|---|---|---|
| `Jahre`, `Hl_Normaljahr`, `Hl_Schaltjahr`, `Kalender` | vorausberechnete Daten je Jahr bzw. Ostertermin | entfällt – wird berechnet (`LitCalendar.js`) |
| `Kj` | Texte zu jedem Tag des Kirchenjahres | Regeln + kleine Ausnahmetabelle |
| `Kal` | Texte zu jeder Heiligenfeier; `Res_`-Spalten wählen nach Rang | Regeln aus Rang/Calendar-Daten + Direktoriums-Zusätze; Auswahl wie `getPrayerTexts` |
| `Kombi` | Zusammensetzen der Bausteine | Tagesmodell (Abschnitt 3.6) |
| `Ausgabe` | drei Ausgabeformate | drei Renderer (Abschnitt 3.7) |
| `Monat` | Hinweise je Monat/Woche (z. B. Gebetsanliegen) | Regelmodul |
| `HerzJesu` (1938 Zeilen) | Herz-Jesu-Freitag / Herz-Mariä-Samstag, Zulässigkeit der Votivmesse | Regel (erster Fr/Sa des Monats + Rang) |
| `MutterdKirche` | Gedenktag Maria, Mutter der Kirche, Votivmesse | Regel (Pfingstmontag, `aroundPentecost` 61) |
| `Bistum` | jährliche Termine: Chrisammesse, Bonifatiusfest, Priestertag, Weihen, Osternacht | Jahresdatei |
| `Mottos`, `Jubiläen`, `Jubiläen_2` | jährlich wechselnde Mottos, Jahrestage | Jahresdatei bzw. Regel (Jahrestag-Rhythmus) |
| `Verweise`, `Perikopen`, `Commune`, `REv` | Stellenangaben Lektionar/Messbuch/Stundenbuch | prüfen: teilweise schon in App-Daten (`Perikopen.ts`, `LectureABC.ts`) |
| `StB` | Fuldaer Eigentexte zum Stundenbuch | prüfen: Überschneidung mit `Calendar.ts` (Fulda) |
| `Anhang` | Kap. XI Anhang | Datenmodul |
| `Verstorbene` | Totengedenken (1427 Einträge) | Datenmodul (bereits Quelle von `Deceased.ts`) |
| `Steuerzeichen`, `Seiten` | Dokumentation, Seitenplanung | bleibt Dokumentation |

### 1.3 Handarbeit, die entfallen soll

- ICS: Excel → CSV → Editor → Word-Makro „Outlook“ in Quartalen → CSV (ANSI) → Outlook-Import → Outlook-Export.
- App: Werte in `Ausgabe` berechnen lassen, dann `converter.py`.
- Formeln je Zeile in `Kj`/`Kal` von Hand pflegen, auch für Sonderfälle, die eigentlich einer allgemeinen Regel folgen.

---

## 2. Leitidee

1. **Die Logik liegt an einer Stelle** – in den Modulen der App (`LitCalendar.js`, Auswahl wie in
   `BrevierDataProcessor.js`). Direktorium und Stundengebet entscheiden damit immer gleich.
2. **Daten enthalten nur, was sich nicht in Regeln fassen lässt.** Was aus Rang, Jahreszeit,
   Wochentag oder den vorhandenen Kalenderdaten (Name, Genitiv, Farbe …) folgt, wird erzeugt.
3. **Ein Tagesmodell, drei Ausgaben.** Druck, ICS und App werden aus derselben strukturierten
   Beschreibung eines Tages erzeugt; die Unterschiede (`^o+`, `^o-`, „morgen“ → „heute“ …)
   sind Sache des jeweiligen Renderers, nicht der Daten.
4. **Absicherung durch Vergleich** mit den bisherigen Excel-Ergebnissen (Abschnitt 4).

---

## 3. Zielarchitektur

### 3.1 Kalenderkern – `LitCalendar.js`

Vorhanden: Ostertermin, Jahreszeit/Woche (`swdCombined`), Psalterwoche, `rank_wt`, `rank_date`,
Vigil, Kommemoration, Epiphanie/Himmelfahrt/Fronleichnam mit Verlegung, Diözesanränge.

Nötige Anpassungen:
- **Auch ohne Browser lauffähig**: In der App funktioniert der Zugriff auf `localStorage`
  (`diocese`, `delaySolemnity`) einwandfrei. Nur Skripte unter Node (Vergleichswerkzeug, Tests)
  haben kein `localStorage`. Lösung: `diocese` und `delaySolemnity` als optionale Parameter,
  Vorgabe weiterhin aus `localStorage`. `LitCalendar_Converter.js` ist eine ältere, nicht mehr
  genutzte Fassung und entfällt.
  ✔ Umgesetzt (12.12.2026): `getLiturgicalInfo(date, { diocese, delaySolemnity })`; ohne
  Angabe wie bisher aus `localStorage`, außerhalb des Browsers Vorgabe Fulda / keine Verlegung.
  Hinweis: `calculateRanks` liest Monat und Tag mit `getMonth()`/`getDate()` (Ortszeit) aus dem
  UTC-Datum; in Mitteleuropa unschädlich, westlich von UTC wäre es der Vortag (wie zuvor bei
  `getNextSunday`).
- **Verlegung von Hochfesten** (z. B. Bonifatius bei Zusammentreffen mit Pfingsten/Pfingstmontag;
  in `Kal` Spalten „Verlegung“ und `H-Datum`): heute in der App „vorerst nicht umgesetzt“ –
  gemeinsame Lösung für App und Direktorium.
- ✔ Behoben (11.12.2026): Taufe des Herrn. `date === baptism` verglich zwei Date-Objekte auf
  Identität und war nie wahr; dadurch Psalterwoche 1. Jetzt Vergleich über `getTime()` und
  Psalterwoche nach dem Abstand zu Weihnachten, gezählt ab dem Sonntag am oder nach dem 25.12.
  (wie Excel `WTab`): normalerweise 3, bei Weihnachten/Neujahr am Montag 2. Geprüft 2020–2040,
  mit und ohne Verlegung von Erscheinung.
- ✔ Behoben (11.12.2026): **Weihnachten an einem Sonntag** (2022, 2033, 2039 …).
  `christmasSunday = getNextSunday(24. Dezember)`, also der Sonntag am oder nach Weihnachten
  (wie Excel `WTab`/`lk()`). Neujahr ist dann `w-2-0` statt `w-1-0` (bisher fälschlich
  „Fest der Heiligen Familie“), 2.–7. Januar `w-2-…` mit Psalterwoche 2.
  Außerdem liest `getNextSunday` den Wochentag jetzt mit `getUTCDay()`.
  Geprüft: alle Tage 2020–2040 mit/ohne verlegte Erscheinung – Änderungen nur an den
  Januartagen dieser Jahre.
- Offen, wird gesondert bearbeitet (Dezember-Zweig, bisher schon so): Fällt Weihnachten auf
  einen Sonntag, ist der 25.12. `w-1-0` mit der Bezeichnung „Fest der Heiligen Familie“, und
  das Fest am Freitag, 30.12., wird nicht erkannt. Braucht eine umfassendere Ergänzung.
- ✔ Angepasst (11.12.2026, vom Entwickler): `getUseDateAndLast` im `BrevierDataProcessor`
  für die **verlegte Erscheinung** in diesen Jahren (Erscheinung am 8. Januar = `w-3-0`).

### 3.2 Auswahl der Feier – Gegenstück zu den `Res_`-Spalten

`getPrayerTexts` entscheidet bereits, welche Feier gilt:
`rank_date > rank_wt` → Heiligenfeier, `isCommemoration` → als nichtgebotener Gedenktag,
verdrängt am Sonntag → `obligOnSunday`, Maria am Samstag, `aroundPentecost`, Epiphanie …

Vorschlag: diese Entscheidung als **eigene, reine Funktion** herauslösen (etwa
`resolveCelebrations(date, diocese)`), die nur sagt *welche* Feiern an einem Tag in welcher Rolle
stehen (gilt / wahlweise / Kommemoration / verdrängt / verlegt) – ohne Texte zu laden.
`getPrayerTexts` und der neue `DirectoryDataProcessor` benutzen sie beide.

Was das Direktorium zusätzlich braucht und die App heute nicht ausgibt:
- verdrängte Feiern → Satz „Der Gedenktag des hl. … entfällt in diesem Jahr.“
- Vorabend: 1. Vesper / Vorabendmesse des folgenden Tages (`Kal_abends`, `Kj_Vorabend`, `HC_Vorabend`).

### 3.3 Kirchenjahr – ersetzt `Kj`

Die 397 Zeilen folgen wenigen Mustern, z. B.:
- Titel: `Vom Wochentag – {n}. Woche im Jahreskreis` (204×), `… der Osterzeit` (31×),
  `… der Fastenzeit` (30×), `{n}. Sonntag im Jahreskreis` (29×) …
- Offizium: `Psalt: {Psalterwoche} – Te Deum` an Sonntagen …
- Messe: Farbe + `Ms vom Tag` + Präfation nach Zeit (`OsterPräf`, `WeihnPräf` …)
- Vorabend: `abends: ggf. Vorabendmesse vom So – 1. Vp vom So – 1. Kp vom So`

Umsetzung: Regelfunktion je Jahreszeit + **Ausnahmetabelle** für die Tage mit wirklich eigenen
Angaben (Triduum, Aschermittwoch, Weihnachtsoktav, Tage vor/nach Erscheinung, Pfingstnovene …).
Ein Teil der Titel entsteht bereits in `writeOut()` (`swdWritten`).

### 3.4 Heiligenkalender – ersetzt `Kal`

**Aus Regeln** (Rang + vorhandene Calendar-Daten):
- Rangbezeichnung (`Ged`, `Fest`, `Hochfest`), Fettdruck/Formatierung des Titels
- Offizium-Zeile (Ged: „Psalt: … – Off vom Ged, BuM eig“; Fest: „Te Deum – Kl. Hore: Ant u. Ps vom Wt“;
  Hochfest: „Te Deum – Kl. Hore: eig Ant, ErgPs“ bzw. „Ps vom So der 1. Woche“ am Sonntag)
- Messe: Farbe (`farbe`), Gl/Cr nach Rang, „Ms vom Tag oder vom Hl“ bei nichtgebotenem Gedenktag
- „entfällt“-Satz mit Genitiv (`genitiv` in `Calendar.ts`)

**Zusätzliche Direktoriums-Daten** je Feier (nicht regelhaft):
- Titel mit Attributen („Bi, Kl“, „Apostelin der Apostel“), Kennzeichnung der Kalenderebene (FD/RK/GK)
- Messbuch-/Lektionar-Angaben (MB-Seite, Präfation, FSS), Stundenbuch-Fundstelle (`StB I 283`)
- Hinweistexte zur Feier (`Kal_Hinweise`, z. B. Dekret zu Maria Magdalena)

Diese Zusätze werden mit **derselben Schlüsselstruktur wie `Calendar.ts`**
(Diözese → Monat → Tag → Source) gepflegt, damit eine Feier überall gleich adressiert wird
und Neuerungen (neue Gedenktage, Rangänderungen) nur einmal eingetragen werden (→ E1).

### 3.5 Zusatzmodule

| Modul | Art | Quelle heute |
|---|---|---|
| Herz-Jesu-Freitag / Herz-Mariä-Samstag | Regel | `HerzJesu` |
| Maria, Mutter der Kirche | Regel | `MutterdKirche` |
| Gebetsanliegen, Monatshinweise | Regel + Daten | `Monat` |
| Bistumstermine, Weihen, Osternacht-Zeiten | Jahresdaten | `Bistum` |
| Mottos, Jubiläen | Jahresdaten / Regel | `Mottos`, `Jubiläen` |
| Lektionar-/Messbuch-Verweise | Daten (prüfen gegen App-Daten) | `Verweise`, `Perikopen`, `Commune`, `REv` |
| Fuldaer Stundenbuch-Eigentexte | Daten (prüfen gegen `Calendar.ts`) | `StB` |
| Totengedenken | Daten | `Verstorbene` |

### 3.6 Tagesmodell

Strukturierte Beschreibung eines Tages, unabhängig von der Ausgabe. Die Bausteine folgen der
Spaltenanordnung in Kombi (festgelegt 12.12.2026); sie werden einzeln, Schritt für Schritt
übersetzt:

| Baustein | Inhalt | Kombi | Steuerzeichen | Stand |
|---|---|---|---|---|
| `date`, `code`, `weekOfPsalter` | Datum, Kürzel (`swdCombined` = Excel `lk`), Psalterwoche | A–C | – | ✔ Schritt 1 |
| `notes` | Hinweise aus mehreren Quellen | F–M (P, Q) | `^h` Absatzformat | |
| `dayOfMonth` | Tag im Monat | R | `^#` Marginalie | ✔ Schritt 1 |
| `weekday` | Wochentag, fett | S, T | `^f…^n` | ✔ Schritt 1 |
| `header` | Titel | U | | ✔ Schritt 2 (Grundregeln) |
| `headerAdditions` | Titel-Zusätze aus mehreren Quellen | V–Y | | ✔ Schritt 3 |
| `office` | Angaben zum Stundengebet | Z | | ✔ Schritt 4 (Regeln; Ausnahmen offen) |
| `alternatives` | je Quelle n…, d…, mar…: die wählbare Feier („Oder hl. …“) | AA, AB | | ✔ Schritt 5 |
| `mass` | Messfeier, ggf. mit Ergänzungen | AD, AE | | ✔ Schritt 6 |
| `evening` | Angaben zum Abend | AF | | |
| (noch offen) | Nachbemerkungen, Anhang | AH | | |
| `deceased` | Verstorbene | AI | `^+k` Absatzformat | |

Kürzel: Generator und Daten verwenden nur die Schreibweise der App (`swdCombined`,
`aroundPentecost`, `aroundEpiphany`); die Excel-Schreibweise kommt nur im Vergleich vor
(`scripts/direktorium/lib/excelCodes.js`). Die Outlook-Klammern `^o+`, `^o-`, `^o>` entfallen
künftig: Den Betreff der ICS erzeugt der ICS-Renderer selbst.

Außerdem in Kombi: N „Vigil“ (Verweise; am Monatsersten der Monatsname mit `^m`),
O „Jahreszeit“; AC, AG „Trennung“ (`^p`).

Schritt 1 (12.12.2026): `src/components/directory/dayFrame.js` (`getDayFrame`,
`renderDayAndWeekday`), geprüft mit `npm run direktorium:check-day-frame`:
- Kürzel 2000–2060 an allen 22 281 Tagen gleich mit Excel `lk()`, nach Übersetzung der
  Schreibweise (`scripts/direktorium/lib/excelCodes.js`): Fastenzeit Excel `f` = App `q`;
  Pfingstmontag, Dreifaltigkeit, Fronleichnam, Herz Jesu, Herz Mariä Excel `o-8-1`, `o-9-0`,
  `o-9-4`, `o-9-5`, `o-9-6` = App Jahreskreis mit `aroundPentecost`; Weihnachtstage vor dem
  Sonntag nach Weihnachten Excel `a-4-…` = App `w-0-…`.
- Psalterwoche: gleich bis auf drei Fälle, in denen Excel `Psalt()` falsch bzw. belanglos ist:
  Aschermittwoch bis Samstag (Excel „0. Woche“, richtig 4), Taufe des Herrn (Excel 1, richtig
  3 bzw. 2), Pfingstsonntag (Excel Woche im Jahreskreis; Hochfest mit eigenen Psalmen).
- Tag und Wochentag 2025–2030 an allen Tagen gleich mit Kombi R–T.
- Referenz: `export-calendar-reference.ps1` → `reference/calendar.json` (lk, Woche, Psalt je Tag).

Schritt 2 (12.12.2026): `src/components/directory/header.js` mit den Daten
`data/churchYear.js` (Kj-Titel, die keiner Regel folgen) und `data/saints.js` (109 Titel der
Feiern ab dem gebotenen Gedenktag, Schlüssel `MM-TT`), geprüft mit
`npm run direktorium:check-header`:
- `getChurchYearHeader`: Titel aus dem Kirchenjahr nach Regeln (Sonntage, Wochentage je Zeit,
  Weihnachtszeit, „nach Erscheinung“, 29.–31.12. Oktavtage), sonst aus `churchYear`.
- `getHeader` (= Res_Titel): Welche Feier gilt, entscheiden dieselben Regeln wie im
  BrevierDataProcessor, herausgezogen nach `src/components/dataHandlers/CelebrationRules.js`
  (12.12.2026): `getCelebrationDates` (Verlegung von Hochfesten) und `classifyDay` (Zweige
  oblig, commemoration, optional, obligOnSunday, aroundPentecost, epiphany, alt). Das
  Tagesgerüst führt das Ergebnis als `frame.celebration`. Titel der Heiligenfeier bei
  `oblig` (auch verlegt), Erscheinung und Allerseelen am Sonntag, an Sonntagen mit `^a`;
  sonst der Titel aus dem Kirchenjahr. Der BrevierDataProcessor nutzt dieselben Funktionen,
  sein Verhalten ist unverändert (2000–2060 an allen Tagen dieselben Zweige).
- Ergebnis 2025–2030 gegen Kombi U: gleich bis auf die zurückgestellten Fälle
  Kommemoration („n. B. Komm …“ → `alternatives`), Priesterdonnerstag am 31.12.
  (→ `headerAdditions`), Bittmesse an den Bitttagen, Allg. Kirchweihsonntag, Fulda 29.07.
- Mutter der Kirche (61) und Herz Mariä (66) gelten als gebotene Gedenktage (Rang 2, wie
  `rank.aroundPentecost`; `rank_wt` und `rank_date` bleiben unverändert); `classifyDay` wählt den
  Zweig `aroundPentecost` nur bei `rankDate <= rankAroundPentecost`, sonst hat ein Fest oder Hochfest des Datums
  Vorrang (`oblig`; 2000–2060: 17 Tage, z. B. Bonifatius 2027-06-05, Johannes der Täufer
  2028-06-24). Titel am Pfingstmontag dann „^a Pfingstmontag – <Feier>“.
- Applikationspflicht `^a` (im Druck ein Kreuz, unmittelbar nach dem Wochentag): nicht mehr in
  den Daten, sondern nach Regel (`hasApplicationDuty` und `withApplicationMarker` in `header.js`;
  nur Direktorium, da sie die Messfeier betrifft, nicht das Stundengebet): alle Sonntage und die gebotenen Feiertage 1.1.,
  Erscheinung, Ostermontag, Christi Himmelfahrt, Pfingstmontag, Fronleichnam, 15.8., 1.11.,
  25.12., 26.12. 2025–2030 an allen Tagen gleich mit Kombi U.
Schritt 3 (12.12.2026): `src/components/directory/headerAdditions.js` (`getHeaderAdditions`,
`renderHeaderAdditions`), geprüft mit `npm run direktorium:check-header-additions`. Vier Quellen in
der Reihenfolge der Kombi-Spalten:
- V Kirchenjahr: `churchYear[…].headerAddition` (Weißer Sonntag, Weltgebetstag für geistliche
  Berufe, Bittsonntag, Pfingstnovene, Volkstrauertag, Psalterhinweis am Montag nach Christkönig).
- W Gebetstage um den ersten Freitag im Monat (Blatt HerzJesu): `aroundFirstFriday` aus
  LitCalendar, als Wochentag: 4 Priesterdonnerstag (ggf. im Vormonat), 5 Herz-Jesu-Freitag,
  6 Herz-Mariä-Samstag (HerzJesu!C −1/0/1). Gleich mit HerzJesu!C an allen Tagen 2003 bis Oktober 2056 (Ende der
  Tabelle).
- X Stellung im Monat (Blatt Monat): `data/monthDays.js`, Schlüssel in den Datumsformaten
  `ordinal` (`M-N-W`) und `ordinalLast` (`M-LN-W`) aus LitCalendar (ersetzt `WTMonat`).
- Y Datum (Kal_Titel_Zusatz): `saints[…].headerAddition`; dazu das Bonifatiusfest in Fulda nach
  der Regel aus Blatt Bistum (Sonntag ab 2.6.; an Pfingsten der Pfingstmontag; Dreifaltigkeit
  vor dem 4.6. eine Woche später).
  Die Einträge in `^z … ^0z` (vom Vorgänger übernommen, von den Makros ohnehin gelöscht)
  sind nicht übernommen; sie bleiben nur in der Excel-Mappe.
Ergebnis 2025–2030: an allen Tagen gleich mit Kombi V–Y. Excel druckt am 31.12.2026 den
Priesterdonnerstag doppelt (in Res_Titel vor der Kommemoration und noch einmal aus W); der
Generator setzt ihn einmal, nach dem Titel und vor der Kommemoration.

Schritt 4 (12.12.2026): `src/components/directory/office.js` (`getOffice`), geprüft mit
`npm run direktorium:check-office`. Auswahl wie beim Titel (`getCelebratedSaint` in `header.js`):
Feier des Heiligenkalenders → `saints[…].office` bzw. Regel nach Rang; sonst
`churchYear[…].office` bzw. Regel des Kirchenjahres.
- Regeln Kirchenjahr: Sonntage „Psalt: X. Woche – Te Deum“ (Fastenzeit ohne Te Deum; 3./4. Advent
  am 17./24.12. mit Off vom Tag); 24.12. „Off eig (24. Dez.)“; Osteroktav „Off eig – Te Deum“;
  29.–31.12. „Off eig – Te Deum – Kl. Hore vom Wt“; Wochentage ab 7.1. „Off vom 7. Jan., Inv von Ersch“.
- Regeln Heiligenkalender: Fest „Te Deum – Kl. Hore: Ant u. Ps vom Wt“ (Osterzeit mit Hinweis);
  Fest des Herrn und Hochfest mit eigenen Antiphonen, Psalmen vom Wt bzw. ErgPs, am Sonntag vom
  So der 1. Woche.
- Gebotene Gedenktage (`memorialOffice`): „Off vom Ged“, Zusatz aus `calendar.json` (Inv =
  eigene Invitatoriumsantiphon; LuV = `farbe` …LuV… oder eigene Antiphonen in Laudes und
  Vesper; sonst BuM = eigene Antiphonen zu Benedictus und Magnificat), `officeDetail` in
  `saints` nur, wo das nicht passt (Irenäus: „Ben eig“, weil am 28.6. immer die Erste Vesper
  von Petrus und Paulus gebetet wird). Ort im Druck (`getOfficeParts`):
  an der Messzeile (`withMass`), wenn sie kurz ist („Ms vom Hl“, auch „, OsterPräf“); in
  eigener Zeile zwischen Himmelfahrt und Pfingsten (Messzeile mit „Oster- od. HifPräf“ ist
  lang) und zusammen mit dem Psalter-Hinweis („Psalt: I. Woche – Off vom Ged, BuM eig“).
  Die Entscheidung trifft endgültig der Baustein `mass` (Länge der Messzeile).
- Hinweis „Psalt: X. Woche“ (`hasPsalterHint`, Benutzer 12.12.2026): am ersten Tag der Woche,
  der wenigstens in einer Hore Psalmen vom Wochentag hat (`hasWeekdayPsalms`); nicht:
  Hochfeste, Feste des Herrn am Sonntag, Osteroktav mit Weißem Sonntag, Allerseelen an einem
  Wochentag (am Sonntag: Offizium vom Sonntag). Immer: Aschermittwoch (IV. Woche), 26.12. und
  2.1. (erster Tag nach Weihnachten bzw. Neujahr, auch am Sonntag). Damit entfallen die
  Einträge im Titel bei o-2-1 (Kj) und j-34-1 (Kj_Titel_Zusatz); bei Verlegung der Verkündigung
  auf o-2-1 rückt der Hinweis von selbst auf o-2-2.
- Te Deum: `hasTeDeum` in `CelebrationRules.js` bildet die Regel aus `ordinarium.js` nach (ohne
  die Teile, die von der Wahl des Nutzers abhängen); `ordinarium.js` bleibt maßgeblich für die
  App (Benutzer 12.12.2026: Bedingung `selectedSource === 'oblig'` erst klären). Die Prüfung
  vergleicht die Angaben im Generator mit der Regel: 2025–2030 ohne Abweichung.
- Geschützte Leerzeichen (°), ^- und ^_ steuern den Zeilenumbruch in Word und werden übernommen.
  Wo Excel dieselbe Wendung uneinheitlich schreibt („Te Deum“/„Te°Deum“, „eig Ant“/„eig°Ant“),
  setzt der Generator durchgehend °; die Prüfung meldet nur fehlende °.
- Daten: `office` als Text mit Platzhaltern (`{rule}`, `{psalt}`, `{psaltRoman}`, `{week}`,
  `{psSunday}`) oder als Objekt `{ weekday, sunday }` bzw. `{ I, II }` (Jahr des Lektionars zum
  StB) bzw. `{ afterSolemnity, default }`: Ist der Vortag der 1. bzw. 6. Januar, entfällt die
  Erste Vesper, und der Verweis auf die Seite im StB, der sonst bei der Ersten Vesper steht,
  kommt zum Tag (2. So nach Weihnachten am 2.1.: „Off: StB I 249ff“, Taufe des Herrn am 7.1.:
  „Off: StB I 327“); `officeTransferred` für verlegte Hochfeste.
- Psalterwoche immer mit römischer Ziffer („Ps vom So der I. Woche“; Benutzer 12.12.2026).
- Ergebnis 2025–2030: alle Tage gleich bis auf zusätzliche ° und bekannte Excel-Fehler
  (`KNOWN_EXCEL` in `check-office.js`: fehlende bzw. überzählige Psalter-Hinweise). Offen:
  Kirchweihe am 5.11. und Kirchweihsonntag. Kolbe am 17.8.: „Off vom Ged“ an der Messzeile
  (in Excel inzwischen korrigiert).

Schritt 5 (12.12.2026): `src/components/directory/alternatives.js` (`getAlternatives`,
`getVotiveAfterMass`), Daten `data/optionalMemorials.js` (aus den Formeln von Kal P/Q erzeugt) und
`data/references.js` (Verweise Dir_Komm, Dir_Votiv, Dir_PDF, LStB_Chant), geprüft mit
`npm run direktorium:check-alternatives`. Spalte AB (Monat_Titel_Ergänzung) ist 2025–2030 leer.
- Welche Angabe aus dem Kalender gilt (`alternativesKind`, Excel: Kj_Rang): Sonntage, rank_wt ab 3,
  Pfingstmontag, Herz Mariä (Excel H/F/G) keine; Wochentage der Fastenzeit (rank_wt 2, Excel Q) die
  Kommemoration; sonst die nichtgebotenen Gedenktage. Verlegtes Hochfest: keine.
- Votivmessen an Priesterdonnerstag, Herz-Jesu-Freitag, Herz-Mariä-Samstag (Blatt HerzJesu) nach
  `votiveMassPermission` (Hinweis Dir_Votiv): nicht ab rank_wt 2, an Festen und Hochfesten,
  Pfingstmontag, Herz Mariä; „ggf.“ an gebotenen Gedenktagen und an Wochentagen in Advent,
  Weihnachts- und Osterzeit; sonst ohne Zusatz. Nicht am 7.10. (Herz-Mariä-Samstag). An gebotenen
  Gedenktagen nach der Messzeile (`getVotiveAfterMass`), sonst bei den Alternativen.
- Ausnahmen (`firstFridayExemption`): Priesterdonnerstag in der Feier des Gründonnerstags enthalten;
  Herz-Jesu-Freitag in der Feier des Karfreitags bzw. des Herz-Jesu-Festes; Herz-Mariä-Samstag:
  „Wegen des Mariengedenktages erübrigt sich die Wahl der Votivmesse“ am Gedenktag des Unbefleckten
  Herzens Mariä (nicht wenn am 5.6. von Bonifatius verdrängt) und am 7.10.
- Hinweis dazu (SC_Hinweise, Spalte L, `firstFridayNote`): „Die Votivmesse ist erlaubt / nur bedingt
  erlaubt (Dir_Votiv) / nicht erlaubt“ bzw. die Ausnahme; am 5.11. an einem Do/Fr/Sa „Wo nicht das
  Hochfest der Kirchweihe begangen wird, ist die Votivmesse erlaubt“ (wie im Druck 2027); Thema und Intention des Priesterdonnerstags
  (PrDo_Leitwort, PrDo_Intention) sind Jahresdaten für den Baustein notes.
- „Oder Bittmesse“ und „Maria am Samstag“ sind Alternativen; in Excel standen sie am Anfang der
  Messzeile.
  - Bittmesse (Messe in besonderen Anliegen, wie die Votivmessen um den ersten Freitag): von einer
    Feier ab gebotenem Gedenktag ausgeschlossen; am gebotenen Gedenktag bei besonderer pastoraler
    Dringlichkeit „Oder ggf. Bittmesse“ nach der Messzeile (Präzisierung gegenüber Excel). Eigene
    Zeile, wenn auch ein Gedenktag wählbar ist, sonst „Ms vom Tag oder vom Bitttag“.
  - Maria am Samstag: Samstag im Jahreskreis ohne Feier ab rank_date 2 und ohne wählbare
    Marienfeier des Datums (`CelebrationRules`: `classifyDay` → `marianSaturday` mit
    `hasMarianMemorial`, farbe m; gilt auch für die App). Auch am Samstag vor Dreifaltigkeit
    (Excel führte die Tage nach Pfingsten als o-8/o-9 und ließ ihn aus; Benutzer 13.12.2026).
- Votivmesse „Maria, Mutter der Kirche“ (Blatt MutterdKirche): Dienstag bis Samstag nach
  Pfingstmontag, nicht an gebotenen Gedenktagen und höher, nicht am 24.5.; „ggf.“, wenn ein
  nichtgebotener Gedenktag wählbar ist.
- `{Ms_…}`: Angaben zur Messe aus dem Blatt Anhang (Baustein mass); die Prüfung lässt dort
  beliebigen Text zu. ^z-Einträge weggelassen (auch Korbinian, 20.11.).
- Ergebnis 2025–2030: gleich bis auf Fehler in Excel (Blatt HerzJesu F: 1.7. ohne Gedenktag mit „G“,
  1./2.12.2028 schon dem Advent zugeordnet; richtig ohne Zusatz) und die Sonderfälle am 5.11.

Schritt 6 (12./13.12.2026): `src/components/directory/mass.js` (`getMassLine`, `getMassAddition`,
`massColor`), Daten `data/masses.js` (aus Kj_Messe und Kal Messe/Messe_ohnePräf/Messe_mitPräf
erzeugt, kompakt: Wochentage im Jahreskreis nur mit den Seitenangaben ab „Tg°“ in `weekdayChoices`,
gleichlautende Texte der Osteroktav als Konstante), Texte einzelner Tage in `data/references.js`
(Gründonnerstag, Karfreitag, Osternacht und Ostertag, Pfingstmontag, Weihnachten, Chrisammesse;
Leseordnung nach dem Lesejahr A/B/C), Messe-Ergänzungen des Monats in `data/monthDays.js`
(massAddition), Bistumstermine in `data/dioceseDates.js` (Chrisammesse; Bonifatiusfest und
Priestertag folgen). Prüfung: `npm run direktorium:check-mass`.
- Auswahl wie beim Titel: Feier des Datums (bei Verlegung des ursprünglichen Datums) → deren Messe;
  Wochentage im Advent und in der Osterzeit mit wählbarem Gedenktag → Messe vom Tag mit „oder vom
  Hl“ (Messe_ohnePräf) und Zusatz (Messe_mitPräf); Fastenzeit „Ms eig, FastPräf“, mit Kommemoration
  ergänzt um „Tg vom Tag oder vom/von der/von einem der Hl(l)“; Weihnachtszeit im Januar → „Ms vom
  3. Jan. (Tg vor Ersch)“ usw.; sonst Kirchenjahr.
- Farbe am Anfang der Messzeile (`massColor`, statt des Bezugs von Kj auf Kal):
  - Feier des Datums mit eigener Messzeile: r, wenn farbe (calendar.json, oblig) mit r beginnt,
    sonst w (auch Marienfeiern; Blau gilt im Direktorium nicht). Doppelangaben (w/r, r/w, v/s)
    bleiben in den Daten. Verweise (Laudes.referenz, z. B. Fulda 5.6. → AAA-6-5-oblig) werden wie in
    der App aufgelöst.
  - sonst Farbe der Zeit, in Klammern, wenn bei den Alternativen eine andere Farbe wählbar ist
    (Advent mit wählbarem Gedenktag „(v)“, Osterzeit mit rotem Gedenktag oder am Bitttag „(w)“);
    im Jahreskreis „(g)“ an Werktagen (Messe nach Wahl), „g“ an Sonntagen.
- Regeln statt Daten: Wochentage im Advent, in der Fasten-, Oster- und Jahreskreiszeit, Sonntage im
  Jahreskreis (Gebetswoche für die Einheit 18.–25.1.) und in der Osterzeit, Votivmessen in der
  Messzeile („oder ggf. Votivmesse“ nach „Ms vom Tag“, am Herz-Jesu-Freitag nach der Präfation),
  Präfation der Osterzeit an gebotenen Gedenktagen (nach Himmelfahrt immer „Oster- oder HifPräf“,
  auch an den Bitttagen), Chrisammesse (Tag aus `dioceseDates`, eigentlicher Platz Gründonnerstag).
- 2. Vesper (Benutzer 13.12.2026): Folgen zwei Hochfeste aufeinander (bzw. ein Sonntag im Advent,
  in der Fasten- oder Osterzeit und ein Hochfest), steht beim ersten „2. Vp vom So“ bzw. „2. Vp vom
  H“ – nur dann könnte unklar sein, ob die 1. Vesper des folgenden Hochfestes zu feiern ist. Z. B.
  Fronleichnam/Herz-Jesu-Fest und 5.6./24.6./29.6. Nicht vor Gründonnerstag, Karfreitag, Ostern,
  Weihnachten und nicht innerhalb der Osteroktav. Wo die Daten die 2. Vesper schon nennen
  (Weißer Sonntag, Himmelfahrt, Pfingsten, Dreifaltigkeit, Fronleichnam, Herz Jesu, Hl. Familie),
  wird sie nicht wiederholt. Ob diese festen Angaben entfallen können, prüft der Benutzer noch.
- „Oder Bittmesse“ und „Maria am Samstag“ standen in Excel behelfsweise am Anfang der Messzeile;
  sie sind Alternativen (Schritt 5).
- „ – Off vom Ged“ und die Votivmesse nach der Messzeile kommen aus office.js bzw. alternatives.js.
- Sonderfälle (`localCelebrations.js`, Feld `mass`): Kirchweihe, Stadtpatrone Fulda, Kirchweihe
  des Domes (14.8. am Sonntag).
- Erwogen (Benutzer 13.12.2026): `calendarMasses` durch Bausteine ersetzen (Messe vom/von der/von
  den Hl(l), eig Ev, besondere Fürbitten, n.B. Hg I, Einschub, Präf, FSS); Gl bei rank > 2, Cr bei
  rank 5 und an jedem Sonntag. Gleichbleibende Bausteine als Listen von Daten (z. B. canonI:
  01-21, 02-05, …; canonInsertion: 01-06, 06-24, …); form, preface und benediction (FSS) beim Tag.
- Offen: Kasten mit Messbuch und Lektionar (Blatt Anhang, {Ms_MM_DD}, mit Perikopen und Hinweisen
  zur Korrektur des Messbuchs), nächster Schritt.
- Ergebnis 2025–2030: alle Tage gleich bis auf Fehler in Excel, die inzwischen in der Mappe
  korrigiert sind (Mo–Mi der 7. Osterwoche „OsterPräf“; Philipp Neri am Bitttag 26.5.2025 ohne
  Präfation; 17.8. Kolbe ohne „Off vom Ged“) und 22.11.2027. Schreibversehen in Kj (Leerzeichen
  vor ^0w, fehlender Doppelpunkt nach „z.B.“) gleicht die Prüfung aus.

Schritt 7 (13.12.2026): Kasten mit Messbuch, Lektionar und Perikopen –
`src/components/directory/missalBox.js` (`missalBox`), Daten `data/missalBoxes.js` (74 Kästen, aus den
Blättern Anhang und Perikopen erzeugt). Der Platzhalter {Ms_MM_TT…} in Messzeile und Alternativen wird
in `resolveReferences` aufgelöst.
- Kasten (Anhang J): Rahmen (K: ^be, ^bf, ^bs, ^l^oe) und in ^w…^0w Messbuch (L), „^bs“, Lektionar (N),
  „^l“, Perikopen.
- Perikopen (Blatt Perikopen): im Druck ^o1 je Zeile Bezeichnung, Bibelstelle, Band, Seite, Neuausgabe
  (Spalte H); in der ICS ^o2 als Liste, Seiten und „Neuausgabe:“ dahinter (Spalte I).
- Varianten: { j, other } nach dem Lektionarband: j = Wochen 1–17 im Jahreskreis (Band V; Excel:
  Kj_Rang „j“, Wochen 18–34 „k“ = Band VI), other = sonst; auch für die Bibelstelle selbst (Eugen
  von Mazenod). Bei Petrus Julianus Eymard (2.8.) prüfte Excel dasselbe über woche()=17;
  { A, B, C } nach dem Lesejahr (Kirchweihe des Domes, Allg. Kirchweihe; Allerseelen über ML_Aseel).
- Ergebnis 2025–2030: Messe und Alternativen ohne offene Platzhalter gleich mit Excel. Der Einzug am
  Anfang der ICS-Liste („        “) steht in Excel nicht einheitlich; die Prüfung gleicht ihn aus.
  1.12. (Charles de Foucauld): nur die ICS-Fassung weicht ab (Excel „Neuausgabe: ᴺ418/332/––“, aus
  den Daten „ᴺ418/332/–/147“).
- Vereinfachungen für die Pflege-Mappe (Benutzer 13.12.2026, später):
  - label ohne Steuerzeichen (^0v^t): Kleindruck und Tabulator per Darstellungsregel; Tabulator
    oder Leerzeichen je nachdem, ob label den Tabstopp schon überschreibt.
  - ref als schlichte Bibelstelle; Kleindruck der Verszahlen (^v…^0v) per Formatter für Druck und
    App (vgl. BibleRefFormatter), in der ICS ohnehin nicht.
  - Einsatz der Rahmen-Varianten (frame: ^be, ^bf, ^bs, ^l^oe) genauer untersuchen.
  - Ziel: einfacher Aufbau der Excel-Tabelle zur Datenpflege (das Blatt Anhang ist auf
    TEXTVERKETTEN in Spalte J zugeschnitten).
- Noch nicht umgesetzt: Kapitel XI (Anhang) des gedruckten Direktoriums mit den Hinweisen zur
  Korrektur des Messbuchs (Anhang Q).

Schritt 8 (13.12.2026): Abend – `src/components/directory/evening.js` (`getEvening`), Daten
`data/evenings.js`; im Tageseintrag `evening` nach allen Feiern. Prüfung:
`npm run direktorium:check-evening` (Kombi AF = Kal_abends).
- Abend des Tages selbst (`calendarEvenings`): an Hochfesten des Kalenders „2. Vp vom H – 2. Kp
  vom So“; am Samstag 1.1., 6.1., 15.8., 1.11. „Abendmessen vom H“; Feste des Herrn (2.2., 6.8.,
  14.9., 9.11.) am Samstag „Abendmessen vom F“, am Sonntag „2. Vp vom F“; Allerseelen eigene
  Angaben. Folgt auf das Hochfest ein Tag mindestens gleichen Ranges (z. B. 8.12. vor einem
  Adventssonntag), steht dessen Vorabend, beim Sonntag mit „So!“.
- Vorabend des folgenden Tages: Hochfeste und Feste des Herrn aus dem Kalender (`calendarEves`,
  Excel HC_Vorabend), Tage des Kirchenjahres (`churchYearEves`, Excel Kj_Vorabend), sonst die
  Sonntage nach Regel (`sundayEve`): Farbe nach der Zeit, v/ros am 3. Advent und 4. Fastensonntag,
  r am Palmsonntag; kein Vorabend vor dem 1. Advent, Ostern und Pfingsten. Kein Vorabend an
  Hochfesten und Sonntagen höheren Ranges (z. B. Fastensonntag vor dem verlegten Hochfest des hl.
  Josef), außer in der Osteroktav (Weißer Sonntag) und vor Weihnachten (4. Advent am 24.12.).
- Dazu 17.–23.12. die O-Antiphon zum Magnificat; am Montag 20.11. (wenn der 19.11. ein Sonntag ist)
  die Feier der hl. Elisabeth als Möglichkeit („Oder ggf.“).
- Vorabend der Sonderfälle (`localCelebrations.eve`: label, text): nach dem gewöhnlichen Vorabend
  mit „^p^l“ und Überschrift (Excel beim Vorabend der Stadtpatrone „^p^p^t“, jetzt einheitlich); am
  Samstag vor dem Kirchweihsonntag nur die Ergänzung „bzw. vom folg H“ (in Excel fehlend, die
  Prüfung zählt sie als „präziser als Excel“). Der Vorabend der Dom-Kirchweihe steht in
  `calendarEves['08-14']`, weil er auch an Wochentagen gedruckt wird.
- Ergebnis 2025–2030: an allen Tagen gleich mit Excel. Excel-Fehler: der Vorabend des Festes der
  Heiligen Familie („Vorabendmesse vom F^o+Bistum!L8 – 1. Kp vom So“, der Bezug fehlt); neu:
  „Vorabendmesse vom F – 1. Vp vom folg F – 1. Kp vom So“.
- Vigilmessen (in Excel ^z, z. B. vor 24.6., 29.6., 15.8.) sind noch nicht ausgearbeitet; sie
  kommen nach dem Muster der Sonderfälle als zusätzlicher Eintrag am Vortag (Hinweise und Liturgie).
- Überschrift vor dem Vorabend eines Sonderfalls: ^p^p^t (Leerzeile, Überschrift am Einzug; in
  allen Ausgaben sicher; ^p^l ist im Druck gleichwertig).
- Für die Feinarbeit vorgemerkt (Benutzer 13.12.2026):
  - „Vorabendmesse vom folg F/H“ und „1. Vp vom folg F/H“: „folg“ regelmäßig setzen (fehlt teils).
  - Unterschiede der Ausgaben: Hat die Messzeile des folgenden So/F/H eine Seitenangabe zum
    Messbuch, steht sie in der ICS schon bei der Vorabendmesse (^o+ … ^0o+), im Druck nicht
    (dort ist der folgende Tag mit einem Blick zu sehen).
  - Regeln für den Fettdruck der Angaben zur Vorabendmesse, 1./2. Vp und 1./2. Kp.

Schritt 9 (13.12.2026, in Arbeit): Hinweise – `src/components/directory/notes.js` (`getNotes`,
`notesHeading`, `renderNotes`); im Tageseintrag `notes` vor dem Tag. Prüfung:
`npm run direktorium:check-notes` (Kombi F–M je Quelle, P Überschrift).
- Daten (Benutzer 13.12.2026): Hinweise stehen durchgehend in Arrays, je Hinweis ein Eintrag
  (auch ein einzelner Hinweis als Array mit einem Eintrag); jede Funktion liefert ein Array, die
  Arrays der Quellen werden je Tag aneinandergefügt. Text bleiben nur Bausteine, aus denen der
  Code einen Hinweis zusammensetzt (z. B. `CY.SACRED_HEART` nach „Morgen ist der N.“). ^h
  innerhalb eines Hinweises trennt Absätze ohne Nummer (Aufzählungen „–°…“) und bleibt so.
  `{ text, only: 'ics' }` = nur ICS, `{ raw }` = Steuertext ohne Nummer (^!…FV Fz_Lekt^0!,
  ICS-Block ^o2). Excel 12.2. (Gregor II., „entfällt“) hatte ein doppeltes ^h, entfernt.
- Ausgabe: `renderNotes(notes, 'print' | 'ics')` nummeriert selbst, ^s/^ö (Sequenzfelder der
  Word-Makros) entfallen: ein Hinweis „^fHinweis:^n°Text“ (ICS: Zeilenwechsel nach „Hinweis:“),
  mehrere „^fHinweise:^n^h“ und „1.^t“ (ICS „1. “) vor jedem Hinweis – wie bisher die Makros
  (dotm: „£s“ → „¥s.£t“, Outlook „¥s. “). Hinweise nur für die ICS zählen im Druck nicht.
  Die Prüfung vergleicht weiter in der Form von Excel (`excelNotesMarkup` in
  scripts/direktorium/lib/excelText.js), die Überschrift nach Ein-/Mehrzahl.
- 31.12.: der eigene Hinweis zum Priesterdonnerstag (Behelf in Excel, das den Januar des
  Folgejahres nicht kennt) entfällt; die Regel (aroundFirstFriday) erkennt den 31.12. selbst.
- Vorgemerkt: Aufgaben der Word-Makros, die sich besser bei der Ausgabe erledigen lassen (z. B.
  Nummerierung statt Sequenzfeldern), dort herausnehmen; Makros später anpassen.
- Bisheriges Verfahren in Excel/Word (zur Erklärung der Excel-Exporte): Jeder Hinweis beginnt mit ^s (Sequenzfeld für die Nummerierung, ^ö setzt sie am
  Anfang eines Eintrags auf 1 zurück) und endet mit ^h. Überschrift (Excel: Funktion Hinweis): ein
  Hinweis „Hinweis:“ in derselben Zeile (das ^s-Feld entfällt), mehrere „Hinweise:“ in eigener
  Zeile; ^os+ (nur ICS) und ^os- (nur Druck) zählen nur in ihrer Ausgabe, bei verschiedener Zahl
  je eine Überschrift in ^o- bzw. ^o+. 2025–2030 gleich mit Kombi P.
- Umgesetzt:
  - H „Die Liturgie (bei Allerseelen: Messfeier) zum N. Sonntag im Jkr. entfällt“ nach Regel:
    Sonntag im Jahreskreis, verdrängt von einer Feier des Kalenders oder von Dreifaltigkeit.
    Herz Mariä mit einem Fest oder Hochfest: „Der Ged des Unbefleckten Herzens Mariä entfällt …“
    (Excel nur in einer Woche, s. offene Frage).
  - I „… entfällt in diesem Jahr“: Texte aus Kal AC in `data/cancellations.js` (231 Daten; Fassung
    `lent` mit „Kommemoration“; `withNotes`: die Hinweise zum Datum bleiben). Regel: die Feier
    des Datums wird nicht gefeiert und nicht als Möglichkeit angeboten; Hochfeste werden verlegt;
    an Pfingstmontag und Herz Mariä wird ein gebotener Gedenktag nichtgeboten, entfällt also nicht.
  - J Hinweise zum Datum: Texte aus Kal AD/AF und den Verweise-Blöcken (_02_02_Hinw,
    Hinw_Allerseelen, Weihn_Hinw, Hl_Fam_Hinw usw.) in `data/saintNotes.js` (72 Daten; Formeln als
    Funktionen: Jahreszahlen wie „der 60. Welttag des Friedens“, Wochentag-Bedingungen, Datum des
    Welttags der Senioren, Beginn der Wochentage im Jahreskreis; Thema der Gebetswoche für die
    Einheit der Christen aus `data/yearData.js`). Die Nummer des Sonntags in „Die Vorabendmesse zum
    N. Sonntag im Jkr. kann morgen nicht gefeiert werden“ (Feste am Samstag) wird berechnet (in
    Excel fest eingetragen). Nach Regeln in `notes.js`:
    - Verlegte Hochfeste (19.3., 25.3., 5.6., 24.6., 29.6., 8.12.): am ursprünglichen Datum
      „Das Hochfest … wird in diesem Jahr auf den … verlegt“ (Datum berechnet), die Hinweise zur
      Feier am Tag der Feier; bei Vorverlegung des hl. Josef bzw. Verlegung der Verkündigung nach
      Ostern dort zusätzlich der Hinweis darauf.
    - „Wegen des Hochfestes entfällt morgen die Verpflichtung zum Freitagsopfer“ an jedem Hochfest
      des Heiligenkalenders am Freitag (in Excel je Datum eingetragen).
    - Märtyrer-Gedenktage in der Osterzeit (MärtOst) an den Gedenktagen der Liste aus Kal AD an
      Wochentagen der 2. bis 5. Osterwoche; im Druck vorerst nach der Excel-Regel (s. unten).
    - Bonifatiusfest (Tag nach Bistum-Regel, am Dreifaltigkeitssonntag mit dem Satz zur
      „Sollemnitas externa“) und Tag der Priester und Diakone (Mittwoch nach dem Bonifatiusfest,
      Abweichungen und Beginn am Vorabend in `data/yearData.js`, 2025: 3./4.6.).
    - Sonderfälle (`localCelebrations.js`): Hinweise an Wochentagen in J, am Sonntag an der Stelle
      von F (Excel: Kj_Hinweise).
    - Wie in Excel entfallen die Hinweise zum Datum, wenn ein „entfällt“ (I) ansteht; bei
      `withNotes` stehen sie davor bzw. danach. Nicht unterdrückt werden die Hinweise zu einem
      hierher verlegten Hochfest und das Freitagsopfer (Excel 5.4.2027: Hinweis auf die verlegte
      Verkündigung fehlte).
  - F Hinweise zum Kirchenjahr (Kj I und die Verweise-Blöcke Hinw_Ascherm, Hinw_Karwoche,
    Chrisam_Hinw, Hinw_Gründ, Hinw_Karfr, Hinw_ONacht, Hinw_WeißerSo, Hinw_PfMo, Hinw_PfDi,
    Messe_Jkr): Texte in `data/churchYearNotes.js` (Verweise wieder als Platzhalter, ^z-Passagen
    entfernt), die Regeln in `notes.js` (`churchYearNotes`), u. a.:
    - nach Kürzel bzw. churchYearKey (Aschermittwoch, Fastensonntage, Karwoche, Ostern,
      Himmelfahrt, Pfingstmontag, Fronleichnam, Herz Jesu, Herz Mariä, 33./34. Sonntag im Jkr.);
    - Freitag in der Weihnachtsoktav (26.–31.12.); Taufgedächtnis am 2. Sonntag nach Weihnachten,
      sonst an Taufe des Herrn, und an Dreifaltigkeit; Votivmesse für die Einheit der Christen an
      einem Sonntag vom 19. bis 25.1.; Blasiussegen (Samstag vor dem 1.–3.2., Samstag 5./6.2.);
    - 3.–5. Fastensonntag (Benutzer 13.12.2026): im Lesejahr B und C am Sonntag der Hinweis auf
      die Lesungen vom Lesejahr A; wer sie am Sonntag nicht nimmt, kann sie an einem Tag der Woche
      nehmen (ohne die 2. Lesung) – Hinweis am Montag, ist dort ein Fest oder Hochfest, am
      Dienstag; „(außer am …)“ für die Tage der Woche mit einem Fest oder Hochfest (eigene
      Lesungen). In Excel nur für Josef und Verkündigung umgesetzt. In der 5. Woche dazu immer die
      Hymnen der Karwoche;
    - Chrisammesse am Termin aus `data/yearData.js` (ohne Eintrag Dienstag; am Gründonnerstag mit
      dem Satz zur Konzelebration); Dauer der Dunkelheit in der Osternacht und Leitwort des
      Weltgebetstags für geistliche Berufe aus den Jahresdaten;
    - Messformulare der Osterzeit am Montag nach dem Weißen Sonntag, am Dienstag, wenn am Montag
      ein Fest oder Hochfest ist;
    - Votivmesse „Maria, Mutter der Kirche“ (Benutzer 13.12.2026): In Deutschland wird am
      Pfingstmontag in der Messe nur der Pfingstmontag gefeiert; der gesamtkirchliche gebotene
      Gedenktag kann in der Woche danach mit der Votivmesse nachgeholt werden (nur Messe, kein
      Offizium). Ausgeschlossen an Festen und Hochfesten (und am 24.5.); an gebotenen Gedenktagen
      „ggf.“ (nach der Messzeile, wie Herz-Jesu-Freitag oder Bittmesse); sonst frei, auch an
      nichtgebotenen Gedenktagen. `motherOfChurchPermission` (alternatives.js) ersetzt die
      Tageswerte im Blatt MutterdKirche. Die Tage stehen in zwei Hinweisen: am Pfingstmontag „Das
      bietet sich in diesem Jahr für … (ggf. auch für …) an.“, am Dienstag „Am … (ggf. auch am
      …) kann in unserem Bistum …“. Die Prüfskripte zählen diese Tage als „neue Regel“;
    - „Die Vorabendmesse zum Hochfest … kann morgen nicht gefeiert werden“ am Sonntag im Advent,
      in der Fasten- oder Osterzeit, wenn am Montag ein Hochfest ist (Josef, Verkündigung,
      Empfängnis Mariens); „Die Vigilmesse zum Hochfest … kann in diesem Jahr nicht gefeiert
      werden“ an Fronleichnam und Herz Jesu vor dem 24.6. bzw. 29.6.; „Wegen der Gleichrangigkeit
      …“ an Herz Mariä mit einem gebotenen Gedenktag.
    Die Hinweise zum Fest der Hl. Familie (Hl_Fam_Hinw) sind jetzt `holyFamilyNotes` in
    saintNotes.js (am Sonntag in F, am 30.12. in J).
  - G Hinweise nach der Stellung im Monat (Blatt Monat): `data/monthNotes.js`, Schlüssel wie
    monthDays.js (ordinal, ordinalLast) und „erster Wochentag an oder nach MM-TT“ (Portiunkula,
    Sommeranfang); Jahreszahlen berechnet, Mottos (Weltgebetstag der Frauen, Jahr der
    christlich-jüdischen Zusammenarbeit) aus den Jahresdaten.
  - L Gebetstage um den ersten Freitag (firstFridayNote) mit Thema und Intention des
    Priesterdonnerstags aus `data/yearData.js` (Jahresdaten, aus den Exporten 2025–2027).
- Ergebnis 2025–2030: F, G, H, I, J, L gleich mit Excel bis auf bekannte Excel-Fehler (F 9.11.2025:
  Kirchweihsonntag fehlt wegen Kj!I377) und Fälle, in denen die Regel genauer ist (F 31.12.2027
  Freitag in der Weihnachtsoktav; 7.1.2029 Taufgedächtnis an Taufe des Herrn; 26.3.2030 „(außer
  am 25. März)“) oder einer neuen Regel folgen (Mutter der Kirche, Herz Mariä).
  F am 1. Adventssonntag und an Pfingsten: Blöcke nur für die ICS (oplus_Advent mit dem Kasten zur
  Adventszeit, oplus_Pfingsten) – folgen mit der ICS-Ausgabe. Offen in J: die
  Hinweise zu den Hochfesten mit Vigil (24.6., 29.6., 15.8.; Excel oplus_Joh/PP/Mar, am Tag nur in
  der ICS, im Druck beim Vorabend) – folgen mit den Vigilfeiern.
- Hinweise in den drei Ausgaben (Benutzer 13.12.2026): Im Druck stehen sie am Ende eines
  Tageseintrags vor dem folgenden Tag, deshalb „Morgen …“, „Am morgigen …“. In App und ICS stehen
  sie im Eintrag des Tages selbst, zwischen Liturgie und Verstorbenen; dafür einfache Ersetzungen
  „Morgen“ → „Heute“, „Am morgigen“ → „Am heutigen“ usw. (in Excel in den conv-Makros). `^<`
  verhindert die Ersetzung (z. B. „O M^<orgenstern“, „M^<orgendämmerung“); die Word-Makros
  löschen `^<` (es markiert auch Seitenangaben wie ^<MB, ^<ML für Neuausgaben der Bücher).
- `^!…^0!`: Stellen nur für den Druck, rot markiert zur Durchsicht; u. a. die 5 Einträge
  „^!Leerzeichen mit FV Fz_Lekt^0!“ (Fußzeile über STYLEREF Fz_Lekt; die Formatvorlage wird in
  der Schlussredaktion von Hand zugewiesen, ein Leerzeichen auf der ersten Seite des
  Kalendariums, weil die Fußzeile erst nach Pfingsten mit den Lektionar-Bänden 5–8 erscheint).
  In App und ICS entfallen sie.
- Herz Mariä, verdrängt von einem Fest oder Hochfest des Kalenders: „Der Gedenktag des
  Unbefleckten Herzens Mariä entfällt [in unserem Bistum] in diesem Jahr.“ bei den „entfällt“-
  Hinweisen (I), Bedingung aroundPentecost 66 (Benutzer 13.12.2026; Excel: in Kj nur für eine
  Woche, vom Vorrang der Hochfeste unterdrückt, im Druck 2027 von Hand ergänzt). Die Votivmesse
  nennt der Hinweis zu den Gebetstagen („Zum Herz-Mariä-Sa: Die Votivmesse ist nicht erlaubt.“).
- „So. i. Jkr.“ und „Sonntag im Jkr.“, „Komm(emoration)“, „Ged(enktag)“: Abkürzungen, damit ein
  Hinweis im Druck in eine Zeile passt; mit ^o+ … ^0o+ steht in der ICS die Langform. H setzt
  vorerst die Langform; s. die Funktion für Abkürzungen unten.
- Für später vorgemerkt (Benutzer 13.12.2026):
  - Prüfung der Jahresdaten vor dem Erstellen der Ausgaben eines Jahres: Themen und Mottos
    (Weltgebetstag, Gebetstage für geistliche Berufe, Katholikentag), Bestätigung der
    diözesanen Termine (Chrisammesse, Bonifatiusfest, Diakonen- und Priesterweihe, Priestertag).
  - Funktion für Abkürzungen nach der Zeilenlänge: Spaltenbreite 8,2 cm (Hinweise), Einzug 1,0 cm
    (also 7,2 cm für Liturgie und Verstorbene), Tabulator 1,7 cm (Stellenangaben im Kasten mit
    Messbuch und Lektionar); Buchstabenbreiten der Schrift Cambria 9,5 pt.
  - Märtyrer-Gedenktage in der Osterzeit (MärtOst): in App und ICS bei jedem Gedenktag; im Druck
    nicht bei jedem (sie folgen teils dicht aufeinander), aber möglichst einmal auf jeder
    Doppelseite – Näherung über die geschätzte Seitenlänge der Einträge.
- „Zum morgigen Gedenktag des Unbefleckten Herzens Mariä … ergänzen“ entfällt, wenn der Gedenktag
  von einem Fest oder Hochfest verdrängt ist (Benutzer 13.12.2026; Excel: 5.6.2027, 24.6.2028,
  29.6.2030 noch mit Hinweis).
- Votivmesse „Maria, Mutter der Kirche“: Dienstag bis Samstag nach Pfingstmontag (Benutzer
  13.12.2026 bestätigt).
- Jahresdaten neu in `data/yearData.js`: chrismMassDays, easterNightDarkness, vocationsMottos,
  worldDayOfPrayerMottos, christianJewishMottos.
- K Weihen (14.12.2026): `ordinations` in data/yearData.js (Blatt Bistum WeiheP/WeiheD, je Jahr
  Datum der Priester- bzw. Diakonenweihe). Am Weihetag „Morgen wird im Dom zu Fulda das
  Pontifikalamt …“, am Sonntag davor (wtab(Weihe − 7, 0)) „In der kommenden Woche … Weiheexerzitien
  … am kommenden <Wochentag der Weihe>“. Korrekturen gegenüber Excel: die Hinweise sind
  nummeriert (Excel ohne ^s … ^h, fehlten in der Zählung der Überschrift); Wochentag und
  Pfingst-Prüfung der Diakonenweihe nach ihrem eigenen Datum (Excel nahm $Q, das Datum der
  Priesterweihe); „Pfingstmessen“, wenn der Tag nach der Weihe Pfingsten ist (Excel:
  RIGHT(lk(…),3)="o-7" trifft nie zu, richtig wäre LINKS; bestätigt 14.12.2026; 7.6.2025).
- M Jubiläen: data/jubilees.js (Blatt Jubiläen: Datum, Rhythmus, Anlass, Person, Text); nicht im
  Jahr des Ereignisses selbst (Excel 2025: „0. Jahrestag der Wahl von Papst Leo“; ohne Belang,
  weil das Direktorium für das Folgejahr erstellt wird).
- Chrisammesse: nur noch `chrismMassDays` in yearData.js (dioceseDates.js entfernt, mass.js
  nutzt chrismMassDay).
- Folgt: Vigilfeiern (oplus_…); ICS-Blöcke oplus_Advent und oplus_Pfingsten.

Schritt 10 (14.12.2026): Verstorbene – `src/components/directory/deceased.js`, Rohdaten in
`data/deceased.js` (1426 Einträge, erzeugt von `scripts/direktorium/import-deceased.js` aus dem
Export `reference/Verstorbene.json`; Feldnamen mit Excel-Spalte im Kopf der Datei). Übernommen
werden nur die eingegebenen Spalten; die Hilfsspalten für Datenübernahme und -aufbereitung (H,
AC, AD, AF, AG) entfallen (Benutzer 14.12.2026), bei Geburtsorten im Bistum Fulda auch heutiger
Name und PLZ (dort nie ein Zusatz); fett (I) nur bei f (Bischöfe; ein „g“ bei Wolfgang Döring
entfällt). Die Spalten, die Excel berechnet, bildet der Code nach:
- E Lebensalter (`ageOf`), AE Zusatz zum Geburtsort, AI Namenszeile (`nameLine`), AJ Geburt
  (`birthLine`), AQ/AR/AS App-Fassungen (`toAppMarkup` = convApp in `outputText.js`, dort auch
  `toPrintMarkup` = convDruck).
- AK Tagesblock im Direktorium (`deceasedOfDay`): Verstorbene des Tages, deren Todesjahr im Jahr
  des Direktoriums oder den 30 Jahren davor liegt, dazu alle fett ausgezeichneten; je `^+k`.
  Im Tageseintrag nach dem Abend und `^p` (Kombi AG). Kombi AH (Nachbemerkungen) ist in keinem
  Jahr belegt.
- AP alle Verstorbenen des Tages (App, ICS), AO Outlook-Block (neuester zuerst), AL Verzeichnis
  nach Sterbejahr, AM alphabetisch, AN Totenverzeichnis nach Kalendertagen, `deceasedAppData` für
  Deceased.ts (gleich mit der bisherigen Datei bis auf `birthdate`: jetzt das wirkliche Datum
  statt des um 300 Jahre verschobenen; in der App nicht benutzt).
- In Excel waren die Listen nur in der jeweiligen Sortierung des Blatts richtig (Überschriften nach
  der Vorgängerzeile); der Generator sortiert für jede Liste selbst.
- Geburtsdaten stehen als wirkliches Datum (Excel: +300 Jahre). Lebende (Excel: Sterbetag
  31.12.2100) haben `living: true`, in Excel mit x Ausgeschlossene `excluded: true` (im Gedenkbuch
  der App wie bisher enthalten).
- Excel-Fehler: Nach eingefügten Zeilen verweisen die Kettenformeln AK/AP/AO in Zeile 1024 und 1077
  auf die übernächste Zeile; dadurch fehlen Karl-Peter Klein († 22.10.2021) und Anton Münnich
  († 6.11.2025) im Tagesblock. AE ohne Formel in fünf Zeilen (kein heutiger Name, keine PLZ):
  der Generator setzt dann keinen Zusatz. AO fasst nach DAY(B) zusammen, deshalb fehlt dort in
  Jahren ohne 29.2. der am 29.2. Verstorbene, der in AK und AP am 28.2. steht.
- Prüfung: `npm run direktorium:check-deceased` (alle Spalten je Zeile, Ketten je Tag, Kombi AI
  2025–2030).
- Für die Ausgaben vorgemerkt: das Totenverzeichnis als vierte Ausgabe (Kalendarium AN und
  alphabetisches Verzeichnis AM, bisher von Word-Makros aus der Rohausgabe formatiert); nach dem
  Umzug die Erzeugung von Deceased.ts und ihre Verwendung in der App optimieren.

Schritt 11 (14.12.2026): Vigilfeiern – `src/components/directory/vigil.js`, Daten in
`data/vigils.js` (Excel: Blatt Verweise, Zeilen 111–129; Kombi N am Festtag, Ausgabe T/U am
Vorabend). Fünf Vigilfeiern: 1. Adventssonntag, Pfingsten, Geburt Johannes des Täufers, Petrus und
Paulus, Mariä Aufnahme in den Himmel. Je Vigil: Einleitung (Druck bzw. ICS), Überschrift,
Hinweise, Liturgie.
- Druck: zusätzlicher Eintrag am Ende des Vorabends (nach den Verstorbenen), mit „Hinweise:“ und
  nummerierten Hinweisen, dann die Liturgie der Vigil (1. Vp, Vigilmesse, Komplet).
- App: Hinweise und Liturgie der Vigil am Vorabend (Ausgabe T/U, convVigil = convApp ohne ¥°→°).
- ICS: Am Festtag selbst stehen die Hinweise, die dort nur in der ICS erscheinen (Excel: oplus_…,
  `^o2…^0o2`); am Vorabend wird der ganze Block an die Beschreibung angehängt (noch mit der
  ICS-Ausgabe umzusetzen).
- Regeln statt fester Texte: Lesejahre im Advent-Block nach dem Kirchenjahr; die Nummer des
  Sonntags im Jahreskreis im Hinweis zum Samstag vor Pfingsten wird berechnet; Hinweise mit
  Bedingung (Samstag, Freitag) erscheinen nur, wenn der Vorabend auf diesen Wochentag fällt.
  An einem Festtag mit Vigil entfällt der Freitagshinweis des Tages (in Excel doppelt).
- Verlegte Hochfeste: Die Vigil gehört zu dem Tag, an dem das Hochfest gefeiert wird
  (`getCelebratedSaint`), z. B. Geburt Johannes des Täufers am 23.6.2022 → Vigil am 22.6.;
  25.6.2038 → Vigil am 24.6.
- Prüfung: `npm run direktorium:check-vigil` (Druck gegen Kombi N, App gegen Ausgabe T/U,
  2025–2030; keine Abweichung); die ICS-Hinweise am Festtag prüft check-notes („Vigil (ICS)“).
- Wiederholung in der ICS (Benutzer 14.12.2026): Die Hinweise stehen vor der Vigil, also am
  Vortag. Im Druck und in der App sieht man sie auch beim Festtag; in der ICS muss man den Festtag
  eigens öffnen. Deshalb stehen dort am Festtag die Hinweise noch einmal, soweit sie für den Tag
  selbst gelten.
- Marginalie `dayMargin` (outputText.js, Platzhalter `{Marg_Tag}`): `^o-^!(Tag)^0!^#^0o-`, nur im
  Druck. Rutscht der Abschnitt nach umfangreichen Hinweisen auf eine neue Seite, fehlt dort sonst
  der Tag aus dem Titel; ob sie nötig ist, entscheidet erst die Endredaktion in Word (deshalb ^!,
  rot und fett). Excel nur bei der Vigil des 1. Adventssonntags; jetzt bei allen Vigilfeiern
  (Tag des Vorabends), bei der Messe vom Letzten Abendmahl (Gründonnerstag) und bei „Am Ostertag“
  (Benutzer 14.12.2026). Die Prüfskripte zählen sie als „neue Marginalie“.
- Monatsüberschrift (Excel ebenfalls in Kombi N, nach dem Vigilblock): steht am 1. vor dem Tag,
  also nach einer Vigil, die zum Vorabend (letzter Tag des Vormonats) gehört.

Schritt 12 (14.12.2026): Texte zur Jahreszeit (Kombi O, Kj!H) – `src/components/directory/season.js`,
Daten in `data/seasons.js` nach Kürzel (Pfingstmontag über aroundPentecost 61): Beginn der Zeit im
Jahreskreis (Montag nach Taufe des Herrn, Pfingstmontag), Fastenzeit (Aschermittwoch), Karwoche,
Osterzeit, Ende der Drei Österlichen Tage und die Wechsel der Bände (Lektionar zum StB 6–8,
LitHor Band IV, ML VI). Jahr I/II nach `lectionaryYear` (Excel Lj_W). Advents- und Weihnachtszeit
beginnen mit der Vigil des 1. Adventssonntags.
- Druck: am Anfang des Tages, nach der Monatsüberschrift und vor den Hinweisen. Folgen Hinweise,
  steht bei den meisten Texten ein weiterer Absatz dazwischen (`gap`; Excel bedingt über Kombi P).
- `^!LektStB …^0!`: Prüfstelle für die Formatvorlage Fz_Lekt (Fußzeile), nur im Druck.
- Prüfung: `npm run direktorium:check-season` (2025–2030 keine Abweichung, 11 Tage je Jahr).
- Pfingstmontag am 1.6. (zuletzt 2020): Die Monatsüberschrift steht zwischen „Ende der Osterzeit“
  und „ZEIT IM JAHRESKREIS“ (Stelle `{month}` in seasons.js) und entfällt am Anfang des Tages. In Excel
  fehlte in der Vigilspalte (Kombi N) diese Absicherung (Benutzer 14.12.2026); dort stand der Monat
  doppelt, im Text als `^mJuni^0m`. Der Generator setzt ihn in der gewöhnlichen Form `Juni^m`:
  Die Word-Makros kennen ^m nur als Absatzformat (Kal_Monat, `AbsatzformatErsetzen`); ^0m wird nirgends
  verarbeitet und wäre als „¥m“ im Text stehen geblieben (Überbleibsel aus der Zeit, als das Monatsformat
  noch ein Zeichenformat war).

Schritt 13 (14.12.2026): Prüfung des ganzen Tageseintrags gegen Ausgabe (Spalte Druck,
`convDruck` aus Kombi N:AI) – `npm run direktorium:check-day` (scripts/direktorium/check-day.js).
Verglichen wird `toPrintMarkup` des Tages; der Vigilblock steht im Generator am Ende des Vorabends,
in Excel am Anfang des Festtags (Kombi N) und wird für den Vergleich dorthin gesetzt. Excel-Seite:
Nummerierung der Hinweise wie in Word (^ö/^s → „1.^t…“), Marginalie ^!(Tag)^0!^# ausgeblendet,
Leerzeichen/° vereinheitlicht. Gewollte Unterschiede (Liste INTENDED, z. B. „So der I. Woche“,
„Sonntag im Jkr.“, ^p^p^t vor Überschriften) und bekannte Fälle (Liste KNOWN mit Begründung, z. B.
Excel-Fehler, Regeln präziser als Excel) werden gezählt, nicht als Abweichung gemeldet;
`--details` listet sie. Ergebnis 2025–2030: keine Abweichung (bekannt 10–16 Tage je Jahr).
Dabei gefundene und behobene Lücken im Generator:
- Oktav-Kommemoration am 29. und 31.12. („n. B. Komm des hl. Thomas Becket / Silvester …“) als
  Titel-Zusatz des gewöhnlichen Tages (optionalMemorials `octave`, `getOctaveCommemoration`).
- „Oder Bittmesse“ an jedem Bitttag als eigene Zeile bei den Alternativen (Excel: ohne wählbaren
  Gedenktag behelfsmäßig am Ende des Titels, sonst in der Messzeile); entfällt ab gebotenem Gedenktag.
- Hinweise zum Ostertag (EASTER_DAY_NOTES in references.js, Excel Hinw_Otag) vom Generator
  nummeriert, im Druck bei der Messe des Ostertags, in der ICS im Block `^o2` bei den Hinweisen
  zur Osternacht.
- Angaben zum Abend nach dem gewöhnlichen Fall (bei zwei Fällen, z. B. 29.7. an einem Samstag).
- Platzhalter in der Messe der Sonderfälle aufgelöst (`{Ms_11_05w}`).
- Psalter-Hinweis vor einer Zeile mit `^l` ohne Gedankenstrich; `psalterHintFirst` für die
  spätere Entscheidung im Druck (Anschluss an den Titel).

Tageseintrag mit mehreren Feiern (12.12.2026): `src/components/directory/dayEntry.js`
(`getDayEntry`, vorläufig `renderDayEntry`). Ein Tag hat `celebrations: [...]`, in der Regel eine
Feier; gilt eine Feier nur in bestimmten Kirchen bzw. Orten, zwei, jeweils mit Überschrift
(`label`). Die Sonderfälle stehen in `data/localCelebrations.js` (Datum bzw. Regel, Reihenfolge,
Überschriften, Titel, Stundengebet, Vorabend); der gewöhnliche Tag entsteht aus den Bausteinen.
In Excel war das eine Behelfslösung (zweiter Fall am Ende der Messe bzw. bei den Angaben zum Abend).
- Allgemeines Kirchweihfest: 5.11. (außer Sonntag) und Kirchweihsonntag = der Sonntag zwischen
  3. und 9.11. (ist der 5.11. ein Sonntag, ist er selbst der Kirchweihsonntag). Zuerst „A. In allen
  konsekrierten Kirchen, die … heute das Hochfest der Kirchweihe feiern“, dann „B. In allen anderen
  Kirchen“ (am 9.11. als Sonntag: Weihetag der Lateranbasilika, wie in Excel 2025). Daten 2025–2030
  gleich mit Excel. Vorabend (Baustein `evening`): am 4.11. eigener Eintrag mit Überschrift; am
  Samstag vor dem Kirchweihsonntag nur Ergänzung „Vorabendmesse vom So bzw. vom folg H“,
  „1. Vp vom So bzw. vom folg H“ (Komplet: 1. Kp vom So) – in Excel bisher übersehen.
- Hochfest der Stadtpatrone Fulda (29.7.): zuerst „A. Außerhalb der Stadt Fulda“ (gewöhnlicher Tag),
  dann „B. In allen Kirchen und Gemeinden der Stadt Fulda“; Vorabend „Nur in der Stadt Fulda“.
- Hinweise zum Kirchweihsonntag (Excel Verweise!E100 = KwSo_Hinw, am 9.11. mit dem Satz zur
  Verbindung mit dem Weihetag der Lateranbasilika, Verweise!E103) als `notes` des Sonderfalls;
  in Excel kamen sie am 9.11. nicht an (Kj!I377 „<9“ statt „<10“).
- Druck (Benutzer 12.12.2026): Nach der Überschrift eines Falls beginnt der Titel einen eigenen
  Absatz ohne Abkürzung des Wochentags. ^a steht dann mit zusätzlichem Einzug (fünf Leerzeichen)
  am Anfang dieser Zeile, nicht hinter dem Wochentag. Bei Applikationspflicht steht ^a in beiden Fällen (A und B). Ein gebotener Gedenktag, dem ein
  nichtgebotener zugeordnet ist (21.1., 13.12., 29.7.; Mutter der Kirche, Herz Mariä mit einem
  Heiligen als nichtgebotenem Gedenktag), braucht in der Titelzeile wie eine Alternative die
  liturgische Farbe (Bezug in der Messzeile „w/r“): `color` der Feier, im Druck sichtbar, wenn
  die Titelzeile einen eigenen Absatz beginnt.
- Die Vigilfeiern folgen demselben Muster als zusätzlicher Eintrag am Vorabend (Schritt 11).

### 3.7 Renderer

| Renderer | Ergebnis | Bemerkung |
|---|---|---|
| Druck | Zeichenfolge mit `^`-Steuerzeichen wie Spalte „Druck“ | bleibt kompatibel mit `AA_Direktorium`; Makros können danach vereinfacht werden (z. B. Umwandlungen, die das Skript schon erledigt) |
| ICS | `Direktorium_JJJJ.ics` direkt (RFC 5545: Zeilenfaltung, Maskierung, UTF-8) | ersetzt die gesamte Outlook-Strecke |
| App | `Direktorium.ts` | zunächst im heutigen Format; später ggf. strukturiert oder live in der App berechnet (→ E2) |

**Endziel ist kein Converter**: Der Direktoriums-Text wird in der App-Komponente aus Kalenderlogik
und Daten erzeugt, ohne Zugriff auf die Excel-Datei. Skripte unter `scripts/direktorium/` dienen
nur der Absicherung (Referenz, Vergleich) und der Erzeugung von Druck- und ICS-Datei aus
denselben Modulen. Sprache: TypeScript/JavaScript (Ausnahme: die Excel-Fernsteuerung in
PowerShell, weil Excel nur über COM erreichbar ist).

---

## 4. Absicherung: Vergleich mit Excel

1. Eine **Kopie** von `Direktorium.xlsm` wird per Skript in Excel geöffnet, `aktJahr` nacheinander
   auf mehrere Jahre gesetzt (z. B. 2026–2030), neu berechnet, die Spalten von `Ausgabe` (und bei
   Bedarf `Kombi`) als Referenz gespeichert. Das Original bleibt unberührt.
   **Umgesetzt:** `scripts/direktorium/export-reference.ps1` → `scripts/direktorium/reference/<Jahr>/`
   (`Ausgabe`, `Kombi`, `Kal`, `Kj` als JSON; nicht im Git). Laufzeit ca. 20 s je Jahr.
   Erster Abgleich 2027: alle App-Felder an 365 von 365 Tagen identisch mit `Direktorium.ts`,
   abgesehen von einem seither nachgetragenen Verstorbenen (16.11.). Fehlerwerte nur beim
   29. Februar in Nicht-Schaltjahren und bei Kj-Zeilen der Saison „e“, die im Jahr nicht vorkommen.
2. Ein Vergleichswerkzeug zeigt je Tag und Feld die Unterschiede zwischen Skript und Referenz.
   **Umgesetzt:** `scripts/direktorium/lib/compare.js` (`compareDays`, `formatReport`), für ICS
   aufrufbar mit `npm run direktorium:compare-ics -- <neu.ics> <referenz.ics> [--ansi] [--loose]`.
   `--ansi` gleicht Zeichen an, die über die Outlook-CSV verloren gingen (č = c), `--loose`
   übergeht Leerzeichenfolgen, die Leerzeile vor der Fußzeile und das Datum „Stand:“.
3. Jeder Unterschied ist entweder ein Fehler im Skript (wird behoben) oder ein Fehler bzw.
   eine Unstimmigkeit in Excel (wird mit dir entschieden und hier festgehalten).

### 4.1 ICS direkt (Phase 1, erster Teil)

`npm run direktorium:ics -- <Jahr> [--stand TT.MM.JJJJ] [--csv <Excel-CSV>] [--ansi]`
→ `scripts/direktorium/out/Direktorium_<Jahr>.ics` (nicht im Git).

Ablauf: Spalten „Beginnt am“ … „Endet um“ aus `reference/<Jahr>/Ausgabe.json` (oder einer von
Excel gespeicherten CSV) → `lib/outlookText.js` (Nachbau des Word-Makros „Outlook“ samt
„OutlookFußnoten“, „AAe_Sequenzfelder“, „OutlookASCII“) → `lib/outlookCsv.js` → `lib/ics.js`.
Die ICS ist UTF-8; č, ł, ț usw. bleiben erhalten (die Reduktion auf ANSI war nur für den
Outlook-Import der CSV nötig, mit `--ansi` weiter möglich). UID je Datum
(`direktorium-JJJJMMTT@bistum-fulda.de`), damit ein erneuter Import ersetzt statt verdoppelt.

Prüfung gegen die Dateien vom 26.11.2026 (`2027 Outlook.csv` → `2027 Outlook - Kopie.csv`
→ `Direktorium_2027.ics`): 360 von 365 Tagen gleich (mit `--ansi --loose`). Die Makros in
`Direktorium.dotm` sind identisch mit `#Makros.docx`; „Kopie“ ist die von Hand nachgebesserte
Word-Ausgabe („sik“ = reine Word-Ausgabe). Die Nachbesserungen sind als Regeln eingebaut
(im Code als „Korrektur“ kommentiert): Fußnoten verschieben, Leerzeichen am Zeilenende,
Feldanfang mit geschütztem Leerzeichen, `£bx`/`¥bx`, unsichtbare Zeichen.

Verbleibende Abweichungen 2027:
- 01.01.: „Leerzeichen mit FV Fz_Lekt“ (Druckhinweis in `^!…^0!`) steht in der neuen ICS;
  in „Kopie“ von Hand gelöscht. Ursache: `convOutlook` löscht nur die Marken (`delAlles`),
  nicht die Passage. → Vorschlag: in `convOutlook` `delPassage(Text, "^!")`.
- 23.02.: Betreff in Outlook nachträglich von Hand auf „Hl. Polykarp“ geändert.
- 29.07.: Im Betreff fehlt das schließende `^0o>`; bisher entstand dadurch ein zusätzliches
  CSV-Feld, und Outlook schnitt die Beschreibung nach „…von Betanien, Ged“ ab (Messtexte,
  Lesungen und das Fuldaer Hochfest fehlten). Neu: `^0o>` wird ergänzt, Beschreibung vollständig.
- 20.11.: Betreff leer, weil der ganze Titel in `^o>…^0o>` steht (Outlook: „<Kein Betreff>“).
- 22.12.: „Resița“ (neu, UTF-8) statt „Resi?a“.
- Leerzeile vor der Fußzeile: in „Kopie“ uneinheitlich, neu immer mit Leerzeile.

---

## 5. Phasen

| Phase | Inhalt | Ergebnis |
|---|---|---|
| 0 ✔ | Referenz aus Excel für mehrere Jahre, Vergleichswerkzeug | Prüfgrundlage |
| 1 | Renderer auf Basis der heutigen `Ausgabe`-Werte: **ICS direkt** ✔ (4.1), `Direktorium.ts`, Druck-Text | Outlook-Strecke entfällt sofort |
| 2 | Kalenderkern: `LitCalendar.js` ohne `localStorage`, Auswahlfunktion (3.2), Verlegungen | `Jahre`, `Hl_*`, `Kalender`, `Res_`-Spalten ersetzt |
| 3 | Kirchenjahr-Regeln (3.3) | `Kj` ersetzt |
| 4 | Heiligenkalender: Regeln + Direktoriums-Zusätze (3.4) | `Kal` ersetzt |
| 5 | Zusatzmodule (3.5), Tagesmodell vollständig | `Kombi` ersetzt |
| 6 | Word-Makros vereinfachen; ggf. App-Direktorium auf Tagesmodell umstellen | Abschluss |

Phase 1 setzt nur auf den Ausgabewerten auf und ist unabhängig vom Rest nutzbar; ab Phase 2
wird jeweils ein Teil der Arbeitsmappe durch Skript ersetzt und gegen die Referenz geprüft.

---

## 6. Offene Entscheidungen

**E1 – Speicherort der Direktoriums-Zusätze zu Heiligenfeiern**
- (a) zusätzliche Spalten in `Stundenbuch.xlsm` → über `converter.py` in `Calendar.ts`
- (b) gleiche Pflege in `Stundenbuch.xlsm`, aber Export in eine eigene Datei (z. B. `DirectoryCalendar.ts`),
  damit die Daten des Stundengebets nicht anwachsen (vgl. `Optimierung-Datentransfer.md`)
- (c) eigenes, auf Werte reduziertes Blatt in `Direktorium.xlsm`

Vorschlag: (b).

✔ Entschieden (11.12.2026) zusammen mit E4: Die Datenbanken werden **während der Entwicklung
nach Bedarf** aufgebaut, Schritt für Schritt mit dem jeweils übersetzten Teil der Arbeitsmappe.
So zeigt sich, welche Einträge wirklich nötig sind. Am Schluss übersetzt ein **„reverser
Konverter“** die Daten in eine Excel-Mappe zurück, in der sie gepflegt werden; aus ihr werden die
Datenbanken dann wie bei der Stundenbuch-App per Converter aktualisiert. Ob die Zusätze dabei
in `Calendar.ts` oder einer eigenen Datei landen (a/b), ergibt sich aus dem Aufbau.

**E2 – Format der App-Daten** ✔ entschieden (11.12.2026): Endziel ist, dass die App-Komponente
den Text selbst erzeugt (kein Converter, kein Zugriff auf Excel). `Direktorium.ts` im heutigen
Format dient bis dahin als Übergang und als Vergleichsgrundlage.

**E3 – Excel-Fernsteuerung** ✔ erlaubt (11.12.2026), umgesetzt in Phase 0.

**E4 – Jahresdaten** (Bistumstermine, Mottos, Weihen …) ✔ (11.12.2026): wie E1 – nach Bedarf
aufbauen, am Schluss per reversem Konverter in eine Pflege-Mappe.

**Arbeitsweise** (11.12.2026): Die Berechnungen der Arbeitsmappe werden schrittweise in Code
übersetzt, jeder Schritt gegen die Referenz geprüft. Die ICS 2027 ist fertig; ihre Restpunkte
(Abschnitt 4.1) werden erst geklärt, wenn die entsprechenden Teile übersetzt sind.

**E5 – `direktorium-converter.js` / `LitCalendar_Converter.js` / `Direktorium_dev.ts`** ✔ (11.12.2026):
früherer, nicht weiterverfolgter Anlauf. Wird auf brauchbare Teile (z. B. Struktur des
Tagesmodells, `getMassEntry`, `getColor`) durchgesehen, aber nicht weitergeführt.

**E6 – Prüfpunkt Taufe des Herrn** ✔ (11.12.2026): Psalterwoche nach dem Abstand zu Weihnachten
(normalerweise 3., bei Weihnachten/Neujahr am Montag 2.). Umgesetzt in `LitCalendar.js`.

**E7 – Weihnachten an einem Sonntag** ✔ (11.12.2026): Wochenzählung im Januar korrigiert
(`christmasSunday` = Sonntag am oder nach dem 25.12.); `getUseDateAndLast` angepasst; offen nur noch das Fest der Heiligen Familie am 30.12.
(gesondert), siehe Abschnitt 3.1.
