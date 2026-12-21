import React from 'react';

// Auswahl zwischen alternativen Antiphonen (Invitatorium: ant0; Benedictus/Magnificat: antev).
// Die Alternativen stehen in den Daten mit ^ODER^ANT bzw. ^VEL^ANT getrennt, bei „Maria am Samstag“
// nummeriert (^r1^0r …); zerlegt werden sie vorher mit splitAntiphons (TextFormatter.js).
// Gibt es nur eine Antiphon, wird sie wie bisher mit „Ant.“ angezeigt.
// Bei mehreren Antiphonen steht darüber eine Rubrik, darunter je Antiphon ein Knopf ohne „Ant.“;
// „Ant.“ steht erst bei den Wiederholungen (nach dem Psalm bzw. Canticum, im Invitatoriumspsalm
// an den ^INVANT-Stellen). Die Auswahl selbst liegt in userPrefs (ant0 bzw. antev), weil auch die
// Wiederholungen und der Psalmton (mode0/modeev) von ihr abhängen.
// Bei den Antiphonen zu den Psalmen (ant1–ant3) steht der AntSelector nur vor dem 1. Psalm und
// ohne die einleitende Rubrik (showRubric = false); die Wahl gilt auch für die 2. und 3. Antiphon.
// Statt der Rubrik steht dann vor jeder Antiphon der übliche Marker „1. Ant.“ (marker).
const AntSelector = ({ options = [], selectedIndex = 0, onSelect,
    userPrefLanguage = '', formatPrayerText, showRubric = true, marker = '' }) => {

    if (options.length === 0) return null;

    if (options.length === 1)
        return (
            <div className="mb-4">
                {formatPrayerText(options[0], "Ant.°°")}
            </div>
        );

    const rubric = userPrefLanguage === '_lat'
        ? 'Dicitur una ex sequentibus antiphonis ad°libitum°selecta:'
        : 'Man kann eine der folgenden Antiphonen wählen:';

    // marker (z. B. „1. Ant.“) in Rubrikenfarbe vor jeder Antiphon; eine einleitende Rubrik
    // der Alternative (z. B. „Im Antiphonale zum Stundengebet:“) bleibt davor stehen
    const withMarker = (antiphon) => {
        if (!marker) return antiphon;
        const leadingRubric = antiphon.match(/^\^RUBR[\s\S]*?\^0RUBR(\^l)?/)?.[0] || '';
        return leadingRubric + `^r${marker}^0r` + antiphon.slice(leadingRubric.length);
    };

    return (
        <div className="mt-1 mb-4">
            {showRubric && formatPrayerText(`^RUBR${rubric}^0RUBR`)}
            {options.map((antiphon, index) => (
                <button
                    key={index}
                    onClick={() => onSelect(index)}
                    // ohne liturgische Farbe (anders als im HymnSelector), nur mit Rahmen;
                    // eine Antiphon mit Zeilenumbruch (z. B. nach einleitender Rubrik) setzt formatPrayerText
                    // als Absatz mit Abstand darunter – dieser entfällt im Knopf ([&>div:last-child]:mb-0)
                    className={`w-full text-left px-2 pt-1 pb-1 mt-1 rounded [&>div:last-child]:mb-0
                        border border-gray-300 dark:border-gray-600
                        ${selectedIndex === index ? 'ring-2 ring-[#b6a03a]' : ''}`}
                    aria-pressed={selectedIndex === index}>
                    {formatPrayerText(withMarker(antiphon))}
                </button>
            ))}
        </div>
    );
};

export default AntSelector;
