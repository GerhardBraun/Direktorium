// Direktorium: Kasten mit Messbuch, Lektionar und Perikopen (Excel: Blätter Anhang und Perikopen)
// Erzeugt aus Direktorium.xlsm; Pflege künftig über den reversen Konverter.
//
// Schlüssel wie die Platzhalter in der Messzeile: {Ms_01_03} → '01_03'.
// Je Eintrag:
//   frame       Rahmen bzw. Einzug vor dem Kasten (Anhang K): ^be, ^bf, ^bs oder ^l^oe
//   missal      Messbuch (Anhang L)
//   lectionary  Lektionar (Anhang N)
//   readings    Perikopen (Blatt Perikopen), je Zeile:
//               label (L, APs, REv, Ev …, mit Steuerzeichen), ref (Bibelstelle),
//               book (Band), page (Seite), sep (Trenner vor der Seite der Neuausgabe, z. B. „/ᴺ“),
//               newPage (Seite in der Neuausgabe), extra (Zusatz); before/after nur, wenn statt
//               „^v“ vor der Bezeichnung bzw. „^t“ nach der Bibelstelle etwas anderes steht
//   title       Bezeichnung im Anhang des Direktoriums (Kap. XI)
// Eine Zeile, deren Bibelstelle in der gültigen Variante leer ist, entfällt.
// Varianten: { j, other } nach dem Lektionarband: j = Wochen 1–17 im Jahreskreis (Band V; Excel:
// Kj_Rang „j“), other = sonst (Wochen 18–34: Band VI, Kj_Rang „k“; Advent bis Pfingsten: Band IV);
// { A, B, C } nach dem Lesejahr der Sonntage.

export const missalBoxes = {
    '01_03': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBErg²°5f°/°Tg:°MBkl°1233°/ Votivmesse°MB°1096/²1128f",
        lectionary: "^fML°IV°ᴺ444^n",
        readings: [
            {label: "L:^0v^t", ref: "Phil°2^v,6^_11^0v", book: "^fML°VIII^n°", page: "372"},
            {label: "APs:^0v^t", ref: "Ps°8^v,4^_5.6^_7.8^_9^0v°(R:°^v2ab^0v)", page: "350"},
            {label: "REv:^0v^t", ref: "Mt°1^v,21^0v", page: "–^o-–^0o-–"},
            {label: "Ev:^0v^t", ref: "Lk°2^v,21^_24^0v", page: "vgl. 432"},
        ],
        title: "Zum Ged des hl. Namens Jesus",
    },
    '01_05': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBkl°1234°/°Com°Ht°Nr.°1^_4°od.°10^_12",
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°9^v,16^_19.22^_23^0v", book: "ML°IV°", page: "386", sep: "/ᴺ", newPage: "386"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2.3+7.8+10^0v°(R:°vgl.°^v3a^0v)", page: "439", sep: "/ᴺ", newPage: "446"},
            {label: "REv+Ev:^0v°", ref: "Joh°10^v,11^_16^0v", page: "385", sep: "/ᴺ", newPage: "385"},
        ],
        title: "Zum Ged des hl. Johannes Nepomuk Neumann",
    },
    '01_22': {
        frame: "^be",
        missal: "^fMs^n:°HR⁵",
        readings: [
            {label: "L:^0v^t", ref: "Jes°58^v,6^_11^0v", book: "^fML°VI^n°", page: "548", sep: "/ᴺ", newPage: "539"},
            {label: "oder^0v^t", ref: "1°Kor°13^v,1^_8.13^0v", page: "vgl. 551", sep: "/", newPage: "^o+vgl.°^0o+ᴺ542"},
            {label: "APs:^0v^t", ref: "Ps°22^v,23^_24.26^_27.28^_29^0v°(R:°^v23a^0v)", book: "^fML°B/II^n°", page: "^o-°°°°°°°°^0o-242", newPage: "^o+ML°B/II°242^0o+"},
            {label: "REv:^0v^t", ref: "vgl.°Jes°52^v,7^0v", book: "^fML°VI^n°", page: "609", sep: "/", newPage: "^o+ML°VI°^0o+ᴺ606"},
            {label: "Ev:^0v^t", ref: "Lk°10^v,1^_9^0v", page: "663", sep: "/ᴺ", newPage: "664"},
        ],
        title: "Zur Messfeier vom hl. Vinzenz Pallotti",
    },
    '02_04': {
        frame: "^bf",
        lectionary: "ML°V°542/ᴺ544 oder ^vL°(ggf.°2.°L):^0v°1°Kor°1^v,18^_25^0v°(ML°V°581/ᴺ588f)",
        title: "Rabanus Maurus",
    },
    '02_08': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBkl°1234f°/°MBErg²°6°/ Com°Jgfr°1^_3",
        lectionary: {j: "^fML°V°ᴺ556^n", other: "^fML°IV°ᴺ461^n"},
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°7^v,25^_35^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "612", other: "597"}},
            {label: "APs:^0v^t", ref: "Ps°45^v,11^_12.14^_15.16^_17^0v", page: {j: "576", other: "475"}},
            {label: "REv:^0v^t", ref: "vgl.°Mt°25^v,10^0v", page: {j: "857^v,2^0v", other: "706^v,2^0v"}},
            {label: "Ev:^0v^t", ref: "Mt°25^v,1^_13^0v", page: {j: "576", other: "415"}},
        ],
        title: "hl. Josefine Bakhita",
    },
    '02_12': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Ez°34^v,11^_16^0v", book: "ML°V°", page: "633", sep: "/ᴺ", newPage: "648"},
            {label: "APs:^0v^t", ref: "Ps°23^v,1^_3.4.5.6^0v°(R:°^v1^0v)", page: "634", sep: "/ᴺ", newPage: "649"},
            {label: "REv+Ev:^0v°", ref: "Mt°9^v,35^_38^0v", page: "619f", sep: "/ᴺ", newPage: "630"},
        ],
        title: "Gregor II.",
    },
    '02_14': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "2°Kor°6^v,4^_10^0v", book: "ML°V°", page: "624", sep: "/ᴺ", newPage: "640"},
            {label: "APs:^0v^t", ref: "Ps°34^v,2^_3.4^_5.6^_7.8^_9^0v°(R:°^v5b^0v)", page: "622", sep: "/ᴺ", newPage: "638"},
            {label: "REv+Ev:^0v°", ref: "Mt°10^v,17^_22^0v", page: "512", sep: "/ᴺ", newPage: "513"},
        ],
        title: "Valentin von Terni",
    },
    '02_27': {
        frame: "^be",
        missal: "^fMs^n:°HR⁵",
        lectionary: {j: "^fML°V°ᴺ582^n", other: "^fML°IV°ᴺ486^n"},
        readings: [
            {label: "L:^0v^t", ref: "Weish°7^v,7^_10.15^_16^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "528", other: "698"}},
            {label: "APs:^0v^t", ref: "Ps°37^v,3^_4.5^_6.30^_31^0v°(R:°vgl.°^v30a^0v)", page: {j: "516", other: "554"}},
            {label: "REv+Ev:^0v°", ref: "Mt°7^v,21^_29^0v", page: {j: "608", other: "541"}},
        ],
        title: "Zum Ged des hl. Gregor von Narek",
    },
    '03_13': {frame: "^bf", title: "Paulina"},
    '03_14': {frame: "^bs", missal: "^fMs^n:°MB°642", title: "Mathilde"},
    '03_15': {frame: "^bf", title: "Zacharias"},
    '03_24': {frame: "", title: "Zum Ged des hl. Oscar Arnulfo Romero"},
    '04_19': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1235f°/°MBErg²°24°/°Com°Märt°Nr.°10",
        readings: [
            {label: "L:^0v^t", ref: "2°Kor°6^v,4^_10^0v", book: "ML°IV°", page: "609", sep: "/ᴺ", newPage: "636"},
            {label: "APs:^0v^t", ref: "Ps°124^v,2^_3.4^_5.7^_8^0v°(R:°^v7a^0v)", page: "610", sep: "/ᴺ", newPage: "637"},
            {label: "REv+Ev:^0v°", ref: "Mt°10^v,28^_33^0v", page: "584f", sep: "/ᴺ", newPage: "603"},
        ],
        title: "Zum Gedenktag des sel. Marcel Callo",
    },
    '04_27': {
        frame: "^l^oe",
        missal: "^fMs^n:°MB°662",
        lectionary: "ML°IV°553/ᴺ565",
        title: "Petrus Kanisius",
    },
    '04_28': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1236f°/°MBErg²°7°/ Com°Ht°Nr.°10^_12",
        lectionary: "^fML°IV°ᴺ570^n",
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°1^v,18^_25^0v", book: "ML°IV°", page: "480"},
            {label: "APs:^0v^t", ref: "Ps°40^v,2+4ab.7^_8.9^_10^0v°(R:°vgl.°^v8a.9a^0v)", page: "399"},
            {label: "REv:^0v^t", ref: "vgl.°Lk°4^v,18^0v", page: "399"},
            {label: "Ev:^0v^t", ref: "Mt°28^v,16^_20^0v", page: "697"},
        ],
        title: "Zum Ged des hl. Ludwig Maria Grignion de Montfort",
    },
    '05_05': {
        frame: "^l^oe",
        missal: "^fMs^n:°MB°671",
        lectionary: "ML°IV°575/ᴺ589",
        title: "Godehard",
    },
    '05_10j': {
        frame: "^be",
        missal: "^fMs^n: HR⁵°/°Com°Ht°5°oder°Kl°2",
        lectionary: "^fML°IV°ᴺ592^n",
        readings: [
            {label: "L:^0v^t", ref: "Apg°13^v,46^_49^0v", book: "ML°IV°", page: "459"},
            {label: "APs:^0v^t", ref: "Ps°23^v,1^_3.4.5.6^0v°(R:°^v1^0v)", page: "467"},
            {label: "REv+Ev:^0v°", ref: "Mt°5^v,13^_19^0v", page: "554f"},
        ],
        title: "Zum Ged des hl. Johannes von Avila",
    },
    '05_10d': {
        frame: "^be",
        missal: "^fMs^n: HR⁵°/°Com MFr 7^_9°/°Kommunionvers:°Joh°15^v,13^0v",
        readings: [
            {label: "L:^0v^t", ref: "Röm°5^v,1^_8^0v", book: "ML°IV°", page: "vgl.°682", sep: "/", newPage: "^o+vgl.°^0o+ᴺ691"},
            {label: "APs:^0v^t", ref: "Ps°16^v,1^_2+5.7^_8.9+11^0v°(R:°vgl.°^v9a^0v)", page: "396", sep: "/ᴺ", newPage: "396"},
            {label: "REv:^0v^t", ref: "Joh°10^v,11^0v", page: "–^o-–^0o-", newPage: "–"},
            {label: "Ev:^0v^t", ref: "Joh°10^v,11^_18^0v", page: "312", sep: "/ᴺ", newPage: "314"},
        ],
        title: "Zur Messfeier des hl. Damian de Veuster",
    },
    '05_13': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1238°/°MBErg²°8°/°Com°Mar°6^_7",
        lectionary: "^fML°IV°ᴺ599^n",
        readings: [
            {label: "L:^0v^t", ref: "Jes°61^v,9^_11^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "688", other: "655"}, extra: {j: "ML°IV°", other: ""}},
            {label: "oder^0v^t", ref: "Offb°11^v,19a^0v;°12^v,1^_6a.10ab^0v", page: {j: "811", other: "658"}},
            {label: "APs:^0v^t", ref: "Ps°45^v,11^_12.14^_15.16^_17^0v°(R:°vgl.°^v18a^0v)", page: {j: "576", other: "475"}},
            {label: "REv:^0v^t", ref: "„Selig bist du, Jungfrau Maria …“", page: {j: "816^v,5^0v", other: "663^v,5^0v"}},
            {label: "Ev:^0v^t", ref: "Lk°11^v,27^_28^0v", page: {j: "766", other: "673"}},
        ],
        title: "Zum Ged U. L. Frau in Fatima",
    },
    '05_21c': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1238f°/°MBErg²°8°/°Com°Ht°od.°Märt",
        lectionary: {j: "^fML°V°ᴺ612^n", other: "^fML°IV°ᴺ611^n"},
        readings: [
            {label: "L:^0v^t", ref: "Offb°7^v,9^_17^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "832", other: "681"}, extra: {j: "ML°IV°", other: ""}},
            {label: "APs:^0v^t", ref: "Ps°34^v,2^_3.4^_5.6^_7.8^_9^0v°(R:°vgl.°^v5b^0v)", page: {j: "504", other: "390"}},
            {label: "REv:^0v^t", ref: "vgl.°Mt°5^v,10^0v", page: {j: "490", other: "390"}},
            {label: "Ev:^0v^t", ref: "Joh°12^v,24^_26^0v", page: {j: "708", other: "544"}},
        ],
        title: "hll. Christopher Magallanes u. Gefährten",
    },
    '05_21e': {
        frame: "^be",
        missal: "^fMs^n: Com°Ht°1^_4",
        readings: [
            {label: "L:^0v^t", ref: {j: "Jes°52^v,7^_10^0v", other: ""}, book: "ML°IV°", page: "438", sep: "/ᴺ", newPage: "446"},
            {label: "L:^0v^t", ref: {j: "", other: "Apg°4^v,32^_35^0v"}, book: "ML°IV°", page: "721", sep: "/", newPage: "^o+ML°VI°^0o+ᴺ727"},
            {label: "L°(ggf.°2.°L):^0v°", ref: "1°Kor°1^v,18^_25^0v;°2^v,1^_5^0v", page: "vgl.°556+553", sep: "/", newPage: "^o+vgl.°^0o+ᴺ568+565"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2.3+7.8+10^0v°(R:°vgl.°^v3a^0v)", page: "439", sep: "/ᴺ", newPage: "446"},
            {label: "REv:^0v^t", ref: "Mt°28^v,19a.20b^0v", page: "439", sep: "/ᴺ", newPage: "447"},
            {label: "Ev:^0v^t", ref: "Lk°4^v,14^_22a^0v", page: "105", sep: "/ᴺ", newPage: "107"},
        ],
        title: "Zur Votivmesse vom hl. Karl Joseph Eugen von Mazenod",
    },
    '05_22': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1239°/°MBErg²°9°/°Com°MFr°7+8 od.°11+12",
        lectionary: {j: "^fML°V°ᴺ614^n", other: "^fML°IV°ᴺ614^n"},
        readings: [
            {label: "L:^0v^t", ref: "Phil°4^v,4^_9^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "615", other: "600"}},
            {label: "APs:^0v^t", ref: "Ps°1^v,1^_2.3.4+6^0v°(R:°vgl.°^v2a^0v°oder°vgl.°Jer°17^v,7^0v)", page: {j: "705", other: "527"}},
            {label: "REv:^0v^t", ref: "Mt°11^v,28^0v", page: {j: "878^v,5^0v", other: "731^v,5^0v"}},
            {label: "Ev:^0v^t", ref: "Lk°6^v,27^_38^0v", page: {j: "883", other: "421"}},
        ],
        title: "hl. Rita von Cascia",
    },
    '05_29': {
        frame: "^be",
        missal: "^fMs^n: HR⁴ᶠ°/°Com°Ht°1+2",
        lectionary: {j: "^fML°V°ᴺ631^n", other: "^fML°IV°ᴺ630^n"},
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°9^v,16^_19.22^_23^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "843", other: "386"}},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_‍2.3+7.8+10^0v°(R:°vgl.°^v3a^0v)", page: {j: "619", other: "439"}},
            {label: "REv+Ev:^0v°", ref: "Mt°16^v,13^_19^0v", page: {j: "611", other: "435"}},
        ],
        title: "Zum Ged des hl. Papstes Pauls VI.",
    },
    '06_05': {
        frame: "^bf",
        missal: "FDM°15^_21°(dt.)°/°FDM°22^_28°(lat.)",
        lectionary: "FDL°9^_14",
        title: "Bonifatius",
    },
    '06_07': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "2°Kor°4^v,6^_15^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "743", other: "683"}, sep: "/ᴺ", newPage: {j: "767", other: "691"}},
            {label: "APs:^0v^t", ref: "Ps°124^v,2^_3.4^_5.7^_8^0v°(R:°^v7a^0v)", page: {j: "742", other: "613"}, sep: "/ᴺ", newPage: {j: "763", other: "640"}},
            {label: "REv:^0v^t", ref: "„Dich, Gott, loben wir …“", page: {j: "645", other: "532"}, sep: "/ᴺ", newPage: {j: "659", other: "542"}},
            {label: "Ev:^0v^t", ref: "Joh°12^v,24^_26^0v", page: {j: "708", other: "544"}, sep: "/ᴺ", newPage: {j: "724", other: "613"}},
        ],
        title: "Gefährten des hl. Bonifatius",
    },
    '06_10': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "1°Petr°5^v,1^_4^0v", book: {j: "ML°V°", other: "ML°IV°"}, page: {j: "567", other: "466"}, sep: "/ᴺ", newPage: {j: "572", other: "476"}},
            {label: "APs:^0v^t", ref: "Ps°89^v,2^_3.20a+4^_5.21^_22.25+27^0v°(R:°^v2a^0v)", page: {j: "642", other: "534"}, sep: "/ᴺ", newPage: {j: "657", other: "545"}},
            {label: "REv+Ev:^0v°", ref: "Lk°22^v,24^_30^0v", page: {j: "601", other: "587"}, sep: "/ᴺ", newPage: "606"},
        ],
        title: "Bardo",
    },
    '06_26': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBErg²°23°/°Com°Ht°5",
        lectionary: "^fML°V°ᴺ680^n",
        readings: [
            {label: "L:^0v^t", ref: "Gen°2^v,4b^_9.15^0v", book: "^fML°VIII^n°", page: "232"},
            {label: "oder^0v^t", ref: "Röm°8^v,14^_17^0v", page: "351"},
            {label: "APs:^0v^t", ref: "Ps°2^v,7^_8.9+11.12^0v°(R:°Ps°117^v,1a^0v)", page: "235"},
            {label: "REv+Ev:^0v°", ref: "Lk°5^v,1^_11^0v", page: "88"},
        ],
        title: "Zum Ged des hl. Josefmaria Escrivá de Balaguer",
    },
    '06_27': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°1^v,26^_31^0v", book: "ML°V°", page: "545", sep: "/ᴺ", newPage: "547"},
            {label: "APs:^0v^t", ref: "Ps°16^v,1^_2+5.7^_8.9+11^0v°(R:°vgl.°^v5a^0v)", page: "565", sep: "/ᴺ", newPage: "570"},
            {label: "REv:^0v^t", ref: "Lk°14^v,33^0v", page: "–^o-–^0o-", newPage: "–"},
            {label: "Ev:^0v^t", ref: "Mt°11^v,25^_30^0v", page: "606", sep: "/ᴺ", newPage: "611"},
        ],
        title: "Heimerad",
    },
    '07_07': {
        frame: "^bf",
        lectionary: "ML°V°709/ᴺ725°oder:",
        readings: [
            {label: "L:^0v^t", ref: "2°Kor°4^v,1^_2.5^_7^0v", book: "^fML°VI^n°", page: "682", sep: "/ᴺ", newPage: "684"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2.3+7.8+10^0v°(R:°vgl.°^v3a^0v)", page: "683", sep: "/ᴺ", newPage: "685"},
            {label: "REv+Ev:^0v°", ref: "Mt°4^v,18^_22^0v", page: "766f", sep: "/ᴺ", newPage: "769"},
        ],
        title: "Willibald und Wunibald",
    },
    '07_08': {
        frame: "^bs",
        missal: "^fMs^n:°MB°717",
        lectionary: "ML°V°711/ᴺ727",
        title: "Kilian und Gefährten",
    },
    '07_09a': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1240°/°MBErg²°9°/°Com°Märt^bs^fFürbitten°für°China^n",
        lectionary: "^fML°V°ᴺ730^n",
        readings: [
            {label: "L:^0v^t", ref: "1°Joh°5^v,1^_5^0v", book: "ML°V°", page: "760"},
            {label: "APs:^0v^t", ref: "Ps°126^v,1^_2b.2c^_3.4^_5.6^0v°(R:°^v5^0v)", page: "548"},
            {label: "REv:^0v^t", ref: "2°Kor°1^v,3b^_4a^0v", page: "836^v,3^0v"},
            {label: "Ev:^0v^t", ref: "Joh°12^v,24^_26^0v", page: "708"},
        ],
        title: "hll. Augustinus Zhao Rong und Gefährten",
    },
    '07_09b': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "1°Thess°2^v,2b^_8^0v", book: "ML°V°", page: "618", sep: "/ᴺ", newPage: "629"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2.3+7.8+10^0v°(R:°vgl.°^v3a^0v)", page: "619", sep: "/ᴺ", newPage: "630"},
            {label: "REv:^0v^t", ref: "Mt°28^v,19a.20b^0v", page: "639", sep: "/ᴺ", newPage: "655"},
            {label: "Ev:^0v^t", ref: "Joh°15^v,14^_16a.18^_20^0v", page: "631", sep: "/ᴺ", newPage: "646"},
        ],
        title: "Übertragung des hl. Bonifatius",
    },
    '07_12': {
        frame: "^be",
        missal: "^fMs^n: Com MFr°5, Präf°von°den°Hll",
        readings: [
            {label: "L:^0v^t", ref: "Kol°3^v,12^_17^0v", book: "ML°V°", page: "719", sep: "/ᴺ", newPage: "736"},
            {label: "APs:^0v^t", ref: "Ps°103^v,1^_2.8+11.17^_18a^0v°(R:°^v17a^0v)", page: "vgl.°102", sep: "/", newPage: "^o+vgl.°^0o+ᴺ102"},
            {label: "REv:^0v^t", ref: "Joh°15^v,9b.5b^0v", page: "720", sep: "/ᴺ", newPage: "737"},
            {label: "Ev:^0v^t", ref: "Joh°15^v,9^_17^0v", page: "724", sep: "/ᴺ", newPage: "741"},
        ],
        title: "Zur Messfeier der hll. Louis und Marie Zelie Martin",
    },
    '07_13': {
        frame: "^l^oe",
        missal: "^fMs^n:°MB°720",
        lectionary: "ML°V°719/ᴺ736",
        title: "Heinrich und Kunigunde",
    },
    '07_20': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1240f°/°MBErg²°10°/ Com°Märt°oder°Ht",
        lectionary: "^fML°V°ᴺ749^n",
        readings: [
            {label: "L:^0v^t", ref: "Ez°34^v,11^_16^0v", book: "ML°V°", page: "633"},
            {label: "APs:^0v^t", ref: "Ps°23^v,1^_3.4.5.6^0v°(R:°^v1^0v)", page: "634"},
            {label: "REv:^0v^t", ref: "Joh°10^v,14^0v", page: "631"},
            {label: "Ev:^0v^t", ref: "Joh°10^v,11^_16^0v", page: "632"},
        ],
        title: "Zum Ged des hl. Apollinaris",
    },
    '07_22': {frame: "^bs", missal: "ᴰ HR⁴ᶠ", title: "hl. Maria Magdalena"},
    '07_24': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1241°/°MBErg²°10°/°Com°MFr°7+8",
        lectionary: "^fML°V°ᴺ765^n",
        readings: [
            {label: "L:^0v^t", ref: "Sir°3^v,17^_25°(19^_26)^0v", book: "ML°V°", page: "567"},
            {label: "APs:^0v^t", ref: "Ps°15^v,2^_3.4.5^0v°(R:°^v1b^0v)", page: "579"},
            {label: "REv+Ev:^0v°", ref: "Mt°19^v,27^_29^0v", page: "563f"},
        ],
        title: "Zum Ged des hl. Scharbel (Josef) Mahluf",
    },
    '07_29m': {
        frame: "^be",
        missal: "^fMs^n: HR⁵°/°Com°MFr°1+4+5, Präf°Hll°I°oder°II, Eröffnungs- und Kommunionvers wie bisher am 29.°Juli",
        lectionary: "^fL°und°Ev^n wie bisher am 29.°Juli (ML°V°749/ᴺ773), ^feig°Ev^n",
        title: "hll. Marta, Maria und Lazarus",
    },
    '07_29s': {frame: "^bf", title: "Simplicius, Faustinus und Beatrix"},
    '08_02': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1242°/°MBErg²°11°/ Com°Ord°oder°Ht",
        lectionary: {j: "^fML°V°ᴺ787^n", other: "^fML°VI°ᴺ479^n"},
        readings: [
            {label: "L:^0v^t", ref: "Apg°4^v,32^_35^0v", book: {j: "ML°V°", other: "ML°VI°"}, page: {j: "871", other: "862"}},
            {label: "APs:^0v^t", ref: "Ps°34^v,2^_‍3.4^_‍5.6^_7.8^_9.10^_11^0v°(R:°vgl.°^v2a^0v°od.°^v9a^0v)", page: {j: "563", other: "554"}},
            {label: "REv+Ev:^0v°", ref: "Joh°15^v,1^_8^0v", page: {j: "565f", other: "651"}},
        ],
        title: "Zum Ged des hl. Petrus Julianus Eymard",
    },
    '08_09': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBkl°1243°/°MBErg²°11f",
        lectionary: "^fML°VI°ᴺ499°/°[2009]°905^n",
        readings: [
            {label: "L:^0v^t", ref: "Est°4^v,17k^_m.r^_t^0v", book: "^fML°IV^n°", page: "133"},
            {label: "APs:^0v^t", ref: "Ps°18^v,2^_3.5+7ab.17+20.29+50^0v°(R:°vgl.°^v7^0v)", page: "vgl.°234"},
            {label: "REv:^0v^t", ref: "Ez°37^v,27^0v", page: "–^o-–^0o-–"},
            {label: "Ev:^0v^t", ref: "Joh°4^v,19^_24^0v", page: "vgl.°164"},
        ],
        title: "hl. Theresia Benedicta vom Kreuz (Edith°Stein)",
    },
    '08_12r': {
        frame: "^bf",
        lectionary: "^o-^vL:^0v^tSir°2^v,7^_11^0v^tML°VI°507/ᴺ494^l^vAPs,°REv°und°Ev:^0v^t^<FDL°22f^0o-^o+L:°Sir°2^v,7^_11^0v°(ML°VI°507/N:494)^oeAPs,°REv°und°Ev:°^<FDL°22f^0o+",
        title: "Radegunde",
    },
    '08_13': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "1°Petr°4^v,7b^_11^0v", book: "ML°VI°", page: "870", sep: "/ᴺ", newPage: "844"},
            {label: "APs:^0v^t", ref: "Ps°1^v,1^_2.3.4+6^0v°(R:°vgl.°^v2a^0v)", page: "732", sep: "/ᴺ", newPage: "732"},
            {label: "REv:^0v^t", ref: "vgl.°Joh°14^v,23^0v", page: "529", sep: "/ᴺ", newPage: "521"},
            {label: "Ev:^0v^t", ref: "Mt°7^v,21^_27^0v", page: "872", sep: "/ᴺ", newPage: "844"},
        ],
        title: "Wigbert",
    },
    '08_14': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Offb°21^v,9b^_14^0v", book: {A: "^fML°A/I^n°454/ᴺ462", B: "^fML°B/II^n°472/ᴺ478", C: "^fML°C/III^n°484/ᴺ496"}},
            {label: "L°(ggf.°2.°L):^0v°", ref: "1°Kor°3^v,9c^_11.16^_17^0v", book: {A: "456/ᴺ464", B: "474/ᴺ480", C: "486/ᴺ498"}},
            {label: "APs:^0v^t", ref: "Ps°122^v,1^_3.4^_5.8^_9^0v°(R:°^v1b^0v)", book: {A: "455/ᴺ463", B: "473/ᴺ479", C: "485/ᴺ497"}},
            {label: "REv:^0v^t", ref: "Offb°21^v,3^0v", page: "–^o-–^0o-–"},
            {label: "Ev:^0v^t", ref: "Joh°10^v,22^_30^0v", book: "^fML°IV^n°", page: "315", sep: "/ᴺ", newPage: "317"},
        ],
        title: "Weihe der Kathedrale",
    },
    '08_16': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Jes°58^v,6^_11^0v", book: "ML°VI°", page: "739", sep: "/ᴺ", newPage: "739"},
            {label: "L°(ggf.°2.°L):^0v°", ref: "1°Joh°3^v,14^_18^0v", page: "748", sep: "/ᴺ", newPage: "747"},
            {label: "APs:^0v^t", ref: "Ps°112^v,1^_2.3^_4.5^_6.7+9^0v°(R:°vgl.°^v1a^0v)", page: "616", sep: "/ᴺ", newPage: "613"},
            {label: "REv+Ev:^0v°", ref: "Mt°25^v,31^_40^0v", page: "729", sep: "/ᴺ", newPage: "729"},
        ],
        title: "Rochus",
    },
    '08_17': {
        frame: "^bf",
        missal: "^fMs^n: HR°/°MBErg²°13f°/°^<FDM°42f",
        lectionary: "^fML°VI°519/ᴺ511^n oder ^f^<FDL°24^_26^n",
        title: "hl. Maximilian Kolbe",
    },
    '09_05': {
        frame: "^be",
        missal: "^fMs^n: HR°/°Com°Jgfr oder MFr°9, Präf°Jgfr",
        readings: [
            {label: "L:^0v^t", ref: "Gen°12^v,1^_4a^0v", book: "^fML°VII^n°", page: "°°°3", sep: "/ᴺ", newPage: "°3"},
            {label: "APs:^0v^t", ref: "Ps°22^v,23^_24b.25.26^_27.30c^_32^0v°(R:°^v27b^0v)", page: "vgl.°86", sep: "/", newPage: "^o+vgl.°^0o+ᴺ87"},
            {label: "REv:^0v^t", ref: "Mt°23^v,11.12b^0v", page: "–^o-–^0o-", newPage: "–"},
            {label: "Ev:^0v^t", ref: "Joh°19^v,25^_30^0v", page: "498", sep: "/ᴺ", newPage: "512"},
        ],
        title: "Zur Messfeier der hl. Mutter Teresa",
    },
    '09_09': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1244°/°MBErg²°14°/ Com°Ht°5°od.°10^_12",
        lectionary: "^fML°VI°ᴺ564^n",
        readings: [
            {label: "L:^0v^t", ref: "Jes°58^v,6^_11^0v", book: "ML°VI°", page: "739"},
            {label: "APs:^0v^t", ref: "Ps°1^v,1^_2.3.4+6^0v°(R:°^v2a^0v)", page: "732"},
            {label: "REv+Ev:^0v°", ref: "Mt°25^v,31^_40^0v", page: "729"},
        ],
        title: "Zum Ged des hl. Petrus Claver",
    },
    '09_12': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBErg²°15°/ MBm°Nr.°21°(„Mariä°Namen“), MarPräf",
        lectionary: "^fML°VI°573/ᴺ567^n oder MLm°Nr.°21",
        title: "Mariae Namen",
    },
    '09_20': {
        frame: "^be",
        missal: "^fMs^n: MB°²782°/°HR°/°MBErg²°16f°/°MBErg¹°11",
        lectionary: "^fML°VI°ᴺ596^n",
        readings: [
            {label: "L:^0v^t", ref: "Weish°3^v,1^_9^0v", book: "ML°VI°", page: "505"},
            {label: "oder^0v^t", ref: "Röm°8^v,31b^_39^0v", page: "672"},
            {label: "APs:^0v^t", ref: "Ps°126^v,1^_2b.2c^_3.4^_5.6^0v°(R:°^v5^0v)", page: "506"},
            {label: "REv+Ev:^0v°", ref: "Lk°9^v,23^_26^0v", page: "761f"},
        ],
        title: "Andreas Kim Taegon",
    },
    '09_23': {
        frame: "^be",
        missal: "^fMs^n:°HR°/°MBkl°1244f°/°MBErg²°17°/°Com°MFr°7^_8",
        lectionary: "^fML°VI°ᴺ603^n",
        readings: [
            {label: "L:^0v^t", ref: "Gal°2^v,19^_20^0v", book: "ML°VI°", page: "865"},
            {label: "APs:^0v^t", ref: "Ps°128^v,1^_2.3.4^_5^0v°(R:°^v1^0v)", page: "864"},
            {label: "REv:^0v^t", ref: "Lk°21^v,36^0v", page: "483"},
            {label: "Ev:^0v^t", ref: "Mt°16^v,24^_27^0v", page: "669"},
            {label: "", ref: "oder vom Ged des hl.°Franz von Assisi°(ML°VI°632/ᴺ631)", before: "", after: ""},
        ],
        title: "Zum Ged des hl. Pater Pio",
    },
    '09_28li': {
        frame: "^bf",
        lectionary: "^fML°VI°617/ᴺ614^n oder ^f^<FDL°26^_28^n",
        title: "Lioba",
    },
    '10_05': {
        frame: "^be",
        missal: "^fMs^n: HR⁵°/°Com°MFr°11^_12",
        lectionary: "^fML°VI°ᴺ633^n",
        readings: [
            {label: "L:^0v^t", ref: "Eph°3^v,8^_12.14^_19^0v", book: "^fML°VIII^n°", page: "454+455"},
            {label: "oder^0v^t", ref: "Ps°25^v,4^_5.6^_7.8^_9.10+14^0v°(R:°^v6ab^0v)", page: "443"},
            {label: "APs:^0v^t", ref: "Ps°103^,1^_2.3^_4.8^_9.13^_14.17^_18a^0v°(R:°vgl.°^v8a^0v)", page: "vgl.°103"},
            {label: "REv:^0v^t", ref: "Mt°11^v,28^0v", page: "459^v,3^0v"},
            {label: "Ev:^0v^t", ref: "Mt°11^v,25^_30^0v", page: "70"},
            {label: "oder°REv+Ev:^0v°", ref: "Joh°19^v,31^_37^0v", page: "462"},
        ],
        title: "hl. Maria Faustina Kowalska",
    },
    '10_09j': {
        frame: "^be",
        missal: "^fMs^n: HR (im Tagesgebet ist ggf. „selig“ durch „heilig“ zu ersetzen)",
        readings: [
            {label: "L:^0v^t", ref: "2°Tim°3^v,14^0v°^_°4^v,2^0v", book: "^fML°C/III^0f°", page: "370", sep: "/ᴺ", newPage: "379"},
            {label: "APs:^0v^t", ref: "Ps°27^v,1.4.6b+8.13^_14^0v(R:°^v1a^0v)", page: "vgl.°543", sep: "/", newPage: "^o+vgl.°^0o+ᴺ555"},
            {label: "REv:^0v^t", ref: "Joh°8^v,31b^_32^0v", page: "–^o-–^0o-", newPage: "–"},
            {label: "Ev:^0v^t", ref: "Lk°1^v,1^_4;^0v°4^v,14^_21^0v", page: "258", sep: "/ᴺ", newPage: "264"},
        ],
        title: "Zum Ged des hl. John Henry Newman",
    },
    '10_09g': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Phil°3^v,8^_14^0v", book: "ML°VI°", page: "514", sep: "/ᴺ", newPage: "504"},
            {label: "APs:^0v^t", ref: "Ps°15^v,2^_3.4.5^0v°(R:°vgl.°^v1b^0v)", page: "863", sep: "/ᴺ", newPage: "413"},
            {label: "REv+Ev:^0v°", ref: "Lk°14^v,25^_33^0v", page: "488f", sep: "/ᴺ", newPage: "472"},
        ],
        title: "Gunther von Thüringen",
    },
    '10_11': {
        frame: "^be",
        missal: "^fMs^n: HR°/°Com°Ht°1+2",
        lectionary: "^fML°VI°ᴺ646^n",
        readings: [
            {label: "L:^0v^t", ref: "Eph°4^v,1^_7.11^_13^0v", book: "ML°VI°", page: "602"},
            {label: "APs:^0v^t", ref: "Ps°23^v,1^_3.4.5.6^0v°(R:°^v1^0v)", page: "598"},
            {label: "REv:^0v^t", ref: "Joh°10^v,14^0v", page: "598"},
            {label: "Ev:^0v^t", ref: "Joh°21^v,1.15^_17^0v", page: "539"},
        ],
        title: "Zum Ged des hl. Papstes Johannes’ XXIII.",
    },
    '10_16': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Ez°34^v,11^_16^0v", book: "ML°VI°", page: "597", sep: "/ᴺ", newPage: "591"},
            {label: "L°(ggf.°2.°L):^0v°", ref: "1°Kor°4^v,1^_5^0v", page: "149", sep: "/ᴺ", newPage: "144"},
            {label: "APs:^0v^t", ref: "Ps°16^v,1^_2+5.7^_8.9+11^0v°(R:°vgl.°^v5a^0v)", page: "633", sep: "/ᴺ", newPage: "631"},
            {label: "REv+Ev:^0v°", ref: "Joh°17^v,20^_26^0v", page: "732f", sep: "/ᴺ", newPage: "733"},
        ],
        title: "Lullus",
    },
    '10_22': {
        frame: "^be",
        missal: "^fMs^n: HR²ᶠᶠ°/°Com°Ht°1+2",
        lectionary: "^fML°VI°ᴺ675^n",
        readings: [
            {label: "L:^0v^t", ref: "Jes°52^v,7^_10^0v", book: "ML°VI°", page: "678"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2a+2b^_3.7^_8.10^0v°(R:°^v10a^0v)", page: "510"},
            {label: "REv+Ev:^0v°", ref: "Joh°21^v,1.15^_17^0v", page: "539"},
        ],
        title: "Zum Ged des hl. Papstes Johannes Pauls II.",
    },
    '10_26': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Eph°4^v,1^_7.11^_13^0v", book: "ML°VI°", page: "602", sep: "/ᴺ", newPage: "598"},
            {label: "APs:^0v^t", ref: "Ps°96^v,1^_2.3+7.8+10^0v°(R:°^v^0v)", page: "645", sep: "/ᴺ", newPage: "644"},
            {label: "REv+Ev:^0v°", ref: "Lk°5^v,1^_11^0v", page: "645", sep: "/ᴺ", newPage: "645"},
        ],
        title: "Witta (Albuin)",
    },
    '11_02': {
        frame: "^l^oe",
        lectionary: "^fL und Ev:^n {ML_Aseel}, VI°689^_705/ᴺ691^_707 oder VII°401^_504/ᴺ409^_518",
        title: "Allerseelen",
    },
    '11_03': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1246",
        readings: [
            {label: "L:^0v^t", ref: "Eph°6^v,10^_20^0v", book: "ML°VI°", page: "358", sep: "/ᴺ", newPage: "342"},
            {label: "oder^0v^t", ref: "2°Tim°4^v,1^_5^0v", page: "840", sep: "/ᴺ", newPage: "821"},
            {label: "APs:^0v^t", ref: "Ps°144^v,1^_2c.9^_10^0v°(R:°^v1a^0v)", page: "359", sep: "/ᴺ", newPage: "343"},
            {label: "REv:^0v^t", ref: "vgl.°Mt°5^v,10^0v", page: "827^v,1^0v", sep: "/ᴺ", newPage: "777^v,1^0v"},
            {label: "Ev:^0v^t", ref: "Mt°10^v,17^_20^0v", page: "vgl.°828", sep: "/", newPage: "^o+vgl.°^0o+ᴺ761"},
        ],
        title: "Rupert Mayer",
    },
    '11_05w': {
        frame: "^bf",
        readings: [
            {label: "1.°L:^0v^t", ref: "1°Kön°8^v,22^_23.27^_30^0v", book: {A: "^fML°A/I^n°445/ᴺ453", B: "^fML°B/II^n°463/ᴺ469", C: "^fML°C/III^n°475/ᴺ487"}},
            {label: "APs:^0v^t", ref: "Ps°84^v,2^_3.4^_5.10^_11a^0v°(R:°vgl.°^v5^0v)", book: {A: "446/ᴺ454", B: "464/ᴺ470", C: "476/ᴺ488"}},
            {label: "2.°L:^0v^t", ref: "Eph°2^v,19^_22^0v", book: {A: "456/ᴺ464", B: "474/ᴺ480", C: "486/ᴺ498"}},
            {label: "REv+Ev:^0v°", ref: "Joh°2^v,13^_22^0v", book: {A: "461/ᴺ469f", B: "479/ᴺ485f", C: "491/ᴺ503f"}},
        ],
        title: "Kirchweihe",
    },
    '11_19': {
        frame: "^bf",
        lectionary: "ML°VI°748/ᴺ747 oder:",
        readings: [
            {label: "L:^0v^t", ref: "Jes°58^v,6^_11^0v", book: "ML°VI°", page: "548", sep: "/ᴺ", newPage: "539"},
            {label: "L°(ggf.°2.°L):^0v°", ref: "2°Kor°9^v,6^_10^0v", page: "512", sep: "/ᴺ", newPage: "502"},
            {label: "APs,°REv°und°Ev:^0v°", ref: "^<", book: "^<FDL°30f", newPage: "^o+^<FDL°30f^0o+"},
        ],
        title: "Elisabeth",
    },
    '11_20': {
        frame: "^be",
        missal: "^fMs^n:°Com°Ht°1^_4°od.°11^_12",
        readings: [
            {label: "L:^0v^t", ref: "Ez°34^v,11^_16^0v", book: "^fML°VIII^n°", page: "6"},
            {label: "L°(ggf.°2.°L):^0v°", ref: "1°Thess°2^v,2b^_8^0v", page: "44"},
            {label: "APs:^0v^t", ref: "Ps°110^v,1^_2.3.4^_5^0v°(R:°^v4b^0v)", page: "7°od.°47"},
            {label: "REv:^0v^t", ref: "Joh°10^v,14^0v", page: "53"},
            {label: "Ev:^0v^t", ref: "Mt°9^v,35^_38^0v", page: "85"},
        ],
        title: "Zum Ged des hl. Korbinian",
    },
    '11_24': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1247f°/°MBErg²°19f",
        lectionary: "^fML°VI°ᴺ760^n",
        readings: [
            {label: "L:^0v^t", ref: "Weish°3^v,1^_9^0v", book: "ML°VI°", page: "505"},
            {label: "oder^0v^t", ref: "1°Kor°1^v,17^_25^0v", page: "123"},
            {label: "APs:^0v^t", ref: "Ps°126^v,1^_2b.2c^_3.4^_5.6^0v°(R:°^v5^0v)", page: "506"},
            {label: "REv:^0v^t", ref: "1°Petr°4^v,14^0v", page: "761"},
            {label: "Ev:^0v^t", ref: "Mt°10^v,17^_22^0v", page: "828"},
        ],
        title: "Andreas Dung-Lac",
    },
    '12_01c': {
        frame: "^be",
        missal: "^fMs^n:°HR⁵°/°Com°Ht°5 – ^fFürbitten°für den christlich^-islamischen°Dialog^n",
        readings: [
            {label: "L:^0v^t", ref: "Weish°11^v,22^0v^_12^v,2^0v", book: "^fML°VII^n°", page: "411", sep: "/", newPage: "^o+ML°VII°^0o+ᴺ418"},
            {label: "APs:^0v^t", ref: "Ps°40^v,2+4ab.7^_8.9^_10.11.12+17cd^0v°(R:°^v8a.9a^0v)", page: "327", sep: "/ᴺ", newPage: "332"},
            {label: "–", ref: "Joh°15^v,14^0v", before: "", page: "–^o-–^0o-", newPage: "–"},
            {label: "Ev:^0v^t", ref: "Joh°15^v,9^_17^0v", page: "145", sep: "/ᴺ", newPage: "147"},
        ],
        title: "Zum Ged des hl. Charles de Foucauld",
    },
    '12_01b': {
        frame: "^bf",
        missal: "^fMs^n: FDM°49ff, BoniPräf:°FDM°17ff°od. MB°685ff, FSS:°FDM°20",
        lectionary: "FDL°32^_34",
        title: "Bischofsweihe des hl. Bonifatius",
    },
    '12_04': {
        frame: "^bf",
        missal: "^fMs^n: HR°/°MBkl°1248f°/°MBErg²°24",
        readings: [
            {label: "L:^0v^t", ref: "Jak°2^v,14^_17^0v", book: "ML°IV°", page: "420", sep: "/ᴺ", newPage: "425"},
            {label: "APs:^0v^t", ref: "Ps°112^v,1^_2.3^_4.5^_6.7+9^0v", page: "420", sep: "/ᴺ", newPage: "425"},
            {label: "REv:^0v^t", ref: "Lk°11^v,28^0v", page: "663^v,4^0v", sep: "/ᴺ", newPage: "674^v,4^0v"},
            {label: "Ev:^0v^t", ref: "Mt°5^v,13^_16^0v", page: "732", sep: "/ᴺ", newPage: "736"},
            {label: "oder^0v^t", ref: "Mt°25^v,14^_23^0v", page: "734", sep: "/ᴺ", newPage: "738"},
        ],
        title: "Adolph Kolping",
    },
    '12_05': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Apg°4^v,32^_35^0v", book: "ML°IV°", page: "721", sep: "/ᴺ", newPage: "727"},
            {label: "APs:^0v^t", ref: "Ps°16^v,1^_2+5.7^_8.9+11^0v°(R:°vgl.°^v5a^0v)", page: "520", sep: "/ᴺ", newPage: "531"},
            {label: "REv+Ev:^0v°", ref: "Lk°12^v,32^_34^0v", page: "520f", sep: "/ᴺ", newPage: "531f"},
        ],
        title: "Sola",
    },
    '12_09j': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1249f°/°MBErg²°20°/°Com°MFr",
        lectionary: "^fML°IV°ᴺ406^n",
        readings: [
            {label: "L:^0v^t", ref: "1°Kor°1^v,26^_31^0v", book: "ML°IV°", page: "498"},
            {label: "APs:^0v^t", ref: "Ps°131^v,1.2^_3^0v", page: "410"},
            {label: "REv:^0v^t", ref: "vgl.°Mt°11^v,25^0v", page: "534"},
            {label: "Ev:^0v^t", ref: "Mt°11^v,25^_30^0v", page: "560"},
        ],
        title: "Zum Ged des hl. Johannes Didacus Cuauhtlatoatzin (Juan°Diego)",
    },
    '12_09l': {
        frame: "^bf",
        readings: [
            {label: "L:^0v^t", ref: "Weish°3^v,1^_9^0v", book: "ML°IV°", page: "678", sep: "/ᴺ", newPage: "688"},
            {label: "APs:^0v^t", ref: "Ps°124^v,2^_3.4^_5.7^_8^0v°(R:°^v7a^0v)", page: "429", sep: "/ᴺ", newPage: "434"},
            {label: "REv:^0v^t", ref: "„Dich, Gott, loben wir …“", page: "429", sep: "/ᴺ", newPage: "434"},
            {label: "Ev:^0v^t", ref: "Joh°10^v,11^_16^0v", page: "549", sep: "/ᴺ", newPage: "556"},
        ],
        title: "Liborius Wagner",
    },
    '12_10': {
        frame: "^be",
        missal: "^fMs^n: HR⁴ᶠ°/°MMB Nr. 1",
        lectionary: "^fML°IV°ᴺ409^n",
        readings: [
            {label: "L:^0v^t", ref: "Jes°7^v,10^_14^0v", book: "ML°IV°", page: "56"},
            {label: "APs:^0v^t", ref: "Lk°1^v,46b^_48.49^_50.51+53.54^_55^0v°(R:°^v49^0v)", page: "660"},
            {label: "REv:^0v^t", ref: "vgl.°Lk°1^v,28.42^0v", page: "663^v,1^0v"},
            {label: "Ev:^0v^t", ref: "Lk°1^v,26^_38^0v", page: "57"},
        ],
        title: "Zum Ged U. L. Frau von Loreto",
    },
    '12_12': {
        frame: "^be",
        missal: "^fMs^n: HR°/°MBkl°1250f°/°MBErg²°21°/°Com°Maria, Eröffnungsvers:°Offb°12^v,1^0v",
        lectionary: "^fML°IV°ᴺ414^n",
        readings: [
            {label: "L:^0v^t", ref: "Jes°7^v,10^_14^0v", book: "ML°IV°", page: "56"},
            {label: "APs:^0v^t", ref: "1°Sam°2^v,1b^_e.4^_5b.6^_7.8a^_d^0v°(R:°^v1b^0v)", page: "62"},
            {label: "REv:^0v^t", ref: "vgl.°Lk°1^v,45^0v", page: "–^o-–^0o-–"},
            {label: "Ev:^0v^t", ref: "Lk°1^v,39^_47^0v", page: "668"},
        ],
        title: "Zum Ged U. L. Frau in Guadalupe",
    },
    '12_16': {frame: "^bf", lectionary: "FDL°36^_39", title: "Sturmius"},
};
