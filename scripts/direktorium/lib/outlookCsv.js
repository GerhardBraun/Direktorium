// Ein- und Ausgabe der Outlook-CSV
//
// 1. excelCsvFromAusgabe: baut aus den exportierten Zeilen des Blattes Ausgabe denselben Text,
//    den Excel beim Speichern der Spalten „Beginnt am“ … „Endet um“ als CSV schreibt
//    (Eingabe für outlookMacro).
// 2. parseOutlookCsv: zerlegt die Ausgabe von outlookMacro in Termine.

// Spalten des Blattes Ausgabe (0-basiert, Zeile 1 = Überschriften)
const COL = { start: 3, summary: 4, description: 5, end: 6, allDay: 7, reminder: 8, showAs: 9, startTime: 10, endTime: 11 };

// Excel-Datumszahl → Date (UTC-Mitternacht)
export const excelSerialToDate = (serial) => new Date(Date.UTC(1899, 11, 30) + Math.round(serial) * 86400000);

const pad = (n) => String(n).padStart(2, '0');
const fmtDate = (d) => `${pad(d.getUTCDate())}.${pad(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
// Excel-Uhrzeit (Bruchteil eines Tages) → hh:mm
const fmtTime = (fraction) => {
    const minutes = Math.round((Number(fraction) || 0) * 1440);
    return `${pad(Math.floor(minutes / 60))}:${pad(minutes % 60)}`;
};

/**
 * @param {Array[]} rows  Zeilen aus reference/<Jahr>/Ausgabe.json (rows[0] = Überschriften)
 * @returns {string}      CSV-Text wie von Excel gespeichert (Trenner „;“, Zeilenende CRLF)
 */
export function excelCsvFromAusgabe(rows) {
    const lines = [];
    for (const row of rows.slice(1)) {
        const start = row[COL.start];
        if (typeof start !== 'number' || !row[COL.summary]) continue;
        lines.push([
            fmtDate(excelSerialToDate(start)),
            row[COL.summary],
            row[COL.description],
            fmtDate(excelSerialToDate(row[COL.end])),
            row[COL.allDay],
            row[COL.reminder],
            row[COL.showAs],
            fmtTime(row[COL.startTime]),
            fmtTime(row[COL.endTime]),
        ].join(';'));
    }
    return lines.join('\r\n') + '\r\n';
}

const RECORD = /^(\d\d)\.(\d\d)\.(\d{4}),"([\s\S]*?)","([\s\S]*)",(\d\d)\.(\d\d)\.(\d{4}),([^,]*),([^,]*),([^,]*),([^,]*),([^,]*)$/;

/**
 * @param {string} text  Ausgabe von outlookMacro (ohne Kopfzeile)
 * @returns {{date: string, summary: string, description: string, allDay: boolean, reminder: boolean}[]}
 *          date als JJJJ-MM-TT, Zeilenwechsel in der Beschreibung als \n
 */
export function parseOutlookCsv(text) {
    // Zeilen mit Excel-Fehlerwerten (#WERT! beim 29. Februar in Nicht-Schaltjahren) überspringen
    const records = text
        .replace(/(^|\r\n)#[^\r\n]*/g, '')
        .replace(/\r\n$/, '')
        .split(/\r\n(?=\d\d\.\d\d\.\d{4},")/);
    return records.map((rec) => {
        const m = rec.match(RECORD);
        if (!m) throw new Error('Datensatz nicht lesbar: ' + rec.slice(0, 80));
        return {
            date: `${m[3]}-${m[2]}-${m[1]}`,
            summary: m[4],
            description: m[5].replace(/\r\n/g, '\n'),
            allDay: m[9] === 'EIN',
            reminder: m[10] === 'EIN',
        };
    });
}
