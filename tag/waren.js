"use strict";
// Die Warenkunde: aus „200 g Reis“ wird eine Packung im Regal. Ohne Oberfläche, ohne Netz.
// rewe.de sperrt automatische Abrufe (getestet 29.12.2026), darum stehen hier feste Richtwerte:
// Preise sind geschätzte Eigenmarken-Preise, der Gründer überschreibt sie mit dem echten Preis vom Regal.
// Bilder: Open Food Facts, CC BY-SA. Nährwerte: übliche Tabellenwerte je 100 g.
const Waren = (() => {
  // [id, Name im Regal, Muster, Packung g/ml, Packungstext, Cent, hält Tage, Regal, kcal, Eiweiß, Ballaststoffe, liefert, g je Stück]
  // Hält es 60 Tage oder länger, gilt es als Vorrat und kommt erst wieder auf die Liste, wenn es leer ist.
  const OG = "Obst und Gemüse", FL = "Fleisch und Fisch", KR = "Kühlregal", TR = "Trockenes und Dosen", TK = "Tiefkühl", GW = "Gewürze und Öl";
  const R = [
    ["brokkoli-tk", "Brokkoli, tiefgekühlt", /brokkoli|broccoli/, 1000, "1 kg", 229, 300, TK, 31, 2.2, 3.3, "c folat"],
    ["spinat-tk", "Blattspinat, tiefgekühlt", /spinat/, 1000, "1 kg", 199, 300, TK, 20, 2.3, 1.9, "eisen magnesium folat a"],
    ["bohnen-tk", "Grüne Bohnen, tiefgekühlt", /grüne bohnen|brechbohnen|prinzessbohnen/, 1000, "1 kg", 199, 300, TK, 28, 1.9, 2.1, "folat c"],
    ["beeren-tk", "Beeren-Mix, tiefgekühlt", /beeren(?!en)|himbeer|blaubeer|heidelbeer|brombeer/, 750, "750 g", 349, 300, TK, 50, 1.1, 3.5, "c"],
    ["gemuese-tk", "Gemüse-Mix, tiefgekühlt", /gemüse-?mix|gemüsemischung|erbsen und möhren/, 1000, "1 kg", 199, 300, TK, 37, 2.3, 2.9, "a c"],
    ["erbsen-tk", "Erbsen, tiefgekühlt", /(^|\s)erbsen/, 1000, "1 kg", 199, 300, TK, 77, 4.9, 5.3, "folat"],
    ["edamame", "Edamame, tiefgekühlt", /edamame/, 400, "400 g", 279, 300, TK, 146, 13, 4.2, "eisen magnesium"],
    ["lachs", "Lachsfilet, tiefgekühlt", /lachs/, 250, "250 g", 479, 200, TK, 180, 19.9, 0, "omega3 d b12 jod"],
    ["suesskartoffel", "Süßkartoffeln", /süßkartoffel/, 1000, "1 kg, lose", 249, 14, OG, 119, 1.6, 3.1, "a kalium", 250],
    ["kartoffel", "Kartoffeln", /kartoffel(?!stärke)/, 2500, "2,5 kg", 279, 21, OG, 83, 1.9, 1.4, "kalium c", 100],
    ["karotte", "Möhren", /karotte|möhre/, 1000, "1 kg", 119, 21, OG, 40, 0.8, 2.9, "a", 80],
    ["paprika", "Paprika-Mix", /paprika(?!pulver|gewürz)|(^|\s)jalape/, 500, "500 g", 229, 8, OG, 36, 1, 2.2, "c", 160],
    ["tomate", "Tomaten", /(?<!gehackte |passierte |stückige |getrocknete )(kirsch|cherry|rispen)?tomaten?(?!nmark|nso|npa|nsauce)/, 500, "500 g", 199, 7, OG, 22, 1, 1.3, "c", 100],
    ["gurke", "Salatgurke", /gurke(?!nwasser)/, 400, "1 Stück", 89, 8, OG, 16, 1.1, 0.9, "", 400],
    ["salat", "Romana-Salatherzen", /salat(?!creme)|rucola|grünkohl/, 300, "2 Stück", 149, 6, OG, 14, 1.2, 1.6, "folat", 150],
    ["zucchini", "Zucchini", /zucchini/, 500, "500 g", 149, 8, OG, 22, 1.3, 1.1, "", 250],
    ["kohl", "Weißkohl", /kohl(?!rabi|ensäure)/, 1000, "1 kg", 129, 21, OG, 32, 1.4, 3, "c folat", 1000],
    ["pilze", "Champignons", /champignon|pilze/, 400, "400 g", 199, 5, OG, 28, 3.7, 1.9, ""],
    ["fruehl", "Frühlingszwiebeln", /frühlingszwiebel|lauchzwiebel/, 150, "1 Bund", 79, 6, OG, 27, 1.9, 2.6, "", 15],
    ["zwiebel", "Zwiebeln", /zwiebel(?!pulver|granulat)|schalotte/, 1000, "1 kg", 129, 30, OG, 34, 1.2, 1.4, "", 80],
    ["knoblauch", "Knoblauch", /knoblauch(?!pulver|salz|granulat|baguette|brot|paste)/, 200, "3 Knollen", 149, 45, OG, 97, 6.1, 28.3, "", 4],
    ["ingwer", "Ingwer", /ingwer(?!pulver)/, 150, "150 g, lose", 99, 21, OG, 48, 1.9, 1.9, "", 20],
    ["petersilie", "Petersilie", /petersilie|koriander(?!pulver|samen)|schnittlauch|basilikum|minze|dill/, 30, "1 Bund", 119, 5, OG, 33, 4.1, 4.3, "", 30],
    ["avocado", "Avocado", /avocado/, 150, "1 Stück", 119, 5, OG, 132, 1.4, 4.1, "kalium", 150],
    ["banane", "Bananen", /banane/, 1000, "1 kg", 139, 6, OG, 79, 1.3, 2, "kalium magnesium", 120],
    ["apfel", "Äpfel", /(^|\s)(apfel|äpfel)(?!essig|saft|mus)/, 1000, "1 kg", 229, 28, OG, 58, 0.4, 2.3, "", 160],
    ["zitrone", "Zitronen", /zitrone|limette/, 500, "500 g", 149, 21, OG, 40, 0.7, 1.3, "c", 80],
    ["orange", "Orangen", /orange/, 1000, "1 kg", 229, 14, OG, 49, 1, 2.2, "c", 180],
    ["hack", "Rinderhackfleisch", /hack(?!t)|rinderhack/, 500, "500 g", 599, 2, FL, 224, 19.1, 0, "eisen zink b12"],
    ["huhn", "Hähnchenbrustfilet", /hähnchen|hühnchen|hühnerbrust|chicken/, 1000, "1 kg", 1049, 3, FL, 109, 23.3, 0, "b6"],
    ["pute", "Putenbrust", /pute/, 500, "500 g", 699, 3, FL, 105, 24.1, 0, "b6 zink"],
    ["rind", "Rindfleisch", /rind(?!erbrühe)|steak/, 400, "400 g", 799, 3, FL, 110, 22.1, 0, "eisen zink b12"],
    ["bacon", "Bacon", /bacon|speck/, 150, "150 g", 199, 14, FL, 304, 16.6, 0, ""],
    ["eier", "Eier, 10 Stück", /(^|[\s\d])(eier|ei|eigelb|eiklar)(?![a-zäöüß])/, 600, "10 Stück", 229, 21, KR, 135, 13.2, 0, "b12 d a", 60],
    ["huettenkaese", "Hüttenkäse", /hüttenkäse|körniger frischkäse|cottage/, 200, "200 g", 99, 14, KR, 109, 13.3, 0, "calcium b12"],
    ["frischkaese", "Frischkäse", /frischkäse/, 300, "300 g", 129, 21, KR, 252, 6.6, 0, "calcium"],
    ["skyr", "Skyr natur", /skyr/, 500, "500 g", 139, 14, KR, 64, 10.4, 0.2, "calcium b12"],
    ["quark", "Magerquark", /quark/, 500, "500 g", 119, 12, KR, 66, 11.9, 0, "calcium b12"],
    ["sojajoghurt", "Sojajoghurt natur", /soja-?joghurt/, 400, "400 g", 129, 14, KR, 44, 4.2, 0, ""],
    ["joghurt", "Joghurt griechischer Art", /joghurt/, 1000, "1 kg", 249, 14, KR, 124, 3.3, 0, "calcium"],
    ["feta", "Hirtenkäse", /feta|hirtenkäse/, 200, "200 g", 159, 30, KR, 284, 15.7, 0, "calcium"],
    ["kaese", "Käse, gerieben", /käse|cheddar|mozzarella|parmesan|gouda/, 250, "250 g", 229, 21, KR, 313, 24.7, 0, "calcium"],
    ["butter", "Butter", /(?<!erdnuss|nuss|mandel)butter(?!milch|nut)/, 250, "250 g", 199, 40, KR, 747, 1.2, 0, ""],
    ["sahne", "Sahne", /sahne|schmand|crème/, 200, "200 g", 109, 14, KR, 308, 2.3, 0, ""],
    ["tofu", "Tofu natur", /tofu/, 400, "2 x 200 g", 249, 30, KR, 115, 15.5, 1.3, "eisen calcium"],
    ["hummus", "Hummus", /hummus/, 200, "200 g", 169, 14, KR, 324, 5.9, 5.9, "eisen"],
    ["milch", "Milch 1,5 %", /(?<!butter|kokos|hafer|mandel|soja|kondens)milch(?!säure)/, 1000, "1 Liter", 115, 10, KR, 44, 3.5, 0, "calcium b12"],
    ["sojadrink", "Sojadrink ohne Zucker", /soja-?(milch|drink)/, 1000, "1 Liter", 119, 90, TR, 30, 3.2, 1.8, "calcium"],
    ["hafer", "Haferflocken", /haferflocken|haferkleie|(^|\s)hafer$/, 500, "500 g", 89, 300, TR, 348, 13.2, 11, "magnesium eisen zink"],
    ["reisflocken", "Reisflocken", /reisflocken|reismehl/, 500, "500 g", 249, 300, TR, 347, 7.2, 2, ""],
    ["reis", "Langkornreis", /(^|\s|basmati|jasmin|natur|langkorn)reis(?![a-zäöüß])/, 1000, "1 kg", 179, 400, TR, 351, 7.9, 2.5, ""],
    ["nudeln", "Vollkornnudeln", /nudel|pasta|spaghetti|makkaroni|penne/, 500, "500 g", 99, 400, TR, 356, 14.3, 10.2, "magnesium"],
    ["linsen", "Rote Linsen", /linsen/, 500, "500 g", 169, 400, TR, 334, 25.6, 8.5, "eisen folat zink magnesium"],
    ["kidney", "Kidneybohnen, Dose", /kidney|schwarze bohnen|weiße bohnen/, 255, "1 Dose, 255 g ohne Saft", 79, 400, TR, 128, 8.5, 11.2, "eisen folat magnesium", 255],
    ["kicher", "Kichererbsen, Dose", /kichererbsen/, 265, "1 Dose, 265 g ohne Saft", 89, 400, TR, 151, 8.4, 10.6, "eisen folat", 265],
    ["dosentomate", "Gehackte Tomaten, Dose", /(gehackte|passierte|stückige) tomaten|tomatensoße|tomatensauce/, 400, "400 g", 69, 400, TR, 24, 1.2, 0.9, "c", 400],
    ["tomatenmark", "Tomatenmark", /tomatenmark/, 200, "200 g", 89, 200, TR, 81, 3.4, 4.7, ""],
    ["thunfisch", "Thunfisch im eigenen Saft", /thunfisch|tuna/, 150, "150 g ohne Saft", 149, 600, TR, 95, 22.9, 0, "b12 jod", 150],
    ["mandeln", "Mandeln", /mandel(?!milch|drink|mehl)/, 200, "200 g", 269, 200, TR, 544, 22.3, 10, "magnesium calcium e"],
    ["walnuesse", "Walnüsse", /walnuss|walnüsse|(^|\s)nüsse/, 200, "200 g", 299, 120, TR, 721, 16.1, 4.6, "omega3 magnesium"],
    ["erdnussmus", "Erdnussmus ohne Zucker", /erdnuss(mus|butter)/, 350, "350 g", 299, 200, TR, 620, 29, 8.4, "magnesium e"],
    ["leinsamen", "Leinsamen, geschrotet", /leinsamen|chiasamen/, 500, "500 g", 199, 90, TR, 468, 22.3, 21.6, "omega3 magnesium"],
    ["brot", "Vollkornbrot", /vollkornbrot|(^|\s)brot|toast(?!ie)/, 500, "500 g", 149, 7, TR, 210, 7.2, 10, "magnesium", 50],
    ["mehl", "Weizenmehl", /(weizen|dinkel)?mehl(?![a-zäöüß])/, 1000, "1 kg", 79, 300, TR, 349, 11.9, 4.9, ""],
    ["protein", "Eiweißpulver", /protein ?pulver|proteinpulver|whey|eiweißpulver/, 450, "450 g", 1199, 300, TR, 385, 75, 1, "", 30],
    ["honig", "Honig", /honig/, 500, "500 g", 399, 700, TR, 305, 0.4, 0, ""],
    ["bruehe", "Gemüsebrühe", /brühe/, 120, "120 g", 129, 400, GW, 200, 8, 2, ""],
    ["olivenoel", "Natives Olivenöl", /olivenöl/, 750, "750 ml", 749, 400, GW, 899, 0, 0, "e"],
    ["leinoel", "Leinöl", /leinöl/, 250, "250 ml", 299, 60, GW, 900, 0, 0, "omega3"],
    ["rapsoel", "Rapsöl", /(^|\s)öl(?![a-zäöüß])|rapsöl|pflanzenöl|sonnenblumenöl|frittieröl|sesamöl/, 1000, "1 Liter", 179, 400, GW, 900, 0, 0, "e omega3"],
    ["salz", "Jodsalz mit Fluorid", /salz(?!kartoffel)/, 500, "500 g", 39, 2000, GW, 0, 0, 0, "jod"],
    ["pfeffer", "Pfeffer, gemahlen", /pfeffer(?!oni)/, 50, "50 g", 129, 700, GW, 250, 10, 25, ""],
    ["paprikapulver", "Paprikapulver edelsüß", /paprikapulver|paprikagewürz/, 50, "50 g", 89, 500, GW, 280, 14, 35, ""],
    ["knobipulver", "Knoblauchpulver", /knoblauch(pulver|granulat)|garlic powder/, 50, "50 g", 99, 500, GW, 240, 15, 70.4, ""],
    ["zwiebelpulver", "Zwiebelpulver", /zwiebel(pulver|granulat)/, 50, "50 g", 99, 500, GW, 334, 11.5, 13.9, ""],
    ["kraeuter", "Italienische Kräuter", /kräuter|oregano|thymian|rosmarin/, 20, "20 g", 99, 500, GW, 260, 9, 40, ""],
    ["kreuz", "Kreuzkümmel, gemahlen", /kreuzkümmel|cumin/, 40, "40 g", 119, 500, GW, 375, 18, 10, ""],
    ["chili", "Chiliflocken", /chili(?!öl|sauce|soße)|cayenne/, 30, "30 g", 129, 500, GW, 280, 12, 27, ""],
    ["zimt", "Zimt, Ceylon", /zimt/, 40, "40 g", 179, 500, GW, 250, 4, 53, ""],
    ["sojasauce", "Sojasauce", /soja(sauce|soße)/, 250, "250 ml", 179, 300, GW, 66, 6.3, 1.1, ""],
    ["senf", "Senf", /(^|\s|dijon-)senf/, 250, "250 ml", 69, 200, GW, 111, 5.5, 4.5, ""],
    ["essig", "Apfelessig", /essig/, 750, "750 ml", 99, 700, GW, 18, 0.2, 0, ""],
  ];
  const A = R.map(([id, n, re, g, pack, cent, tage, regal, kcal, ew, bal, gut, stueck]) => ({ id, n, re: new RegExp(re.source, "i"), g, pack, cent, tage, regal, kcal, ew, bal, gut: gut ? gut.split(" ") : [], stueck: stueck || 0, vorrat: tage >= 60 }));
  const M = new Map(A.map((w) => [w.id, w]));
  // Spezielles vor Allgemeinem: „Paprikapulver“ ist Gewürz, „Gehackte Tomaten“ ist Dose, „Sojajoghurt“ kein Joghurt.
  const ZUERST = ["paprikapulver", "knobipulver", "zwiebelpulver", "dosentomate", "tomatenmark", "sojajoghurt", "sojadrink", "sojasauce", "huettenkaese", "frischkaese", "feta", "fruehl", "suesskartoffel", "kicher", "kidney", "bohnen-tk", "gemuese-tk", "erdnussmus", "reisflocken", "olivenoel", "leinoel", "bruehe", "essig", "protein", "brot"];
  const REIHE = [...ZUERST.map((i) => M.get(i)), ...A.filter((w) => !ZUERST.includes(w.id))];
  // Zubereitungen, die zufällig wie eine Ware heißen, aber etwas anderes sind.
  const NICHT = /wasser$|schokotropfen|kokosmilch|hafermilch|mandelmilch|kondensmilch|buttermilch|gurkenwasser|maisstärke|kartoffelstärke|ketchup|mayonnaise/i;
  const finden = (name) => (NICHT.test(name) ? null : REIHE.find((w) => w.re.test(name)) || null);

  const EINHEIT = { kg: 1000, g: 1, ml: 1, l: 1000, el: 12, tl: 5, zehe: 4, zehen: 4, prise: 1, prisen: 1, tasse: 150, tassen: 150, handvoll: 30, scoop: 30, scoops: 30, bund: 30, messerspitze: 1 };
  // Gekochtes wiegt mehr als die Packung: 300 g gekochter Reis sind 100 g aus der Tüte (BLS: 352 gegen 117 kcal). gz ist das Gewicht, wie es dasteht.
  const QUILLT = { reis: 3, nudeln: 2.3, linsen: 2.5 };
  const trocken = (x) => (x.ware && QUILLT[x.ware.id] && /gekocht(?!e[nr]? eier)/i.test(x.n) && !/ungekocht/i.test(x.n) ? { ...x, gz: x.g, g: x.g / QUILLT[x.ware.id] } : x);
  const lesen = (zeile) => trocken(roh(zeile));
  /** „2 EL Olivenöl“ → {ware, g, n}. g ist 0, wenn die Zeile keine Menge nennt. zahl: Stückzahl, wenn kein Gewicht dasteht. */
  function roh(zeile) {
    const z = String(zeile).replace(/\(?\s*menge nicht genannt\s*\)?/gi, "").trim().replace(/½/g, "0,5").replace(/¼/g, "0,25").replace(/¾/g, "0,75").replace(/^(\d+)\/(\d+)/, (_, a, b) => String(Math.round((a / b) * 100) / 100).replace(".", ","));
    const m = /^(?:ca\.?\s*|etwa\s*)?(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(.*)$/i.exec(z);
    if (!m) {
      // So tippt er selbst: „Reis 100 g“, „Eier 2“. Ohne das Umdrehen stünde die Ware ohne Menge da und die Liste wäre zu kurz.
      const hinten = /^(\D+?)[\s:]+(\d+(?:[.,]\d+)?\s*(?:kg|g|ml|l|EL|TL|Stück|Dosen?|Scheiben?|Zehen?|Scoops?)?)\.?$/i.exec(z);
      return hinten ? roh(hinten[2] + " " + hinten[1]) : { ware: finden(z), g: 0, n: z };
    }
    const zahl = parseFloat(m[1].replace(",", ".")), e = /^(kg|g|ml|l|EL|TL|Zehen?|Prisen?|Tassen?|Handvoll|Scoops?|Bund|Messerspitze)\b\.?\s*(.*)$/i.exec(m[2]);
    if (e) { const ware = finden(e[2]); return { ware, g: zahl * EINHEIT[e[1].toLowerCase()], n: e[2] }; }
    const n = m[2].replace(/^(Stück|Dosen?|Scheiben?|Packung(?:en)?|Päckchen|Becher|Glas|Köpfe?|große[rs]?|kleine[rs]?|mittelgroße[rs]?)\s+/i, ""), ware = finden(n);
    return { ware, g: ware ? zahl * (ware.stueck || (/^(Dose|Packung|Becher|Glas)/i.test(m[2]) ? ware.g : 100)) : 0, n, zahl };
  }

  /** Nährwerte und Kosten einer Zutatenliste. `deckung`: Anteil der Zeilen mit Menge, die ich kenne. */
  function rechnen(zeilen) {
    const s = { kcal: 0, ew: 0, bal: 0, cent: 0, gruen: 0, gut: new Set(), deckung: 0 };
    let mit = 0, da = 0;
    for (const z of zeilen || []) {
      const { ware: w, g } = lesen(z);
      if (g) mit++;
      if (!w) continue;
      if (!g) continue;
      da++;
      s.kcal += (w.kcal * g) / 100; s.ew += (w.ew * g) / 100; s.bal += (w.bal * g) / 100; s.cent += (w.cent * g) / w.g;
      // Kartoffeln zählen bei den fünf Portionen Gemüse und Obst nicht mit.
      if ((w.regal === OG && !["kartoffel", "suesskartoffel", "knoblauch", "ingwer", "petersilie"].includes(w.id)) || /-tk$/.test(w.id) || w.id === "dosentomate") s.gruen += g;
      if (g >= 20 || (w.id === "leinsamen" && g >= 8) || w.id === "salz" || (w.regal === GW && g >= 8)) for (const x of w.gut) s.gut.add(x);
    }
    s.deckung = mit ? da / mit : 0;
    return s;
  }

  /**
   * Der Einkauf für eine Woche. `mahl`: [{zut:"Zeilen", tage}], `lager`: {id:{g, am}} was zu Hause steht, `preise`: {id:cent}.
   * Vorrat kommt nur auf die Liste, wenn er die nächsten sieben Tage rechnerisch nicht reicht oder er „ist leer“ getippt hat.
   */
  function einkauf(mahl, lager = {}, preise = {}, heute = "") {
    const je = new Map(), frei = new Map();
    for (const m of mahl)
      for (const z of String(m.zut || "").split("\n").map((x) => x.trim()).filter(Boolean)) {
        const { ware: w, g, n } = lesen(z), t = +m.tage || 7;
        if (/^(heißes |kaltes |warmes )?wasser\b/i.test(n)) continue;
        if (w) je.set(w.id, (je.get(w.id) || 0) + (g || (w.regal === GW ? 2 : 0)) * t);
        else if (n) frei.set(n.toLowerCase(), { n, z, t });
      }
    const liste = [], da = [];
    for (const [id, woche] of je) {
      const w = M.get(id), cent = preise[id] ?? w.cent, l = lager[id];
      // Angebrochenes, das länger liegt, als es hält, zählt nicht mehr.
      const rest = l && tageZwischen(l.am, heute) <= w.tage ? Math.max(0, l.g - (woche / 7) * tageZwischen(l.am, heute)) : 0;
      const fehlt = Math.max(0, woche - rest), x = { ...w, cent, echt: preise[id] !== undefined, woche: Math.round(woche), rest: Math.round(rest) };
      // Drei Prozent Spielraum: Für 20 g mehr kauft niemand eine zweite Packung.
      if (rest && fehlt <= woche * 0.03) da.push({ ...x, reicht: Math.min(woche ? Math.floor(rest / (woche / 7)) : 99, Math.max(1, w.tage - tageZwischen(l.am, heute))) });
      else { const packs = Math.max(1, Math.ceil(fehlt / w.g - 0.03)); liste.push({ ...x, packs, summe: packs * cent }); }
    }
    const nach = [OG, FL, KR, TR, TK, GW];
    liste.sort((a, b) => nach.indexOf(a.regal) - nach.indexOf(b.regal) || b.summe - a.summe);
    return { liste, da, frei: [...frei.values()], cent: liste.reduce((s, x) => s + x.summe, 0) };
  }
  const tageZwischen = (a, b) => Math.max(0, Math.round((new Date(b + "T12:00") - new Date(a + "T12:00")) / 864e5) || 0);

  // Was in der Küche meistens schon steht: danach fragt der Coach einmal.
  const KUECHE = ["salz", "pfeffer", "paprikapulver", "knobipulver", "kraeuter", "olivenoel", "rapsoel", "bruehe", "zwiebelpulver", "chili", "kreuz", "zimt", "hafer", "reis", "honig", "protein"];
  return { alle: A, hol: (id) => M.get(id), finden, lesen, rechnen, einkauf, KUECHE };
})();
if (typeof module !== "undefined") module.exports = Waren;
