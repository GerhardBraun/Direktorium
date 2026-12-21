import React from 'react';
import { useMemo, useEffect, useState } from "react";

// Array mit allen zu durchsuchenden Schlüsseln
// Mit d1, d2 können Eigenfeiern VOR den denen des Regionalkalenders sortiert werden,
// mit d11, d12 NACH denen des Regionalkalenders
// mar ist nur für das Gedächtnis Mariens am Samstag

// oblig im Diözesankalender verdrängt n-Sources, neben oblig im Regionalkalender können aber d-Sources stehen;
// dpar entspricht einer oblig-Source im Diözesankalender, neben der auch n-Sources stehen können.

// obligOnSunday: gebotener Gedenktag oder Fest, der vom Rang des Tages verdrängt wird
// (v.a. am Sonntag); nur wählbar bei Feier als Hochfest (s. blockNotWtSources)
// Box des SourceSelectors (und KompletSelectors) in der Horen-Ansicht mit dem Hintergrund
// des Menüs (dark: gray-900) statt der Textbox (gray-800), damit sie optisch vom Textteil
// getrennt ist (seit Nov. 2026); false = früheres Aussehen.
// Steuert auch die Hintergrund- und Schriftfarben der Buttons (s. isOnTextBox).
export const SELECTOR_PANEL_LIKE_MENU = true;

export const sourceKeys = ['oblig', 'obligOnSunday', 'd1', 'd2', 'dpar', 'dmob', 'n1', 'n2', 'n3', 'n4', 'n5', 'd11', 'd12', 'd13', 'd1mob', 'mar'];

// Hilfsfunktion zum Prüfen, ob eine Quelle gültige Daten hat
const formatText = (text) => {
    return text?.replace(/°/g, '\u00a0')
}

const SourceSelector = ({
    texts,
    selectedSource, setSelectedSource,
    prefSolemnity, setPrefSolemnity,
    useCommemoration, setUseCommemoration,
    onSelectHour,
    viewMode,
    hour = '',
    season = 'j',
    reduced = false,
    className = ''
}) => {

    const [storedSource, setStoredSource] = useState('');
    // Steht der Selector auf dem Hintergrund der Textbox (gray-800) statt dem der Seite (gray-900)?
    // Die reduzierte Fassung (Kommemoration) steht immer in der Textbox.
    const isOnTextBox = viewMode === 'prayerText' && (reduced || !SELECTOR_PANEL_LIKE_MENU);
    const isErsteVesper = useMemo(() => {
        const buttonEig = texts?.vesper?.oblig?.button ? 'oblig' : 'wt';
        if (viewMode === 'prayerText') {
            if (hour === 'erstev') return 'erstev'
            if (hour === 'vesper' && texts?.rank?.hasErsteVesper && prefSolemnity !== 'soll') return buttonEig
        }
        return false
    }, [viewMode, hour, prefSolemnity, texts]);

    // Verdrängte Heiligenfeiern (z.B. am Sonntag) sind nur bei Feier als Hochfest wählbar
    const isBlocked = !!texts?.rank?.blockNotWtSources && prefSolemnity !== 'soll';

    // wählbare Source
    const hasValidSource = (source) => {
        if (isBlocked) return false;
        return isSourcePresent(source);
    };

    // vorhandene Source (auch wenn sie wegen blockNotWtSources nicht wählbar ist)
    const isSourcePresent = (source) => {
        if (source === 'any') {
            // Finde die erste source in sourceKeys (außer 'oblig'), die in dieser Hore vorhanden ist
            // (Einzelprüfung, damit z.B. 'mar' außerhalb von Invitatorium, Lesehore und Laudes
            // nicht mitzählt: sonst erscheinen "Vom Wochentag" bzw. "lokale Feier als Hochfest"
            // ohne wählbare Heiligenfeier)
            return sourceKeys
                .filter(key => key !== 'oblig')
                .find(key => isSourcePresent(key)) || false;
        }

        if (source === 'mar'
            && !['invitatorium', 'lesehore', 'laudes'].includes(hour)
            && viewMode !== 'prayer') return false;

        return !!texts?.laudes?.[source]?.oration;
    };

    useEffect(() => {
        if (!selectedSource) {
            if (!['kirchw', 'verst'].includes(prefSolemnity)) {
                setSelectedSource(hasValidSource('oblig') ? 'oblig' : hasValidSource('any') ? 'any' : '')
            }
        }
        else if (!hasValidSource(selectedSource)) {
            setSelectedSource('oblig')
        };
    }, [selectedSource, texts]);

    if (!texts) return null;

    // Liturgische Farbe (Feld farbe: r = rot, v = violett, m = marianisch/blau, sonst weiß) → Button-Klasse
    const colorToButtonClass = (color) => {
        switch (color?.charAt(0)?.toLowerCase()) {
            case 'r': return 'btn-red'
            case 'v': return 'btn-violet'
            case 'm': return 'btn-blue'
            default: return 'btn-white'
        }
    };

    // Hilfsfunktion für Button-Farben basierend auf der Quellenfarbe
    const getButtonColor = (source, disableButtons) => {
        if (source === 'oblig' && disableButtons?.oblig) return 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600';
        if (disableButtons?.sources) return 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600';
        // verdrängte Heiligenfeier (blockNotWtSources): Hintergrund wie die Anzeige,
        // damit nur die Schrift sichtbar ist – auf der Textbox gray-800, sonst wie die Seite gray-900
        if (disableButtons?.blocked) return isOnTextBox
            ? 'bg-white dark:bg-gray-800 text-gray-400 dark:text-gray-600'
            : 'bg-white dark:bg-gray-900 text-gray-400 dark:text-gray-600';
        let color = texts?.laudes?.[source]?.farbe || 'w'
        if (source === 'erstev')
            color = texts?.vesper?.oblig?.farbe

        return colorToButtonClass(color)
    };

    const getWeekdayButtonColor = (season, disableButtons) => {
        if (disableButtons.wt) return 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-600';
        switch (season) {
            case 'j': return 'btn-green';
            case 'a':
            case 'q': return 'btn-violet';
            default: return 'btn-gold';
        }
    };

    // Funktion zum Behandeln der Quellenauswahl
    const handleSourceSelect = (source, setSolemnity = '') => {
        let newPrefSolemnity = setSolemnity;
        // Wenn der schon gewählte prefSolemnity-Button angeklickt wird, prefSolemnity zurücksetzen;
        if (setSolemnity === prefSolemnity) { newPrefSolemnity = '' };
        // Wenn ein Heiliger gewählt wird, bleibt prefSolemnity auf 'soll',
        // 'kirchw' und 'verst' werden aber zurückgesetzt
        if (setSolemnity === '') {
            newPrefSolemnity = (prefSolemnity === 'soll' || isErsteVesper) ? 'soll' : ''
        };
        // Wenn "Vom Wochentag" gewählt wird, prefSolemnity zurücksetzen,
        if (source === 'wt') { newPrefSolemnity = '' };

        // Verhindert in der 1. Vesper die Wahl einer Source ohne 1. Vesper
        let blockToggle = false;
        if (isErsteVesper === 'erstev') {
            blockToggle = true;
            if (sourceKeys.includes(source) &&
                (prefSolemnity === 'soll' || prefSolemnity === 'kirchw')
            ) { blockToggle = false };
            if (setSolemnity === 'kirchw'
            ) {
                if (prefSolemnity === 'kirchw') {
                    source = 'lokal';
                    newPrefSolemnity = 'soll';
                    blockToggle = false
                } else {
                    setStoredSource(selectedSource);
                    blockToggle = false
                }
            };
            if (source === 'lokal' && prefSolemnity === 'kirchw'
            ) { blockToggle = false };
            if (source === 'wt') {
                onSelectHour('vesper', texts);
                setSelectedSource('oblig');
                setPrefSolemnity('');
                setStoredSource('');
            }
        }
        if (!blockToggle) {
            let newSource = source;
            if (source === 'wt') { newSource = 'oblig' };
            if (source === 'lokal') {
                if (storedSource) {
                    newSource = storedSource;
                    setStoredSource('');
                } else {
                    newSource = selectedSource;
                    // Vorauswahl: erste vorhandene Source gemäß sourceKeys
                    // (auch verdrängte, die erst mit prefSolemnity='soll' wählbar werden)
                    if (selectedSource === 'oblig' && !hasOblig) newSource = presentAdLib
                    if (!selectedSource) newSource = hasOblig ? 'oblig' : presentAdLib
                    if (!newSource) newPrefSolemnity = ''
                }
            };
            // Abwahl von "lokale Feier als Hochfest" bei verdrängten Heiligenfeiern
            // oder in der Vesper, die Erste Vesper des Folgetages ist:
            // Rückkehr zur Feier des Tages
            if (source === 'lokal' && newPrefSolemnity !== 'soll'
                && (texts?.rank?.blockNotWtSources || isErsteVesperOfNextDay)
            ) { newSource = 'oblig' };
            // verdrängte Heiligenfeier ist ohne prefSolemnity='soll' nicht wählbar
            if (texts?.rank?.blockNotWtSources && newPrefSolemnity !== 'soll'
                && newSource && newSource !== 'oblig'
            ) { newSource = 'oblig' };
            if (!newPrefSolemnity && !newSource) { newSource = 'oblig' };
            setSelectedSource(newSource);
            setPrefSolemnity(newPrefSolemnity);
            if (source === 'wt') { setUseCommemoration(false) }
            else { setUseCommemoration(isCommemoration) }
        }
    };

    const rank = texts?.rank || { wt: 0, date: 0 }
    const isCommemoration = rank?.isCommemoration || false
    const hasOblig = hasValidSource('oblig') // G, F oder H
    const hasAdLib = hasValidSource('any')
    // vorhandene (ggf. verdrängte) Heiligenfeiern
    const presentOblig = isSourcePresent('oblig')
    const presentAdLib = isSourcePresent('any')

    // Vesper, die Erste Vesper des folgenden Sonntags/Hochfestes ist
    // (unabhängig davon, ob die Feier des Tages als Hochfest gewählt ist)
    const isErsteVesperOfNextDay = hour === 'vesper' && !!texts?.rank?.hasErsteVesper

    // "Vom Wochentag" nur bei nichtgebotenem Gedenktag;
    // nicht bei verdrängten Heiligenfeiern und nicht in der Vesper, die Erste Vesper ist:
    // dort erfolgt die Rückkehr durch Abwahl von "lokale Feier als Hochfest"
    const showWt = hasAdLib && !hasOblig
        && !texts?.rank?.blockNotWtSources && !isErsteVesperOfNextDay

    const disableButtons = {}
    disableButtons.wt = isErsteVesper && !prefSolemnity;
    disableButtons.sources = isErsteVesper && prefSolemnity !== 'soll';
    disableButtons.oblig = isErsteVesper === 'oblig' && prefSolemnity === 'soll';

    let obligButton = {}
    const obligEntry = texts?.vesper?.oblig?.button
    if (obligEntry && isErsteVesper === 'oblig') {
        obligButton = {
            "button": formatText(obligEntry),
            "farbe": texts?.vesper?.oblig?.farbe || 'w'
        }
    }

    // Anzeige des Buttons für lokales Hochfest
    let useToggle = (!(showWt && selectedSource === 'oblig') || useCommemoration) &&
        ((prefSolemnity !== 'kirchw' && prefSolemnity !== 'verst'))
    if (isErsteVesper) useToggle = true
    // Verdrängte Heiligenfeier (z.B. am Sonntag): Sie wird erst durch "lokale Feier als Hochfest"
    // wählbar, deshalb muss der Schalter auch bei Kirchweihe/Ged der Verst wählbar bleiben
    // (an Werktagen wird dagegen zuerst die Heiligenfeier gewählt und dann hochgestuft)
    if (texts?.rank?.blockNotWtSources) useToggle = true

    // Hintergrund der drei prefSolemnity-Buttons (Kirchweihe, lokale Feier als Hochfest, Ged der Verst):
    // auf der Textbox gray-800, sonst wie die Seite gray-900 (s. isOnTextBox);
    // Hover jeweils mit der anderen Farbe
    const solemnityButtonBg = isOnTextBox
        ? 'bg-gray-100 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-900'
        : 'bg-gray-100 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-800'
    // abgeblendete Schrift nicht wählbarer prefSolemnity-Buttons: schwach sichtbar auf dem jeweiligen Hintergrund
    const solemnityButtonDisabledText = isOnTextBox
        ? 'text-gray-200 dark:text-gray-700'
        : 'text-gray-200 dark:text-gray-800'

    return (
        <div className={`space-y-1 ${className}`}
            aria-hidden="true">
            {/* Bezeichnung Hochfest/Fest/Gedenktag */}
            {texts.laudes?.wt?.button && !hasOblig && (
                <div className="text-center text-xl font-bold text-gray-900 dark:text-gray-100">
                    {formatText(texts.laudes.wt.button)}
                </div>
            )}
            {/* Weekday Button */}
            {showWt && !reduced && !obligButton.button && (<>
                <button
                    onClick={() => handleSourceSelect('wt')}
                    className={`w-full p-1 mb-1 text-sm text-center rounded-sm
                        ${getWeekdayButtonColor(season, disableButtons)}
                        ${(selectedSource === 'oblig' && !useCommemoration && !disableButtons.sources)
                            ? 'ring-2 ring-[#b6a03a]' : ''}`}
                    disabled={disableButtons.wt}
                >
                    Vom Wochentag
                </button>
                {isCommemoration && prefSolemnity !== 'soll' && (
                    <div className='text-center text-xs text-yellow-600 dark:text-yellow-500'>
                        Für die Kommemoration:</div>)}
            </>
            )}
            {/* oblig-Button für die Erste Vesper*/}
            {obligButton.button && (<>
                <button
                    onClick={() => handleSourceSelect('wt')}
                    className={`w-full p-1 pt-2 mb-1 text-sm text-center rounded-sm
                        ${colorToButtonClass(obligButton.farbe)}
                        ${(selectedSource === 'oblig' && !useCommemoration && !disableButtons.oblig)
                            ? 'ring-2 ring-[#b6a03a]' : ''}`}
                    disabled={disableButtons.oblig}
                >
                    {obligButton.button}
                </button>
            </>
            )}
            {reduced && (<>
                <div className='mt-3 text-center text-xs text-yellow-600 dark:text-yellow-500'>
                    Für die Kommemoration:</div>
            </>
            )}
            {/* Saint Selection Buttons */}
            {sourceKeys.map(source => {
                if (!isSourcePresent(source)) return null;
                // verdrängte Heiligenfeier: sichtbar, aber erst bei Feier als Hochfest wählbar
                const sourceBlocked = !disableButtons.sources && !hasValidSource(source);
                const sourceDisabled = disableButtons.sources || sourceBlocked;
                const doUnderline = selectedSource === source
                    && (!isCommemoration || (isCommemoration && useCommemoration))
                    && !sourceDisabled;
                return (
                    <button
                        key={source}
                        onClick={() => handleSourceSelect(source)}
                        className={`w-full p-1 pt-2 text-sm text-center rounded-sm
                                    ${getButtonColor(source, { ...disableButtons, blocked: sourceBlocked })}
                                    ${(doUnderline) ? 'ring-2 ring-[#b6a03a]' : ''}`}
                        disabled={sourceDisabled}
                    >
                        {formatText(texts.laudes[source].button) || "ein Heiliger"}
                    </button>
                );
            })}
            {texts.calendar1962?.length > 0 && viewMode === 'prayer' && (
                <div className="w-full p-1 pt-2 text-sm text-center text-gray-600 dark:text-gray-400">
                    {texts.calendar1962.map((entry, index) => (
                        <div key={index}>{formatText(entry)}</div>
                    ))}
                </div>
            )}
            {!reduced && hour !== 'vigil' && (
                <div className="flex gap-1">
                    <button
                        onClick={() => handleSourceSelect('', 'kirchw')}
                        className={`flex-1 py-2 text-center rounded-sm
                            ${solemnityButtonBg} text-xs
                            text-yellow-600 dark:text-yellow-500
                            ${prefSolemnity === 'kirchw' ? 'ring-2 ring-[#b6a03a]' : ''}`}
                    >
                        Kirchweihe
                    </button>

                    {(rank.date < 5 && (presentOblig || presentAdLib)) && (
                        <button
                            onClick={() => handleSourceSelect('lokal', 'soll')}
                            className={`flex-1 py-2 text-center rounded-sm
                            ${solemnityButtonBg} text-xs
                            ${useToggle ? 'text-yellow-600 dark:text-yellow-500' : solemnityButtonDisabledText}
                                ${prefSolemnity === 'soll' ? 'ring-2 ring-[#b6a03a]' : ''}`}
                            disabled={!useToggle}
                        >
                            lokale Feier als Hochfest
                        </button>
                    )}

                    <button
                        onClick={() => handleSourceSelect('', 'verst')}
                        className={`flex-1 py-2 text-center rounded-sm
                            ${solemnityButtonBg} text-xs
                            ${isErsteVesper !== 'erstev' ? 'text-yellow-600 dark:text-yellow-500' : solemnityButtonDisabledText}
                            ${prefSolemnity === 'verst' ? 'ring-2 ring-[#b6a03a]' : ''}`}
                        disabled={isErsteVesper === 'erstev'}
                    >
                        Ged der Verst
                    </button>
                </div>
            )}
        </div>
    );
};

export default SourceSelector;