// Direktorium-Generator: Namensformen der Heiligenfeiern, abgeleitet aus der vollständigen
// Druckfassung (Feld Dir_Name in Kalender_BuM bzw. Kalender), z. B.
//   „^fHl. Pontianus^n, Pp, ^fund hl.°Hippolyt^n, Pr, Märtt“
// Die Druckfassung enthält Name(n) und Beschreibung unzerlegt; die fetten Teile sind die Namen.
//
// Abgeleitet werden:
//   saintButton       Button der App („Hl. Pontianus und hl. Hippolyt“)
//   saintGenitive     Name mit Artikel für Hinweise („des hl. Pontianus und hl. Hippolyt“)
//   commemorationLine Kommemoration in der Fastenzeit („n. B. Komm des ^fhl. …^n, Pp, oder der …“)
//   cancellationNote  Hinweis „… entfällt / entfallen in diesem Jahr“, auch für mehrere Feiern
//
// Eine Feier wird hier beschrieben als { dirName, genitive, dirGenitive, canonI, rank }:
//   dirName   Druckfassung (Dir_Name)
//   genitive  Genitiv aus Kalender_BuM/Kalender („des heiligen Valentin“): liefert den Artikel
//   dirGenitive  Genitiv fürs Direktorium, nur wo er sich nicht ableiten lässt (Dir_Genitiv:
//             „Unserer Lieben Frau in Lourdes“, „des hl. Josef des Arbeiters“)
//   canonI    im Römischen Messkanon genannt (Hg_I: „n.B. Hg I“)
//   rank      'Hochfest' | 'Fest' | 'Gedenktag'

const lcfirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const ucfirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/**
 * Die fetten Teile der Druckfassung (die Namen) mit den Verbindungen dazwischen: „und“, wenn
 * der Text zwischen zwei Namen ein „und“ enthält (bzw. der folgende Name mit „und“ beginnt),
 * sonst ein Komma. Klammern („(von Lisieux)“, „(Pater Pio)“) entfallen, ° wird Leerzeichen.
 */
export function saintNameParts(dirName) {
    // ^qf/^qh (Fest/Hochfest-Auszeichnung) wie ^f
    // Ehrentitel in Fettdruck („Patrone Europas“, „2. Apostel der Deutschen“) gehören nicht zum Namen
    const TITLE = /^(Haupt|Zweit)?[Pp]atron(in|e)?\b|^\d+\.\s*Apostel|^Apostel der/;
    const parts = [...dirName.replace(/\^q[fh]/g, '^f').matchAll(/\^f(.*?)\^n([^^]*)/g)]
        .filter((m, i) => i === 0 || !TITLE.test(m[1].replace(/°/g, ' ')));
    let text = '';
    parts.forEach((m, i) => {
        const name = m[1];
        if (i > 0) {
            const between = parts[i - 1][2];
            if (/^und\b/.test(name.replace(/°/g, ' '))) text += ' ';
            else text += /\bund\b/.test(between.replace(/°/g, ' ')) ? ' und ' : ', ';
        }
        text += name;
    });
    return text.replace(/°/g, ' ').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

/** Button der App */
export const saintButton = (dirName) => ucfirst(saintNameParts(dirName));

/** Artikel aus dem Genitiv („des heiligen …“ → „des“); ohne Artikel z. B. bei Marienfeiern */
export const genitiveArticle = (genitive = '') => genitive.match(/^(des|der)\b/)?.[1] ?? '';

/**
 * Name mit Artikel für Hinweise, z. B. „des hl. Valentin“, „der hll. Timotheus und Titus“
 * (mehrere „hl.“ werden zu „hll.“ zusammengezogen; dann Artikel „der“). Namen ohne „hl./sel.“
 * („Unsere Liebe Frau in Lourdes“, „Bekehrung des hl. Apostels Paulus“) brauchen den Genitiv
 * aus den Daten; fehlt er, steht der Name ohne Artikel.
 */
export function saintGenitive({ dirName, genitive, dirGenitive }) {
    if (dirGenitive) return dirGenitive;
    let name = saintNameParts(dirName);
    if (!/^(hl|hll|sel)\.\s/i.test(name)) return genitive || name;
    name = lcfirst(name);
    // „hl. A und hl. B“, „hl. A, hl. B und hl. C“ → „hll. A und B“ bzw. „hll. A, B und C“
    if (/^hl\. .+(, | und )hl\. /.test(name)) name = `hll. ${name.slice(4).replace(/(, | und )hl\. /g, '$1')}`;
    const article = name.startsWith('hll.') ? 'der' : genitiveArticle(genitive) || 'des';
    return `${article} ${name}`;
}

/**
 * Kommemoration in der Fastenzeit: „^p^tn. B. Komm des ^fhl. A^n, Bi, oder der ^fhl. B^n, Jgfr“
 * (Druckfassung mit kleinem Anfangsbuchstaben; mehrere Heilige mit „oder“ verbunden)
 */
export function commemorationLine(celebrations) {
    const parts = celebrations.map(({ dirName, genitive }) => {
        const article = /^\^f?hll\./i.test(dirName) ? 'der' : genitiveArticle(genitive);
        return `${article ? `${article} ` : ''}^f${lcfirst(dirName.replace(/^\^f/, ''))}`;
    });
    return `^p^tn. B. Komm ${parts.join(', oder ')}`;
}

/** „A“, „A und B“, „A, B und C“ */
const joinList = (items) => (items.length < 3 ? items.join(' und ') : `${items.slice(0, -1).join(', ')} und ${items.at(-1)}`);

const RANK_WORD = {
    Hochfest: ['das', 'Hochfest', 'die', 'Hochfeste'],
    Fest: ['das', 'Fest', 'die', 'Feste'],
    Gedenktag: ['der', 'Gedenktag', 'die', 'Gedenktage'],
    Kommemoration: ['die', 'Kommemoration', 'die', 'Kommemoration'],
};

/**
 * Hinweis, dass die Feier(n) des Datums in diesem Jahr entfallen. Mehrere Feiern gleichen Rangs
 * werden zusammengefasst („Die ^fGedenktage des hl. A^n und ^fdes hl. B^n entfallen …“), Feiern
 * verschiedenen Rangs nacheinander genannt („Das ^fFest der … ^n und der ^fGedenktag des …^n
 * entfallen …“). Wo Gedenktage nur kommemoriert werden (Fastenzeit, 17.–31.12.:
 * commemoration), heißen sie „Kommemoration“.
 */
export function cancellationNote(celebrations, { commemoration = false } = {}) {
    const groups = [];
    for (const c of celebrations) {
        const rank = commemoration && c.rank === 'Gedenktag' ? 'Kommemoration' : c.rank;
        const group = groups.find((g) => g.rank === rank);
        if (group) group.items.push(c); else groups.push({ rank, items: [c] });
    }
    const phrases = groups.map(({ rank, items }, i) => {
        const [art, word, artPl, wordPl] = RANK_WORD[rank];
        const plural = items.length > 1;
        const article = plural ? artPl : art;
        const names = items.map((c, j) => (j === 0 ? `^f${plural ? wordPl : word} ${saintGenitive(c)}^n` : `^f${saintGenitive(c)}^n`));
        return `${i === 0 ? ucfirst(article) : article} ${joinList(names)}`;
    });
    const plural = celebrations.length > 1;
    // Heilige des Römischen Messkanons: Gedenken durch die Wahl des Hg I
    const canon = celebrations.filter((c) => c.canonI);
    let canonNote = '';
    if (canon.length) {
        const g = saintGenitive(canon[0]);
        const pronoun = canon.length === 1 && !plural ? (g.startsWith('des ') ? 'sein' : 'ihr') : '';
        canonNote = `; durch die ^fWahl des Hg°I^n kann ${pronoun ? `${pronoun} Gedenken` : `das Gedenken ${joinList(canon.map(saintGenitive))}`} dennoch berücksichtigt werden`;
    }
    return `${joinList(phrases)} ${plural ? 'entfallen' : 'entfällt'} in diesem Jahr${canonNote}.`;
}
