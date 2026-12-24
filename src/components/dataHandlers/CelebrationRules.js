// Regeln für den Abgleich zwischen Kirchenjahr und Heiligenkalender
//
// Gemeinsam genutzt von
// - BrevierDataProcessor.js (Zusammenstellung der Stundengebetstexte) und
// - dem Direktorium-Generator (src/components/directory/), der auch unter Node läuft.
// Deshalb hier keine Datenbanken und kein localStorage: Einstellungen (diocese,
// delaySolemnity) werden wie bei getLiturgicalInfo als options übergeben; ohne options
// liest getLiturgicalInfo sie in der App aus dem localStorage.

import { getLiturgicalInfo } from './LitCalendar.js';

/**
 * Welche Feier wird an einem Tag gefeiert? Verlegung von Hochfesten.
 *
 * Normalerweise der Tag selbst. Abweichungen:
 * - Ein Hochfest der Heiligen, das gestern von einem Hochfest des Kirchenjahres verdrängt
 *   wurde, wird heute nachgefeiert (außer heute ist Herz Mariä).
 * - Josef (19.03.) wird auf den Samstag vor Palmsonntag vorgezogen, wenn er in die
 *   Karwoche fällt.
 * - Ein Hochfest zwischen Palmsonntag und Weißem Sonntag wird auf den Montag nach dem
 *   Weißen Sonntag verlegt, ein zweites auf den Dienstag.
 * - Ein Hochfest, das mit dem Herz-Jesu-Fest zusammenfällt, wird auf den Donnerstag
 *   vorgezogen (am Samstag ist Herz Mariä); am Mittwoch folgt deshalb seine Erste Vesper.
 *
 * @param {Date} todayDate  Datum in Ortszeit
 * @param {object} [options]  an getLiturgicalInfo weitergereicht
 * @returns {{ dateToRead: Date, nextDateToRead: Date, transfer: string|null }}
 *   dateToRead: Datum der Feier, deren Rang (rank_date) und Texte heute gelten;
 *   nextDateToRead: ebenso für morgen (wichtig für die Erste Vesper);
 *   transfer: Art der Verlegung, sonst null
 */
export function getCelebrationDates(todayDate, options) {
    const todayDay = todayDate.getDate();
    const todayMonth = todayDate.getMonth() + 1;
    const todayInfo = getLiturgicalInfo(todayDate, options);

    const yesterdayDate = new Date(todayDate);
    yesterdayDate.setDate(yesterdayDate.getDate() - 1);
    const yesterdayInfo = getLiturgicalInfo(yesterdayDate, options);

    const tomorrowDate = new Date(todayDate);
    tomorrowDate.setDate(tomorrowDate.getDate() + 1);

    const isSacredHeart = [1, 2, 66].includes(todayInfo.aroundPentecost)
        ? todayInfo.aroundPentecost : 0;

    const upcomingSolemnity = diff => {
        const checkDate = new Date(todayDate);
        checkDate.setDate(todayDate.getDate() + diff);
        const checkInfo = getLiturgicalInfo(checkDate, options);
        return (checkInfo.rank_date === 5) ? checkDate : null
    }

    // Bestimme die tatsächlich zu verwendenden Tage basierend auf den Rängen
    let dateToRead = todayDate;
    let nextDateToRead = tomorrowDate;
    let transfer = null;

    // allgemeiner Fall: Gestern trafen zwei Hochfeste aufeinander,
    // das Heiligen-Hochfest wird deshalb heute nachgefeiert,
    // wenn nicht auch heute ein Hochfest des Kirchenjahres oder Herz Mariae ist
    if (yesterdayInfo.rank_wt === 5 && yesterdayInfo.rank_date === 5
        && todayInfo.rank_wt < 5 && isSacredHeart !== 66) {
        dateToRead = yesterdayDate;
        transfer = 'nextDay';

        // Josef: Hochfest wird auf den heutigen Samstag vor Palmsonntag vorgezogen,
        // wenn der 19. März in die Karwoche fällt,
        // also heute spätestens der 18. März ist
    } else if (todayInfo.swdCombined === 'q-5-6' &&
        (todayMonth === 3 && todayDay < 19)) {
        const josefDate = new Date(todayDate.getFullYear(), 2, 19); // Monat ist 0-basiert
        dateToRead = josefDate;
        transfer = 'josefBeforeHolyWeek';

        // Hochfest, das in die Zeit von Palmsonntag bis Weißem Sonntag fällt
        // (z.B. Verkündigung des Herrn am 25.03., oder diözesane Hochfeste),
        // wird auf den heutigen Montag nach dem Weißen Sonntag verlegt.
    } else if (todayInfo.swdCombined === 'o-2-1') {
        for (let diff = -15; diff <= -1; diff++) {
            const feast = upcomingSolemnity(diff);
            // 19.03. (Josef) ausschließen: wird ggf. bereits auf q-5-6 vorgezogen
            if (feast && (feast.getMonth() > 2 || feast.getDate() > 19)) {
                dateToRead = feast;
                transfer = 'afterEasterOctave';
                break;
            }
        }

        // Wenn zwei Hochfeste in die Zeit von Palmsonntag bis Weißem Sonntag fielen
        // (z.B. Verkündigung 25.03. + Liudger 26.03. in Münster),
        // wird das zweite auf den heutigen Dienstag nach dem Weißen Sonntag verlegt.
    } else if (todayInfo.swdCombined === 'o-2-2') {
        let feastCount = 0;
        for (let diff = -16; diff <= -2; diff++) {
            const feast = upcomingSolemnity(diff);
            if (feast && (feast.getMonth() > 2 || feast.getDate() > 19)) {
                feastCount++;
                if (feastCount === 2) {
                    dateToRead = feast;
                    transfer = 'afterEasterOctave2';
                    break;
                }
            }
        }

        // ein Heiligen-Hochfest, das mit Herz Jesu zusammenfällt,
        // wird nicht auf den nächsten Tag verlegt (wegen Herz Mariae)
        // (s.o. allgemeiner Fall: isSacredHeart!==66),
        // sondern vorgezogen
    } else if (isSacredHeart === 1 && upcomingSolemnity(1)) {
        // Szenario: Heute ist Donnerstag vor Herz-Jesu-Fest,
        // morgen wäre ein Hochfest, das deshalb heute gefeiert wird
        dateToRead = upcomingSolemnity(1);
        transfer = 'beforeSacredHeart';

    } else if (isSacredHeart === 2 && upcomingSolemnity(2)) {
        // Szenario: Heute ist Mittwoch vor Herz-Jesu-Fest,
        // übermorgen wäre ein Hochfest, das deshalb schon morgen gefeiert wird
        // und für das heute die 1. Vesper gebraucht wird
        nextDateToRead = upcomingSolemnity(2);
        transfer = 'erstevBeforeSacredHeart';
    }

    return { dateToRead, nextDateToRead, transfer };
}

/**
 * Wie verhalten sich Kirchenjahr und Heiligenkalender an diesem Tag zueinander?
 * Entspricht den Zweigen bei der Zusammenstellung der oblig-, n- und d-Sources
 * in getPrayerTexts (BrevierDataProcessor.js).
 *
 * @param {object} info      getLiturgicalInfo für den Tag selbst (info.date.mmdd: Datum des Tages)
 * @param {number} rankDate  rank_date der Feier, die heute gilt (bei Verlegung: des
 *                           ursprünglichen Datums, s. getCelebrationDates)
 * @param {object} [day]
 * @param {boolean} [day.marianMemorial]  am Datum ist ein nichtgebotener Mariengedenktag wählbar
 *                           (hasMarianMemorial)
 * @returns {{ branch: string, saintAsOptional?: boolean, marianSaturday?: boolean }}
 *   branch:
 *   - 'epiphany'        Erscheinung (66) bzw. Taufe des Herrn (67), unter fiktivem Datum gespeichert
 *   - 'alt'             Aschermittwoch, Gründonnerstag: alternative Psalmen, keine Heiligen;
 *                       24. Dezember (auch am Sonntag): alternative Psalmen in Lesehore und Laudes
 *   - 'aroundPentecost' Himmelfahrt, Feste nach Pfingsten, Mutter der Kirche, Herz Mariä,
 *                       sofern die Feier des Datums keinen höheren Rang hat;
 *                       saintAsOptional: ein gebotener Gedenktag des Datums wird nichtgeboten (n1)
 *   - 'commemoration'   gebotener Gedenktag, der nur kommemoriert werden kann (17.–31.12., Fastenzeit)
 *   - 'oblig'           die Feier des Datums (ab gebotenem Gedenktag) verdrängt den Tag des Kirchenjahres
 *   - 'optional'        Tag des Kirchenjahres; nichtgebotene Gedenktage wählbar;
 *                       marianSaturday: zusätzlich Maria am Samstag (nicht, wenn eine Marienfeier
 *                       des Datums wählbar ist, s. hasMarianMemorial)
 *   - 'obligOnSunday'   die Feier des Datums wird verdrängt (v. a. an Sonntagen)
 */
export function classifyDay(info, rankDate, { marianMemorial = false } = {}) {
    const { aroundEpiphany, aroundPentecost, swdCombined, isCommemoration, rank_wt, season, dayOfWeek } = info;
    const mmdd = info.date?.mmdd;
    if ([66, 67].includes(aroundEpiphany)) return { branch: 'epiphany' };
    if (swdCombined === 'q-0-3' || swdCombined === 'q-6-4' || mmdd === '12-24') return { branch: 'alt' };
    // Rang der beweglichen Feier: Mutter der Kirche (61) und Herz Mariä (66) sind gebotene
    // Gedenktage (2, vgl. rank.aroundPentecost in processBrevierData); Himmelfahrt und die
    // Hochfeste nach Pfingsten haben rank_wt 5. Hat die Feier des Datums einen höheren Rang,
    // gilt sie (weiter unten: oblig).
    const rankAroundPentecost = [61, 66].includes(aroundPentecost) ? 2 : rank_wt;
    if (aroundPentecost > 2 && rankDate <= rankAroundPentecost) {
        return { branch: 'aroundPentecost', saintAsOptional: rankDate === 2 };
    }
    if (rankDate === 2 && isCommemoration) return { branch: 'commemoration' };
    if (rankDate > 1 && rankDate > rank_wt) return { branch: 'oblig' };
    if (rank_wt < 2 || (Math.floor(rank_wt) === 2 && isCommemoration)) {
        return { branch: 'optional', marianSaturday: rankDate < 2 && season === 'j' && dayOfWeek === 6 && !marianMemorial };
    }
    return { branch: 'obligOnSunday' };
}

/**
 * Ist am Datum ein nichtgebotener Mariengedenktag wählbar? Dann entfällt Maria am Samstag.
 * Marienfeiern tragen im Kalender (calendar.json) bei den Laudes farbe 'm' bzw. 'mLuV'.
 * @param {object} daySources  Sources des Kalendertages (z. B. { n1: { Laudes: { farbe } } })
 * @returns {boolean}
 */
export function hasMarianMemorial(daySources) {
    return Object.entries(daySources || {})
        .some(([source, entry]) => /^[nd]/.test(source) && /^m/.test(entry?.Laudes?.farbe ?? ''));
}

/**
 * Te Deum in der Lesehore, soweit es vom Rang des Tages abhängt.
 * Nachbildung der Regel in ordinarium.js (dort maßgeblich für die App) ohne die Teile,
 * die von der Wahl des Nutzers abhängen (selectedSource, prefSolemnity, Totenoffizium):
 * - Tage des Kirchenjahres ab Fest (rank_wt > 2), außer in der Fastenzeit
 * - Feiern des Datums ab Fest, wenn sie den Tag des Kirchenjahres verdrängen
 *   (in der App: selectedSource 'oblig'; auch Erscheinung, die in die Source oblig geladen
 *   wird), außer Allerseelen
 * Bei Änderungen ordinarium.js mitändern.
 * @param {object} info  getLiturgicalInfo für den Tag
 * @param {number} rankDate  rank_date der Feier des Datums (ggf. verlegt)
 * @param {string} branch  aus classifyDay
 * @param {string} mmdd  'MM-TT' der Feier des Datums
 * @returns {boolean}
 */
export function hasTeDeum(info, rankDate, branch, mmdd) {
    const { rank_wt, season } = info;
    return (rank_wt > 2 && season !== 'q')
        || (rankDate > 2 && rankDate > rank_wt && ['oblig', 'epiphany'].includes(branch) && mmdd !== '11-02');
}
