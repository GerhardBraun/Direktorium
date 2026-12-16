// Direktorium-Generator: Namensformen der Heiligenfeiern, abgeleitet aus der vollständigen
// Druckfassung (Feld Dir_Name in Kalender_BuM bzw. Kalender), z. B.
//   „^fHl. Pontianus^n, Pp, ^fund hl.°Hippolyt^n, Pr, Märtt“
// Die Druckfassung enthält Name(n) und Beschreibung unzerlegt; die fetten Teile sind die Namen.
// Eckige Klammern markieren eine Abkürzung im Druck: „Ehrw[ürdige]“ steht im Druck als „Ehrw.“,
// in den Ableitungen, in App und ICS ausgeschrieben („Ehrwürdige“).
//
// Abgeleitet werden:
//   saintButton       Button der App („Hll. Pontianus und Hippolyt“)
//   saintGenitive     Name mit Artikel für Hinweise („der hll. Pontianus und Hippolyt“)
//   commemorationLine Kommemoration („n. B. Komm des ^fhl. Valentin^n, Bi, Märt, oder der …“)
//   cancellationNote  Hinweis „… entfällt / entfallen in diesem Jahr“, auch für mehrere Feiern
//
// Eine Feier wird hier beschrieben als { dirName, genitive, dirGenitive, canonI, rank }:
//   dirName   Druckfassung (Dir_Name)
//   genitive  Genitiv aus Kalender_BuM/Kalender („des heiligen Valentin“): liefert den Artikel
//   dirGenitive  Genitiv fürs Direktorium, nur wo er sich nicht ableiten lässt (Dir_Genitiv:
//             „des hl. Josef des Arbeiters“, „der Unschuldigen Kinder“)
//   canonI    im Römischen Messkanon genannt (Hg_I: „n.B. Hg I“)
//   rank      'Hochfest' | 'Fest' | 'Gedenktag'

const lcfirst = (s) => s.charAt(0).toLowerCase() + s.slice(1);
const ucfirst = (s) => s.charAt(0).toUpperCase() + s.slice(1);

/** Abkürzungen ausschreiben: „Ehrw[ürdige]“ → „Ehrwürdige“ */
export const expandAbbreviations = (s) => s.replace(/\[([^\]]*)\]/g, '$1');
/** Abkürzungen für den Druck: „Ehrw[ürdige]“ → „Ehrw.“ */
export const printAbbreviations = (s) => s.replace(/\[[^\]]*\]/g, '.');

// Ehrentitel in Fettdruck („Patrone Europas“, „2. Apostel der Deutschen“) gehören nicht zum Namen
const TITLE = /^(Haupt|Zweit)?[Pp]atron(in|e)?\b|^\d+\.\s*Apostel|^Apostel der|^Gründerabt\b/;
// Herrscher-Beschreibung „Königin von Portugal“: bei einer einzelnen Feier wird daraus der
// Namenszusatz „von Portugal“
const RULER = /^,[ °]*(?:König(?:in)?|Kaiser(?:in)?|Markgraf|Markgräfin|Herzog(?:in)?|Fürst(?:in)?)[ °]+(von[ °][^,]+)/;

/** fette Teile der Druckfassung (ohne Ehrentitel), mit dem Text jeweils danach */
function nameMatches(dirName) {
    return [...expandAbbreviations(dirName).replace(/\^q[fh]/g, '^f').matchAll(/\^f(.*?)\^n([^^]*)/g)]
        .filter((m, i) => i === 0 || !TITLE.test(m[1].replace(/°/g, ' ')));
}

/** „hl. A und hl. B“, „hl. A, hl. B und hl. C“ → „hll. A und B“ bzw. „hll. A, B und C“ */
const contractGroup = (name) => (/^hl\. .+(, | und )hl\. /.test(name)
    ? `hll. ${name.slice(4).replace(/(, | und )hl\. /g, '$1')}` : name);

/**
 * Die Namen der Druckfassung mit den Verbindungen dazwischen: „und“, wenn der Text zwischen zwei
 * Namen ein „und“ enthält (bzw. der folgende Name mit „und“ beginnt), ein Leerzeichen, wenn
 * zwischen ihnen nur eine Klammer steht („Louis und Marie Zelie (…) Martin“), sonst ein Komma.
 * Klammern („(von Lisieux)“, „(Pater Pio)“) entfallen, ° wird Leerzeichen, „u.“ wird „und“.
 * Bei einem einzelnen Namen wird „Königin von Portugal“ zum Namenszusatz „von Portugal“.
 */
export function saintNameParts(dirName) {
    const parts = nameMatches(dirName);
    const plain = (s) => s.replace(/°/g, ' ');
    let text = '';
    parts.forEach((m, i) => {
        const name = m[1];
        if (i > 0) {
            const between = plain(parts[i - 1][2]).replace(/\([^)]*\)/g, '');
            // enthält der folgende Name selbst „und“ („Paulus Chong Hasang und Gefährten“): Komma
            if (/^und\b/.test(plain(name)) || !between.trim()) text += ' ';
            else text += /\bund\b/.test(between) && !/\sund\s/.test(plain(name)) ? ' und ' : ', ';
        }
        text += name.replace(/,\s*$/, '');
    });
    if (parts.length === 1) {
        const ruler = parts[0][2].match(RULER);
        if (ruler) text += ` ${ruler[1]}`;
    }
    return plain(text).replace(/\bu\.\s/g, 'und ').replace(/\s*\([^)]*\)/g, '').replace(/\s+/g, ' ').trim();
}

/** Button der App; Gruppen zusammengefasst („Hll. Knud, Erich und Olaf“) */
export const saintButton = (dirName) => ucfirst(contractGroup(lcfirst(saintNameParts(dirName))));

/** Artikel aus dem Genitiv („des heiligen …“ → „des“) */
export const genitiveArticle = (genitive = '') => genitive.match(/^(des|der)\b/)?.[1] ?? '';

/**
 * Name mit Artikel für Hinweise und Kommemoration:
 * - Heilige: „des hl. Valentin“, „der hl. Agnes“, „der hll. Timotheus und Titus“ (mehrere „hl.“
 *   werden zu „hll.“ zusammengezogen, dann Artikel „der“); der Artikel kommt aus dem Genitiv der
 *   Daten (des/der), sonst „des“.
 * - andere Feiern: Artikel „der“ („der Bekehrung …“, „der Kathedra Petri“, „Weihetag“ → „der
 *   Weihe …“, „Heilige Schutzengel“ → „der hll. Schutzengel“); kein Artikel, wo schon ein Attribut
 *   oder Genitivattribut vorausgeht („Unserer Lieben Frau …“, „Mariä Geburt“, „Maria Königin“).
 * Wo das nicht trägt (Deklination: „des hl. Josef des Arbeiters“), steht Dir_Genitiv in den Daten.
 */
export function saintGenitive({ dirName, genitive, dirGenitive }) {
    if (dirGenitive) return dirGenitive;
    const name = saintNameParts(dirName);
    if (/^(hl|hll|sel|sll)\.\s/i.test(name)) {
        let n = contractGroup(lcfirst(name));
        const article = n.startsWith('hll.') ? 'der' : genitiveArticle(genitive) || 'des';
        // Beiname im Genitiv: „Gregor der Große“ → „des hl. Gregor des Großen“, „Ephräm der Syrer“
        // → „… des Syrers“ (Adjektiv auf -e: +n, sonst +s); nicht bei Beschreibungen nach Komma („Maria, Hilfe der Christen“)
        if (article === 'des' && !n.includes(',')) n = n.replace(/ der ([A-ZÄÖÜ][a-zäöüß]+)$/, (m, w) => ` des ${w}${w.endsWith('e') ? 'n' : 's'}`);
        return `${article} ${n}`;
    }
    if (/^Unsere Liebe Frau\b/.test(name)) return name.replace(/^Unsere Liebe Frau/, 'Unserer Lieben Frau');
    if (/^(Mariä|Mariae|Maria|Allerheiligen)(?=\s|,|$)/.test(name)) return name;
    if (/^Heilige\s/.test(name)) return `der hll. ${name.replace(/^Heilige\s+/, '')}`;
    return `der ${name.replace(/^Die\s+/, '').replace(/^Weihetag\b/, 'Weihe')}`;
}

/**
 * Kommemoration: „^p^tn. B. Komm des ^fhl. A^n, Bi, oder der ^fhl. B^n, Jgfr“. Der Name in der
 * Form von saintGenitive (fett), danach die Beschreibung aus der Druckfassung; mehrere Heilige mit
 * „oder“ verbunden. Bei Druckfassungen mit mehreren Namen (Gruppen, deren Beschreibungen sich
 * abwechseln) bleibt die Druckfassung stehen, nur mit Artikel und kleinem Anfangsbuchstaben.
 */
export function commemorationLine(celebrations) {
    const parts = celebrations.map((c) => {
        const matches = nameMatches(c.dirName);
        const g = saintGenitive(c);
        const [, article, name] = g.match(/^(?:(des|der) )?(.*)$/);
        const art = article ? `${article} ` : '';
        if (matches.length === 1 || c.dirGenitive) {
            // Beschreibung nach dem (ersten) Namen; Herrscher-Beschreibung steckt schon im Namen
            const rest = printAbbreviations(c.dirName).replace(/\^q[fh]/g, '^f').replace(/^.*?\^n/, '');
            return `${art}^f${name}^n${matches.length === 1 ? rest.replace(RULER, '') : ''}`;
        }
        return `${art}^f${lcfirst(printAbbreviations(c.dirName).replace(/^\^f/, ''))}`;
    });
    return `^p^tn. B. Komm ${parts.join(', oder ')}`;
}

/** „A“, „A und B“, „A, B und C“; „sowie“ statt „und“, wenn ein Glied schon „und“ enthält */
const joinList = (items) => {
    // kein doppeltes „sowie“: enthält ein Glied schon „sowie“, außen wieder „und“
    const and = items.length > 1 && !items.some((s) => /\bsowie\b/.test(s)) && items.some((s) => /\bund\b/.test(s)) ? 'sowie' : 'und';
    return items.length < 3 ? items.join(` ${and} `) : `${items.slice(0, -1).join(', ')} ${and} ${items.at(-1)}`;
};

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
