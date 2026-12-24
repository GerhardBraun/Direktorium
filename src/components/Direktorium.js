import React from "react";
import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import { Menu, MonitorCheck, BookOpen } from "lucide-react";
import useWakeLock from "./utils/WakeLock.js";
import { liturgicalData } from "./data/Direktorium.ts";
import { deceasedData } from "./data/Deceased.ts";
import { ReferenceDialog, parseTextWithReferences } from "./ui/RefLink.jsx";
import { getLiturgicalInfo } from "./dataHandlers/LitCalendar.js";
import { processBrevierData } from "./dataHandlers/BrevierDataProcessor.js";
import formatBibleRef from "./dataHandlers/BibleRefFormatter.js";
import {
  Tooltip, TooltipContent, TooltipProvider, TooltipTrigger,
} from "./ui/tooltip.jsx";
import LanguageProgress from "./ui/languageProgress.js";
import SourceSelector from "./selectors/SourceSelector.js";
import SectionHeader from "./selectors/SectionHeader.js";
import KompletSelector from "./selectors/KompletSelector.js";
import HymnSelector from "./selectors/HymnSelector.js";
import MarAntSelector from "./selectors/MarAntSelector.js";
import AntSelector from "./selectors/AntSelector.js";
import LectureSelector from './selectors/LectureSelector.js';
import { MatutinDisplay } from "./ui/MatutinDisplay.js";
import { getValue as extGetValue } from "./dataHandlers/GetValue.js";
import {
  firstCapital,
  formatPsalm as extFormatPsalm,
  formatDirectoryText,
  formatPrayerText as extFormatPrayerText,
  measureVisibleWidth,
  resolveDayContext,
  isOAntiphonPlaceholder,
  findOAntiphonMode,
  splitAntiphons,
  selectMode,
} from "./dataHandlers/TextFormatter.js";
import { NavigationButtons } from "./ui/NavigationButtons.js";
import PersonalSettings from "./utils/PersonalSettings.js";
import TitleBar from "./ui/TitleBar.js";
import { setLocalStorage } from './utils/PersonalSettings.js';
import { ordinarium } from "./utils/ordinarium.js";
import { UserMessageDisplay } from "./data/UserMessageDisplay.js";
import { MassReadings } from "./ui/MassReadings.js";
import ScrollableViews, { setScrollDate } from "./ui/ScrollableViews.js";
import { sourceKeys, SELECTOR_PANEL_LIKE_MENU } from './selectors/SourceSelector.js';
import { useAvailableWidthInEm } from './utils/useAvailableWidthInEm.js';

const FONT_FAMILIES = [
  { key: "cambria", label: "Cambria", value: "cambria, georgia, serif" },
  { key: "georgia", label: "Georgia", value: "georgia, serif" },
  { key: "palatino", label: "Palatino", value: "palatino linotype, palatino, book antiqua, serif" },
  { key: "system", label: "System", value: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif' },
];

const months = [
  "Januar", "Februar", "März",
  "April", "Mai", "Juni",
  "Juli", "August", "September",
  "Oktober", "November", "Dezember",
];

const PrayerHours = {
  ERSTEVESPER: "erstev",
  INVITATORIUM: "invitatorium",
  LESEHORE: "lesehore",
  LAUDES: "laudes",
  TERZ: "terz",
  SEXT: "sext",
  NON: "non",
  VESPER: "vesper",
  KOMPLET: "komplet",
};

// Enum for text sources
const TextSources = {
  OBLIG: "oblig",
  COM: "com",
  WT: "wt",
};

// Ähnliche Anpassung für den useTouchZoom Hook
const useTouchZoom = (
  initialFontSize,
  minSize = 8,
  maxSize = 24,
  sensitivity = 1.0,
  isDatePickerOpen
) => {
  // Initialisierung mit gespeichertem Wert aus localStorage
  const getInitialFontSize = () => {
    const savedSize = localStorage.getItem("baseFontSize");
    return savedSize ? parseFloat(savedSize) : initialFontSize;
  };

  const [touchStartDistance, setTouchStartDistance] = useState(null);
  const [startFontSize, setStartFontSize] = useState(getInitialFontSize());
  const [currentFontSize, setCurrentFontSize] = useState(getInitialFontSize());

  // Speichern der Schriftgröße im localStorage bei Änderungen
  useEffect(() => {
    setLocalStorage("baseFontSize", currentFontSize.toString());
  }, [currentFontSize]);

  const getTouchDistance = useCallback((touches) => {
    if (touches.length < 2) return null;
    const dx = touches[0].clientX - touches[1].clientX;
    const dy = touches[0].clientY - touches[1].clientY;
    return Math.sqrt(dx * dx + dy * dy);
  }, []);

  const handleTouchStart = useCallback(
    (e) => {
      if (isDatePickerOpen) return;

      if (e.touches.length === 2) {
        const distance = getTouchDistance(e.touches);
        setTouchStartDistance(distance);
        setStartFontSize(currentFontSize);
      }
    },
    [getTouchDistance, currentFontSize, isDatePickerOpen]
  );

  const handleTouchMove = useCallback(
    (e) => {
      if (isDatePickerOpen) return;

      if (e.touches.length === 2 && touchStartDistance) {
        e.preventDefault();

        const currentDistance = getTouchDistance(e.touches);
        const rawScale = currentDistance / touchStartDistance;
        const scale = 1.0 + (rawScale - 1.0) * sensitivity;
        let newSize = Math.round(startFontSize * scale);
        newSize = Math.max(minSize, Math.min(maxSize, newSize));
        setCurrentFontSize(newSize);
      }
    },
    [
      touchStartDistance,
      startFontSize,
      getTouchDistance,
      minSize,
      maxSize,
      sensitivity,
      isDatePickerOpen,
    ]
  );

  const handleTouchEnd = useCallback(() => {
    setTouchStartDistance(null);
  }, []);

  useEffect(() => {
    if (!isDatePickerOpen) {
      document.addEventListener("touchstart", handleTouchStart, {
        passive: false,
      });
      document.addEventListener("touchmove", handleTouchMove, {
        passive: false,
      });
      document.addEventListener("touchend", handleTouchEnd);
      document.addEventListener("touchcancel", handleTouchEnd);

      return () => {
        document.removeEventListener("touchstart", handleTouchStart);
        document.removeEventListener("touchmove", handleTouchMove);
        document.removeEventListener("touchend", handleTouchEnd);
        document.removeEventListener("touchcancel", handleTouchEnd);
      };
    }
  }, [handleTouchStart, handleTouchMove, handleTouchEnd, isDatePickerOpen]);

  return [currentFontSize, setCurrentFontSize];
};



// Prayer Menu Component
const PrayerMenu = ({
  title,
  onSelectHour,
  viewMode,
  setViewMode,
  season,
  texts,
  onPrevDay,
  onNextDay,
  selectedDate,
  selectedSource,
  setSelectedSource,
  prefSolemnity,
  setPrefSolemnity,
  useCommemoration,
  setUseCommemoration,
  prayedHours = [],
  isViewingToday = false,
  // onResetPrayedHours,
}) => {
  const rank = texts?.rank || { wt: 0, date: 0 };
  const solemnityErsteVesper = () =>
    ["soll", "kirchw"].includes(prefSolemnity);

  const hourButtonClass = (hour, fullWidth = true) => {
    const prayed = isViewingToday && prayedHours.includes(hour);
    const widthClass = fullWidth ? "w-full" : "flex-1";
    return prayed
      ? `${widthClass} p-3 text-center rounded-lg bg-gray-200 dark:bg-gray-700 hover:bg-gray-300 dark:hover:bg-gray-600 text-gray-900 dark:text-gray-100`
      : `${widthClass} p-3 text-center rounded-lg bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-900 dark:text-gray-100`;
  };

  return (
    <div className="flex flex-col p-4 bg-white dark:bg-gray-900">
      {/* Title bar with navigation */}
      <TitleBar
        title={''}
        onPrevDay={onPrevDay}
        onNextDay={onNextDay}
        swdWritten={texts?.swd?.written}
      />
      {/* Source Selector */}
      <SourceSelector
        texts={texts}
        selectedSource={selectedSource}
        prefSolemnity={prefSolemnity}
        useCommemoration={useCommemoration}
        setSelectedSource={setSelectedSource}
        setPrefSolemnity={setPrefSolemnity}
        setUseCommemoration={setUseCommemoration}
        onSelectHour={onSelectHour}
        viewMode={viewMode}
        season={season}
        className="mb-4"
      />

      {/* Prayer Hours */}
      <div className="space-y-2 mb-6">
        {Object.values(PrayerHours).map((hour) => {
          // Spezielle Behandlung für Terz, Sext, Non
          if (["terz", "sext", "non"].includes(hour)) {
            if (hour === "terz") {// Sext und Non überspringen, da sie bereits in der Flex-Box enthalten sind
              return (
                <div key="tsn" className="flex gap-2 w-full">
                  {["terz", "sext", "non"].map((tsnHour) => (
                    <button
                      key={tsnHour}
                      onClick={() => {
                        onSelectHour(tsnHour, texts);
                      }}
                      className={hourButtonClass(tsnHour, false)}
                    >
                      {firstCapital(tsnHour)}
                    </button>
                  ))}
                </div>
              );
            }
            return null;
          }

          if (hour === "erstev") {
            if (solemnityErsteVesper()) {
              return (
                <button
                  onClick={() => {
                    onSelectHour(hour, texts);
                  }}
                  className={hourButtonClass(hour)}
                >
                  Erste Vesper
                </button>
              );
            }
            return null;
          }

          let displayText = firstCapital(hour);
          if (hour === "vesper") {
            if (
              texts?.vesper?.oblig?.button &&
              texts?.rank?.hasErsteVesper && prefSolemnity !== 'soll'
            ) {
              displayText = texts.vesper.oblig.button;
            } else if (texts?.vesper?.wt?.button) {
              displayText = texts.vesper.wt.button;
            } else {
              const dayOfWeek = selectedDate.getDay();
              if (
                dayOfWeek === 6 &&
                rank?.date < 4 &&
                rank?.wt < 5 &&
                !solemnityErsteVesper()
              ) {
                // Samstag
                displayText = "1. Vesper vom Sonntag";
              } else {
                if (solemnityErsteVesper() || texts?.rank?.hasZweiteVesper) {
                  displayText = "Zweite Vesper";
                } else displayText = "Vesper";
              }
            }
          }

          // Normale Darstellung für andere Horen
          return (
            <button
              key={hour}
              onClick={() => {
                onSelectHour(hour, texts);
              }}
              className={hourButtonClass(hour)}
            >
              {formatDirectoryText(displayText)}
            </button>
          );
        })}
      </div>

      {/* TEST: Gebetete Horen zurücksetzen (auskommentiert)
      {isViewingToday && prayedHours.length > 0 && (
        <button
          onClick={onResetPrayedHours}
          className="w-full p-2 text-center rounded-lg text-sm
                     bg-red-100 dark:bg-red-900 hover:bg-red-200 dark:hover:bg-red-800
                     text-red-800 dark:text-red-200"
        >
          [Test] Gebetete Horen zurücksetzen
        </button>
      )} */}

      {/* Mass */}
      <div className="pt-4 border-t dark:border-gray-700">
        <button
          onClick={() => {
            setViewMode("massReadings")
          }}
          className="w-full p-3 mb-4 text-center rounded-lg bg-gray-100 dark:bg-gray-800
        hover:bg-gray-200 dark:hover:bg-gray-700
        text-gray-900 dark:text-gray-100"
        >
          Messlektionar
        </button>
      </div>

      {/* View Selection with spacing */}
      {localStorage.getItem('diocese') === 'Fulda' && (
        <div className="pt-4 border-t dark:border-gray-700">
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("directory")}
              className="flex-1 p-3 text-center rounded-lg bg-gray-100 dark:bg-gray-800
                                hover:bg-gray-200 dark:hover:bg-gray-700
                                text-gray-900 dark:text-gray-100"
            >
              Direktorium
            </button>
            <button
              onClick={() => setViewMode("deceased")}
              className="flex-1 p-3 text-center rounded-lg bg-gray-100 dark:bg-gray-800
                                hover:bg-gray-200 dark:hover:bg-gray-700
                                text-gray-900 dark:text-gray-100"
            >
              Totenverzeichnis
            </button>
          </div>
        </div>
      )}
      {/* Nachrichten an die Nutzer */}
      <UserMessageDisplay />
    </div>
  );
};

// Auswahl des Nutzers innerhalb einer Hore (über die Schalter in den Abschnittsüberschriften).
// Wird bei jedem Wechsel des Tages (texts) auf diese Ausgangswerte zurückgesetzt;
// beim Wechsel der Hore: psalmsWt, longform und alternativePsalms ganz, comm teilweise
// (s. Effekte in Stundenbuch).
//   comm:              0 = Eigentexte/Wt, 1 bzw. 2 = Commune 1 bzw. 2
//   lastComm:          zuletzt gewähltes Commune (1/2), damit eine Wahl von Comm 2 den Tag über
//                      erhalten bleibt, auch wenn zwischendurch eine Hore vom Wt kommt (comm = 0)
//   continuous:        Lesehore: Bahnlesung statt Eigenlesung
//   psalmsWt:          Psalmen aus dem Vierwochenpsalter (true) bzw. inkl. Antiphonen ('inclAnt')
//   inv:               Nummer des gewählten Invitatoriumspsalms
//   ergPs:             Kleine Horen: Ergänzungspsalmodie
//   komplet:           'wt' = Wochentag, 'k1'/'k2' = erste/zweite Sonntagskomplet
//   longform:          Fürbitten mit wiederholter Antwort (in localStorage gespeichert)
//   alternativePsalms: Index der gewählten Psalmen-Alternative (0 = Standard, 1 = erste Alternative …)
//   ant0, antev:       Index der gewählten Antiphon, wenn es Alternativen gibt (AntSelector)
//   ant1:              ebenso für die Antiphonen zu den Psalmen (gemeinsame Wahl für ant1–ant3)
//   invRepeat:         Invitatoriumspsalm mit Wiederholung der Antiphon an den ^INVANT-Stellen
//                      (in localStorage gespeichert)
const defaultUserPrefs = (texts) => ({
  comm: texts?.prefComm || 0,
  lastComm: texts?.prefComm || 1,
  continuous: false,
  psalmsWt: false,
  inv: texts?.invitatorium?.prefInv || 95,
  ergPs: false,
  komplet: texts?.komplet?.prefKomplet || "wt",
  longform: localStorage.getItem('prefLongform') === 'true',
  alternativePsalms: texts?.rank?.useAlternativePsalms ? 1 : 0,
  ant0: 0,
  antev: 0,
  ant1: 0,
  invRepeat: localStorage.getItem('prefInvRepeat') !== 'false',
});

// Prayer Text Display Component
const PrayerTextDisplay = ({
  hour,
  texts,
  season,
  selectedDate,
  title = "",
  onBack,
  viewMode,
  onUpdateTexts,
  selectedSource,
  setSelectedSource,
  prefSolemnity,
  setPrefSolemnity,
  useCommemoration,
  setUseCommemoration,
  userPrefLanguage,
  userPrefLatin,
  setUserPrefLatin,
  setUserPrefLanguage,
  showCantMarkers,
  setShowCantMarkers,
  onSelectHour,
  onPrevDay,
  onNextDay,
  widthForHymns,
  addDebugLog,
  // Auswahl des Nutzers (s. defaultUserPrefs oben); liegt in Stundenbuch,
  // damit sie beim Wechsel der Hore über das Horen-Menü erhalten bleibt
  userPrefs,
  setUserPrefs,
  skipPersonal = false
}) => {
  // Tatsächliche Breite des Textfeldes in em; bis zur ersten Messung gilt der Wert aus der Fensterbreite
  const textBoxRef = useRef(null);
  const measuredTextWidth = useAvailableWidthInEm(textBoxRef, widthForHymns);
  const availableTextWidth = measuredTextWidth ?? widthForHymns;
  // Ändert einen einzelnen Wert, z. B. setPref('comm', 1); die übrigen bleiben erhalten
  const setPref = (key, value) => setUserPrefs(prev => ({ ...prev, [key]: value }));
  const [showKomplet, setShowKomplet] = useState(true);
  const [ommitConfiteor, setOmmitConfiteor] = useState(localStorage.getItem('ommitConfiteor') === 'true');
  const [showMarAntInVesper, setShowMarAntInVesper] = useState(false);

  useEffect(() => {
    setShowKomplet(!(
      hour === 'komplet' &&
      userPrefs.komplet === 'wt' &&
      !texts?.komplet?.showKompletWt
    ));
  }, [texts, userPrefs.komplet, hour]);

  useEffect(() => {
    setShowMarAntInVesper(false);
  }, [hour, texts]);

  if (!hour || !texts || !texts[hour]) {
    return <div className="p-4">Keine Daten hier verfügbar</div>;
  }

  const rank = texts?.rank || { wt: 0, date: 0 };

  // Bei Feier als Hochfest (prefSolemnity) wird gerade das Commune statt des Wt gewählt:
  // Eine vorher getroffene Wahl „Wt“ gilt dann nicht – comm = 0 wirkt wie Comm 1,
  // psalmsWt wie nicht gesetzt (nur Lesehore, Laudes, Vesper; in den Kleinen Horen steuert
  // psalmsWt „ErgPs | Wt“). Die gespeicherte Wahl bleibt erhalten und gilt wieder,
  // sobald prefSolemnity abgeschaltet wird.
  // SectionHeader (Unterstreichung) und GetValue (Textauswahl) erhalten diese wirksamen Werte.
  const effectivePrefs = prefSolemnity
    ? {
      ...userPrefs,
      comm: userPrefs.comm || 1,
      ...(['lesehore', 'laudes', 'vesper'].includes(hour) ? { psalmsWt: false } : {}),
    }
    : userPrefs;

  // Get value from sources in priority order: selectedSource -> com1/com2 -> wt
  const getValue = (field) => {
    return extGetValue({
      hour,
      season,
      selectedSource,
      prefSolemnity,
      userPrefs: effectivePrefs,
      userPrefLanguage,
      skipPersonal,
      texts,
      field,
    })
  }
  // Gemeinsame Props aller Abschnittsüberschriften; Aufruf: <SectionHeader {...headerProps} title=… field=… />
  // (bewusst kein Wrapper-Component innerhalb von PrayerTextDisplay: der wäre bei jedem Rendern
  // ein neuer Komponententyp, und React würde alle Überschriften jedes Mal komplett neu aufbauen)
  const headerProps = {
    onSelectHour, texts, hour, addDebugLog,
    selectedSource, prefSolemnity,
    userPrefs: effectivePrefs, setPref,
    userPrefLatin, userPrefLanguage, ommitConfiteor, showCantMarkers,
    setUserPrefLatin, setUserPrefLanguage, setShowCantMarkers, setOmmitConfiteor,
  };


  // Rubric component for styled headers and labels
  const Rubric = ({ children, isHeader = false }) => (
    <span
      className={`text-rubric ${isHeader ? "text-lg font-bold mb-4" : ""}`}
      aria-hidden="true">
      {children}
    </span>
  );

  const formatPrayerText = (provText, marker = "") => {
    return extFormatPrayerText({
      provText, userPrefLanguage, userPrefLatin, marker, hour, texts,
      selectedSource, widthForHymns: availableTextWidth
    });
  };

  const formatPsalm = (psalm, num = -1, modeOverride = null, antIsFirst = false, repeatAnt = null) => {
    return extFormatPsalm(psalm, num, userPrefLanguage, modeOverride, antIsFirst, showCantMarkers, availableTextWidth, repeatAnt);
  };

  // Antiphon zum Invitatorium (ant0) bzw. zu Benedictus/Magnificat (antev), ggf. mit Alternativen:
  // options = alle Antiphonen (ohne einleitendes „Ant.“ bzw. Nummer), selected = die gewählte,
  // mode = Psalmton zur gewählten Antiphon (mode0 bzw. modeev, ggf. ebenfalls mit ^ODER^ANT getrennt).
  // Die vom Tag abhängigen Marker (Halleluja, Namen, O-Antiphon) sind schon aufgelöst,
  // damit die Antiphon auch in den Invitatoriumspsalm eingesetzt werden kann.
  // Ebenso die Antiphonen zu den Psalmen (ant1–ant3 mit mode1–mode3), die Alternativen haben können:
  // 17.–23. Dez. in den Laudes zusätzlich die Antiphonen des Psalters wie im Antiphonale zum
  // Stundengebet (s. processAdventLastLaudesAnt in BrevierDataProcessor.js).
  // prefKey: userPrefs-Eintrag mit der gewählten Alternative; für ant1–ant3 gemeinsam 'ant1'.
  const getAntiphons = (field, modeField = field === 'antev' ? 'modeev' : 'mode0', prefKey = field) => {
    const raw = getValue(field);
    const options = splitAntiphons(resolveDayContext(raw, texts, selectedSource));
    // nach Sprach- oder Commune-Wechsel kann es weniger Alternativen geben
    const index = Math.min(userPrefs[prefKey] || 0, Math.max(options.length - 1, 0));
    // O-Antiphon in der Ersten Vesper des 4. Advents: Psalmton wie die Antiphon aus der Samstagsvesper
    const modeSource = field === 'antev' && isOAntiphonPlaceholder(raw)
      ? findOAntiphonMode(texts, userPrefLanguage)
      : getValue(modeField);
    const mode = selectMode(modeSource, index);
    // selected dient nur den Wiederholungen: eine einleitende Rubrik der Alternative
    // (z. B. „Aus dem Gotteslob Nr. 222, Strophe 2:“) wird dort nicht wiederholt,
    // sonst unterdrückte formatPrayerText außerdem das „Ant.“
    const selected = (options[index] || '').replace(/^\^RUBR[\s\S]*?\^0RUBR(\^l)?/, '');
    return { options, index, selected, mode };
  };
  const antInv = getAntiphons('ant0');
  const antEv = getAntiphons('antev');

  const ResponsorialDisplay = (role, text) => (
    <div className="flex gap-0">
      <Rubric>{role}&nbsp;&nbsp;</Rubric>
      {formatPrayerText(text)}
    </div>
  );

  const ComposeResponse = ({ resp0, resp1, resp2, resp3 }) => {
    // Zeilenumbruch im zweiten Teil des Responsoriums (resp2) steuern
    if (resp2) {
      // Von Hand ganz zu einer Wortgruppe zusammengefasste Texte (nur °, kein Leerzeichen) zunächst
      // auflösen: Ob sie zusammengehalten werden, entscheidet unten die tatsächliche Spaltenbreite.
      if (!resp2.includes(' '))
        resp2 = resp2.replace(/°/g, ' ');

      // Texte mit einzelnen, von Hand gesetzten Wortgruppen bleiben unverändert
      if (!resp2.includes('°')) {
        // Zeilenbreite: „ * “ vor resp2 und (außer in der Lesehore) „ – R“ danach;
        // links daneben steht die Spalte „R  “, die von der Textbreite abgeht
        const lineWidth = measureVisibleWidth(' * ' + resp2.replace(/_lat|_neu/g, ''))
          + (hour !== 'lesehore' ? measureVisibleWidth(' – R') : 0);
        const columnWidth = availableTextWidth - measureVisibleWidth('R  ');
        resp2 = availableTextWidth && lineWidth <= columnWidth
          // passt in eine Zeile: ganz zusammenhalten
          ? resp2.replace(/ /g, '°')
          // zu lang: nur verhindern, dass das 1. Wort allein am Ende der vorhergehenden Zeile steht
          : resp2.replace(/ /, '°');
      }
    }

    const doxology = resp3?.endsWith("_lat")
      ? 'Glória Patri et Fílio et\u00a0Spirítui\u00a0Sancto.'
      : 'Ehre sei dem Vater und\u00a0dem\u00a0Sohn und\u00a0dem\u00a0Heiligen\u00a0Geist.'

    const adjustResp2 = (thirdResp, secondResp) => {
      // Anpassung des Responsums für die Wiederholung: ggf. Großschreibung und Abschluss mit Punkt
      if (!thirdResp || !secondResp) return secondResp;

      thirdResp = thirdResp.trim()
        .replace(/_lat/g, '')
        .replace(/_neu/g, '');

      secondResp = secondResp.trim()
        .replace(/[,;:]$/, '.');

      return (/[.!?]$/.test(thirdResp))
        ? firstCapital(secondResp)
        : secondResp;
    };

    // in der Osterzeit: resp1 und resp2 ggf. kombinieren, doppeltes Halleluja als resp2
    let processedResp1 = resp1;
    let processedResp2 = resp2;

    if (texts?.season === 'o'
      && hour !== 'lesehore' && resp1 && resp2) {
      const testResp2 = resp2
        .replace(' ', '°')
        .replace('_lat', '')
        .replace('_neu', '')
      if (testResp2 !== 'Halleluja,°halleluja.' && testResp2 !== 'Allelúia,°allelúia.') {
        processedResp1 = `${resp1.trim()} ${resp2.trim()}`;
        processedResp2 = resp1.endsWith('_lat')
          ? 'Allelúia,°allelúia.'
          : 'Halleluja,°halleluja.';
      }
    }

    return (
      <div className="mb-0 whitespace-pre-wrap">
        {/* Versikel-Format in den Kleinen Horen */}
        {resp0 && resp1 && (<>
          {ResponsorialDisplay("V", resp0)}
          {ResponsorialDisplay("R", processedResp1)}
        </>)}
        {/* Responsorium-Format in Lesehore, Laudes und Vesper */}
        {resp1 && resp2 && (
          <div className="flex gap-0">
            <Rubric>R&nbsp;&nbsp;</Rubric>
            <div>
              {formatPrayerText(processedResp1)}
              {formatPrayerText(processedResp2, " *°")}
              {/* in der Lesehore keine Wiederholung des Responsums */}
              {hour !== "lesehore" && <Rubric> –&#8288;&#160;R</Rubric>}
            </div>
          </div>
        )}
        {resp3 && resp2 && (
          <>
            <div className="flex gap-0">
              <Rubric>V&nbsp;&nbsp;</Rubric>
              <div>
                {formatPrayerText(resp3)}
                {(hour === "lesehore" || !userPrefs.longform) && (
                  formatPrayerText(adjustResp2(resp3, processedResp2), " *°")
                )}
              </div>
            </div>
            {hour !== "lesehore" && userPrefs.longform && (
              ResponsorialDisplay("R", adjustResp2(resp3, processedResp2))
            )}
            {hour !== "lesehore"  // in der Lesehore keine Doxologie und keine Wiederholung des Responsums
              && (!userPrefs.longform
                ? <div>
                  {doxology}
                  <Rubric> –&#8288;&#160;R</Rubric>
                </div>
                : <>
                  {ResponsorialDisplay("V", doxology)}
                  {resp1 && resp2 && (
                    ResponsorialDisplay("R", processedResp1 + " " + processedResp2)
                  )}
                </>
              )}
          </>
        )}
      </div>
    );
  };

  const PreliminaryNotes = () => {
    let note = ''
    // Anmerkung zu Allerseelen, wenn es auf einen Sonntag fällt
    if (texts.date.mmdd === '11-02' && texts.dayOfWeek === 0) {
      // alle Horen außer Vigil und Komplet
      if (!['vigil', 'komplet'].includes(hour))
        note = "Da heute das Gedächtnis Allerseelen auf einen Sonntag fällt, wird°die Messe von Allerseelen gefeiert, das°Offizium°jedoch vom°Sonntag°gebetet."
      // zusätzliche Anmerkung in Laudes und Vesper
      if (['laudes', 'vesper'].includes(hour)) {
        note += "^lIn der Feier mit dem Volk können Laudes und Vesper aus dem Offizium für die Verstorbenen genommen werden. Nutzen°Sie dafür den Schalter „Ged°der°Verst“ oben rechts."
      }
    }
    // Anmerkung zur Vesper an Allerseelen, wenn es auf einen Samstag fällt
    if (texts.date.mmdd === '11-02' && texts.dayOfWeek === 6 && hour === 'vesper') {
      // zusätzliche Anmerkung in Laudes und Vesper
      note = "Wird am heutigen Allerseelentag die Vesper mit dem Volk gefeiert, kann diese aus dem Offizium für die Verstorbenen genommen werden. Nutzen°Sie dafür den Schalter „Ged°der°Verst“ oben rechts."
    }
    if (texts.date.mmdd === '01-01' && ['invitatorium', 'lesehore', 'laudes'].includes(hour))
      note = "Ein gesegnetes neues Jahr!"
    // 24. Dezember: Psalmen vom Tag (Vorauswahl) oder vom Sa der IV. Woche (alt, s. SectionHeader.js)
    if (texts.date.mmdd === '12-24' && ['lesehore', 'laudes'].includes(hour))
      note = "Das Stundenbuch enthält heute eine widersprüchliche Rubrik zur Wahl der Psalmen. Dem°Vorbild der Liturgia Horarum entsprechend, werden hier "
        + (hour === 'lesehore' ? "die Psalmen" : "Psalmen und Canticum")
        + " vom°Tag angezeigt; es°gibt aber die Option, sie°der°Rubrik im Stundenbuch entsprechend vom Samstag der IV.°Woche zu nehmen."
    // Komplet am Heiligen Abend
    if (texts.date.mmdd === '12-24' && hour === 'komplet') {
      userPrefLanguage === '_lat'
        ? note = "Completorium dicitur tantum ab iis, qui Officio lectionis et Missæ in nocte non intersunt."
        : note = "Die Komplet wird nur von denen gebetet, die nicht an der Vigilfeier und der Mitternachtsmesse teilnehmen."
    }
    // Vesper am Gründonnerstag
    if (texts?.swd?.combined === 'q-6-4' && hour === 'vesper') {
      userPrefLanguage === '_lat'
        ? note = "Vesperæ dicuntur tantum ab iis, qui Missæ vespertinæ in Cena Domini non intersunt."
        : note = "Die Vesper wird nur von denen gebetet, die nicht an der Abendmahlsmesse teilnehmen."
    }
    // Vesper am Karfreitag
    if (texts?.swd?.combined === 'q-6-5' && hour === 'vesper') {
      userPrefLanguage === '_lat'
        ? note = "Vesperæ dicuntur tantum ab iis, qui Actioni liturgicæ postmeridianæ non intersunt."
        : note = "Die Vesper wird nur von denen gebetet, die nicht an der nachmittäglichen Feier vom Leiden und Sterben Christi teilnehmen."
    }
    // Komplet am Karsamstag
    if (texts?.swd?.combined === 'q-6-6' && hour === 'komplet') {
      userPrefLanguage === '_lat'
        ? note = "Completorium dicitur tantum ab iis, qui Vigiliæ paschali non intersunt."
        : note = "Die Komplet wird nur von denen gebetet, die nicht an der Feier der Osternacht teilnehmen."
    }
    return !note ? null : (
      <div className="long-rubric mb-0 pt-4">
        {formatPrayerText(note)}
      </div>)
  }

  const ordinariumTexts = ordinarium(texts, hour, userPrefLanguage, selectedSource, prefSolemnity, useCommemoration)
  // erweitertes Responsorium nach der Zweiten Lesung der Lesehore am 1. Adventssonntag
  // deutsch: nur im Jahr II (durch patr_resp1 = LEER ermittelt), lateinisch: in jedem Jahr
  const { advResp = '', advVers = '' } =
    (texts?.swd.combined === 'a-1-0' && hour === 'lesehore'
      && (getValue('patr_resp1') === 'LEER' || userPrefLatin))
      ? ordinarium('advent', hour, userPrefLanguage) : {};
  // Große Fürbitten aus der Karfreitagsliturgie als Option für die Vesper am Karfreitag
  const goodFriday =
    (texts?.swd.combined === 'q-6-5' && hour === 'vesper' && userPrefs.longform)
      ? ordinarium('goodFriday', hour, userPrefLanguage) : '';

  return (
    <div className="leading-[1.33em] pb-8">
      {/* Der gesamte Header-Bereich wird in einen Container mit der Klasse prayer-header-container gepackt */}
      <div className="prayer-header-container">
        <TitleBar
          title={''}
          onPrevDay={onPrevDay}
          onNextDay={onNextDay}
          swdWritten={hour === 'vesper'
            ? texts.vesper?.oblig?.swdWritten || texts.vesper?.wt?.swdWritten || texts?.swd?.written
            : texts?.swd?.written}
          padding="pr-4"
        />
        <NavigationButtons
          hour={hour}
          topButton={true}
          onBack={onBack}
          onSelectHour={onSelectHour}
          texts={texts}
          prefSolemnity={prefSolemnity}
          onMarianAntClick={texts?.komplet?.prefKomplet === 'wt' && !texts?.komplet?.showKompletWt
            ? () => setShowMarAntInVesper(v => !v) : undefined}
        />
        {/* Box für Source- bzw. KompletSelector: Hintergrund s. SELECTOR_PANEL_LIKE_MENU */}
        <div className={`bg-white ${SELECTOR_PANEL_LIKE_MENU ? 'dark:bg-gray-900' : 'dark:bg-gray-800'} rounded-sm shadow pl-2 pr-6 pb-1`}>
          {hour === "komplet" ? (
            <KompletSelector
              texts={texts}
              userPrefs={userPrefs}
              setPref={setPref}
              className="mb-4"
            />
          ) : (
            <SourceSelector
              texts={texts}
              selectedSource={selectedSource}
              prefSolemnity={prefSolemnity}
              useCommemoration={useCommemoration}
              setSelectedSource={setSelectedSource}
              setPrefSolemnity={setPrefSolemnity}
              setUseCommemoration={setUseCommemoration}
              onSelectHour={onSelectHour}
              viewMode={viewMode}
              season={season}
              hour={hour}
              // unterer Abstand kleiner als beim KompletSelector (mb-4)
              className="mb-1"
            />
          )}
        </div>
      </div>
      <div ref={textBoxRef} className="bg-white dark:bg-gray-800 rounded-sm shadow pl-2 pr-6 pb-1">
        <PreliminaryNotes />
        {ordinariumTexts.aperi && showKomplet && (
          <div className="mt-0 mb-0">
            <SectionHeader {...headerProps}
              title="VORBEREITUNGSGEBET"
              field="versikel0"
            />
            <div>{ordinariumTexts.aperi}</div>
          </div>
        )}

        {ordinariumTexts.opening[0] && showKomplet && (
          <div className="mt-0 mb-0">
            <SectionHeader {...headerProps}
              title="ERÖFFNUNG"
              field="versikel0"
            />
            {ResponsorialDisplay("V", ordinariumTexts.opening[0])}
            {ResponsorialDisplay("R", ordinariumTexts.opening[1])}
          </div>
        )}

        {ordinariumTexts.opening[2] && showKomplet && (
          <div>
            <div className="mt-1">
              {formatPrayerText(ordinariumTexts.opening[2])}
            </div>
            {formatPrayerText(ordinariumTexts.opening[3])}
          </div>
        )}

        {ordinariumTexts.confiteor && showKomplet && (
          <div>
            <SectionHeader {...headerProps}
              title="SCHULDBEKENNTNIS"
              field="versikel0"
            />
            {!ommitConfiteor && (
              <>
                <div>
                  {formatPrayerText(ordinariumTexts.confiteor)}
                </div>
                <SectionHeader {...headerProps}
                  title="VERGEBUNGSBITTE"
                  field="versikel0" />
                {ResponsorialDisplay("V", ordinariumTexts.confiteor_v)}
                <div className="-mt-3 flex gap-0">
                  <Rubric>R&nbsp;&nbsp;</Rubric>
                  Amen.
                </div>
              </>)}
          </div>
        )}

        {getValue("hymn_1") && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title="HYMNUS"
              field="hymn_1"
              onSelectHour={onSelectHour}
            />

            <HymnSelector
              texts={texts}
              hour={hour}
              season={season}
              selectedSource={selectedSource}
              prefSolemnity={prefSolemnity}
              userPrefs={userPrefs}
              userPrefLanguage={userPrefLanguage}
              formatPrayerText={formatPrayerText}
            />
          </div>
        )}

        {(getValue("psalm1") || hour === "invitatorium") && (
          <div className="my-0">
            <SectionHeader {...headerProps}
              title={"PSALMODIE"}
              field="psalm1"
            />
            <AntSelector
              options={antInv.options}
              selectedIndex={antInv.index}
              onSelect={(index) => setPref('ant0', index)}
              userPrefLanguage={userPrefLanguage}
              formatPrayerText={formatPrayerText}
            />
            {hour === "invitatorium" &&
              texts?.invitatorium?.psalms?.includes(userPrefs.inv) &&
              // Wiederholung der gewählten Antiphon an den ^INVANT-Stellen ('' = ausgeblendet)
              formatPsalm(userPrefs.inv, 0, antInv.mode, false,
                userPrefs.invRepeat ? antInv.selected : ''
              )}
            {hour !== "invitatorium" &&
              [1, 2, 3].map((num) => {
                const psalm = getValue(`psalm${num}`);
                const ant = getValue(`ant${num}`);
                if (!psalm && !ant) return null;

                // Antiphon mit Alternativen: Auswahl nur vor dem 1. Psalm (ohne Rubrik),
                // die Wahl gilt für alle drei Antiphonen (userPrefs.ant1);
                // vor dem 2. und 3. Psalm sowie in den Wiederholungen steht nur die gewählte Antiphon
                const antPs = getAntiphons(`ant${num}`, `mode${num}`, 'ant1');
                const hasAlternatives = antPs.options.length > 1;
                const mode = (hasAlternatives ? antPs.mode : getValue(`mode${num}`)) || getValue('mode0');
                const ant0 = getValue(`ant0`);
                const antIsFirst = ant0 ? ant0.includes('^FIRST')
                  : ant?.includes('^FIRST')

                return (
                  <div key={num}>
                    {/* Psalmauswahl direkt vor dem Psalm (bleibt leer, wenn keine Auswahl besteht) */}
                    <SectionHeader {...headerProps}
                      title="psalmSelector"
                      field={`psalm${num}`}
                    />
                    {ant && !hasAlternatives && (
                      <div className={`mb-3 ${num > 1 ? 'mt-6' : ''}`}>
                        {formatPrayerText(ant, `${num}. Ant.°°`)}
                      </div>
                    )}
                    {hasAlternatives && num === 1 && (
                      <AntSelector
                        options={antPs.options}
                        selectedIndex={antPs.index}
                        onSelect={(index) => setPref('ant1', index)}
                        userPrefLanguage={userPrefLanguage}
                        formatPrayerText={formatPrayerText}
                        showRubric={false}
                        marker="1. Ant.°°"
                      />
                    )}
                    {hasAlternatives && num > 1 && antPs.selected && (
                      <div className="mb-3 mt-6">
                        {formatPrayerText(antPs.selected, `${num}. Ant.°°`)}
                      </div>
                    )}
                    {psalm && formatPsalm(psalm, hour === 'vigil' ? num : -1, mode, antIsFirst)}
                    {ant && !hasAlternatives && formatPrayerText(ant, `Ant.°°`)}
                    {hasAlternatives && antPs.selected && formatPrayerText(antPs.selected, `Ant.°°`)}
                  </div>
                );
              })}
            {antInv.selected && formatPrayerText(antInv.selected, "Ant.°°")}
          </div>
        )}
        {getValue("versikel0") && (
          <div>
            <SectionHeader {...headerProps}
              title="VERSIKEL"
              field="versikel0" />
            {getValue("versikel0") && ResponsorialDisplay("V", getValue("versikel0"))}
            {getValue("versikel1") && ResponsorialDisplay("R", getValue("versikel1"))}
          </div>
        )}

        <LectureSelector
          texts={texts}
          hour={hour}
          selectedSource={selectedSource}
          prefSolemnity={prefSolemnity}
          userPrefLanguage={userPrefLanguage}
          formatPrayerText={formatPrayerText}
          getValue={getValue}
          headerProps={headerProps}
          ComposeResponse={ComposeResponse}
          advResp={advResp}
        />

        {/* erweitertes Responsorium am 1. Adventssonntag Jahr II */}
        {advResp && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title="RESPONSORIUM"
              field="resp1" />
            <div className="flex gap-0">
              <Rubric>R&nbsp;&nbsp;</Rubric>
              <div>
                {advResp.map((respPart, index) => (
                  <span key={`resp-main-${index}`}>
                    {formatPrayerText(respPart)}
                    {index < advResp.length - 1 && <Rubric> *&nbsp;</Rubric>}
                  </span>
                ))}
              </div>
            </div>
            {/* Drei ComposeResponse-Abschnitte */}
            {advVers.slice(0, 3).map((versText, index) => (
              <ComposeResponse
                key={`prayer-response-${index}`}
                resp3={versText}
                resp2={advResp[index + 1]}
              />
            ))}
            {/* Letzter Vers (Doxologie) ohne Response */}
            {advVers[3] && ResponsorialDisplay("V", advVers[3])}

            {/* Wiederholung der vier resp-Elemente */}
            <div className="flex gap-0">
              <Rubric>R&nbsp;&nbsp;</Rubric>
              <div>
                {advResp.map((respPart, index) => (
                  <span key={`resp-main-${index}`}>
                    {formatPrayerText(respPart)}
                    {index < advResp.length - 1 && <Rubric> *&nbsp;</Rubric>}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {(texts?.rank?.hasVigil || prefSolemnity) && hour === 'lesehore'
          //im Totenoffizium keine Vigil, z.B. Allerseelen am Sonntag
          && prefSolemnity !== 'verst' && (
            <button
              id="scroll-to-TeDeum"
              onClick={() => {
                onSelectHour('vigil', texts)
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              className="scroll-mt-32 mt-6 text-left long-rubric"
              aria-hidden="true"
            >
              {'Für eine Feier als Vigil: '}
              <span className='font-bold text-[1.1em]'>
                CANTICA&nbsp;<span className='font-normal'>und</span>&nbsp;EVANGELIUM&nbsp;&nbsp;→</span>
            </button>
          )}

        {ordinariumTexts.cant && showKomplet && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title={ordinariumTexts.titel}
              field="antev"
            />
            <AntSelector
              options={antEv.options}
              selectedIndex={antEv.index}
              onSelect={(index) => setPref('antev', index)}
              userPrefLanguage={userPrefLanguage}
              formatPrayerText={formatPrayerText}
            />
            <div className="mb-4">
              {formatPsalm(ordinariumTexts, 'BuM', antEv.mode)}
            </div>
            {antEv.selected && (
              <div className="mb-0">
                {formatPrayerText(antEv.selected, "Ant.°°")}
              </div>
            )}
          </div>
        )}
        {getValue("bitten") && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title={"BITTEN"}
              field="bitten"
            />
            {getValue("bitten_e") && !goodFriday && (
              <div className="mb-2">
                {formatPrayerText(getValue("bitten_e"))}
              </div>
            )}
            {getValue("bitten_r") && !goodFriday && (
              <div className="mb-2">
                {formatPrayerText(getValue("bitten_r"), "R°°")}
              </div>
            )}
            {getValue("bitten") && !goodFriday && (
              <div className="mb-[-0.75em]">
                {formatPrayerText(getValue("bitten"), userPrefs.longform ? "^R:" + getValue("bitten_r") : '')}
              </div>
            )}
            {goodFriday && (
              <div className="mb-[-0em]">
                {formatPrayerText(goodFriday.intercessions)}
              </div>
            )}
          </div>
        )}

        {ordinariumTexts.vu && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title={"VATERUNSER"}
              field=""
            />
            <div className="mb-0 whitespace-pre-wrap">
              {formatPrayerText(ordinariumTexts.vu)}
            </div>
          </div>
        )}

        {ordinariumTexts.closing.lesehore && (
          <div className="mt-3 long-rubric" aria-hidden="true">
            {ordinariumTexts.closing.lesehore}
          </div>
        )}

        {hour !== "invitatorium" && hour !== "komplet" && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title="ORATION"
              field="oration" />
            {getValue("oration") && (
              <div className="whitespace-pre-wrap">
                {formatPrayerText(
                  getValue("oration"),
                  useCommemoration ? "commemoration" : ""
                )}
              </div>
            )}
          </div>
        )}

        {getValue("oration_komplet") && (
          <div className="mb-0">
            <SectionHeader {...headerProps}
              title="ORATION"
              field="oration_komplet" />
            <div>{formatPrayerText(getValue("oration_komplet"))}</div>
          </div>
        )}

        {texts?.rank?.isCommemoration &&
          !prefSolemnity &&
          !(hour === "vesper" && texts?.rank?.hasErsteVesper) &&
          ["lesehore", "laudes", "vesper"].includes(hour) &&
          sourceKeys.some(key => texts?.laudes?.[key]?.oration) && (
            <>
              <div >
                <SourceSelector
                  texts={texts}
                  selectedSource={selectedSource}
                  prefSolemnity={prefSolemnity}
                  useCommemoration={useCommemoration}
                  setSelectedSource={setSelectedSource}
                  setPrefSolemnity={setPrefSolemnity}
                  setUseCommemoration={setUseCommemoration}
                  onSelectHour={onSelectHour}
                  viewMode={viewMode}
                  season={season}
                  hour={hour}
                  className="mb-4"
                  reduced={true}
                />

                {getValue("c_patr_text") && useCommemoration && (
                  <div className="mb-0">
                    <SectionHeader {...headerProps}
                      title="ZWEITE LESUNG"
                      field="patr_text" />
                    <div>
                      <div className="text-[0.9em] italic">
                        {formatPrayerText(getValue("c_patr_autor"))}
                      </div>
                      {formatPrayerText(getValue("c_patr_werk"))}
                      {formatPrayerText(getValue("c_patr_text"))}
                    </div>
                  </div>
                )}

                {getValue("c_patr_resp1") && useCommemoration && (
                  <div className="mb-0">
                    <SectionHeader {...headerProps}
                      title="RESPONSORIUM"
                      field="resp1" />
                    <ComposeResponse
                      resp0={null}
                      resp1={getValue("c_patr_resp1")}
                      resp2={getValue("c_patr_resp2")}
                      resp3={getValue("c_patr_resp3")}
                    />
                  </div>
                )}

                {getValue("c_antev") && useCommemoration && (
                  <div className="mx-0">
                    <SectionHeader {...headerProps}
                      title={`${ordinariumTexts.titel}-ANTIPHON`}
                      field="antev"
                    />
                    <div className="mb-0">
                      {formatPrayerText(getValue("c_antev"))}
                    </div>
                  </div>
                )}

                {getValue("c_oration") && useCommemoration && (
                  <div className="mx-0">
                    <SectionHeader {...headerProps}
                      title="ORATION"
                      field="oration" />
                    <div className="whitespace-pre-wrap">
                      {formatPrayerText(getValue("c_oration"))}
                    </div>
                  </div>
                )}
              </div>
            </>
          )}

        {ordinariumTexts.closing.lhCommemoration && (
          <div className="mt-3 long-rubric" aria-hidden="true">
            {ordinariumTexts.closing.lhCommemoration}
          </div>
        )}

        {ordinariumTexts.closing[0] && showKomplet && (
          <div className="mb-0 mt-0">
            <SectionHeader {...headerProps}
              title="ABSCHLUSS"
              field="versikel0"
            />
            {ResponsorialDisplay("V", ordinariumTexts.closing[0])}
            {ResponsorialDisplay("R", ordinariumTexts.closing[1])}
            <div className="mt-3 long-rubric" aria-hidden="true">
              {ordinariumTexts.closing[2]}
            </div>
          </div>
        )}

        {((hour === 'komplet' && showKomplet)
          || (hour === 'vesper' && showMarAntInVesper)
        ) && (
            <div className="mb-0">
              <SectionHeader {...headerProps}
                title="MARIANISCHE ANTIPHON"
                field="marant"
              />
              <MarAntSelector
                season={season}
                selectedDate={selectedDate}
                swdCombined={texts?.swd?.combined}
                userPrefLatin={userPrefLatin}
                formatPrayerText={formatPrayerText}
                noSelection={hour === 'vesper'}
              />
            </div>
          )}
      </div>

      <div className="mt-2">
        <NavigationButtons
          hour={hour}
          onBack={onBack}
          onSelectHour={onSelectHour}
          texts={texts}
          onMarianAntClick={texts?.komplet?.prefKomplet === 'wt' && !texts?.komplet?.showKompletWt
            ? () => setShowMarAntInVesper(v => !v) : undefined}
        />
      </div>
    </div>
  );
};

export { PrayerMenu, PrayerTextDisplay, PrayerHours, TextSources };

export default function Stundenbuch() {
  setLocalStorage('unlockBenedictine', 'unlocked'); // Always unlock Benedictine option

  // One-Time-Migration: prefLanguage/languages "_cant" (frühere Sprachvariante) -> showCantMarker-State.
  // Muss vor den useState-Initialisierungen unten laufen, die aus dem LocalStorage lesen.
  if (localStorage.getItem('prefLanguage') === '_cant') {
    setLocalStorage('prefLanguage', '');
    setLocalStorage('showCantMarker', 'true');
  }
  const storedLanguages = JSON.parse(localStorage.getItem('languages') || 'null');
  if (storedLanguages && storedLanguages.includes('_cant')) {
    const migratedLanguages = storedLanguages.map(l => l === '_cant' ? '' : l);
    setLocalStorage('languages', JSON.stringify(
      migratedLanguages[0] === migratedLanguages[1] ? ['aus', 'aus'] : migratedLanguages
    ));
  }

  const wakeLock = useWakeLock();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [entryDate, setEntryDate] = useState(new Date());
  const scrollViewsRef = useRef(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [theme, setTheme] = useState(() => localStorage.getItem("theme") || "dark");
  const [rubricColor, setRubricColor] = useState(() => {
    const stored = localStorage.getItem("rubricColor");
    if (stored) return stored;
    // Startwert: hell → rot, dunkel oder noch nicht gesetzt → gold
    return (localStorage.getItem("theme") === "light") ? "red" : "gold";
  });
  const [selectedSource, setSelectedSource] = useState("oblig");
  const [prefSolemnity, setPrefSolemnity] = useState("");
  const [useCommemoration, setUseCommemoration] = useState(false);
  const [selectedHour, setSelectedHour] = useState(null);
  const [texts, setTexts] = useState(null);

  // Auswahl des Nutzers innerhalb der Hore (s. defaultUserPrefs oben).
  // Liegt hier und nicht in PrayerTextDisplay: Diese Komponente wird beim Wechsel der Hore
  // über das Horen-Menü neu aufgebaut, dabei ginge die Auswahl (z. B. Comm 2) verloren.
  const [userPrefs, setUserPrefs] = useState(() => defaultUserPrefs(texts));

  // Neuer Tag bzw. neue Quelle (texts wird dann neu berechnet): Ausgangswerte
  useEffect(() => {
    setUserPrefs(defaultUserPrefs(texts));
  }, [texts]);

  // Wechsel der Hore (läuft nach dem Effekt oben)
  useEffect(() => {
    // bei Erster Vesper überschreibt deren Commune-Vorgabe den Ausgangswert
    const useErsteVesperComm = selectedHour === 'vesper' && texts?.rank?.hasErsteVesper && texts?.vesper?.prefComm;
    setUserPrefs(prev => {
      const lastComm = prev.comm > 0 ? prev.comm : prev.lastComm;
      return {
        ...prev,
        // „Wt“ (comm = 0) gilt nur für die Hore, in der es gewählt wurde: zurück zur Vorauswahl
        // (ist diese das Commune, dann das zuletzt gewählte);
        // eine Wahl von Comm 1/2 bleibt dagegen über den Tag erhalten
        // (s. doc/Klärung Psalmodie und Commune.md, A8)
        comm: useErsteVesperComm ? texts.vesper.prefComm
          : prev.comm === 0 ? (texts?.prefComm ? lastComm : 0) : prev.comm,
        lastComm,
        // Psalmen vom Wt (auch ErgPs | Wt) gelten nur für die Hore, in der sie gewählt wurden (F7)
        psalmsWt: false,
        longform: localStorage.getItem('prefLongform') === 'true',
        alternativePsalms: texts?.rank?.useAlternativePsalms ? 1 : 0,
        // gewählte Antiphon gilt nur für die Hore, in der sie gewählt wurde
        ant0: 0,
        antev: 0,
        ant1: 0,
      };
    });
  }, [selectedHour, texts]);

  // Gedenktage mit erweiterten Eigentexten (Merkmal 'LuV' bzw. 'TSN' im farbe-Feld, s. GetValue.js):
  // In den betreffenden Horen ist das Commune die Vorauswahl, die der Nutzer wechseln kann
  // (das zuletzt gewählte, sonst Comm 1);
  // in den übrigen Horen bleibt es wie an jedem Gedenktag beim Wochentag (Ausgangswert des Tages).
  // Wird bei jedem Wechsel der Hore bzw. der Quelle neu gesetzt; an anderen Tagen ohne Wirkung.
  useEffect(() => {
    const memorialFarbe = texts?.rank?.date < 3 ? texts?.laudes?.[selectedSource]?.farbe : undefined;
    const hasLuV = memorialFarbe?.includes('LuV');
    const hasTSN = memorialFarbe?.includes('TSN');
    if (!hasLuV && !hasTSN) return;
    // Erste Vesper des folgenden Tages hat eigene Commune-Vorgabe (s. Effekt oben)
    if (selectedHour === 'vesper' && texts?.rank?.hasErsteVesper) return;
    const useCommune = (hasLuV && ['laudes', 'vesper'].includes(selectedHour))
      || (hasTSN && ['terz', 'sext', 'non'].includes(selectedHour));
    setUserPrefs(prev => ({ ...prev, comm: useCommune ? (prev.lastComm || 1) : (texts?.prefComm || 0) }));
  }, [selectedHour, texts, selectedSource]);
  const [diocese, setDiocese] = useState(() => localStorage.getItem('diocese') || 'Fulda');
  const [expandedDeceased, setExpandedDeceased] = useState({});
  const [prefFootnotes, setPrefFootnotes] = useState(() => localStorage.getItem("prefFootnotes") === "false" ? false : true);
  const [skipPersonal, setSkipPersonal] = useState(() => localStorage.getItem("skipPersonal") === "true");
  const [delaySolemnity, setDelaySolemnity] = useState(() => {
    const stored = localStorage.getItem('delaySolemnity');
    return stored ? JSON.parse(stored) : { epiphany: false, ascension: 0, corpusXP: 0 };
  });
  const [deceasedMode, setDeceasedMode] = useState(() => localStorage.getItem("deceasedMode") || "recent");
  const [userPrefLanguage, setUserPrefLanguage] = useState(() => localStorage.getItem("prefLanguage") || "");
  const [userPrefLatin, setUserPrefLatin] = useState(() => localStorage.getItem("prefLanguage") === "_lat");
  const [showCantMarkers, setShowCantMarkers] = useState(() => localStorage.getItem("showCantMarker") === "true");
  const [baseFontSize, setBaseFontSize] = useTouchZoom(
    14,
    8,
    24,
    0.7,
    showDatePicker
  );
  const [baseFontFamily, setBaseFontFamily] = useState(
    () => localStorage.getItem("baseFontFamily") || "cambria, georgia, serif"
  );
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("fontSize");
  const [isNarrowScreen, setIsNarrowScreen] = useState(false);

  const horaTimerRef = useRef(null);
  const getDateString = (delay = 0) => {
    const d = new Date();
    d.setDate(d.getDate() + delay);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };
  const toLocalDateString = (date) =>
    `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
  const isDateToday = (date) => toLocalDateString(date) === getDateString(0);
  const [prayedHours, setPrayedHours] = useState(() => {
    const today = getDateString(0);
    const tomorrow = getDateString(1);
    const stored = localStorage.getItem("prayedHours");
    if (!stored) return {};
    const parsed = JSON.parse(stored);
    // Nur heute und morgen behalten, ältere Einträge verwerfen
    const cleaned = {};
    if (parsed[today]) cleaned[today] = parsed[today];
    if (parsed[tomorrow]) cleaned[tomorrow] = parsed[tomorrow];
    return cleaned;
  });

  const [debugLog, setDebugLog] = useState([]);

  const addDebugLog = (message) => {
    setDebugLog(prev => [...prev.slice(-10), `${new Date().toLocaleTimeString()}: ${message}`]);
    console.log(message);
  };

  const startViewMode = localStorage.getItem("startViewMode") || "prayer";
  const lastVisit = () => localStorage.getItem("lastVisit") || null;
  const todayVisit = () => new Date().toISOString().split("T")[0]; // Format YYYY-MM-DD
  const [viewMode, setViewMode] = useState(() => {
    if (localStorage.getItem('diocese') !== 'Fulda')
      return 'prayer'
    else return startViewMode === "directory" ||
      (startViewMode === "auto" && todayVisit() !== lastVisit())
      ? "directory"
      : "prayer"
  }); // 'directory', 'deceased', 'prayer', 'prayerText', 'settings'

  const formatDate = useCallback(
    (date, forDisplay = false) => {
      if (forDisplay && isNarrowScreen) {
        // Short format for narrow screens: DD.MM.YY
        const day = date.getDate().toString().padStart(2, "0");
        const month = (date.getMonth() + 1).toString().padStart(2, "0");
        const year = date.getFullYear().toString().slice(-2);
        return `${day}.${month}.${year}`;
      }
      // Original format for wider screens: DD. Month YYYY
      return `${date.getDate()}. ${months[date.getMonth()]} ${date.getFullYear()}`;
    },
    [isNarrowScreen]
  ); // months ist konstant, daher keine Dependency nötig

  const [dateChangeSource, setDateChangeSource] = useState("navigation"); // 'navigation' oder 'scroll'
  const [widthForHymns, setWidthForHymns] = useState(window.innerWidth / baseFontSize);

  useEffect(() => {
    const checkScreenWidthInEm = () => {
      // 1pt=4/3px, 0.7 als Puffer für Padding
      setWidthForHymns((window.innerWidth / baseFontSize * .75) - .7);
    };

    checkScreenWidthInEm();
    window.addEventListener('resize', checkScreenWidthInEm);
    return () => {
      window.removeEventListener('resize', checkScreenWidthInEm);
    };
  }, [window.innerWidth, baseFontSize]);


  // Gebets-Timer: startet wenn eine Hore geöffnet wird, stoppt beim Verlassen oder Horenwechsel
  useEffect(() => {
    clearTimeout(horaTimerRef.current);
    horaTimerRef.current = null;
    const todayStr = getDateString(0);
    const tomorrowStr = getDateString(1);
    const selectedDateStr = toLocalDateString(selectedDate);
    const selectedDateHours = prayedHours[selectedDateStr] || [];
    const isToday = selectedDateStr === todayStr;
    // Antizipation der Lesehore: Lesehore des Folgetags gilt als gebetet,
    // wenn heute bereits Vesper oder Komplet gebetet wurde
    const todayHours = prayedHours[todayStr] || [];
    const canAnticipate = selectedDateStr === tomorrowStr
      && selectedHour === "lesehore"
      && (todayHours.includes("vesper") || todayHours.includes("komplet"));
    if (viewMode === "prayerText" && (isToday || canAnticipate) && !selectedDateHours.includes(selectedHour)) {
      const hour = selectedHour;
      const dateStr = selectedDateStr;
      horaTimerRef.current = setTimeout(() => {
        horaTimerRef.current = null;
        setPrayedHours(prev => {
          const prevHours = prev[dateStr] || [];
          if (prevHours.includes(hour)) return prev;
          const updated = { ...prev, [dateStr]: [...prevHours, hour] };
          localStorage.setItem("prayedHours", JSON.stringify(updated));
          return updated;
        });
      }, 50000);
    }
  }, [viewMode, selectedHour, selectedDate]);

  // Aktiviere Wake Lock wenn die App im prayer oder prayerText Modus ist
  useEffect(() => {
    if (viewMode !== "prayerText") {
      setLocalStorage('ommitOpening', 'false')
    }
    if (viewMode === "prayer" || viewMode === "prayerText") {
      wakeLock.requestWakeLock();
    } else {
      wakeLock.releaseWakeLock();
    }
  }, [viewMode]);

  useEffect(() => {
    if (lastVisit() !== todayVisit()) {
      if (viewMode === "directory") {
        setLocalStorage("lastVisit", "directory");
      } else if (lastVisit() === "directory") {
        setLocalStorage("lastVisit", todayVisit());
      }
    }
  }, [viewMode, todayVisit]);

  useEffect(() => {
    // Formatiere das Datum zu YYYY-MM-DD
    const formatDate = (date) => {
      if (!date) return false;
      return new Date(date).toISOString().split("T")[0];
    };

    const savedDate = localStorage.getItem("selectedDate");
    const currentDateFormatted = formatDate(selectedDate);

    let newSelectedDate = false;
    if (viewMode === "prayer" || viewMode === "prayerText") {
      newSelectedDate = currentDateFormatted;
    }
    setLocalStorage("selectedDate", newSelectedDate);

    if (savedDate !== currentDateFormatted) {
      setSelectedSource("oblig");
      setPrefSolemnity("");
      setUseCommemoration(false);
    }
  }, [selectedDate, viewMode]);

  useEffect(() => {
    const processedData = processBrevierData(selectedDate);
    setTexts(processedData);
    console.log("neue Texte:", processedData);

    if (viewMode === "prayerText" && selectedHour === "vigil" &&
      !processedData?.rank?.hasVigil) {
      setSelectedHour("lesehore")
    }
  }, [selectedDate, selectedSource, diocese, delaySolemnity]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
    document.body.classList.toggle("dark", theme === "dark");
    setLocalStorage("theme", theme);

    // Pull-to-Refresh verhindern
    document.documentElement.style.overscrollBehavior = 'none';
    document.body.style.overscrollBehavior = 'none';
  }, [theme]);

  useEffect(() => {
    document.documentElement.classList.toggle("rubric-red", rubricColor === "red");
    setLocalStorage("rubricColor", rubricColor);
  }, [rubricColor]);

  useEffect(() => {
    document.documentElement.style.fontSize = baseFontSize;
    setLocalStorage("baseFontSize", baseFontSize);
  }, [baseFontSize]);

  useEffect(() => {
    setLocalStorage("prefFootnotes", prefFootnotes);
  }, [prefFootnotes]);

  useEffect(() => {
    setLocalStorage("deceasedMode", deceasedMode);
  }, [deceasedMode]);

  useEffect(() => {
    setUserPrefLatin(userPrefLanguage === "_lat");
  }, [userPrefLanguage]);

  const allEntries = useMemo(() => {
    const entries = [];
    Object.entries(liturgicalData).forEach(([year, yearData]) => {
      Object.entries(yearData).forEach(([month, monthData]) => {
        Object.entries(monthData).forEach(([day, data]) => {
          entries.push({
            date: new Date(parseInt(year), parseInt(month) - 1, parseInt(day)),
            ...data,
          });
        });
      });
    });
    return entries.sort((a, b) => a.date - b.date);
  }, []); // Leeres Dependency Array, da liturgicalData konstant ist

  // Handler für Datumsänderungen
  const handleDateSelect = (date) => {
    const newDate = new Date(date);

    // In den ScrollableViews das entryDate ändern
    if (viewMode === "directory" || viewMode === "deceased") {
      // Direktes Setzen des entryDate in der ScrollableViews-Komponente
      setEntryDate(newDate);
    } else {
      // In allen anderen Ansichten das selectedDate ändern
      setSelectedDate(newDate);
    }

    setShowDatePicker(false);
  };


  const handleToday = () => {
    const today = new Date();

    if (viewMode === "directory" || viewMode === "deceased") {
      // In ScrollableViews entryDate auf heute setzen
      setEntryDate(today);
    } else {
      // In anderen Ansichten das selectedDate ändern
      setSelectedDate(today);
    }
  };


  // Callback für Änderungen am entryDate in ScrollableViews
  const handleEntryDateChange = (newDate) => {
    // Optional: Auch das selectedDate der Hauptkomponente aktualisieren
    // Hier können Sie entscheiden, ob das globale selectedDate synchronisiert werden soll
    // setSelectedDate(newDate);

    // Oder nur für Debug-Zwecke loggen
    console.log("entryDate geändert:", formatDate(newDate));
  };

  const parseDateString = (dateStr) => {
    const match = dateStr.match(/^(\d{1,2})[.-/](\d{1,2})[.-/](\d{2}|\d{4})$/);
    if (!match) return null;

    let [, day, month, year] = match;
    day = parseInt(day, 10);
    month = parseInt(month, 10) - 1;
    year = parseInt(year, 10);

    if (year < 100) {
      year += year < 70 ? 2000 : 1900;
    }

    const date = new Date(year, month, day);

    if (
      date.getFullYear() !== year ||
      date.getMonth() !== month ||
      date.getDate() !== day
    ) { return null; }

    return date;
  };

  const DatePicker = () => {
    const [viewDate, setViewDate] = useState(new Date(selectedDate));
    const firstDayOfMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth(),
      1
    );
    const startingDay = firstDayOfMonth.getDay() || 7;
    const daysInMonth = new Date(
      viewDate.getFullYear(),
      viewDate.getMonth() + 1,
      0
    ).getDate();

    const days = Array.from({ length: 42 }, (_, i) => {
      const day = i - (startingDay - 2);
      return day > 0 && day <= daysInMonth ? day : null;
    });

    return (
      <div
        className="absolute left-0 right-0 mt-1 p-2
        bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100
        border dark:border-gray-700 rounded shadow-lg z-50"
        style={{
          ...datePickerStyle,
          position: "fixed", // Änderung zu fixed positioning
          top: "60px", // Fester Abstand von oben
          left: "50%", // Zentrieren
          transform: "translateX(-50%)", // Zentrieren
          width: "90%", // Breite auf Mobilgeräten
          maxWidth: "300px", // Maximale Breite
        }}
      >
        <div className="flex justify-between mb-2">
          <button
            onClick={() =>
              setViewDate((date) => {
                const newDate = new Date(date);
                newDate.setMonth(date.getMonth() - 1);
                return newDate;
              })
            }
            className="px-2"
          >
            ←
          </button>
          <div>
            {months[viewDate.getMonth()]} {viewDate.getFullYear()}
          </div>
          <button
            onClick={() =>
              setViewDate((date) => {
                const newDate = new Date(date);
                newDate.setMonth(date.getMonth() + 1);
                return newDate;
              })
            }
            className="px-2"
          >
            →
          </button>
        </div>

        <div className="grid grid-cols-7 gap-0.5 text-center">
          {["Mo", "Di", "Mi", "Do", "Fr", "Sa", "So"].map((day) => (
            <div key={day} className="font-bold py-1">
              {day}
            </div>
          ))}
          {days.map((day, index) => {
            const isSelected =
              day === selectedDate.getDate() &&
              viewDate.getMonth() === selectedDate.getMonth() &&
              viewDate.getFullYear() === selectedDate.getFullYear();

            return (
              <button
                key={index}
                onClick={() => {
                  if (day) {
                    const newDate = new Date(
                      viewDate.getFullYear(),
                      viewDate.getMonth(),
                      day
                    );
                    handleDateSelect(newDate);
                    setShowDatePicker(false);
                  }
                }}
                className={`py-1 ${day ? "hover:bg-gray-100 dark:hover:bg-gray-700" : ""
                  }
                                    ${isSelected
                    ? "bg-blue-100 dark:bg-blue-900"
                    : ""
                  }`}
                disabled={!day}
              >
                {day}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const ThemeMenu = () => {
    const [tempFontSize, setTempFontSize] = useState(baseFontSize);
    const menuRef = useRef(null);
    const sections = ["fontSize", "theme", "language", "footnotes", "personalData", "deceased", "view"];
    const [storedPrefLanguage, setStoredPrefLanguage] = useState(() => localStorage.getItem("prefLanguage") || "");
    const [storedShowCantMarkers, setStoredShowCantMarkers] = useState(() => localStorage.getItem("showCantMarker") === "true");
    const unlockBenedictine = localStorage.getItem("unlockBenedictine") === "unlocked" ? true : false;

    const toggleMenu = () => {
      setIsMenuOpen((prev) => !prev);
      if (!isMenuOpen) {
        setActiveSection(sections[0]);
      }
    };

    const handleSectionChange = (sectionIndex) => {
      setActiveSection(sections[sectionIndex]);
    };

    // Speichert die aktuelle Sprach-/Gesangs-Einstellung als Voreinstellung für den Programmstart
    // (ersetzt die frühere LongPress-Funktion auf den Sprachwahl-Buttons)
    const handleSaveLanguageDefault = () => {
      setLocalStorage("prefLanguage", userPrefLanguage);
      setLocalStorage("showCantMarker", String(showCantMarkers));
      setStoredPrefLanguage(userPrefLanguage);
      setStoredShowCantMarkers(showCantMarkers);
    };

    const handleFontSizeChange = (increase) => {
      const change = increase ? 1 : -1;
      const newSize = tempFontSize + change;
      if (newSize >= 8 && newSize <= 24) {
        setTempFontSize(newSize);
        setBaseFontSize(newSize);
      }
    };

    // Funktion für Rechtsklick auf Einstellungen-Button
    const handleMariendonk = (e) => {
      e.preventDefault();
      e.stopPropagation();

      const currentValue = localStorage.getItem("mariendonk");

      // Wenn der Wert bereits "true" oder "false" ist, umschalten
      if (currentValue === "true") {
        localStorage.setItem("mariendonk", "false");
        alert("mariendonk: false");
        return;
      } else if (currentValue === "false") {
        localStorage.setItem("mariendonk", "true");
        alert("mariendonk: true");
        return;
      }

      // Ansonsten Passwort abfragen
      let password;
      do {
        password = prompt("Passwort für Admin-Einstellungen?");
        if (password === null) {
          // Benutzer hat abgebrochen
          return;
        }
        if (password === "mariendonk") {
          localStorage.setItem("mariendonk", "true");
          alert("mariendonk: true");
          return;
        }
      } while (password !== "mariendonk");
    };

    // Modified click outside handler
    useEffect(() => {
      const handleClickOutside = (event) => {
        // Check if click target is a button inside the menu
        const isMenuButton =
          event.target.closest("button") &&
          menuRef.current?.contains(event.target);

        if (
          menuRef.current &&
          !menuRef.current.contains(event.target) &&
          !isMenuButton
        ) {
          setIsMenuOpen(false);
        }
      };

      document.addEventListener("mousedown", handleClickOutside);
      return () =>
        document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Hilfsfunktion zur Anzeige des Sprachnamens
    const getLanguageName = (code) => {
      switch (code) {
        case "": return "Stundenbuch";
        case "_lat": return "Latein";
        case "_neu": return "neue EÜ";
        case "_ben": return "Münsterschwarzacher\u00a0Psalter";
        default: return "Unbekannt";
      }
    };

    // Hilfsfunktion für die Sprachauswahl-Buttons
    const LanguageButton = (value, label, className = "col-span-1") => {
      return (
        <button
          onClick={() => setUserPrefLanguage(value)}
          className={`${className} px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded select-none touch-none ${userPrefLanguage === value ? "bg-orange-100 dark:bg-yellow-400/60" : ""
            }`}
        >
          {label}
        </button>
      );
    };

    const renderDescriptionItem = (label, description, useIndent = true) => {
      const indentStyle = !useIndent ? {} : {
        display: 'grid',
        gridTemplateColumns: '1.6rem 1fr',
        gap: '0.5em',
        alignItems: 'start'
      }
      return (
        <div style={indentStyle}>
          <span className="text-gray-700 dark:text-gray-300 whitespace-nowrap">
            {label}{`${useIndent ? '' : ' '}`}
          </span>
          <span className="text-gray-500 dark:text-gray-400">
            {description}
          </span>
        </div>
      );
    };

    return (
      <div className="relative" ref={menuRef}>
        <button
          onClick={toggleMenu}
          className="py-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700"
          aria-label="Theme menu"
        >
          <Menu className="w-6 h-6 text-gray-700 dark:text-gray-300" />
        </button>

        {isMenuOpen && (
          <div className="fixed sm:absolute left-0 sm:left-auto right-0 sm:right-auto top-16 sm:top-auto sm:mt-2 mx-4 sm:mx-0 w-80 bg-white/90 dark:bg-gray-700/95 rounded-lg shadow-lg border dark:border-gray-600 z-50">
            {/* Font Size Section */}
            <div
              className={`px-3 py-1 cursor-pointer ${activeSection === "fontSize"
                ? "bg-gray-100 dark:bg-gray-600"
                : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("fontSize"))}
            >
              <div className="flex items-center gap-3">
                <div className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                  Schriftgröße
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFontSizeChange(false);
                    }}
                    className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300"
                  >
                    –
                  </button>
                  <span className="w-5 text-center text-sm text-gray-700 dark:text-gray-300">{tempFontSize}</span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">pt</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleFontSizeChange(true);
                    }}
                    className="px-2 py-0.5 bg-gray-100 dark:bg-gray-700 rounded hover:bg-gray-200 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-300"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Font Family Section */}
            <div className="px-3 py-1">
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Schriftart
              </div>
              <div className="flex gap-1">
                {FONT_FAMILIES.map(({ key, label, value }) => (
                  <button
                    key={key}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setBaseFontFamily(value);
                      setLocalStorage("baseFontFamily", value);
                    }}
                    style={{ fontFamily: value }}
                    className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${baseFontFamily === value ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Theme Section */}
            <div
              className={`px-3 py-1 cursor-pointer ${activeSection === "theme" ? "bg-gray-100 dark:bg-gray-600" : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("theme"))}
            >
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Design und Rubrikenfarbe
              </div>
              <div className="grid grid-cols-2 gap-1">
                {[
                  { themeVal: "light", colorVal: "red", label: "hell / rot" },
                  { themeVal: "dark", colorVal: "red", label: "dunkel / rot" },
                  { themeVal: "light", colorVal: "gold", label: "hell / gold" },
                  { themeVal: "dark", colorVal: "gold", label: "dunkel / gold" },
                ].map(({ themeVal, colorVal, label }) => (
                  <button
                    key={`${themeVal}-${colorVal}`}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setTheme(themeVal);
                      setRubricColor(colorVal);
                    }}
                    className={`px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${theme === themeVal && rubricColor === colorVal
                      ? "bg-orange-100 dark:bg-yellow-400/60"
                      : ""
                      }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Sprache Section */}
            <div
              className={`px-3 py-1 cursor-pointer ${activeSection === "language" ? "bg-gray-100 dark:bg-gray-600" : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("language"))}
            >
              <div className="flex items-baseline gap-2 mb-0">
                <div className="text-sm font-semibold text-gray-500 dark:text-gray-400">
                  Sprache/Übersetzung
                </div>
                <LanguageProgress />
              </div>
              <div className="mb-1 text-xs text-gray-500 dark:text-gray-400">
                {renderDescriptionItem("StB:", "Stundenbuch: Einheitsübersetzung von 1983")}
                {renderDescriptionItem("lat.:", "Nova Vulgata")}
                {unlockBenedictine && renderDescriptionItem("Ben:", "Benediktinisches Antiphonale / Münsterschwarzacher Psalter")}
                {renderDescriptionItem("neu:", "Einheitsübersetzung von 2016")}
                <div className="mt-1.5">
                  {renderDescriptionItem("cant:", "Psalmen zum Singen eingerichtet")}
                </div>
              </div>
              <div className="flex gap-0 items-stretch">
                <div className={`grid ${unlockBenedictine ? 'grid-cols-4' : 'grid-cols-3'} gap-0 flex-1`}>
                  {LanguageButton("", "StB")}
                  {LanguageButton("_lat", "lat.")}
                  {unlockBenedictine && LanguageButton("_ben", "Ben")}
                  {LanguageButton("_neu", "neu")}
                </div>
                <button
                  onClick={() => setShowCantMarkers(!showCantMarkers)}
                  className={`ml-2 pl-2 border-2 border-gray-300 dark:border-gray-500 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded select-none ${showCantMarkers ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                >
                  cant
                </button>
              </div>
              <div className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                <p><b>Voreinstellung beim Programmstart:</b></p>
                <p>{getLanguageName(storedPrefLanguage)} – {storedShowCantMarkers ? "Psalmen zum Singen eingerichtet" : "keine Gesangsmarkierungen"}</p>
                <button onClick={handleSaveLanguageDefault} className="text-xs italic underline">
                  aktuelle Einstellung als Voreinstellung speichern
                </button>
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Fußnoten Section */}
            <div
              className={`px-3 py-1 cursor-pointer ${activeSection === "footnotes"
                ? "bg-gray-100 dark:bg-gray-600"
                : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("footnotes"))}
            >
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                Fußnoten
                <span className="pl-2 text-xs font-normal">
                  zur Zweiten Lesung der Lesehore</span>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPrefFootnotes(true);
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded
                    ${prefFootnotes ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                >
                  unter dem Text
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setPrefFootnotes(false);
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded
                    ${!prefFootnotes ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                >
                  im Text
                </button>
              </div>
            </div>

            <div className="border-t dark:border-gray-700"></div>

            {/* Persönliche Daten Section */}
            {localStorage.getItem('personalData') && (<div
              className={`px-3 py-1 cursor-pointer ${activeSection === "personalData"
                ? "bg-gray-100 dark:bg-gray-600"
                : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("personalData"))}
            >
              <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                persönliche Daten
              </div>
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSkipPersonal(false);
                    setLocalStorage("skipPersonal", "false");
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded
                    ${!skipPersonal ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                >
                  anzeigen
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setSkipPersonal(true);
                    setLocalStorage("skipPersonal", "true");
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded
                    ${skipPersonal ? "bg-orange-100 dark:bg-yellow-400/60" : ""}`}
                >
                  überspringen
                </button>
              </div>
            </div>)}

            <div className="border-t dark:border-gray-700"></div>

            {/* Deceased Section */}
            {localStorage.getItem('diocese') === 'Fulda' && (<div
              className={`px-3 py-1 cursor-pointer ${activeSection === "deceased"
                ? "bg-gray-100 dark:bg-gray-600"
                : ""
                }`}
              onClick={() => handleSectionChange(sections.indexOf("deceased"))}
            >
              <div className="mb-0 text-sm font-semibold text-gray-500 dark:text-gray-400 mb-0">
                Verstorbene
              </div>
              <div className="mb-1 grid gap-x-2 text-xs text-gray-500 dark:text-gray-400"
                style={{ gridTemplateColumns: `min-content 1fr` }}
              >
                <div className="text-gray-700 dark:text-gray-300 ">
                  kurz:</div>
                <div>
                  Verstorbene der letzten 30 Jahre (wie&nbsp;im&nbsp;gedruckten&nbsp;Direktorium)
                </div>
                <div className="text-gray-700 dark:text-gray-300 ">
                  voll:</div>
                <div>
                  alle Verstorbenen seit 1920
                </div>
              </div>
              <div className="flex gap-1">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDeceasedMode("recent");
                    setLocalStorage("deceasedMode", "recent");
                    setExpandedDeceased({});
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${deceasedMode === "recent"
                    ? "bg-orange-100 dark:bg-yellow-400/60"
                    : ""
                    }`}
                >
                  kurz
                </button>
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    setDeceasedMode("all");
                    setLocalStorage("deceasedMode", "all");
                    setExpandedDeceased({});
                  }}
                  className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${deceasedMode === "all"
                    ? "bg-orange-100 dark:bg-yellow-400/60"
                    : ""
                    }`}
                >
                  voll
                </button>
              </div>
            </div>
            )}
            <div className="border-t dark:border-gray-700"></div>

            {/* View Selection Section
            mittlerweile ins Hauptmenü verschoben
            {localStorage.getItem('diocese') === 'Fulda' &&
              (<div
                className={`px-3 py-2 cursor-pointer ${activeSection === "view" ? "bg-gray-100 dark:bg-gray-600" : ""
                  }`}
                onClick={() => handleSectionChange(sections.indexOf("view"))}
              >
                <div className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-1">
                  Verzeichnis
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setViewMode("directory");
                      toggleMenu();
                    }}
                    className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${viewMode === "directory"
                      ? "bg-orange-100 dark:bg-yellow-400/60"
                      : ""
                      }`}
                  >
                    Direktorium
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      setViewMode("deceased");
                      toggleMenu();
                    }}
                    className={`flex-1 px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300 rounded ${viewMode === "deceased"
                      ? "bg-orange-100 dark:bg-yellow-400/60"
                      : ""
                      }`}
                  >
                    Totenverzeichnis
                  </button>
                </div>
              </div>
              )}
            <div className="border-t dark:border-gray-700"></div>
*/}
            {/* Personal Settings Section */}
            <div className="px-3 py-1 border-t dark:border-gray-700">
              <button
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setViewMode("settings");
                  toggleMenu();
                }}
                onContextMenu={handleMariendonk}
                className="w-full px-2 py-1 text-center text-sm text-gray-700 dark:text-gray-300
            rounded bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
              >
                weitere Einstellungen
              </button>
            </div>

            {/* Kontaktadresse */}
            <div className="px-3 py-1 text-sm mb-0 flex items-center gap-3">
              <div className="font-semibold text-gray-500 dark:text-gray-400">
                Kontakt:
              </div>
              <div className="text-gray-700 dark:text-gray-300">
                <a
                  href="mailto:direktorium@bistum-fulda.de"
                  className="hover:text-blue-600 dark:hover:text-blue-400 transition-colors duration-200"
                >
                  direktorium@bistum-fulda.de
                </a>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  };
  const baseStyle = {
    fontFamily: baseFontFamily,
    fontSize: `${baseFontSize}pt`,
    lineHeight: "1.2",
    margin: 0,
  };

  const navStyle = {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif',
    fontSize: "11pt",
  };

  const datePickerStyle = {
    fontFamily:
      '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Oxygen-Sans, Ubuntu, Cantarell, "Helvetica Neue", sans-serif',
    fontSize: "10pt",
  };

  useEffect(() => {
    const checkScreenWidth = () => {
      setIsNarrowScreen(window.innerWidth < 400); // 640px is the 'sm' breakpoint in Tailwind
    };

    // Initial check
    checkScreenWidth();

    // Add resize listener
    window.addEventListener("resize", checkScreenWidth);

    // Cleanup
    return () => window.removeEventListener("resize", checkScreenWidth);
  }, []);

  const [inputValue, setInputValue] = useState(formatDate(selectedDate, true));

  // Aktualisiere inputValue wenn sich selectedDate ändert
  useEffect(() => {
    setInputValue(formatDate(selectedDate, true));
  }, [selectedDate, entryDate, formatDate]);

  const onPrevDay = () => {
    setDateChangeSource("navigation");
    setSelectedDate(
      new Date(selectedDate.setDate(selectedDate.getDate() - 1))
    );
    if (selectedHour === 'erstev')
      setSelectedHour('vesper');
  }
  const onNextDay = () => {
    setDateChangeSource("navigation");
    setSelectedDate(
      new Date(selectedDate.setDate(selectedDate.getDate() + 1))
    );
    if (selectedHour === 'erstev')
      setSelectedHour('vesper');
  }

  // const handleResetPrayedHours = () => {
  //   clearTimeout(horaTimerRef.current);
  //   horaTimerRef.current = null;
  //   localStorage.removeItem("prayedHours");
  //   setPrayedHours({});
  // };

  const handleSelectHour = (hour, hourTexts) => {
    setSelectedHour(hour);
    setTexts(hourTexts);
    setViewMode("prayerText");
  };

  const formatPrayerText = (provText, marker = '') =>
    extFormatPrayerText({ provText, userPrefLanguage, marker });

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      <ReferenceDialog />

      {/* Debug-Anzeige */}
      {debugLog.length > 0 && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          background: 'rgba(0,0,0,0.9)',
          color: 'lime',
          padding: '10px',
          fontSize: '11px',
          zIndex: 9999,
          fontFamily: 'monospace',
          maxHeight: '150px',
          overflow: 'auto'
        }}>
          <button
            onClick={() => setDebugLog([])}
            style={{
              position: 'absolute',
              top: '5px',
              right: '5px',
              background: 'red',
              color: 'white',
              border: 'none',
              padding: '2px 8px',
              cursor: 'pointer'
            }}
          >
            ✕
          </button>
          {debugLog.map((log, i) => <div key={i}>{log}</div>)}
        </div>
      )}

      <div
        className="mx-auto bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100 transition-colors w-full sm:max-w-[40em]"
        style={baseStyle}
      >
        {/* Navigation Bar */}
        <div
          className="sticky top-0 left-0 right-0 w-full sm:max-w-[48em] bg-white dark:bg-gray-900 shadow-sm z-10 transition-colors"
          style={navStyle}
          role="navigation"
        >
          <div className="flex items-center gap-2 px-4 py-2 overflow-x-auto sm:overflow-visible">
            <ThemeMenu />

            <div className="flex items-center gap-2 flex-1 min-w-0">
              {viewMode !== "prayerTex" && (
                <>
                  <button
                    onClick={handleToday}
                    className="shrink-0 p-2 bg-orange-100 dark:bg-yellow-400/60 hover:bg-orange-200 dark:hover:bg-yellow-400/70 rounded"
                  >
                    Heute
                  </button>

                  <div className="relative flex-1 min-w-0">
                    <input
                      type="text"
                      value={inputValue}
                      onChange={(e) => {
                        setInputValue(e.target.value);
                        if (e.target.value.length >= 6) {
                          const date = parseDateString(e.target.value);
                          if (date) {
                            handleDateSelect(date);
                          }
                        }
                      }}
                      onClick={(e) => {
                        e.target.select();
                        setShowDatePicker(!showDatePicker);
                      }}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && e.target.value.length >= 6) {
                          const date = parseDateString(e.target.value);
                          if (date) {
                            handleDateSelect(date);
                            setShowDatePicker(false);
                          }
                        } else if (e.key === "Escape") {
                          setShowDatePicker(false);
                          setInputValue(formatDate(selectedDate, true));
                        }
                      }}
                      onBlur={() => {
                        const date = parseDateString(inputValue);
                        if (!date) {
                          setInputValue(formatDate(selectedDate, true));
                        }
                      }}
                      className="w-full px-4 py-2 border dark:border-gray-700 rounded hover:bg-gray-50 dark:hover:bg-gray-800
                        cursor-pointer bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100"
                      placeholder="TT.MM.JJ"
                    />
                    <svg
                      className="w-4 h-4 absolute right-3 top-1/2 transform -translate-y-1/2 pointer-events-none"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                    >
                      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                      <line x1="16" y1="2" x2="16" y2="6" />
                      <line x1="8" y1="2" x2="8" y2="6" />
                      <line x1="3" y1="10" x2="21" y2="10" />
                    </svg>
                    {showDatePicker && <DatePicker />}
                  </div>

                </>
              )}

              {/* Right-aligned controls wrapper */}

              <div className="flex items-center gap-2 ml-auto">
                {/* WakeLock indicator - ausgeblendet durch viewMode='ausblenden' */}
                {viewMode === "ausblenden" && (<>
                  {wakeLock.isSupported ? (
                    <MonitorCheck
                      className={`w-4 ${wakeLock.isActive
                        ? "text-orange-500 dark:text-yellow-400"
                        : "text-gray-400 dark:text-gray-600"
                        }`}
                    />
                  ) : (
                    <MonitorCheck className="w-4 text-red-600/60 dark:text-red-800/80" />
                  )}
                </>)}

                {/* Menü-Button */}
                <button
                  onClick={() => {
                    setViewMode("prayer");
                    window.scrollTo({ top: 0, behavior: 'instant' });
                  }}
                  className="shrink-0 p-2 pb-1 bg-orange-100 dark:bg-yellow-400/60 hover:bg-orange-200 dark:hover:bg-yellow-400/70 rounded"
                  title="Auswahl der Gebetszeiten"
                >
                  <BookOpen size={24} />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="mt-4">
          {viewMode === "settings" && (
            <div className="px-4">
              <TitleBar
                title="Einstellungen"
                onBack={() => setViewMode("directory")}
              />
              <PersonalSettings onDioceseChange={setDiocese} onDelaySolemnityChange={setDelaySolemnity} />
            </div>
          )}
          {/* Prayer Views */}
          {viewMode === "prayer" && (
            <PrayerMenu
              title={formatDate(selectedDate)}
              viewMode={viewMode}
              season={texts?.season}
              selectedDate={selectedDate}
              texts={texts}
              selectedSource={selectedSource}
              setSelectedSource={setSelectedSource}
              prefSolemnity={prefSolemnity}
              setPrefSolemnity={setPrefSolemnity}
              useCommemoration={useCommemoration}
              setUseCommemoration={setUseCommemoration}
              onSelectHour={handleSelectHour}
              prayedHours={prayedHours[toLocalDateString(selectedDate)] || []}
              isViewingToday={isDateToday(selectedDate) ||
                toLocalDateString(selectedDate) === getDateString(1)}
              // onResetPrayedHours={handleResetPrayedHours}
              setViewMode={setViewMode}
              onPrevDay={onPrevDay}
              onNextDay={onNextDay}
            />
          )}

          {viewMode === "prayerText" &&
            texts?.swd.combined === 'o-1-0' && selectedHour === 'lesehore' && (
              <MatutinDisplay
                formatPrayerText={formatPrayerText}
                TitleBar={TitleBar}
                NavigationButtons={NavigationButtons}
                hour={selectedHour}
                texts={texts}
                selectedDate={selectedDate}
                title={formatDate(selectedDate)}
                viewMode={viewMode}
                selectedSource={selectedSource}
                setSelectedSource={setSelectedSource}
                prefSolemnity={prefSolemnity}
                setPrefSolemnity={setPrefSolemnity}
                useCommemoration={useCommemoration}
                setUseCommemoration={setUseCommemoration}
                userPrefLanguage={userPrefLanguage}
                setUserPrefLatin={setUserPrefLatin}
                setUserPrefLanguage={setUserPrefLanguage}
                showCantMarkers={showCantMarkers}
                widthForHymns={widthForHymns}
                onBack={() => {
                  setViewMode("prayer");
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                onSelectHour={(hour) => {
                  setSelectedHour(hour);
                  setTexts(texts);
                }}
                onPrevDay={onPrevDay}
                onNextDay={onNextDay}
              />
            )}

          {viewMode === "prayerText" &&
            !(texts?.swd.combined === 'o-1-0' && selectedHour === 'lesehore') && (
              <PrayerTextDisplay
                hour={selectedHour}
                texts={texts}
                selectedDate={selectedDate}
                title={formatDate(selectedDate)}
                viewMode={viewMode}
                season={texts?.season}
                selectedSource={selectedSource}
                setSelectedSource={setSelectedSource}
                prefSolemnity={prefSolemnity}
                setPrefSolemnity={setPrefSolemnity}
                useCommemoration={useCommemoration}
                setUseCommemoration={setUseCommemoration}
                userPrefLanguage={userPrefLanguage}
                userPrefLatin={userPrefLatin}
                setUserPrefLatin={setUserPrefLatin}
                setUserPrefLanguage={setUserPrefLanguage}
                showCantMarkers={showCantMarkers}
                setShowCantMarkers={setShowCantMarkers}
                widthForHymns={widthForHymns}
                addDebugLog={addDebugLog}
                skipPersonal={skipPersonal}
                userPrefs={userPrefs}
                setUserPrefs={setUserPrefs}
                onBack={() => {
                  setViewMode("prayer");
                  window.scrollTo({ top: 0, behavior: 'instant' });
                }}
                onSelectHour={(hour) => {
                  setSelectedHour(hour);
                  setTexts(texts);
                }}
                onPrevDay={onPrevDay}
                onNextDay={onNextDay}
              />
            )}

          {viewMode === "massReadings" && (
            <MassReadings
              formatPrayerText={formatPrayerText}
              TitleBar={TitleBar}
              NavigationButtons={NavigationButtons}
              SourceSelector={SourceSelector}
              hour={selectedHour}
              texts={texts}
              selectedDate={selectedDate}
              title={formatDate(selectedDate)}
              viewMode={viewMode}
              selectedSource={selectedSource}
              setSelectedSource={setSelectedSource}
              prefSolemnity={prefSolemnity}
              setPrefSolemnity={setPrefSolemnity}
              useCommemoration={useCommemoration}
              setUseCommemoration={setUseCommemoration}
              userPrefLanguage={userPrefLanguage}
              userPrefLatin={userPrefLatin}
              setUserPrefLatin={setUserPrefLatin}
              setUserPrefLanguage={setUserPrefLanguage}
              widthForHymns={widthForHymns}
              onBack={() => {
                setViewMode("prayer");
                window.scrollTo({ top: 0, behavior: 'instant' });
              }}
              onSelectHour={(hour) => {
                setSelectedHour(hour);
                setTexts(texts);
              }}
              onPrevDay={onPrevDay}
              onNextDay={onNextDay}
            />
          )}

          {/* ScrollableViews für Directory und Deceased Views */}
          {(viewMode === "directory" || viewMode === "deceased") && (
            <ScrollableViews
              ref={scrollViewsRef}
              viewMode={viewMode}
              selectedDate={selectedDate}
              entryDate={entryDate}          // Übergebe entryDate als Prop
              setEntryDate={setEntryDate}
              months={months}
              formatDate={formatDate}
              deceasedMode={deceasedMode}
              expandedDeceased={expandedDeceased}
              setExpandedDeceased={setExpandedDeceased}
              onDateChange={handleEntryDateChange}
            />
          )}

          {/* DatePicker */}
          {showDatePicker && (
            <DatePicker
              selectedDate={selectedDate}
              onSelect={handleDateSelect}
              onClose={() => setShowDatePicker(false)}
              formatDate={formatDate}
              months={months}
              onToday={handleToday}
              parseDateString={parseDateString}
            />
          )}
        </div>
      </div>
    </div>
  );
}
