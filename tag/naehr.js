"use strict";
// Nährwerte je Zutatenzeile, aus Gramm mal Tabelle. Kein Modell schätzt hier.
// Quelle: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel (BLS), Version 4.0, DOI 10.25826/Data20251217-134202-0, CC BY 4.0.
// kcal und Eiweiß der Waren stehen in waren.js, hier kommen Kohlenhydrate und Fett dazu. Alles gilt für rohe Ware, so wie sie auf der Waage liegt.
const Naehr = (() => {
  const W = typeof Waren !== "undefined" ? Waren : require("./waren.js");
  // Ware: [Kohlenhydrate, Fett] je 100 g
  const KF = {"brokkoli-tk":[2.4,0.7],"spinat-tk":[1,0.3],"bohnen-tk":[3.7,0.3],"beeren-tk":[7.9,0.3],"gemuese-tk":[4.7,0.4],"erbsen-tk":[10,0.7],edamame:[6.2,6.8],lachs:[0,11.2],suesskartoffel:[25.2,0.6],kartoffel:[17.9,0.1],karotte:[6.5,0.4],paprika:[6.2,0.2],tomate:[3.3,0.1],gurke:[2,0.2],salat:[1.3,0.1],zucchini:[3,0.3],kohl:[4.5,0.2],pilze:[2.9,0.3],fruehl:[3,0.2],zwiebel:[6,0.2],zwiebelpulver:[59.8,1.5],knobipulver:[7,1],knoblauch:[3,0.4],ingwer:[6.8,0.8],petersilie:[1.3,0.4],avocado:[1.4,12.5],banane:[15.9,0.4],apfel:[11.7,0.5],zitrone:[3.2,0.4],orange:[8.9,0.2],hack:[0,16.4],huhn:[0,1.8],pute:[0,1],rind:[0,2.4],bacon:[0.5,26.2],eier:[0.3,9],huettenkaese:[3.6,4.3],frischkaese:[3.7,23.3],skyr:[3.2,0.8],quark:[3.7,0.2],sojajoghurt:[0.3,2.7],joghurt:[4.5,10],feta:[0,24.1],kaese:[0,23.4],sahne:[3.3,31.7],tofu:[0,5.6],hummus:[8,28.5],milch:[3.9,1.5],sojadrink:[0.4,1.3],hafer:[53.3,6.7],reisflocken:[77.1,0.7],reis:[77.1,0.6],nudeln:[62.9,2.9],linsen:[48.8,2.2],kidney:[15.1,1],kicher:[17.4,3],dosentomate:[3.3,0.3],tomatenmark:[13.2,0.2],thunfisch:[0,0.4],mandeln:[3.9,46.6],walnuesse:[3,70.6],erdnussmus:[9.9,49.7],leinsamen:[1.7,36.5],brot:[38,1],mehl:[70.6,1.1],honig:[74.1,0],olivenoel:[0,99.9],leinoel:[0,100],rapsoel:[0,100],sojasauce:[5.5,0.9],senf:[2.9,7],essig:[0.1,0],butter:[0.6,82.2],protein:[7,6],bruehe:[30,5],salz:[0,0],pfeffer:[39,3],paprikapulver:[19,13],kraeuter:[26,4],kreuz:[34,22],chili:[30,17],zimt:[27,1]};
  // Stehen nicht in der Tabelle: Werte üblicher Packungen.
  const ETWA = new Set(["protein", "bruehe", "pfeffer", "paprikapulver", "kraeuter", "kreuz", "chili", "zimt"]);
  // Was in seinen Rezepten vorkommt, aber keine Ware mit Preis ist. Spezielles vor Allgemeinem, sonst wäre Sesamöl Sesam.
  // [Muster, Name, kcal, Eiweiß, Kohlenhydrate, Fett, g je Stück, 1 = nicht in der Tabelle, Richtwert]
  const Z = [
    ["hähnchenschenkel.*mit haut|haehnchenschenkel.*mit haut|hähnchenflügel|chicken wings","Hähnchen mit Haut",212,17,0,16,120,0],
    ["hähnchenschenkel|haehnchenschenkel|hähnchenkeule|chicken thigh","Hähnchenschenkel ohne Haut",131,20.2,0,5.6,100,0],
    ["schweinehack|gemischtes hack","Gemischtes Hack",237,18.5,0,18,0,0],
    ["schweinefilet|schweinefleisch|schweinelende","Schweinefilet",118,22.8,0,3,0,0],
    ["schweinebauch","Schweinebauch",324,17.7,0,28.1,0,0],
    ["salami|pepperoni scheib|pepperoni-scheib","Salami",374,23.5,0,30.9,0,0],
    ["kochschinken|^schinken|fettarmer schinken","Kochschinken",150,27.2,0.9,3.6,20,0],
    ["garnele|shrimp","Garnelen",87,18.6,0,1.4,0,0],
    ["kabeljau|dorsch","Kabeljau",79,17.8,0,0.8,0,0],
    ["seelachs","Seelachs",99,19.3,0,2.4,0,0],
    ["light.*mayo|leicht.*mayo|miracle whip","Leichte Mayonnaise",300,1,7,30,0,1],
    ["mayo","Mayonnaise",719,2,0.4,78.6,0,0],
    ["ketchup","Ketchup",98,1.4,21.2,0.1,0,0],
    ["gochujang|chilipaste|chilisoße oder paste","Gochujang",210,5,42,1.5,0,1],
    ["sriracha|chilisauce|chilisoße|scharfe so|hot ?sauce|heißes sauce|buffalo|büffel|chipotle.*(paste|sauce)","Scharfe Soße",100,1.5,19,1,0,1],
    ["worcester|austernsauce|fischsauce|teriyaki|bbq|barbecue|mirin|enchilada","Würzsoße",130,2,29,0.3,0,1],
    ["zuckerersatz|süßstoff|stevia|erythrit","Süßungsmittel",5,0,0,0,0,1],
    ["ahornsirup|agavendicksaft|sirup","Ahornsirup",240,0,59.9,0.1,0,0],
    ["vanille.?zucker|puderzucker|zucker(?!red|frei|scho|mais)","Zucker",400,0,100,0,0,0],
    ["backpulver|natron","Backpulver",88,0.1,21.6,0.1,0,0],
    ["stärke|staerke","Speisestärke",348,0.4,85.9,0.1,0,0],
    ["sesamöl","Sesamöl",900,0,0,100,0,0],
    ["kokosöl|kokosnuesse-oel","Kokosöl",900,0,0,100,0,0],
    ["chiliöl","Chiliöl",880,0.5,1,97,0,1],
    ["ghee|butterschmalz","Butterschmalz",897,0.3,0,99.5,0,0],
    ["sesam","Sesam",565,20.9,1.4,50.4,0,0],
    ["chia","Chiasamen",479,22.1,3.7,32.8,0,0],
    ["hanfsamen","Hanfsamen",580,31,5,48,0,1],
    ["kürbiskern","Kürbiskerne",588,35.5,2.8,46.3,0,0],
    ["sonnenblumenkern","Sonnenblumenkerne",580,22,12,48,0,1],
    ["cashew","Cashews",618,21,26,47.1,0,0],
    ["haselnuss|haselnüsse","Haselnüsse",667,16.3,4.2,63.3,0,0],
    ["pistazie","Pistazien",600,20,18,50,0,1],
    ["erdnüsse|erdnuss(?!mus|butter|creme|pulver)","Erdnüsse",600,26,10,49,0,1],
    ["erdnusspulver","Erdnusspulver",400,48,25,12,0,1],
    ["nuss-nougat|nutella|haselnusscreme","Nuss-Nougat-Creme",530,6.9,54.8,30.6,0,0],
    ["cornflakes","Cornflakes",376,7.2,83,0.8,0,0],
    ["müsli|granola","Müsli",400,10,62,11,0,1],
    ["kakao","Kakaopulver",311,25.5,12.3,11.2,0,0],
    ["milchschoko","Milchschokolade",532,6.8,54,31.3,0,0],
    ["scho[kc]o|nibs","Zartbitterschokolade",534,6.6,49.6,32.3,0,0],
    ["tortilla.?chips|doritos|chips","Chips",500,6.5,60,25,0,1],
    ["tortilla|wraps?\\b","Weizen-Tortilla",296,8.9,46.6,7.9,62,0],
    ["pita|fladenbrot|naan","Fladenbrot",248,8.2,47,2.3,80,0],
    ["burger.?br|burger.?buns|slider|brioche|\\bbuns?\\b","Burgerbrötchen",280,9,48,5,55,1],
    ["bagel","Bagel",265,10,51,1.8,90,1],
    ["croissant","Croissant",426,8,44,23.6,55,0],
    ["knäckebrot","Knäckebrot",340,10,64,2,10,1],
    ["reiswaffel","Reiswaffeln",385,8,81,3,8,1],
    ["brötchen","Brötchen",280,10.1,54,1.8,60,0],
    ["semmelbrösel|panko|paniermehl","Semmelbrösel",364,11.6,67.5,4,0,0],
    ["hefeteig|pizzateig|^teig|teigrolle","Hefeteig",260,8,48,3.5,0,1],
    ["hefe","Hefe",100,12,12,1.5,7,1],
    ["gnocchi","Gnocchi",152,3.9,31.9,0.6,0,0],
    ["spätzle","Spätzle",220,9.3,35.5,3.9,0,0],
    ["reisnudel","Reisnudeln",365,7.2,81.9,0.6,0,0],
    ["glasnudel","Glasnudeln",350,0.2,85.9,0.1,0,0],
    ["ramen","Ramen-Nudeln",440,10,63,16,0,1],
    ["reispapier","Reispapier",335,2,80,0.5,10,1],
    ["couscous","Couscous",350,11.7,68.9,1.7,0,0],
    ["bulgur","Bulgur",353,12.4,68,2,0,0],
    ["quinoa","Quinoa",361,12.6,59.7,6.3,0,0],
    ["hirse","Hirse",352,11.8,67.6,3.1,0,0],
    ["buttermilch","Buttermilch",39,3.2,4.7,0.6,0,0],
    ["kondensmilch","Kondensmilch",132,6.4,9.3,7.6,0,0],
    ["kokosmilch","Kokosmilch",227,2.8,2.1,21.9,0,0],
    ["mandel(milch|drink)","Mandeldrink",24,0.9,0.2,2.2,0,0],
    ["hafer(milch|drink)","Haferdrink",29,0.7,4,1,0,0],
    ["ricotta","Ricotta",159,8.6,3.4,12.3,0,0],
    ["mozzarella","Mozzarella",259,17.1,0,21,125,0],
    ["parmesan","Parmesan",391,35.6,0.1,27.4,0,0],
    ["scheibenk|schmelzk","Scheibenkäse",250,16,6,18,20,1],
    ["schmand|crème fra|creme fra","Schmand",206,2.8,3,20,0,0],
    ["saure sahne|sauerrahm","Saure Sahne",119,3.1,4.1,10,0,0],
    ["pesto","Pesto",542,6.7,0.7,56.5,0,0],
    ["pizzasauce|marinara|domates sosu|tomatensauce|tomatensoße","Tomatensoße",55,1.5,8,1.5,0,1],
    ["getrocknete tomat","Getrocknete Tomaten",250,9,25,10,0,1],
    ["granatapfel","Granatapfel",79,0.7,16.1,0.6,150,0],
    ["erdbeer","Erdbeeren",38,0.8,5.9,0.4,15,0],
    ["heidelbeer|blaubeer","Heidelbeeren",61,0.5,9.7,0.6,0,0],
    ["ananas","Ananas",46,0.5,9.4,0.1,0,0],
    ["mango","Mango",60,0.7,12,0.5,200,0],
    ["kiwi","Kiwi",61,0.9,10.1,0.5,75,0],
    ["wassermelone","Wassermelone",35,0.6,7,0.4,0,0],
    ["(wein)?trauben","Trauben",61,0.8,12.2,0.3,0,0],
    ["birne","Birne",58,0.3,13.2,0.3,150,0],
    ["pfirsichmarmelade|marmelade|konfitüre","Marmelade",240,0.5,57.8,0.1,0,0],
    ["pfirsich","Pfirsich",39,0.7,8,0.1,120,0],
    ["dattel","Datteln",356,2.6,79.3,0.4,8,0],
    ["cranberr","Cranberries",287,0.5,68.6,0.3,0,0],
    ["rote be+te","Rote Bete",43,2.1,7.2,0.1,0,0],
    ["sellerie","Staudensellerie",17,1.2,1.5,0.1,40,0],
    ["spargel","Spargel",28,2,4,0.2,25,0],
    ["lauch(?!zw)|porree","Lauch",36,2.1,5,0.3,150,0],
    ["kürbis","Kürbis",30,1.4,5.3,0.2,0,0],
    ["mais(?!st)","Mais",67,3.3,9.4,1.2,0,0],
    ["aubergine","Aubergine",19,0.6,3,0.2,250,0],
    ["blumenkohl","Blumenkohl",35,2.4,5.3,0.3,0,0],
    ["chinakohl|pak choi|gai lan","Chinakohl",18,1.8,1.4,0.2,0,0],
    ["sprossen","Sprossen",19,3.2,0.3,0.3,0,0],
    ["gewürzgurke|essiggurke|cornichon","Gewürzgurken",33,0.9,5.5,0,30,0],
    ["oliven(?!ö|oe)","Oliven",140,0.8,0,14.8,0,0],
    ["rucola","Rucola",21,3.6,0,0.4,0,0],
    ["apfelsaft|orangensaft|saft(?! von)","Saft",46,0.3,10.5,0.1,0,1],
    ["bratwurst|bratwürste|würstchen|wurst|nduja","Wurst",290,13,1,26,100,1],
    ["proteinriegel|protein.?bar","Proteinriegel",360,33,30,11,50,1],
    ["gewürz|gewuerz|kurkuma|lorbeer|koriander|kardamom|muskat|curry|kräutersalz|oregano|salbei|ingwerpulver|gochugaru|glutamat|msg","Gewürz",300,11,40,10,0,1],
    ["sojaso(s|ß)|sojasueße","Sojasoße",66,6.3,5.5,0.9,0,0],
    ["eiklar|eiweiß$|eiweiss$","Eiklar",50,11,0.7,0.2,35,1],
    ["wasser|eiswürfel|alufolie|spray","Wasser",0,0,0,0,0,0],
  ].map(([m, n, ...w]) => ({ re: new RegExp(m, "i"), n, w: w.slice(0, 4), stueck: w[4], etwa: w[5] }));
  const klein = (n) => String(n).toLowerCase().replace(/\s+/g, " ").trim();
  // Was er selbst aus der großen Liste gewählt oder von der Packung abgetippt hat: {name klein: [kcal, ew, kh, fett]}
  let eigene = {};
  /** „150 g Skyr“ → {n, g, w: [kcal, ew, kh, fett] je 100 g, art}. art: tabelle | selbst | etwa | offen */
  function zeile(text) {
    const x = W.lesen(text), n = x.n.replace(/^(von |vom )/, "").trim(), e = eigene[klein(n)];
    if (e) return { n, g: x.gz || x.g, r: 1, w: e, art: "selbst" };
    const z = Z.find((z) => z.re.test(n) && !(x.ware && /^(Wasser|Gewürz)$/.test(z.n)));
    if (z) return { n, g: x.ware || !x.zahl ? x.gz || x.g : x.g || x.zahl * (z.stueck || 100), r: 1, w: z.w, art: z.etwa ? "etwa" : "tabelle" };
    const w = x.ware;
    if (w) return { n, g: x.gz || x.g, r: x.g / (x.gz || x.g || 1), w: [w.kcal, w.ew, ...(KF[w.id] || [0, 0])], art: ETWA.has(w.id) ? "etwa" : "tabelle" };
    // Nichts gefunden: ein mittleres Lebensmittel, damit der Tag nicht zu leer aussieht. Steht immer als geschätzt dabei.
    return { n, g: x.g || (x.zahl || 0) * 100, r: 1, w: [150, 6, 18, 6], art: "offen" };
  }
  /** Eine ganze Mahlzeit. `offen`: Gramm, für die nur eine Schätzung da ist. */
  function summe(zut) {
    const s = { kcal: 0, ew: 0, kh: 0, fett: 0, g: 0, offen: 0, etwa: 0, ohne: 0 };
    for (const t of Array.isArray(zut) ? zut : String(zut || "").split("\n")) {
      if (!t.trim()) continue;
      const x = zeile(t), g = x.g * x.r;
      if (!x.g) { if (!/salz|pfeffer|gewürz|wasser|kräuter|pulver/i.test(x.n)) s.ohne++; continue; }
      ["kcal", "ew", "kh", "fett"].forEach((k, i) => (s[k] += (x.w[i] * g) / 100));
      s.g += g; if (x.art === "offen") s.offen += g; if (x.art === "etwa" && x.w[0] * g > 1500) s.etwa += g;
    }
    return s;
  }
  // Die Karten hat ein Modell geschrieben, seine kcal sind geschätzt. Sind fast alle Zutaten bekannt, gilt die Tabelle.
  const merker = new WeakMap();
  // Was keine Ware mit Preis ist (Gochujang, Sesam), kostet grob 1 Cent je Gramm.
  const fremd = (l) => l.reduce((c, z) => c + (W.lesen(z).ware ? 0 : zeile(z).w[0] ? zeile(z).g : 0), 0);
  function karte(e) {
    if (!e || e.thema !== "essen" || !e.brauchst?.length) return e;
    if (merker.has(e)) return merker.get(e);
    const s = summe(e.brauchst), p = e.portionen || 1, mit = e.brauchst.filter((z) => zeile(z).g).length / e.brauchst.length;
    const gut = s.g > 0 && s.offen < s.g * 0.1 && mit >= 0.5 && !s.ohne && s.kcal / p > 30 && s.kcal / p > e.kcal * 0.5 && s.kcal / p < e.kcal * 1.6;
    const x = gut ? { ...e, kcal: Math.round(s.kcal / p), eiweiss: Math.round(s.ew / p), cent: Math.round((W.rechnen(e.brauchst).cent + fremd(e.brauchst)) / p), gerechnet: 1 } : e;
    merker.set(e, x);
    return x;
  }
  return { zeile, summe, karte, klein, merken: (o) => { eigene = o || {}; }, liste: () => [...W.alle.map((w) => [w.n.replace(/, .*$/, ""), w.kcal, w.ew, ...(KF[w.id] || [0, 0])]), ...Z.filter((z) => z.n !== "Wasser").map((z) => [z.n, ...z.w])] };
})();
if (typeof module !== "undefined") module.exports = Naehr;
