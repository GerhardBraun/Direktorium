// Schreiben und Lesen von iCalendar-Dateien (RFC 5545) für das Direktorium
//
// Jeder Tag wird ein ganztägiger Termin ohne Erinnerung, als „frei“ angezeigt.
// Die UID hängt nur vom Datum ab: Wird eine neue Fassung desselben Jahres importiert,
// ersetzt sie die alten Termine, statt sie zu verdoppeln.

const CRLF = '\r\n';

// Textwerte maskieren: \ ; , und Zeilenwechsel
const escapeText = (s) => s
    .replace(/\\/g, '\\\\')
    .replace(/;/g, '\\;')
    .replace(/,/g, '\\,')
    .replace(/\r?\n/g, '\\n');

const unescapeText = (s) => s.replace(/\\([\\;,nN])/g, (_, c) => (c === 'n' || c === 'N' ? '\n' : c));

// Zeilen nach 75 Bytes (UTF-8) umbrechen, ohne ein Zeichen zu zerteilen;
// Fortsetzungszeilen beginnen mit einem Leerzeichen
function fold(line) {
    const out = [];
    let current = '';
    let bytes = 0;
    for (const ch of line) {
        const size = Buffer.byteLength(ch, 'utf8');
        const limit = out.length === 0 ? 75 : 74;   // Fortsetzung: 1 Byte für das Leerzeichen
        if (bytes + size > limit) {
            out.push(current);
            current = '';
            bytes = 0;
        }
        current += ch;
        bytes += size;
    }
    out.push(current);
    return out.join(CRLF + ' ');
}

const ymd = (isoDate) => isoDate.replace(/-/g, '');
const nextDay = (isoDate) => {
    const d = new Date(isoDate + 'T00:00:00Z');
    d.setUTCDate(d.getUTCDate() + 1);
    return d.toISOString().slice(0, 10);
};
const utcStamp = (d) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');

/**
 * @param {{date: string, summary: string, description: string}[]} events  date als JJJJ-MM-TT
 * @param {object} opts
 * @param {string} opts.calName  Kalendername, z. B. „Direktorium_2027“
 * @param {Date}   [opts.now]    Erzeugungszeitpunkt (DTSTAMP)
 * @returns {string} ICS-Text mit CRLF
 */
export function buildIcs(events, { calName, now = new Date() }) {
    const stamp = utcStamp(now);
    const lines = [
        'BEGIN:VCALENDAR',
        'VERSION:2.0',
        'PRODID:-//Bistum Fulda//Direktorium//DE',
        'CALSCALE:GREGORIAN',
        'METHOD:PUBLISH',
        `X-WR-CALNAME:${escapeText(calName)}`,
    ];
    for (const ev of events) {
        lines.push(
            'BEGIN:VEVENT',
            `UID:direktorium-${ymd(ev.date)}@bistum-fulda.de`,
            `DTSTAMP:${stamp}`,
            `DTSTART;VALUE=DATE:${ymd(ev.date)}`,
            `DTEND;VALUE=DATE:${ymd(nextDay(ev.date))}`,
            `SUMMARY;LANGUAGE=de:${escapeText(ev.summary)}`,
            `DESCRIPTION;LANGUAGE=de:${escapeText(ev.description)}`,
            'CLASS:PUBLIC',
            'TRANSP:TRANSPARENT',
            'X-MICROSOFT-CDO-BUSYSTATUS:FREE',
            'END:VEVENT',
        );
    }
    lines.push('END:VCALENDAR');
    return lines.map(fold).join(CRLF) + CRLF;
}

/**
 * Liest die Termine einer ICS-Datei (auch der von Outlook exportierten).
 * @returns {Map<string, {summary: string, description: string}>}  Schlüssel: JJJJ-MM-TT
 */
export function parseIcs(text) {
    const unfolded = text.replace(/\r?\n[ \t]/g, '');
    const events = new Map();
    let ev = null;
    let inAlarm = false;   // Eigenschaften einer Erinnerung (VALARM) gehören nicht zum Termin
    for (const line of unfolded.split(/\r?\n/)) {
        if (line === 'BEGIN:VALARM') { inAlarm = true; continue; }
        if (line === 'END:VALARM') { inAlarm = false; continue; }
        if (inAlarm) continue;
        if (line === 'BEGIN:VEVENT') { ev = {}; continue; }
        if (line === 'END:VEVENT') {
            if (ev.date) events.set(ev.date, { summary: ev.summary ?? '', description: ev.description ?? '' });
            ev = null;
            continue;
        }
        if (!ev) continue;
        const m = line.match(/^([A-Z-]+)((?:;[^:]*)?):(.*)$/);
        if (!m) continue;
        const [, name, , value] = m;
        if (name === 'DTSTART') ev.date = `${value.slice(0, 4)}-${value.slice(4, 6)}-${value.slice(6, 8)}`;
        else if (name === 'SUMMARY') ev.summary = unescapeText(value);
        else if (name === 'DESCRIPTION') ev.description = unescapeText(value);
    }
    return events;
}
