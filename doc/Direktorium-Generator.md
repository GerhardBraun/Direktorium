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

Strukturierte Beschreibung eines Tages, unabhängig von der Ausgabe, etwa:

```
{
  date, weekday, swd, season, rank,
  title:      [Bausteine mit Formatangabe],   // Kopfzeile
  office:     […],                            // Stundengebet
  mass:       [{ color, text }, …],           // Messe, ggf. Alternativen („Oder …“)
  evening:    […],                            // Vorabend
  notes:      [{ text, scope }, …],           // Hinweise; scope: druck/ics/app
  alternatives, vigil, deceased, …
}
```

Der Ansatz von `direktorium-converter.js` (`entry`, `office`, `mass`, `n1`, `d1` …) wird dabei
aufgegriffen.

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
3. Jeder Unterschied ist entweder ein Fehler im Skript (wird behoben) oder ein Fehler bzw.
   eine Unstimmigkeit in Excel (wird mit dir entschieden und hier festgehalten).

---

## 5. Phasen

| Phase | Inhalt | Ergebnis |
|---|---|---|
| 0 | Referenz aus Excel für mehrere Jahre, Vergleichswerkzeug | Prüfgrundlage |
| 1 | Renderer auf Basis der heutigen `Ausgabe`-Werte: **ICS direkt**, `Direktorium.ts`, Druck-Text | Outlook-Strecke entfällt sofort |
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

**E2 – Format der App-Daten** ✔ entschieden (11.12.2026): Endziel ist, dass die App-Komponente
den Text selbst erzeugt (kein Converter, kein Zugriff auf Excel). `Direktorium.ts` im heutigen
Format dient bis dahin als Übergang und als Vergleichsgrundlage.

**E3 – Excel-Fernsteuerung** ✔ erlaubt (11.12.2026), umgesetzt in Phase 0.

**E4 – Jahresdaten** (Bistumstermine, Mottos, Weihen …): weiter als Excel-Blätter oder als
eigene Jahresdatei (JSON)?

**E5 – `direktorium-converter.js` / `LitCalendar_Converter.js` / `Direktorium_dev.ts`** ✔ (11.12.2026):
früherer, nicht weiterverfolgter Anlauf. Wird auf brauchbare Teile (z. B. Struktur des
Tagesmodells, `getMassEntry`, `getColor`) durchgesehen, aber nicht weitergeführt.

**E6 – Prüfpunkt Taufe des Herrn** ✔ (11.12.2026): Psalterwoche nach dem Abstand zu Weihnachten
(normalerweise 3., bei Weihnachten/Neujahr am Montag 2.). Umgesetzt in `LitCalendar.js`.

**E7 – Weihnachten an einem Sonntag** ✔ (11.12.2026): Wochenzählung im Januar korrigiert
(`christmasSunday` = Sonntag am oder nach dem 25.12.); `getUseDateAndLast` angepasst; offen nur noch das Fest der Heiligen Familie am 30.12.
(gesondert), siehe Abschnitt 3.1.
