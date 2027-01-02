"use strict";
// Der Coach: Fragen und Rechenregeln, ohne Oberfläche. Er läuft ganz auf dem Handy und braucht kein KI-Modell.
// So verlässt keine Antwort (Gewicht, Beschwerden) das Gerät, und der Plan ist sofort da.
const Coach = (() => {
  const W = typeof Waren !== "undefined" ? Waren : require("./waren.js");
  const N = typeof Naehr !== "undefined" ? Naehr : require("./naehr.js");
  // Mehrere Ziele zugleich (Gründer 31.12.2026). Ältere Antworten sind noch ein einzelnes Wort statt einer Liste.
  const ziele = (a) => [].concat(a.ziel || []);
  // Eine Frage je Bild. art: zahl | wahl | mehr | zeit | text. wenn: nur zeigen, falls zutreffend.
  const FRAGEN = [
    { id: "alter", t: "Wie alt bist du?", art: "zahl", von: 14, bis: 99, ein: "Jahre" },
    { id: "sex", t: "Womit soll ich rechnen?", u: "Nur für deinen Kalorienbedarf.", art: "wahl", w: [["m", "Mann"], ["w", "Frau"], ["x", "Mittelwert"]] },
    { id: "cm", t: "Wie groß bist du?", art: "zahl", von: 130, bis: 220, ein: "cm" },
    { id: "kg", t: "Wie viel wiegst du?", art: "zahl", von: 35, bis: 250, ein: "kg" },
    { id: "ziel", t: "Was willst du erreichen?", u: "Du kannst mehrere auswählen.", art: "mehr", w: [["ab", "Abnehmen"], ["auf", "Muskeln aufbauen"], ["fit", "Fit und gesund bleiben"]], nix: "Weiter" },
    { id: "zielkg", t: "Welches Gewicht willst du erreichen?", art: "zahl", von: 35, bis: 250, ein: "kg", wenn: (a) => ziele(a).includes("ab") },
    { id: "alltag", t: "Wie viel bewegst du dich am Tag?", u: "Ohne das Training.", art: "wahl", w: [[1.35, "Ich sitze meistens"], [1.5, "Mal sitzen, mal laufen"], [1.7, "Ich bin viel auf den Beinen"]] },
    { id: "gesund", t: "Trifft davon etwas auf dich zu?", u: "Dann lasse ich Riskantes weg.", art: "mehr", w: [["medikamente", "Ich nehme Medikamente"], ["herz", "Herz oder Blutdruck"], ["diabetes", "Diabetes"], ["nieren_leber", "Nieren oder Leber"], ["magen", "Empfindlicher Magen"], ["ruecken", "Rücken"], ["knie", "Knie"], ["schulter", "Schulter"]], nix: "Nichts davon" },
    { id: "allergie", t: "Was verträgst du nicht?", art: "mehr", w: [["laktose", "Milch, Laktose"], ["gluten", "Gluten"], ["nuesse", "Nüsse"], ["ei", "Ei"], ["fisch", "Fisch"], ["soja", "Soja"]], nix: "Ich vertrage alles" },
    { id: "ohne", t: "Was isst du nicht?", art: "mehr", w: [["schwein", "Schwein"], ["fleisch", "Fleisch"], ["fisch", "Fisch"], ["alkohol", "Alkohol im Essen"]], nix: "Ich esse alles" },
    { id: "art", t: "Wie willst du essen?", art: "wahl", w: [["natur", "So natürlich wie möglich"], ["mix", "Meistens natürlich, mit Ausnahmen"]] },
    { id: "mag", t: "Was magst du gar nicht?", u: "Zum Beispiel: Pilze, Oliven", art: "text" },
    { id: "geld", t: "Wie viel darf Essen pro Woche kosten?", u: "Ein Einkauf am Samstag.", art: "wahl", w: [[30, "Bis 30 €"], [50, "Bis 50 €"], [60, "Bis 60 €"], [70, "Bis 70 €"], [100, "Bis 100 €"]] },
    { id: "koch", t: "Wie lange willst du an einem Essen kochen?", art: "wahl", w: [[10, "Höchstens 10 Minuten"], [20, "Höchstens 20 Minuten"], [40, "Bis 40 Minuten sind okay"]] },
    { id: "vor", t: "Willst du vorkochen?", u: "Sonntags isst du gleich beim Kochen mit.", art: "wahl", w: [[1, "Ja, sonntags für die Woche"], [2, "Ja, sonntags und mittwochs"], [0, "Nein, jeden Tag frisch"]] },
    { id: "frost", t: "Hast du Platz im Gefrierfach?", art: "wahl", w: [[1, "Ja"], [0, "Nein"]], wenn: (a) => a.vor === 1 },
    { id: "warm", t: "Kannst du dein Mittagessen warm machen?", art: "wahl", w: [[1, "Ja, zu Hause oder Mikrowelle"], [0, "Nein, ich bin unterwegs"]] },
    { id: "da", t: "Was hast du schon zu Hause?", u: "Das kommt erst auf die Liste, wenn es leer ist.", art: "mehr", w: W.KUECHE.map((id) => [id, W.hol(id).n]), nix: "Nichts davon" },
    { id: "atage", t: "An welchen Tagen arbeitest du?", u: "Oder Schule, Ausbildung, Uni.", art: "mehr", w: [["1", "Montag"], ["2", "Dienstag"], ["3", "Mittwoch"], ["4", "Donnerstag"], ["5", "Freitag"], ["6", "Samstag"], ["0", "Sonntag"]], nix: "Gerade gar nicht" },
    { id: "avon", t: "Wann gehst du los?", art: "zeit", d: "08:00", leer: "Immer anders", wenn: (a) => a.atage?.length },
    { id: "abis", t: "Wann bist du wieder zu Hause?", art: "zeit", d: "17:00", leer: "Immer anders", wenn: (a) => a.atage?.length },
    { id: "tage", t: "An welchen Tagen willst du trainieren?", art: "mehr", w: [["1", "Montag"], ["2", "Dienstag"], ["3", "Mittwoch"], ["4", "Donnerstag"], ["5", "Freitag"], ["6", "Samstag"], ["0", "Sonntag"]], nix: "Erst mal gar nicht" },
    { id: "min", t: "Wie viel Zeit hast du pro Training?", art: "wahl", w: [[15, "15 Minuten"], [30, "30 Minuten"], [45, "45 Minuten"]], wenn: (a) => a.tage?.length },
    { id: "wann", t: "Wann willst du trainieren?", art: "wahl", w: [["abend", "Abends"], ["mittag", "Nachmittags"], ["morgen", "Morgens nach dem Aufstehen"]], wenn: (a) => a.tage?.length },
    { id: "form", t: "Wie oft hast du zuletzt trainiert?", art: "wahl", w: [[1, "So gut wie nie"], [2, "Ab und zu"], [3, "Jede Woche"]] },
    { id: "kb", t: "Wie schwer ist deine Kettlebell?", art: "zahl", von: 2, bis: 60, ein: "kg", leer: "Ich habe keine" },
    { id: "liege", t: "Wie viele Liegestütze schaffst du am Stück?", art: "wahl", w: [[0, "Noch keine"], [5, "Etwa 5"], [10, "Etwa 10"], [20, "20 oder mehr"]] },
    { id: "auf", t: "Wann stehst du auf?", art: "zeit", d: "07:00" },
    { id: "bett", t: "Wann gehst du schlafen?", art: "zeit", d: "23:00" },
    { id: "ruhe", t: "Willst du abends kurz meditieren?", art: "wahl", w: [[3, "Ja, 3 Minuten"], [10, "Ja, 10 Minuten"], [0, "Nein"]] },
    { id: "haut", t: "Willst du abends eine kurze Hautpflege?", u: "Gesicht waschen und eincremen.", art: "wahl", w: [[1, "Ja"], [0, "Nein, oder steht schon drin"]] },
    { id: "lesen", t: "Willst du jeden Tag 10 Seiten lesen?", art: "wahl", w: [[1, "Ja"], [0, "Nein"]] },
    { id: "supp", t: "Wie lange nimmst du deine Supplements schon?", art: "wahl", w: [[1, "Weniger als 1 Monat"], [2, "1 bis 3 Monate"], [3, "Länger als 3 Monate"], [0, "Ich nehme keine"]] },
  ];

  // Eigene einfache Mahlzeiten aus natürlichen Zutaten, aufs Gramm passend zum Bedarf.
  // Zutat: [Ware, Gramm, Rolle]. Rolle e trägt das Eiweiß, k die Kalorien: Nur diese beiden werden größer oder kleiner.
  const M = (id, titel, mahlzeit, minuten, kuehl, frost, kalt, zut, schritte) => ({ id: "eigen-" + id, titel, mahlzeit, minuten, kuehl, frost, kalt, zut, schritte });
  const EIGEN = [
    M("hafer", "Haferflocken mit Skyr und Beeren", "fruehstueck", 5, 2, false, true, [["hafer", 70, "k"], ["skyr", 250, "e"], ["beeren-tk", 120], ["leinsamen", 10]], ["Haferflocken und Leinsamen mit etwas Wasser quellen lassen.", "Skyr und Beeren dazugeben."]),
    M("banane", "Haferflocken mit Quark, Banane und Nüssen", "fruehstueck", 5, 1, false, true, [["hafer", 60, "k"], ["quark", 250, "e"], ["banane", 120], ["walnuesse", 15]], ["Haferflocken mit etwas Wasser verrühren.", "Quark, Bananenscheiben und Nüsse dazugeben."]),
    M("ruehrei", "Rührei mit Kartoffeln und Spinat", "fruehstueck", 15, 0, false, false, [["eier", 180, "e"], ["kartoffel", 250, "k"], ["spinat-tk", 150], ["olivenoel", 8]], ["Gekochte Kartoffeln vom Vortag in Öl anbraten.", "Spinat dazu, dann die Eier, und stocken lassen."]),
    M("sojahafer", "Haferflocken mit Sojajoghurt und Beeren", "fruehstueck", 5, 2, false, true, [["hafer", 80, "k"], ["sojajoghurt", 300, "e"], ["beeren-tk", 120], ["leinsamen", 15]], ["Haferflocken und Leinsamen quellen lassen.", "Joghurt und Beeren dazugeben."]),
    M("reisbrei", "Reisflocken mit Sojajoghurt und Beeren", "fruehstueck", 5, 2, false, true, [["reisflocken", 70, "k"], ["sojajoghurt", 300, "e"], ["beeren-tk", 120], ["leinsamen", 15]], ["Reisflocken mit heißem Wasser quellen lassen.", "Joghurt und Beeren dazugeben."]),
    M("suess", "Hähnchen mit Süßkartoffel und Brokkoli", "hauptgericht", 35, 3, true, false, [["huhn", 180, "e"], ["suesskartoffel", 350, "k"], ["brokkoli-tk", 250], ["olivenoel", 10], ["paprikapulver", 2], ["salz", 2]], ["Süßkartoffeln würfeln, mit Öl, Salz und Paprikapulver 30 Minuten bei 200 Grad backen.", "Hähnchen würfeln und ganz durchbraten.", "Brokkoli 5 Minuten dämpfen."]),
    M("huhn", "Hähnchen mit Reis und Gemüse", "hauptgericht", 25, 3, true, false, [["huhn", 180, "e"], ["reis", 80, "k"], ["gemuese-tk", 300], ["olivenoel", 10], ["salz", 2]], ["Reis kochen.", "Hähnchen würfeln und ganz durchbraten.", "Gemüse 5 Minuten mitbraten."]),
    M("hack", "Rinderhack mit Reis, Paprika und Bohnen", "hauptgericht", 30, 3, true, false, [["hack", 150, "e"], ["reis", 70, "k"], ["paprika", 160], ["kidney", 85], ["dosentomate", 130], ["paprikapulver", 2], ["salz", 2]], ["Reis kochen.", "Hackfleisch ganz durchbraten, Paprika dazu.", "Tomaten und Bohnen 10 Minuten mitkochen, würzen."]),
    M("pute", "Pute mit Kartoffeln und grünen Bohnen", "hauptgericht", 30, 3, false, false, [["pute", 180, "e"], ["kartoffel", 400, "k"], ["bohnen-tk", 250], ["olivenoel", 12], ["salz", 2]], ["Kartoffeln 20 Minuten kochen.", "Pute in Streifen ganz durchbraten.", "Bohnen 10 Minuten kochen."]),
    M("chili", "Chili mit Linsen und Bohnen", "hauptgericht", 30, 3, true, false, [["linsen", 80, "e"], ["kidney", 125], ["dosentomate", 200], ["reis", 50, "k"], ["zwiebel", 60], ["karotte", 80], ["olivenoel", 8], ["salz", 2]], ["Zwiebel und Möhren anbraten, Linsen und Tomaten dazu, 15 Minuten kochen.", "Bohnen dazugeben, mit Reis essen."]),
    M("quark", "Kartoffeln mit Kräuterquark", "hauptgericht", 25, 2, false, true, [["kartoffel", 400, "k"], ["quark", 300, "e"], ["gurke", 200], ["petersilie", 5], ["leinoel", 10], ["salz", 2]], ["Kartoffeln 20 Minuten kochen.", "Quark mit Kräutern, Salz und Öl verrühren, Gurke dazu."]),
    M("lachs", "Lachs mit Kartoffeln und Spinat", "hauptgericht", 30, 2, false, false, [["lachs", 150, "e"], ["kartoffel", 350, "k"], ["spinat-tk", 200], ["zitrone", 20], ["salz", 2]], ["Kartoffeln 20 Minuten kochen.", "Lachs 15 Minuten bei 180 Grad backen.", "Spinat erwärmen, mit Zitrone würzen."]),
    M("tofu", "Tofu mit Reis und Gemüse", "hauptgericht", 20, 3, false, false, [["tofu", 200, "e"], ["reis", 75, "k"], ["gemuese-tk", 300], ["olivenoel", 8], ["salz", 2]], ["Reis kochen.", "Tofu knusprig braten, Gemüse dazu, alles mischen."]),
    M("salat", "Kichererbsen-Salat mit Ei", "hauptgericht", 15, 2, false, true, [["kicher", 200, "k"], ["eier", 120, "e"], ["gurke", 200], ["paprika", 160], ["olivenoel", 10], ["zitrone", 15], ["salz", 2]], ["Eier 10 Minuten kochen.", "Alles klein schneiden und mischen."]),
    M("thun", "Thunfisch-Bohnen-Salat", "hauptgericht", 10, 1, false, true, [["thunfisch", 150, "e"], ["kidney", 255, "k"], ["tomate", 150], ["zwiebel", 40], ["olivenoel", 12], ["essig", 10], ["salz", 2]], ["Bohnen abspülen, Thunfisch abtropfen lassen.", "Alles klein schneiden und mischen."]),
    M("shake", "Protein-Shake mit Milch", "shake", 2, 0, false, true, [["protein", 30, "e"], ["milch", 300, "k"]], ["Alles schütteln."]),
    M("skyrdrink", "Skyr-Drink mit Beeren", "shake", 3, 0, false, true, [["skyr", 250, "e"], ["milch", 150, "k"], ["beeren-tk", 80]], ["Alles mixen oder kräftig rühren."]),
    M("sojashake", "Sojadrink mit Banane und Erdnussmus", "shake", 3, 0, false, true, [["sojadrink", 350, "e"], ["banane", 120, "k"], ["erdnussmus", 15]], ["Alles mixen."]),
    M("edamame", "Edamame", "shake", 5, 1, true, true, [["edamame", 150, "e"], ["salz", 1]], ["5 Minuten kochen, salzen."]),
    M("apfel", "Apfel mit Mandeln", "snack", 1, 1, false, true, [["apfel", 160], ["mandeln", 20, "k"]], ["Apfel schneiden, Mandeln dazu."]),
    M("koerner", "Hüttenkäse mit Gurke", "snack", 2, 1, false, true, [["huettenkaese", 150, "e"], ["gurke", 200]], ["Gurke schneiden und mit Hüttenkäse essen."]),
    M("hummus", "Möhren mit Hummus", "snack", 4, 2, false, true, [["karotte", 200], ["hummus", 50, "k"]], ["Möhren schneiden und dippen."]),
    M("eierpap", "Gekochte Eier mit Paprika", "snack", 10, 2, false, true, [["eier", 60, "e"], ["paprika", 160]], ["Eier 10 Minuten kochen, Paprika schneiden."]),
    M("bananuss", "Banane mit Walnüssen", "snack", 1, 0, false, true, [["banane", 120], ["walnuesse", 15, "k"]], ["Einfach so essen."]),
  ];
  const rund = (id, g) => (id === "eier" ? Math.max(1, Math.round(g / 60)) * 60 : g < 15 ? Math.max(1, Math.round(g)) : Math.round(g / 10) * 10);
  const zutZeile = (id, g) => { const w = W.hol(id); return id === "eier" ? g / 60 + " Eier" : g + (/Öl$|öl$/.test(w.n) || ["milch", "sojadrink"].includes(id) ? " ml " : " g ") + w.n.replace(/, .*$/, ""); };
  /** Zwei Gleichungen, zwei Unbekannte: wie viel Eiweißträger und wie viel Beilage es braucht, damit beides stimmt. */
  function bauen(q, kcal, ew) {
    const wert = (r, k) => q.zut.filter((z) => (z[2] || "") === r).reduce((s, [id, g]) => s + (W.hol(id)[k] * g) / 100, 0);
    const [fk, fe, ek, ee, kk, ke] = [wert("", "kcal"), wert("", "ew"), wert("e", "kcal"), wert("e", "ew"), wert("k", "kcal"), wert("k", "ew")];
    const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), det = ek * ke - ee * kk;
    let x = 1, y = 1;
    if (ek && kk) {
      if (det) x = ((kcal - fk) * ke - (ew - fe) * kk) / det;
      x = klemm(x, 0.6, 1.7); y = klemm((kcal - fk - ek * x) / kk, 0.4, 1.7);
    } else if (ek) x = klemm((kcal - fk) / ek, 0.5, 1.8);
    else if (kk) y = klemm((kcal - fk) / kk, 0.5, 2);
    // Ein Shake mit über einem halben Liter Milch ist kein Shake mehr.
    if (q.mahlzeit === "shake") y = Math.min(y, 1.35);
    const teile = q.zut.map(([id, g, r]) => [id, rund(id, g * (r === "e" ? x : r === "k" ? y : 1))]);
    const brauchst = teile.map(([id, g]) => zutZeile(id, g)), w = W.rechnen(brauchst);
    return { id: q.id, e: { titel: q.titel, thema: "essen", mahlzeit: q.mahlzeit, portionen: 1, kcal: Math.round(w.kcal), eiweiss: Math.round(w.ew), cent: Math.round(w.cent), minuten: q.minuten, kuehl: q.kuehl, frost: q.frost, kalt: q.kalt, enthaelt: [], brauchst, schritte: q.schritte, meiden: [], beleg: "gut", passt: true } };
  }

  // Die Karten kreuzen Allergene manchmal nicht an (Probe 29.12.2026: Walnüsse im Salat, Feld leer). Darum auch der Text.
  const WORT = {
    laktose: /milch|käse|joghurt|skyr|quark|sahne|butter|mozzarella|feta|parmesan|whey|ricotta|kefir|schmand|crème|protein ?pulver|proteinpulver/i,
    gluten: /mehl|brot|nudel|pasta|hafer|weizen|dinkel|couscous|bulgur|tortilla|wrap|toast|brötchen|seitan|sojasauce|sojasoße|keks|grieß|roggen|gerste/i,
    nuesse: /nuss|nüsse|mandel|cashew|pistazie|pekan|macadamia|tahin|nutella/i,
    ei: /(^|[\s\d(-])(ei|eier|eigelb|eiweiß|eiklar)(?![a-zäöüß])|mayo/i,
    fisch: /fisch|lachs|thun|garnele|shrimp|sardine|kabeljau|makrele|forelle|sardelle|meeresfr/i,
    soja: /soja|tofu|edamame|tempeh|miso/i,
    schwein: /schwein|speck|bacon|schinken|salami|chorizo|gelatine|prosciutto|pancetta/i,
    fleisch: /fleisch|hähnchen|huhn|hühn|pute|rind|(?<!ge)hack|steak|lamm|wurst|speck|bacon|schinken|salami|chorizo|brühe|chicken|beef|gelatine|(^|\s)ente\b/i,
    alkohol: /wein\b|rum\b|bier\b|likör|wodka|whisky|cognac/i,
  };
  // Ersatzprodukte zählen nicht als das Original, sonst fiele „Kokosmilch“ unter Laktose.
  const ERSATZ = /(kokos|hafer|mandel|soja|reis|erdnuss|kakao)-?(milch|joghurt|butter|sahne|drink)|laktosefrei\S*(\s\S+)?|glutenfrei\S*(\s\S+)?|muskatnuss|nussmilch|eisalat|weinessig|butternut\S*/gi;
  // Gemini schreibt auf manchen Karten „Kaese“ statt „Käse“. Das liest sich schlecht, und die Allergie-Suche unten fände es nicht.
  const LASSEN = /^(.*(sexuell|visuell|eventuell|aktuell|manuell|individuell|virtuell|rituell).*|zuerst|zuein.*|aloe|toe|toes|potatoes|aero.*|barbecue|caesar.*|michael.*|israel.*|poet.*|poes.*|koex.*|soeben|noel|joe|blue.*|bluetooth|value.*|true|tuen?|goes|does|shoes?|canoe|puerto.*|phoenix|statue.*|duett.*|kulturoei.*|zue.*|hinzue.*)$/i;
  function umlaut(text) {
    return String(text).replace(/[a-zäöüß]*(?:ae|oe|ue)[a-zäöüß]*/gi, (w) => LASSEN.test(w) ? w : w
      .replace(/gewuerz/g, "gewürz").replace(/groess/g, "größ").replace(/Groess/g, "Größ").replace(/fuess/g, "füß").replace(/Fuess/g, "Füß").replace(/suess/g, "süß").replace(/Suess/g, "Süß").replace(/aeusser/g, "äußer").replace(/Aeusser/g, "Äußer").replace(/soess/g, "soß")
      .replace(/(?<![aeoäöüqAEOQ])ue/g, "ü").replace(/Ue/g, "Ü").replace(/(?<![aeouAEOU])oe/g, "ö").replace(/Oe/g, "Ö").replace(/(?<![aeAE])ae/g, "ä").replace(/Ae/g, "Ä"));
  }
  const lesbar = (x) => (typeof x === "string" ? umlaut(x) : Array.isArray(x) ? x.map(lesbar) : x && typeof x === "object" ? Object.fromEntries(Object.entries(x).map(([k, v]) => [k, ["enthaelt", "art", "thema", "mahlzeit", "geraet", "koerper", "meiden", "beleg", "wann"].includes(k) ? v : lesbar(v)])) : x);
  function enthaelt(e, was) {
    if (e.enthaelt?.includes(was)) return true;
    const zut = [e.titel, ...(e.brauchst || [])].join(" | ");
    const text = zut.replace(ERSATZ, (x) => {
      const rest = { mandel: "nuesse", erdnuss: "nuesse", soja: "soja", hafer: "gluten" };
      const k = Object.keys(rest).find((k) => x.toLowerCase().startsWith(k));
      return k && rest[k] === was ? { nuesse: "Nuss", soja: "Soja", gluten: "Hafer" }[was] : " ";
    });
    return (was === "nuesse" && /erdnuss/i.test(zut)) || !!WORT[was]?.test(text);
  }
  const verboten = (e, a) =>
    [...(a.allergie || []), ...(a.ohne || [])].some((w) => enthaelt(e, w)) ||
    String(a.mag || "").toLowerCase().split(/[,;\n]| und /).map((x) => x.trim()).filter((x) => x.length > 2)
      .some((x) => [e.titel, ...(e.brauchst || [])].join(" ").toLowerCase().replaceAll("olivenöl", "").includes(x.replace(/(en|n|e)$/, "")));

  /** Tagesbedarf. Vorsichtig: nie mehr als 400 kcal unter Bedarf, nie unter die Untergrenze, unter 18 gar kein Defizit. */
  function bedarf(a) {
    const g = { m: 5, w: -161, x: -78 }[a.sex] ?? -78;
    const ruhe = 10 * a.kg + 6.25 * a.cm - 5 * a.alter + g;
    const voll = ruhe * ((a.alltag || 1.4) + 0.04 * (a.tage?.length || 0));
    const bmi = (kg) => kg / (a.cm / 100) ** 2;
    const hinweise = [];
    const auf = ziele(a).includes("auf");
    let ziel = ziele(a).includes("ab") ? "ab" : auf ? "auf" : "fit";
    if (ziel === "ab" && (a.alter < 18 || bmi(a.kg) < 20 || bmi(a.zielkg || a.kg) < 18.5 || (a.zielkg || 0) >= a.kg)) {
      ziel = auf ? "auf" : "fit";
      hinweise.push(a.alter < 18 ? "Unter 18 rechne ich ohne Abnehmen. Sprich das am besten mit einem Arzt ab." : "Mit diesem Zielgewicht rechne ich nicht mit Abnehmen, es wäre zu niedrig oder du hast es schon.");
    }
    // Muskeln aufbauen und dabei Fett verlieren (Gründer 02.01.2027): Mit Reserven am Körper geht das mit einem kleinen Minus und viel Eiweiß.
    // Wer schlank oder unter 18 ist, bekommt weiter etwas mehr als den Bedarf.
    const beides = ziel === "auf" && a.alter >= 18 && bmi(a.kg) >= 24;
    let kcal = beides ? Math.max(voll - 250, voll * 0.9) : ziel === "ab" ? Math.max(voll - (auf ? 250 : 400), voll * (auf ? 0.88 : 0.8), a.sex === "m" ? 1700 : 1400) : ziel === "auf" ? voll + 200 : voll;
    // Abnehmen und Muskeln zugleich: kleineres Minus, sonst fehlt die Energie für den Aufbau.
    if (ziel === "ab" && auf) hinweise.push("Abnehmen und Muskeln aufbauen zusammen: Ich plane nur ein kleines Minus und viel Eiweiß. Das Gewicht sinkt dadurch langsamer.");
    if (beides) hinweise.push("Muskeln aufbauen und Fett verlieren: Ich plane ein kleines Minus von höchstens 10 Prozent und viel Eiweiß.");
    kcal = Math.round(kcal / 50) * 50;
    // Bei hohem Gewicht zählt für das Eiweiß ein mittleres Gewicht, sonst würde es unnötig viel.
    const basis = Math.min(a.kg, 27 * (a.cm / 100) ** 2);
    const niere = a.gesund?.includes("nieren_leber");
    const eiweiss = Math.round((basis * (niere ? 0.8 : ziel === "fit" ? 1.4 : 1.7)) / 5) * 5;
    if (niere) hinweise.push("Wegen Nieren oder Leber plane ich kein extra Eiweiß. Klär das bitte mit deinem Arzt.");
    if (a.gesund?.some((x) => ["medikamente", "herz", "diabetes"].includes(x))) hinweise.push("Zeig den Plan bitte kurz deinem Arzt, bevor du startest.");
    if (a.supp === 3) hinweise.push("Du nimmst deine Supplements schon länger als 3 Monate. Frag beim nächsten Arztbesuch, ob du davon etwas pausieren solltest.");
    // Trinken: etwa 30 ml je Kilo, an Trainingstagen schwitzt man mehr. Bei Herz oder Nieren legt das der Arzt fest.
    const vorsicht = a.gesund?.some((x) => ["herz", "nieren_leber"].includes(x));
    const wasser = vorsicht ? 1.5 : Math.min(3, Math.max(1.5, Math.round(a.kg * 0.03 * 4) / 4));
    if (vorsicht) hinweise.push("Wie viel du trinken sollst, sagt dir bei Herz oder Nieren am besten dein Arzt.");
    // 30 g Ballaststoffe und fünf Portionen (550 g) Gemüse und Obst: Empfehlung der Deutschen Gesellschaft für Ernährung.
    // Fett: 0,9 g je Kilo, das deckt den Bedarf sicher. Der Rest sind Kohlenhydrate, sie geben Kraft fürs Training.
    const fett = Math.round((basis * 0.9) / 5) * 5, kh = Math.max(0, Math.round((kcal - eiweiss * 4 - fett * 9) / 4 / 5) * 5);
    return { kcal, eiweiss, kh, fett, beides: beides || (ziel === "ab" && auf), ziel, wasser, ballast: 30, gruen: 550, hinweise };
  }

  // Keine Shakes (Gründer 02.01.2027). Ihr Eiweiß kommt jetzt aus den drei Mahlzeiten.
  const TEIL = { frueh: 0.25, mittag: 0.33, abend: 0.32, snack: 0.1 };
  const TEILE = { frueh: 0.26, mittag: 0.35, abend: 0.33, snack: 0.06 };
  const PASST = { frueh: ["fruehstueck"], mittag: ["hauptgericht"], abend: ["hauptgericht"], snack: ["snack"] };
  const sauber = (e) => e && e.kcal > 60 && e.eiweiss * 4 <= e.kcal * 1.15 && e.brauchst?.length > 0 && e.schritte?.length > 0;
  // Was ein Essen nicht mehr „natürlich“ macht. Gezählt wird je Zutat; Gewürze, Käse oder Joghurt gehören nicht dazu.
  const FERTIG = /zucker|sirup|schoko|nutella|keks|cookie|cornflakes|ketchup|mayo|sriracha|chilisauce|sauce|soße|toast|brötchen|buns?\b|tortilla|wrap|croissant|blätterteig|(^|\s|weizen|dinkel)mehl|backpulver|stärke|chips|ramen|instant|würst|wurst|salami|bacon|speck|hot dog|marshmallow|pudding|sprite|cola|limo|kondensmilch|süßstoff|frittier|knoblauchsalz|ölspray|kochspray|crispies|aroma|brühepulver|scheibenkäse|schmelzkäse|teig|flour|pepperoni|hot pocket/i;
  /**
   * Sind die Zahlen der Karte belastbar? Jeden Tag das Gleiche, aufs Gramm: Da nützt ein Rezept ohne Mengen nichts.
   * Kenne ich fast alle Zutaten, muss die Schätzung der Karte auch ungefähr zu meiner Rechnung passen.
   */
  function genau(e) {
    const z = (e.brauchst || []).map(W.lesen).filter((x) => !(x.ware?.regal === "Gewürze und Öl") && !/wasser|gewürz|backpulver|natron|zucker/i.test(x.n));
    if (!z.length || z.filter((x) => x.g > 0 || /^\d/.test(x.n)).length / z.length < 0.8) return false;
    const r = W.rechnen(e.brauchst), p = e.portionen || 1;
    return r.deckung < 0.9 || (r.kcal / p < e.kcal * 1.5 && r.kcal / p > e.kcal * 0.6);
  }
  const unnatur = (e) => (e.brauchst || []).filter((z) => FERTIG.test(z)).length;

  /** Alle erlaubten Mahlzeiten für einen Platz am Tag, die beste zuerst. */
  function mahlzeiten(platz, karten, a, b, kcal = b.kcal * TEIL[platz], ew = b.eiweiss * TEILE[platz]) {
    const geld = ((a.geld || 70) * 100 * TEIL[platz]) / 7;
    const alle = [...karten.filter((t) => t.stand === "fertig" && t.e?.thema === "essen").map((t) => ({ ...t, e: N.karte(t.e) })), ...EIGEN.filter((q) => PASST[platz].includes(q.mahlzeit)).map((q) => bauen(q, kcal, ew))];
    const gekocht = platz === "mittag" || platz === "abend";
    // Mittag und Abend werden sonntags gekocht und danach nur noch warm gemacht. Was das nicht mitmacht, hat hier keinen Platz.
    const haelt = (e) => !a.vor || !gekocht || e.kuehl >= 2 || (e.frost && a.frost);
    return alle
      .filter((t) => PASST[platz].includes(t.e.mahlzeit) && sauber(t.e) && !verboten(t.e, a) && t.e.beleg !== "widerlegt" && !t.e.meiden?.some((x) => a.gesund?.includes(x)))
      .map((t) => {
        const eigen = t.id.startsWith("eigen-");
        // Portion so groß, dass die Kalorien stimmen, aber höchstens das Anderthalbfache.
        // Eiweiß weit über dem Ziel macht das Essen nur teuer: Dann lieber weniger davon und mehr Beilage am Rest des Tages.
        const f = eigen ? 1 : Math.round(Math.min(1.5, Math.max(0.5, Math.min(kcal / t.e.kcal, Math.max(1, (1.3 * ew) / (t.e.eiweiss || 1))))) * 4) / 4;
        const zeit = a.vor && gekocht ? a.koch * 1.5 : a.koch;
        const punkte =
          Math.min(1.15, (t.e.eiweiss * f) / ew) * 5 -
          Math.abs(t.e.kcal * f - kcal) / kcal * 3 -
          Math.max(0, (t.e.cent * f) / geld - 1) * 4 -
          Math.max(0, t.e.minuten / zeit - 1) * 3 -
          (haelt(t.e) ? 0 : 6) -
          // Frühstück entsteht am Abend vorher.
          (platz === "frueh" && !(t.e.kuehl >= 1) ? 4 : 0) -
          (a.vor && gekocht && t.e.kuehl < 2 && !t.e.frost ? 2 : 0) -
          // Wer einmal für die Woche kocht und einfriert, braucht Essen, das das mitmacht.
          (a.vor === 1 && a.frost && gekocht && !t.e.frost ? 1.5 : 0) -
          (platz === "mittag" && a.warm === 0 && !t.e.kalt ? 3 : 0) -
          (eigen || genau(t.e) ? 0 : 5) -
          // Ein Snack soll nebenbei gehen und nicht fünf Sonderzutaten brauchen.
          (platz === "snack" ? Math.max(0, t.e.minuten - 10) * 0.08 + (t.e.brauchst || []).filter((z) => !W.lesen(z).ware).length * 0.6 : 0) -
          Math.max(0, (t.e.eiweiss * f) / ew - 1.5) * 2 -
          // Mittag und Abend: proteinreich und mit Gemüse (Gründer 02.01.2027). Ein Pizzateig allein ist keine Mahlzeit.
          (gekocht && !eigen ? (t.e.eiweiss * 4 < t.e.kcal * 0.18 ? 5 : 0) + (W.rechnen(t.e.brauchst).gruen / (t.e.portionen || 1) < 60 ? 2 : 0) : 0) -
          unnatur(t.e) * (a.art === "natur" ? 1.5 : a.art === "mix" ? 0.5 : 0.2) +
          (eigen ? 0 : a.art === "mix" ? 1.3 : 1) - // seine Videos gehen vor
          // Morgens soll es entspannt bleiben (Gründer 29.12.2026): lange Pfannengerichte nur, wenn er sie selbst wählt.
          (platz === "frueh" ? Math.max(0, t.e.minuten - 5) * 0.1 : 0);
        return { id: t.id, e: t.e, f, punkte };
      })
      .sort((x, y) => y.punkte - x.punkte);
  }

  const zahl = (x) => (Math.round(x * 10) / 10).toLocaleString("de");
  /** „200 g Reis“ aus einem Rezept für 4 auf die eigene Portion umrechnen. Ohne Zahl bleibt die Zeile, wie sie ist. */
  function menge(zeile, f) {
    zeile = zeile.replace(/½/g, "0,5").replace(/¼/g, "0,25").replace(/¾/g, "0,75").replace(/^\s*(\d+)\/(\d+)/, (_, a, b) => String(Math.round((a / b) * 100) / 100).replace(".", ","));
    const m = /^(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(\S.*)$/.exec(zeile.trim());
    if (!m) return zeile.trim();
    const n = parseFloat(m[1].replace(",", ".")) * f, gramm = /^(g|ml)\b/i.test(m[2]);
    return (gramm ? String(Math.max(1, Math.round(n / (n > 20 ? 5 : 1)) * (n > 20 ? 5 : 1))) : zahl(Math.max(0.5, Math.round(n * 2) / 2))) + " " + m[2];
  }

  // Grundübungen mit den Beschwerden, bei denen sie wegfallen. k: braucht eine Kettlebell.
  const U = {
    beine: [["Goblet Squat", 1, ["knie"]], ["Kniebeugen", 0, ["knie"]], ["Kreuzheben", 1, ["ruecken"]], ["Glute Bridge", 0, []], ["Ausfallschritt je Seite", 0, ["knie"]], ["Wadenheben", 0, []], ["Swings", 1, ["ruecken", "herz"]]],
    oberkoerper: [["Schulterdrücken je Seite", 1, ["schulter", "herz"]], ["Liegestütze, wenn nötig auf Knien", 0, ["schulter"]], ["Curls mit beiden Händen", 1, []], ["Trizeps über Kopf", 1, ["schulter"]], ["Rudern je Seite", 1, ["ruecken"]], ["Schulterblätter zusammenziehen", 0, []], ["Superman", 0, ["ruecken"]]],
    ruecken_bauch: [["Rudern je Seite", 1, ["ruecken"]], ["Dead Bug", 0, []], ["Bird Dog je Seite", 0, []], ["Russian Twist", 1, ["ruecken"]], ["Unterarmstütz", 0, ["schulter"], 1], ["Seitstütz je Seite", 0, ["schulter"], 1], ["Koffertragen je Seite", 1, ["ruecken"], 1]],
  };
  // Steht beim Mitmachen unter dem Namen. Er fängt neu an, „Dead Bug“ allein hilft ihm nicht.
  const SO = {
    "Goblet Squat": "Kettlebell vor der Brust halten, Po nach hinten, langsam in die Hocke und wieder hoch.",
    "Kniebeugen": "Füße schulterbreit, Po nach hinten, langsam in die Hocke und wieder hoch.",
    "Kreuzheben": "Kettlebell zwischen die Füße. Rücken gerade, Hüfte nach hinten schieben, greifen und aufstehen.",
    "Glute Bridge": "Auf dem Rücken, Füße aufgestellt. Hüfte hochdrücken, oben kurz halten.",
    "Ausfallschritt je Seite": "Großer Schritt nach vorn, hinteres Knie Richtung Boden, zurückdrücken.",
    "Swings": "Kettlebell aus der Hüfte nach vorn schwingen, nicht aus den Armen. Rücken bleibt gerade.",
    "Wadenheben": "Auf die Zehenspitzen hoch, kurz halten, langsam runter.",
    "Schulterdrücken je Seite": "Kettlebell an der Schulter, nach oben drücken, langsam zurück. Bauch fest.",
    "Liegestütze, wenn nötig auf Knien": "Körper gerade wie ein Brett, Brust Richtung Boden, wieder hoch.",
    "Curls mit beiden Händen": "Kettlebell mit beiden Händen halten, Ellbogen bleiben am Körper, zur Brust heben.",
    "Trizeps über Kopf": "Kettlebell mit beiden Händen über den Kopf, hinter den Kopf senken, wieder strecken.",
    "Rudern je Seite": "Eine Hand auf einen Stuhl, Rücken gerade, Kettlebell zur Hüfte ziehen.",
    "Schulterblätter zusammenziehen": "Arme seitlich anwinkeln, Schulterblätter hinten zusammendrücken, kurz halten.",
    "Superman": "In Bauchlage Arme und Beine leicht anheben, kurz halten, ablegen.",
    "Dead Bug": "Auf dem Rücken, Arme und Knie hoch. Rechter Arm und linkes Bein strecken, dann wechseln. Unterer Rücken bleibt am Boden.",
    "Bird Dog je Seite": "Auf allen vieren rechten Arm und linkes Bein strecken, kurz halten, wechseln.",
    "Russian Twist": "Im Sitzen leicht zurücklehnen, Kettlebell langsam von Seite zu Seite drehen.",
    "Unterarmstütz": "Auf Unterarmen und Zehen, Körper gerade, Bauch fest. Weiter atmen.",
    "Seitstütz je Seite": "Auf einem Unterarm seitlich stützen, Hüfte oben halten. Nach der Hälfte wechseln.",
    "Koffertragen je Seite": "Kettlebell in eine Hand, aufrecht gehen. Nach der Hälfte wechseln.",
  };
  U.ganz = [U.beine[0], U.beine[1], U.ruecken_bauch[0], U.oberkoerper[1], U.beine[2], U.beine[3], U.ruecken_bauch[1], U.ruecken_bauch[4]];
  const NAMEN = { beine: "Beine", oberkoerper: "Arme und Schultern", ruecken_bauch: "Rücken und Bauch", ganz: "Ganzer Körper" };
  const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

  // Bewegungsmuster. Aus seinen Videos kommt nur dazu, was eine Kraftübung ist und das Muster noch nicht doppelt macht.
  // Vorher standen drei Arten Kniebeugen und „Laufen 2 x 8“ hintereinander im selben Plan.
  const MUSTER = [/squat|kniebeug/i, /kreuzheb|deadlift|swing|rumpfbeug/i, /bridge|brücke|hip thrust|beckenheb/i, /ausfallschr|lunge/i, /waden|calf/i, /liegest|push.?up/i, /schulterdr|shoulder press|overhead/i, /curl|bizeps/i, /trizeps|triceps|dips?\b/i, /rudern|\brow/i, /unterarmst|plank(?! jack)|brett/i, /seitst|side plank/i, /crunch|sit.?up/i, /beinheb|leg raise|scheren|scissor/i, /russian|twist/i, /superman|rückenstreck/i, /dead ?bug|käfer/i, /bird ?dog/i, /mountain climber|bergsteiger/i, /v.?ups?\b|klappmesser/i, /hollow/i];
  const muster = (n) => MUSTER.findIndex((m) => m.test(n));
  function training(karten, a, stufe) {
    const tage = (a.tage || []).map(Number).sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7));
    const art = tage.length <= 2 ? ["ganz"] : tage.length === 4 ? ["beine", "oberkoerper"] : ["beine", "oberkoerper", "ruecken_bauch"];
    const stark = Math.min(6, a.form + stufe - 1), saetze = stark < 2 ? 2 : stark < 4 ? 3 : 4, wdh = [8, 8, 10, 12, 12, 15, 15][stark], halte = 20 + 10 * Math.min(4, stark);
    const anzahl = Math.min(7, Math.max(2, Math.floor(a.min / (saetze * 1.8)))); // ein Satz mit Pause dauert knapp zwei Minuten
    const ok = (x) => !x.some((y) => a.gesund?.includes(y));
    const plaene = (tage.length ? art : []).map((k) => {
      // Mit Kettlebell ist der Goblet Squat schon die Kniebeuge. Swings erst, wenn die Grundlagen sitzen.
      const basis = U[k].filter(([n, kb, nicht]) => (!kb || a.kb) && ok(nicht) && !(n === "Kniebeugen" && a.kb) && !(n === "Swings" && stark < 2)).map(([n, , , sek]) => ({ n, d: SO[n], m: sek ? halte + " s" : `${saetze} x ${wdh}` }));
      const eigene = karten
        .filter((t) => t.stand === "fertig" && t.e?.thema === "training" && t.e.koerper === k && t.e.passt && (t.e.geraet === "ohne" || (t.e.geraet === "kettlebell" && a.kb)) && ok(t.e.meiden || []))
        .flatMap((t) => t.e.uebungen || [])
        .filter((u, i, l) => u.n.length < 31 && (k === "ganz" ? muster(u.n) >= 0 : k === "beine" ? muster(u.n) >= 0 && muster(u.n) < 5 : k === "oberkoerper" ? muster(u.n) > 4 && muster(u.n) < 10 : muster(u.n) > 9) && l.findIndex((y) => muster(y.n) === muster(u.n)) === i && !basis.slice(0, anzahl - 1).some((y) => muster(y.n) === muster(u.n)))
        .slice(0, Math.min(2, Math.floor(anzahl / 3)))
        .map((u) => ({ n: u.n, m: /^\d+\s*s/i.test(u.m) ? Math.min(halte, parseInt(u.m) || halte) + " s" : `${saetze} x ${wdh}` }));
      return { id: "co-" + k, name: NAMEN[k], kb: 1, kg: a.kb || "", ueb: [...basis.slice(0, Math.max(1, anzahl - eigene.length)), ...eigene] };
    });
    return { plaene, woche: Object.fromEntries(tage.map((d, i) => [d, plaene[i % plaene.length].id])) };
  }

  // Eingebaute Ruheübungen. d ist die Anleitung, sie steht beim Mitmachen unter dem Namen.
  const RUHE = [
    { id: "eigen-46", n: "Langer Atem", d: "4 Sekunden durch die Nase ein, 6 Sekunden durch den Mund aus." },
    { id: "eigen-koerper", n: "Durch den Körper wandern", d: "Spür nacheinander Füße, Beine, Bauch, Hände, Schultern und Gesicht. Lass jede Stelle weich werden." },
    { id: "eigen-zaehlen", n: "Atemzüge zählen", d: "Zähl jedes Ausatmen bis 10, dann wieder von vorn. Abgeschweift? Einfach bei 1 weitermachen." },
  ];
  /** Liegestütze wachsen langsam: +1 je geschaffter Woche (5 von 7 Abenden, Pausentage zählen nicht dagegen). */
  function liegePlus(tage, seit, heute) {
    let plus = 0;
    for (const t = new Date(seit + "T12:00"), bis = new Date(heute + "T12:00"); ;) {
      let gut = 0, frei = 0;
      for (let i = 0; i < 7; i++) {
        const k = [t.getFullYear(), String(t.getMonth() + 1).padStart(2, "0"), String(t.getDate()).padStart(2, "0")].join("-");
        if (t >= bis) return plus;
        if (tage[k]?.["co-liege"]) gut++; else if (tage[k]?.pause) frei++;
        t.setDate(t.getDate() + 1);
      }
      if (gut >= Math.max(3, 5 - frei)) plus = Math.min(30, plus + 1);
    }
  }
  const mediKarten = (karten, a) => karten.filter((t) => t.stand === "fertig" && t.e?.thema === "meditation" && t.e.passt && t.e.schritte?.length && t.e.minuten <= 15 && ["gut", "etwas"].includes(t.e.beleg) && !t.e.meiden?.some((y) => a.gesund?.includes(y)));

  // Deutsch und mit Anleitung: „Pigeon“ allein sagt ihm beim Mitmachen nichts. Immer beide Seiten.
  const DEHN = [
    ["Kindhaltung", "Knie auf den Boden, Po auf die Fersen, Arme weit nach vorn."],
    ["Katze und Kuh", "Auf allen vieren den Rücken langsam rund machen und wieder durchhängen lassen."],
    ["Oberschenkel hinten, links", "Im Sitzen das linke Bein strecken und mit geradem Rücken nach vorn beugen."],
    ["Oberschenkel hinten, rechts", "Jetzt das rechte Bein strecken und nach vorn beugen."],
    ["Hüfte vorn, links", "Linkes Knie auf den Boden, rechter Fuß vorn, Hüfte sanft nach vorn schieben."],
    ["Hüfte vorn, rechts", "Seite wechseln: rechtes Knie auf den Boden."],
    ["Drehung im Liegen, links", "Auf dem Rücken beide Knie nach links ablegen, Schultern bleiben unten."],
    ["Drehung im Liegen, rechts", "Jetzt beide Knie nach rechts."],
    ["Brust an der Wand", "Unterarm an die Wand, Körper wegdrehen. Nach der Hälfte Seite wechseln."],
    ["Nacken", "Ohr langsam zur Schulter. Nach der Hälfte Seite wechseln."],
  ];
  // Was davon in seinen Videos vorkommt, ersetzt Brust und Nacken.
  const DEHN_VIDEO = [[/cobra|kobra/i, "Kobra", "In Bauchlage den Oberkörper mit den Armen sanft hochdrücken."], [/straddle|grätsch/i, "Grätsche", "Im Sitzen die Beine weit öffnen und nach vorn beugen."], [/pigeon|taube/i, "Taube", "Ein Bein angewinkelt vor dir ablegen, das andere nach hinten. Nach der Hälfte Seite wechseln."], [/deep squat|tiefe hocke/i, "Tiefe Hocke", "Fersen am Boden, Ellbogen drücken die Knie nach außen."]];

  function abends(karten, a, stufe) {
    const ok = (x) => !(x || []).some((y) => a.gesund?.includes(y));
    const video = karten.filter((t) => t.stand === "fertig" && t.e?.thema === "dehnen" && t.e.passt && t.e.geraet === "ohne" && ok(t.e.meiden)).flatMap((t) => t.e.uebungen || []).map((u) => u.n);
    const aus = DEHN_VIDEO.filter(([m]) => video.some((n) => m.test(n))).filter(([, n]) => ok(n === "Kobra" ? ["ruecken"] : ["knie"])).slice(0, 2).map(([, n, d]) => [n, d]);
    const dehn = [...DEHN.slice(0, 8), ...aus, ...DEHN.slice(8)].slice(0, 10);
    const plaene = [{ id: "co-dehn", name: "Dehnen, 5 Minuten", ueb: dehn.map(([n, d]) => ({ n, d, m: "30 s" })) }];
    const items = [{ id: "co-dehn", b: "abend", n: "Dehnen", i: "5 Minuten", p: "co-dehn" }];
    if (ok(["schulter"])) {
      const n = Math.max(3, Math.round(a.liege * 0.6));
      plaene.push({ id: "co-liege", name: "Liegestütze", ueb: [{ n: a.liege ? "Liegestütze" : "Liegestütze an der Wand oder auf Knien", d: SO["Liegestütze, wenn nötig auf Knien"], m: "2 x " + n }] });
      items.push({ id: "co-liege", b: "abend", n: "Liegestütze", i: "2 mal " + n, p: "co-liege" });
    }
    if (a.haut) items.push({ id: "co-haut", b: "abend", n: "Hautpflege", i: "Gesicht waschen, eincremen" });
    if (a.lesen) items.push({ id: "co-lesen", b: "abend", n: "10 Seiten lesen", i: "" });
    if (a.ruhe) {
      // Jeden Abend eine andere, sonst wird es schnell langweilig. Seine Videos zuerst.
      const l = [...mediKarten(karten, a).slice(0, 4).map((t) => ({ id: t.id, n: t.e.titel, d: t.e.schritte.join(" ") })), ...RUHE];
      for (const x of l) plaene.push({ id: "co-ruhe-" + x.id, name: x.n, ueb: [{ n: x.n, d: x.d, m: a.ruhe * 60 + " s" }] });
      items.push({ id: "co-ruhe", b: "abend", n: "Meditieren", i: a.ruhe + " Minuten, jeden Abend anders", ps: l.map((x) => "co-ruhe-" + x.id) });
    }
    return { plaene, items };
  }

  const RANG = { gut: 0, etwas: 1, tradition: 2 };
  /** Leer, wenn ein Hausmittel zu ihm passt. Sonst der Grund, warum nicht. */
  function trickNein(e, a, supps) {
    if (!e.passt || !e.schritte?.length) return "Das ist für jeden Tag nicht sicher oder nicht klar genug.";
    if (!(e.beleg in RANG)) return "Die Forschung spricht dagegen.";
    if (e.beleg === "tradition" && e.vorsicht) return "Kaum belegt, und man muss dabei aufpassen.";
    if (e.meiden?.some((x) => a.gesund?.includes(x))) return "Das passt nicht zu dem, was du bei Gesundheit angegeben hast.";
    if (verboten(e, a)) return "Da ist etwas drin, das du nicht verträgst oder nicht isst.";
    const schlucken = ["getraenk", "essen"].includes(e.art);
    if (schlucken && a.gesund?.some((x) => ["medikamente", "nieren_leber"].includes(x))) return "Wegen deiner Angaben zur Gesundheit erst mit dem Arzt klären.";
    const text = [e.titel, e.vorsicht, ...(e.brauchst || [])].join(" ").toLowerCase();
    const doppelt = supps.map((n) => n.toLowerCase().split(/[\s+(]/)[0]).filter((x) => x.length > 3).find((x) => text.includes(x));
    return schlucken && doppelt ? "Das verträgt sich vielleicht nicht mit deinen Supplements." : "";
  }
  // Was ohnehin in seinem Tag steht, und was kein Handgriff ist, den man abhaken kann („Vermeide …“), braucht keinen Trickplatz.
  const schonDrin = (e, a) => /zähne ?putz|zahnseide/i.test(umlaut(e.titel)) || (a.haut && /gesichtspflege|hautpflege|skincare/i.test(umlaut(e.titel))) || /^(vermeide|verzichte|setze? dir|nimm dir eine? gro)/i.test(umlaut(e.schritte[0] || ""));
  /** Höchstens zwei Tricks auf einmal, sonst weiß man nie, was geholfen hat. Der Rest kommt in den nächsten Stufen. */
  function tricks(karten, a, supps, stufe) {
    const gut = karten.filter((t) => t.stand === "fertig" && t.e?.thema === "gesundheit" && !trickNein(t.e, a, supps) && !schonDrin(t.e, a));
    gut.sort((x, y) => RANG[x.e.beleg] - RANG[y.e.beleg]);
    return { alle: gut.length, jetzt: gut.slice((stufe - 1) * 2, stufe * 2) };
  }

  /**
   * „Lohnt sich das für meinen Tag?“ für ein neues Video.
   * jetzt: {mahl: {platz: {id, was, kcal, eiweiss}}, tricks: [Karten, die schon laufen]}
   * Ergebnis: was = rein | tausch | merken, ein Satz Grund, bei tausch der Platz.
   */
  function lohnt(t, a, supps, jetzt) {
    const e = t.e, merken = (grund) => ({ was: "merken", grund });
    if (!e) return merken("Die Karte ist noch nicht fertig.");
    if (e.thema === "essen") {
      if (verboten(e, a)) return merken("Da ist etwas drin, das du nicht verträgst oder nicht isst.");
      if (e.meiden?.some((x) => a.gesund?.includes(x))) return merken("Das passt nicht zu dem, was du bei Gesundheit angegeben hast.");
      const b = bedarf(a), plaetze = Object.keys(PASST).filter((p) => PASST[p].includes(e.mahlzeit));
      if (!plaetze.length || !sauber(e)) return merken("Dafür gibt es in deinem Tag keinen festen Platz.");
      let beste = null;
      for (const p of plaetze) {
        const l = mahlzeiten(p, [t], a, b), neu = l.find((x) => x.id === t.id), alt = jetzt.mahl[p];
        if (!neu) continue;
        if (!alt?.was) return { was: "rein", platz: p, grund: "Dieser Platz ist bei dir noch frei." };
        const punkteAlt = alt.e ? (mahlzeiten(p, [{ id: "alt", stand: "fertig", e: alt.e }], a, b).find((x) => x.id === "alt")?.punkte ?? 0) : l[0].punkte, mehr = neu.punkte - punkteAlt;
        if (!beste || mehr > beste.mehr) beste = { mehr, p, neu, alt };
      }
      if (beste?.mehr > 0.7) {
        const ew = Math.round(e.eiweiss * beste.neu.f), plus = beste.alt.eiweiss && ew - beste.alt.eiweiss;
        return { was: "tausch", platz: beste.p, grund: `Passt besser als „${beste.alt.was}“${plus > 4 ? `: ${plus} g mehr Eiweiß` : ""}.` };
      }
      return merken(a.art === "natur" && unnatur(e) > 1 ? "Zu viel Verarbeitetes für deinen Plan. Gut für eine Ausnahme." : "Dein jetziges Essen passt besser zu deinen Zielen.");
    }
    if (e.thema === "training" || e.thema === "dehnen") {
      if (!e.passt || e.meiden?.some((x) => a.gesund?.includes(x))) return merken("Das ist für dich gerade nicht sicher genug.");
      return merken("Dein Training bleibt 30 Tage gleich, nur so wirst du besser. In der nächsten Stufe ist es dabei.");
    }
    if (e.thema === "meditation") return mediKarten([t], a).length ? (a.ruhe ? { was: "rein", platz: "ruhe", grund: "Kommt abends beim Meditieren mit dazu." } : merken("Du meditierst gerade nicht.")) : merken("Dafür fehlt der Beleg oder die Zeit.");
    if (e.thema !== "gesundheit") return merken("Das hat nichts mit deinem Tag zu tun.");
    const nein = trickNein(e, a, supps);
    if (nein) return merken(nein);
    const l = jetzt.tricks.filter((x) => x.e.wann === e.wann);
    if (jetzt.tricks.length < 4 && l.length < 2) return { was: "rein", grund: e.beleg === "gut" ? "Gut belegt, und es ist noch Platz." : "Harmlos, und es ist noch Platz." };
    const schwach = [...(l.length ? l : jetzt.tricks)].sort((x, y) => RANG[y.e.beleg] - RANG[x.e.beleg])[0];
    return RANG[schwach.e.beleg] > RANG[e.beleg] ? { was: "tausch", gegen: schwach.id, grund: `Besser belegt als „${schwach.e.titel}“.` } : merken("Dein Tag ist schon voll genug. Erst die anderen durchhalten.");
  }

  // Reis nur 2 Tage im Kühlschrank: Darin überleben Keime das Kochen. Die Stellen sind sich bei 1 oder 2 Tagen nicht einig (Verbraucherzentrale, Apotheken Umschau).
  const kalt = (e) => Math.min(/reis/i.test((e.brauchst || []).join(" ")) ? 2 : 3, e.kuehl || 0);
  /** Vorkochen und lagern in Worten. Gekochtes höchstens 3 Tage im Kühlschrank, auch wenn die Karte mehr sagt. */
  function lagern(e, a) {
    const tage = kalt(e);
    if (e.mahlzeit === "fruehstueck" && e.kuehl >= 1) return "Am Abend vorher machen und über Nacht in den Kühlschrank stellen.";
    if (!a.vor || (!tage && !e.frost)) return "Jeden Tag frisch machen.";
    if (a.vor === 1 && e.frost && a.frost) return `Sonntag 7 Portionen kochen: 1 isst du gleich, 2 kommen in den Kühlschrank (Montag und Dienstag), 4 ins Gefrierfach. Am Abend vorher eine zum Auftauen in den Kühlschrank stellen, das steht dann in deinem Tag. Nach dem Kochen flach abkühlen lassen und spätestens nach 2 Stunden kalt stellen. Beim Aufwärmen muss es überall dampfend heiß werden, auch Reis.`;
    if (tage < 2) return "Jeden Tag frisch machen.";
    return a.vor === 2 || !e.frost
      ? `Für ${tage} Tage vorkochen, luftdicht in den Kühlschrank. Danach neu kochen.`
      : `Sonntag für ${tage} Tage vorkochen, luftdicht in den Kühlschrank. Mitte der Woche noch einmal.`;
  }

  /** Uhrzeiten für den Tag, aus Aufstehen, Arbeit und Schlafen. Nur ein Vorschlag, in der App änderbar. */
  function zeiten(a) {
    const m = (t, sonst) => { const x = /^(\d+):(\d+)/.exec(t || sonst); return +x[1] * 60 + +x[2]; };
    const z = (x) => String(Math.floor((((x % 1440) + 1440) % 1440) / 60)).padStart(2, "0") + ":" + String(((x % 60) + 60) % 60).padStart(2, "0");
    const auf = m(a.auf, "07:00"); let bett = m(a.bett, "23:00"); if (bett < auf) bett += 1440;
    const arbeit = !!a.atage?.length, da = arbeit && a.abis ? m(a.abis) + (m(a.abis) < auf ? 1440 : 0) : 1020;
    const rund5 = (x) => Math.round(x / 15) * 15;
    const abendStart = Math.min(Math.max(da + 30, 1020), bett - 210);
    const morgens = a.wann === "morgen" && a.tage?.length, nach = a.wann === "mittag" && a.tage?.length;
    const training = !a.tage?.length ? "" : z(rund5(morgens ? auf + 15 : nach ? Math.min(Math.max(da + 15, 840), bett - 240) : abendStart));
    const abend = rund5(a.wann === "morgen" || nach ? Math.max(abendStart, 1080) : abendStart + (a.min || 0) + 30);
    return { frueh: z(rund5(auf + (morgens ? (a.min || 30) + 30 : 30))), mittag: "12:30", training, abend: z(Math.min(abend, bett - 120)), runter: z(rund5(bett - 60)), bett: z(bett) };
  }

  /** Wie viele Portionen auf einmal gekocht werden. 0 heißt: jeden Tag frisch. */
  const vorrat = (e, a) => (!a.vor ? 0 : a.vor === 1 && e.frost && a.frost ? 7 : kalt(e) >= 2 ? kalt(e) : 0);
  /** Aus Rezept und Faktor wird das, was er wirklich isst: Mengen, Nährwerte, Lagerung. */
  function portion(x, p, a) {
    const k = p === "mittag" || p === "abend" ? a : { ...a, vor: 0 };
    return { ...x, kcal: Math.round(x.e.kcal * x.f), eiweiss: Math.round(x.e.eiweiss * x.f), cent: Math.round(x.e.cent * x.f), zut: x.e.brauchst.map((z) => menge(z, x.f / (x.e.portionen || 1))), lager: lagern(x.e, k), por: vorrat(x.e, k) };
  }
  /** Ein einzelnes Video für einen Platz, schon auf ihn umgerechnet. */
  const einsetzen = (t, p, a) => { const x = mahlzeiten(p, [t], a, bedarf(a)).find((y) => y.id === t.id); return x && portion(x, p, a); };

  const PLAETZE = ["frueh", "mittag", "abend", "snack"];
  /** Der ganze Plan. `wahl`: {platz: wievielte Mahlzeit}, damit „Andere“ einfach weiterblättert. */
  /** `fest`: {platz: {id, titel, zut: [Zeilen], minuten, schritte, lager, por}}, was er selbst gewählt hat. Das bleibt, der Rest des Tages rechnet drumherum. */
  function plan(a, karten, supps = [], stufe = 1, wahl = {}, fest0 = {}) {
    const b = bedarf(a), essen = {}, vergeben = new Set(Object.values(fest0).map((m) => m.id).filter(Boolean));
    const voll = { kcal: 0, ew: 0, t: 0, te: 0 };
    for (const p of PLAETZE) if (fest0[p]) { const m = fest0[p]; voll.kcal += m.kcal; voll.ew += m.eiweiss; voll.t += TEIL[p]; voll.te += TEILE[p]; }
    for (const p of PLAETZE) {
      if (fest0[p]) { const m = fest0[p]; essen[p] = { id: m.id || "selbst-" + p, selbst: 1, f: 1, von: 1, nr: 0, lager: m.lager, por: m.por, e: { titel: m.titel, thema: "essen", brauchst: m.zut, portionen: 1, kcal: m.kcal, eiweiss: m.eiweiss, cent: W.rechnen(m.zut).cent, minuten: m.minuten || 0, schritte: m.schritte || [] } }; continue; }
      // Ein sehr großes oder kleines Frühstück darf den Rest nicht ins Unsinnige ziehen, darum die Grenzen.
      const teil = (soll, da, t, T) => Math.min(1.4, Math.max(0.6, (soll - da) / soll / (1 - t || 1))) * soll * T;
      let l = mahlzeiten(p, karten, a, b, teil(b.kcal, voll.kcal, voll.t, TEIL[p]), teil(b.eiweiss, voll.ew, voll.te, TEILE[p])).filter((x) => !vergeben.has(x.id));
      if (!l.length) continue;
      // Zweimal am Tag Bohnen oder Linsen ist für einen ungeübten Bauch zu viel.
      const huelse = (x) => /linsen|kidney|kichererbsen|(?<!grüne )bohnen/i.test(x.e.brauchst.join(" "));
      if (p === "abend" && essen.mittag && huelse(essen.mittag)) l = l.map((x) => (huelse(x) ? { ...x, punkte: x.punkte - 2 } : x)).sort((x, y) => y.punkte - x.punkte);
      // Eine Zahl blättert weiter, eine Karten-Nummer hält ein bestimmtes Essen fest (nach „Tauschen“).
      const fest = typeof wahl[p] === "string" ? l.findIndex((x) => x.id === wahl[p]) : -1;
      const nr = fest >= 0 ? fest : (Number(wahl[p]) || 0) % l.length;
      vergeben.add(l[nr].id);
      essen[p] = { ...l[nr], von: l.length, nr };
    }
    // Zweiter Durchgang: Die Mengen aus den Videos stehen fest. Was danach am Bedarf fehlt, gleichen die eigenen Gerichte aus.
    for (let n = 0; n < 3; n++) {
      const eigen = PLAETZE.filter((p) => essen[p]?.id.startsWith("eigen-"));
      if (!eigen.length) break;
      const da = (k) => Object.values(essen).reduce((s, x) => s + x.e[k] * x.f, 0), fk = b.kcal - da("kcal"), fe = b.eiweiss - da("eiweiss");
      const tk = eigen.reduce((s, p) => s + TEIL[p], 0), te = eigen.reduce((s, p) => s + TEILE[p], 0);
      for (const p of eigen) {
        const q = EIGEN.find((y) => y.id === essen[p].id), alt = essen[p].e;
        essen[p] = { ...essen[p], e: bauen(q, alt.kcal + (fk * TEIL[p]) / tk, alt.eiweiss + (fe * TEILE[p]) / te).e };
      }
    }
    for (const [p, x] of Object.entries(essen)) essen[p] = x.selbst ? { ...x, ...Object.fromEntries(["kcal", "eiweiss", "cent"].map((k) => [k, Math.round(x.e[k])])), zut: x.e.brauchst } : portion(x, p, a);
    const summe = (k) => Object.values(essen).reduce((n, x) => n + x[k], 0);
    const t = training(karten, a, stufe), ab = abends(karten, a, stufe);
    const naehr = W.rechnen(Object.values(essen).flatMap((x) => x.zut));
    const geld = a.geld || 70, euro = Math.round((summe("cent") * 7) / 100), hinweise = [...b.hinweise];
    if (euro > geld * 1.05) { const teuer = Object.values(essen).sort((x, y) => y.cent - x.cent)[0]; hinweise.push(`Das Essen kostet etwa ${euro} € pro Woche, dein Ziel sind ${geld} €. Am teuersten ist ${teuer.e.titel} mit etwa ${Math.round((teuer.cent * 7) / 100)} €. Tippe dort auf „Andere“, wenn es günstiger werden soll.`); };
    if (summe("eiweiss") < b.eiweiss * 0.85) hinweise.push("Beim Eiweiß fehlt noch etwas. Tippe bei einer Mahlzeit auf „Andere“ oder iss eine größere Portion.");
    if (summe("kcal") < b.kcal * 0.9) hinweise.push(`Dir fehlen am Tag noch etwa ${Math.round((b.kcal - summe("kcal")) / 50) * 50} kcal. Iss größere Portionen oder einen Snack dazu.`);
    if (!essen.frueh || !essen.mittag || !essen.abend) hinweise.push("Für eine Mahlzeit passt gerade nichts zu deinen Antworten. Trag sie selbst unter Essen ein.");
    if (naehr.bal < b.ballast * 0.8) hinweise.push("Ballaststoffe sind noch knapp. Iss Vollkorn, Bohnen oder mehr Gemüse dazu.");
    if (naehr.gruen < b.gruen * 0.8) hinweise.push("Iss noch etwas Gemüse oder Obst dazu, am einfachsten einen Apfel oder Möhren.");
    // Jeden Tag das Gleiche heißt: Was hier fehlt, fehlt wochenlang. Darum wird es offen gesagt.
    const STOFF = { calcium: "Calcium", eisen: "Eisen", magnesium: "Magnesium", zink: "Zink", jod: "Jod", omega3: "Omega 3", b12: "Vitamin B12", folat: "Folat", c: "Vitamin C", a: "Vitamin A" };
    // Was er schon als Supplement nimmt, zählt mit.
    const SUPP = { calcium: /calcium|kalzium/i, eisen: /eisen/i, magnesium: /magnesium/i, zink: /zink/i, jod: /jod/i, omega3: /omega|fischöl|algenöl/i, b12: /b ?12|b-?komplex|multi/i, folat: /folat|folsäure|b-?komplex|multi/i, c: /vitamin c/i, a: /vitamin a\b|multi/i };
    const da = (k) => naehr.gut.has(k) || supps.some((n) => SUPP[k].test(n));
    const hat = Object.keys(STOFF).filter(da).map((k) => STOFF[k]), fehlt = Object.keys(STOFF).filter((k) => !da(k)).map((k) => STOFF[k]);
    const WOHER = { calcium: "Milch, Joghurt oder Sojadrink mit Calcium", eisen: "Linsen, Haferflocken oder Rindfleisch", magnesium: "Nüsse oder Haferflocken", zink: "Haferflocken oder Rindfleisch", jod: "Jodsalz", omega3: "zwei Löffel geschrotete Leinsamen oder Lachs", b12: "Eier, Milch oder Fleisch", folat: "Spinat oder Brokkoli", c: "Paprika oder eine Orange", a: "Möhren oder Spinat" };
    const offen = Object.keys(STOFF).filter((k) => !da(k));
    if (offen.length) hinweise.push("Im Plan noch knapp: " + offen.slice(0, 3).map((k) => `${STOFF[k]} (${WOHER[k]})`).join(", ") + ".");
    return { stufe, ziel: b, essen, kcal: summe("kcal"), eiweiss: summe("eiweiss"), ballast: Math.round(naehr.bal), gruen: Math.round(naehr.gruen / 10) * 10, hat, fehlt, euro, zeiten: zeiten(a), wann: a.wann || "abend", plaene: [...t.plaene, ...ab.plaene], woche: t.woche, items: ab.items, tricks: tricks(karten, a, supps, stufe), hinweise };
  }

  /** Nächste Stufe erst, wenn es sitzt: 30 Tage dabei, davon 24 zu mindestens 80 % geschafft. */
  function bereit(tage, seit, heute) {
    const l = Object.entries(tage).filter(([k]) => k >= seit && k < heute).sort().slice(-30);
    const vergangen = Math.round((new Date(heute + "T12:00") - new Date(seit + "T12:00")) / 864e5);
    const gut = l.filter(([, t]) => (t._p || 0) >= 0.8).length;
    return { vergangen, gut, ja: vergangen >= 30 && gut >= 24 };
  }

  return { FRAGEN, TAGE, plan, bedarf, menge, enthaelt, bereit, lohnt, einsetzen, mahlzeiten, genau, liegePlus, lesbar, umlaut, offen: (a) => FRAGEN.filter((f) => !f.wenn || f.wenn(a)) };
})();
if (typeof module !== "undefined") module.exports = Coach;
