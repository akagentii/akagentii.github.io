"use strict";
// Der Coach: Fragen und Rechenregeln, ohne Oberfläche. Er läuft ganz auf dem Handy und braucht kein KI-Modell.
// So verlässt keine Antwort (Gewicht, Beschwerden) das Gerät, und der Plan ist sofort da.
const Coach = (() => {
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
    { id: "gesund", t: "Trifft davon etwas auf dich zu?", u: "Dann lasse ich Riskantes weg.", art: "mehr", w: [["medikamente", "Ich nehme Medikamente"], ["herz", "Herz oder Blutdruck"], ["diabetes", "Diabetes"], ["nieren_leber", "Nieren oder Leber"], ["magen", "Empfindlicher Magen"], ["ruecken", "Rücken"], ["knie", "Knie"], ["schulter", "Schulter"]], nix: "Nichts davon" },
    { id: "allergie", t: "Was verträgst du nicht?", art: "mehr", w: [["laktose", "Milch, Laktose"], ["gluten", "Gluten"], ["nuesse", "Nüsse"], ["ei", "Ei"], ["fisch", "Fisch"], ["soja", "Soja"]], nix: "Ich vertrage alles" },
    { id: "ohne", t: "Was isst du nicht?", art: "mehr", w: [["schwein", "Schwein"], ["fleisch", "Fleisch"], ["fisch", "Fisch"], ["alkohol", "Alkohol im Essen"]], nix: "Ich esse alles" },
    { id: "mag", t: "Was magst du gar nicht?", u: "Zum Beispiel: Pilze, Oliven", art: "text" },
    { id: "geld", t: "Wie viel darf Essen pro Woche kosten?", art: "wahl", w: [[30, "Bis 30 €"], [50, "Bis 50 €"], [70, "Bis 70 €"], [100, "Bis 100 €"]] },
    { id: "koch", t: "Wie lange willst du an einem Essen kochen?", art: "wahl", w: [[10, "Höchstens 10 Minuten"], [20, "Höchstens 20 Minuten"], [40, "Bis 40 Minuten sind okay"]] },
    { id: "vor", t: "Willst du vorkochen?", art: "wahl", w: [[1, "Ja, sonntags für die Woche"], [2, "Ja, sonntags und mittwochs"], [0, "Nein, jeden Tag frisch"]] },
    { id: "frost", t: "Hast du Platz im Gefrierfach?", art: "wahl", w: [[1, "Ja"], [0, "Nein"]], wenn: (a) => a.vor === 1 },
    { id: "tage", t: "An welchen Tagen willst du trainieren?", art: "mehr", w: [["1", "Montag"], ["2", "Dienstag"], ["3", "Mittwoch"], ["4", "Donnerstag"], ["5", "Freitag"], ["6", "Samstag"], ["0", "Sonntag"]], nix: "Erst mal gar nicht" },
    { id: "min", t: "Wie viel Zeit hast du pro Training?", art: "wahl", w: [[15, "15 Minuten"], [30, "30 Minuten"], [45, "45 Minuten"]], wenn: (a) => a.tage?.length },
    { id: "form", t: "Wie oft hast du zuletzt trainiert?", art: "wahl", w: [[1, "So gut wie nie"], [2, "Ab und zu"], [3, "Jede Woche"]] },
    { id: "kb", t: "Wie schwer ist deine Kettlebell?", art: "zahl", von: 2, bis: 60, ein: "kg", leer: "Ich habe keine" },
    { id: "liege", t: "Wie viele Liegestütze schaffst du am Stück?", art: "wahl", w: [[0, "Noch keine"], [5, "Etwa 5"], [10, "Etwa 10"], [20, "20 oder mehr"]] },
    { id: "auf", t: "Wann stehst du auf?", art: "zeit", d: "07:00" },
    { id: "bett", t: "Wann gehst du schlafen?", art: "zeit", d: "23:00" },
    { id: "ruhe", t: "Willst du abends kurz meditieren?", art: "wahl", w: [[3, "Ja, 3 Minuten"], [10, "Ja, 10 Minuten"], [0, "Nein"]] },
    { id: "lesen", t: "Willst du jeden Tag 10 Seiten lesen?", art: "wahl", w: [[1, "Ja"], [0, "Nein"]] },
    { id: "supp", t: "Wie lange nimmst du deine Supplements schon?", art: "wahl", w: [[1, "Weniger als 1 Monat"], [2, "1 bis 3 Monate"], [3, "Länger als 3 Monate"], [0, "Ich nehme keine"]] },
  ];

  // Eigene einfache Mahlzeiten, falls die Videos nichts Passendes hergeben. Werte je Portion, gerundete Richtwerte.
  const M = (id, titel, mahlzeit, kcal, eiweiss, cent, minuten, kuehl, frost, enthaelt, brauchst, schritte) => ({
    id: "eigen-" + id,
    e: { titel, thema: "essen", mahlzeit, portionen: 1, kcal, eiweiss, cent, minuten, kuehl, frost, enthaelt, brauchst, schritte, meiden: [], beleg: "gut", passt: true },
  });
  const EIGEN = [
    M("hafer", "Haferflocken mit Skyr und Banane", "fruehstueck", 480, 32, 130, 5, 2, false, ["laktose", "gluten"], ["70 g Haferflocken", "200 g Skyr", "1 Banane"], ["Haferflocken mit etwas Wasser verrühren.", "Skyr und Bananenscheiben dazugeben."]),
    M("ruehrei", "Rührei mit Brot", "fruehstueck", 450, 26, 130, 10, 0, false, ["ei", "gluten"], ["3 Stück Eier", "2 Scheiben Vollkornbrot", "1 Stück Tomate"], ["Eier verrühren und in der Pfanne stocken lassen.", "Mit Brot und Tomate essen."]),
    M("reisbrei", "Reisflocken mit Sojajoghurt und Beeren", "fruehstueck", 420, 18, 170, 5, 2, false, ["soja"], ["70 g Reisflocken", "250 g Sojajoghurt", "100 g Beeren"], ["Reisflocken mit heißem Wasser quellen lassen.", "Joghurt und Beeren dazugeben."]),
    M("huhn", "Reis mit Hähnchen und Brokkoli", "hauptgericht", 600, 48, 290, 25, 3, true, ["fleisch"], ["90 g Reis", "170 g Hähnchenbrust", "200 g Brokkoli", "10 ml Olivenöl"], ["Reis kochen.", "Hähnchen würfeln und ganz durchbraten.", "Brokkoli 5 Minuten dämpfen, alles mischen."]),
    M("chili", "Chili mit Linsen und Bohnen", "hauptgericht", 560, 32, 170, 30, 3, true, [], ["70 g rote Linsen", "120 g Kidneybohnen", "200 g gehackte Tomaten", "60 g Reis", "1 Stück Zwiebel"], ["Zwiebel anbraten, Linsen und Tomaten dazu, 15 Minuten kochen.", "Bohnen dazugeben, mit Reis essen."]),
    M("quark", "Kartoffeln mit Kräuterquark", "hauptgericht", 520, 38, 160, 25, 2, false, ["laktose"], ["400 g Kartoffeln", "250 g Magerquark", "10 ml Leinöl"], ["Kartoffeln 20 Minuten kochen.", "Quark mit Kräutern, Salz und Öl verrühren."]),
    M("nudeln", "Vollkornnudeln mit Hähnchen und Tomate", "hauptgericht", 610, 46, 260, 20, 3, true, ["gluten", "fleisch"], ["90 g Vollkornnudeln", "150 g Hähnchenbrust", "200 g gehackte Tomaten"], ["Nudeln kochen.", "Hähnchen durchbraten, Tomaten dazu, alles mischen."]),
    M("tofu", "Reis mit Tofu und Gemüse", "hauptgericht", 580, 32, 240, 20, 3, false, ["soja"], ["90 g Reis", "200 g Tofu", "250 g Gemüsemix"], ["Reis kochen.", "Tofu knusprig braten, Gemüse dazu, alles mischen."]),
    M("salat", "Kichererbsen-Salat mit Ei", "hauptgericht", 520, 30, 190, 10, 2, false, ["ei"], ["200 g Kichererbsen", "2 Stück Eier", "1 Stück Gurke", "1 Stück Paprika", "10 ml Olivenöl"], ["Eier 9 Minuten kochen.", "Alles klein schneiden und mischen."]),
    M("shake", "Protein-Shake mit Milch", "snack", 270, 34, 110, 2, 0, false, ["laktose"], ["30 g Proteinpulver", "300 ml Milch"], ["Alles schütteln."]),
    M("edamame", "Edamame", "snack", 190, 17, 120, 5, 1, true, ["soja"], ["150 g Edamame"], ["5 Minuten kochen, salzen."]),
    M("hummus", "Hummus mit Karotten", "snack", 230, 9, 100, 5, 2, false, [], ["80 g Hummus", "200 g Karotten"], ["Karotten schneiden und dippen."]),
  ];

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
    const voll = ruhe * (1.4 + 0.04 * (a.tage?.length || 0));
    const bmi = (kg) => kg / (a.cm / 100) ** 2;
    const hinweise = [];
    const auf = ziele(a).includes("auf");
    let ziel = ziele(a).includes("ab") ? "ab" : auf ? "auf" : "fit";
    if (ziel === "ab" && (a.alter < 18 || bmi(a.kg) < 20 || bmi(a.zielkg || a.kg) < 18.5 || (a.zielkg || 0) >= a.kg)) {
      ziel = auf ? "auf" : "fit";
      hinweise.push(a.alter < 18 ? "Unter 18 rechne ich ohne Abnehmen. Sprich das am besten mit einem Arzt ab." : "Mit diesem Zielgewicht rechne ich nicht mit Abnehmen, es wäre zu niedrig oder du hast es schon.");
    }
    let kcal = ziel === "ab" ? Math.max(voll - (auf ? 250 : 400), voll * (auf ? 0.88 : 0.8), a.sex === "m" ? 1700 : 1400) : ziel === "auf" ? voll + 200 : voll;
    // Abnehmen und Muskeln zugleich: kleineres Minus, sonst fehlt die Energie für den Aufbau.
    if (ziel === "ab" && auf) hinweise.push("Abnehmen und Muskeln aufbauen zusammen: Ich plane nur ein kleines Minus und viel Eiweiß. Das Gewicht sinkt dadurch langsamer.");
    kcal = Math.round(kcal / 50) * 50;
    // Bei hohem Gewicht zählt für das Eiweiß ein mittleres Gewicht, sonst würde es unnötig viel.
    const basis = Math.min(a.kg, 27 * (a.cm / 100) ** 2);
    const niere = a.gesund?.includes("nieren_leber");
    const eiweiss = Math.round((basis * (niere ? 0.8 : ziel === "fit" ? 1.4 : 1.7)) / 5) * 5;
    if (niere) hinweise.push("Wegen Nieren oder Leber plane ich kein extra Eiweiß. Klär das bitte mit deinem Arzt.");
    if (a.gesund?.some((x) => ["medikamente", "herz", "diabetes"].includes(x))) hinweise.push("Zeig den Plan bitte kurz deinem Arzt, bevor du startest.");
    if (a.supp === 3) hinweise.push("Du nimmst deine Supplements schon länger als 3 Monate. Frag beim nächsten Arztbesuch, ob du davon etwas pausieren solltest.");
    return { kcal, eiweiss, ziel, hinweise };
  }

  const TEIL = { frueh: 0.25, mittag: 0.33, abend: 0.3, shake: 0.12 };
  const PASST = { frueh: ["fruehstueck"], mittag: ["hauptgericht"], abend: ["hauptgericht"], shake: ["snack", "getraenk"] };
  const sauber = (e) => e && e.kcal > 60 && e.eiweiss * 4 <= e.kcal * 1.15 && e.brauchst?.length > 0 && e.schritte?.length > 0;

  /** Alle erlaubten Mahlzeiten für einen Platz am Tag, die beste zuerst. */
  function mahlzeiten(platz, karten, a, b) {
    const kcal = b.kcal * TEIL[platz], ew = b.eiweiss * TEIL[platz] * (platz === "shake" ? 1.5 : 1), geld = (a.geld * 100 * TEIL[platz]) / 7;
    const alle = [...karten.filter((t) => t.stand === "fertig" && t.e?.thema === "essen"), ...EIGEN];
    return alle
      .filter((t) => PASST[platz].includes(t.e.mahlzeit) && sauber(t.e) && !verboten(t.e, a) && t.e.beleg !== "widerlegt" && !t.e.meiden?.some((x) => a.gesund?.includes(x)))
      .map((t) => {
        // Portion so groß, dass die Kalorien stimmen, aber höchstens das Anderthalbfache.
        const f = Math.round(Math.min(1.5, Math.max(0.5, kcal / t.e.kcal)) * 4) / 4;
        const zeit = a.vor && platz !== "frueh" && platz !== "shake" ? a.koch * 1.5 : a.koch;
        const punkte =
          Math.min(1.2, (t.e.eiweiss * f) / ew) * 5 -
          Math.abs(t.e.kcal * f - kcal) / kcal * 3 -
          Math.max(0, (t.e.cent * f) / geld - 1) * 4 -
          Math.max(0, t.e.minuten / zeit - 1) * 3 -
          (a.vor && platz === "mittag" && t.e.kuehl < 2 && !t.e.frost ? 2 : 0) +
          (t.id.startsWith("eigen-") ? 0 : 0.8); // seine Videos gehen vor
        return { id: t.id, e: t.e, f, punkte };
      })
      .sort((x, y) => y.punkte - x.punkte);
  }

  const zahl = (x) => (Math.round(x * 10) / 10).toLocaleString("de");
  /** „200 g Reis“ aus einem Rezept für 4 auf die eigene Portion umrechnen. Ohne Zahl bleibt die Zeile, wie sie ist. */
  function menge(zeile, f) {
    const m = /^(\d+(?:[.,]\d+)?)(?:\s*[-–]\s*\d+(?:[.,]\d+)?)?\s*(\S.*)$/.exec(zeile.trim());
    if (!m) return zeile.trim();
    const n = parseFloat(m[1].replace(",", ".")) * f, gramm = /^(g|ml)\b/i.test(m[2]);
    return (gramm ? String(Math.max(1, Math.round(n / (n > 20 ? 5 : 1)) * (n > 20 ? 5 : 1))) : zahl(Math.max(0.5, Math.round(n * 2) / 2))) + " " + m[2];
  }

  // Grundübungen mit den Beschwerden, bei denen sie wegfallen. k: braucht eine Kettlebell.
  const U = {
    beine: [["Goblet Squat", 1, ["knie"]], ["Kniebeugen ohne Gewicht", 0, ["knie"]], ["Kreuzheben", 1, ["ruecken"]], ["Glute Bridge", 0, []], ["Ausfallschritt je Seite", 0, ["knie"]], ["Swings", 1, ["ruecken", "herz"]], ["Wadenheben", 0, []]],
    oberkoerper: [["Schulterdrücken je Seite", 1, ["schulter", "herz"]], ["Liegestütze, wenn nötig auf Knien", 0, ["schulter"]], ["Curls mit beiden Händen", 1, []], ["Trizeps über Kopf", 1, ["schulter"]], ["Rudern je Seite", 1, ["ruecken"]], ["Schulterblätter zusammenziehen", 0, []], ["Superman", 0, ["ruecken"]]],
    ruecken_bauch: [["Rudern je Seite", 1, ["ruecken"]], ["Dead Bug", 0, []], ["Bird Dog je Seite", 0, []], ["Russian Twist", 1, ["ruecken"]], ["Unterarmstütz", 0, ["schulter"], 1], ["Seitstütz je Seite", 0, ["schulter"], 1], ["Koffertragen je Seite", 1, ["ruecken"], 1]],
  };
  U.ganz = [U.beine[0], U.beine[1], U.ruecken_bauch[0], U.oberkoerper[1], U.beine[2], U.beine[3], U.ruecken_bauch[1], U.ruecken_bauch[4]];
  const NAMEN = { beine: "Beine", oberkoerper: "Arme und Schultern", ruecken_bauch: "Rücken und Bauch", ganz: "Ganzer Körper" };
  const TAGE = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

  function training(karten, a, stufe) {
    const tage = (a.tage || []).map(Number).sort((x, y) => ((x + 6) % 7) - ((y + 6) % 7));
    const art = tage.length <= 2 ? ["ganz"] : tage.length === 4 ? ["beine", "oberkoerper"] : ["beine", "oberkoerper", "ruecken_bauch"];
    const stark = Math.min(6, a.form + stufe - 1), saetze = stark < 2 ? 2 : stark < 4 ? 3 : 4, wdh = [8, 8, 10, 12, 12, 15, 15][stark], halte = 20 + 10 * Math.min(4, stark);
    const anzahl = Math.max(2, Math.floor(a.min / (saetze * 1.8))); // ein Satz mit Pause dauert knapp zwei Minuten
    const ok = (x) => !x.some((y) => a.gesund?.includes(y));
    const plaene = (tage.length ? art : []).map((k) => {
      const eigene = karten
        .filter((t) => t.stand === "fertig" && t.e?.thema === "training" && t.e.koerper === k && t.e.passt && (t.e.geraet === "ohne" || (t.e.geraet === "kettlebell" && a.kb)) && ok(t.e.meiden || []))
        .flatMap((t) => t.e.uebungen || [])
        .filter((u, i, l) => u.n.length < 41 && l.findIndex((y) => y.n === u.n) === i)
        .slice(0, Math.floor(anzahl / 2))
        .map((u) => ({ n: u.n, m: /^\d+\s*s/i.test(u.m) ? Math.min(halte, parseInt(u.m) || halte) + " s" : `${saetze} x ${wdh}` }));
      const basis = U[k].filter(([, kb, nicht]) => (!kb || a.kb) && ok(nicht)).map(([n, , , sek]) => ({ n, m: sek ? halte + " s" : `${saetze} x ${wdh}` }));
      return { id: "co-" + k, name: NAMEN[k], kb: 1, kg: a.kb || "", ueb: [...basis.slice(0, Math.max(1, anzahl - eigene.length)), ...eigene] };
    });
    return { plaene, woche: Object.fromEntries(tage.map((d, i) => [d, plaene[i % plaene.length].id])) };
  }

  function abends(karten, a, stufe) {
    const ok = (x) => !(x || []).some((y) => a.gesund?.includes(y));
    const video = karten.filter((t) => t.stand === "fertig" && t.e?.thema === "dehnen" && t.e.passt && t.e.geraet === "ohne" && ok(t.e.meiden)).flatMap((t) => t.e.uebungen || []).map((u) => u.n);
    const dehn = [...new Set([...video.slice(0, 5), "Kindhaltung", "Katze-Kuh", "Oberschenkel hinten, links", "Oberschenkel hinten, rechts", "Hüftbeuger links", "Hüftbeuger rechts", "Brust an der Wand dehnen", "Nacken sanft zur Seite", "Liegende Drehung links", "Liegende Drehung rechts"])].slice(0, 10);
    const plaene = [{ id: "co-dehn", name: "Dehnen, 5 Minuten", ueb: dehn.map((n) => ({ n, m: "30 s" })) }];
    const items = [{ id: "co-dehn", b: "abend", n: "Dehnen", i: "5 Minuten", p: "co-dehn" }];
    if (ok(["schulter"])) {
      const n = Math.max(3, Math.round(a.liege * 0.6)) + 2 * (stufe - 1);
      plaene.push({ id: "co-liege", name: "Liegestütze", ueb: [{ n: a.liege ? "Liegestütze" : "Liegestütze an der Wand oder auf Knien", m: "2 x " + n }] });
      items.push({ id: "co-liege", b: "abend", n: "Liegestütze", i: "2 mal " + n, p: "co-liege" });
    }
    if (a.lesen) items.push({ id: "co-lesen", b: "abend", n: "10 Seiten lesen", i: "" });
    if (a.ruhe) {
      plaene.push({ id: "co-ruhe", name: "Ruhig werden", ueb: [{ n: "4 Sekunden ein, 6 Sekunden aus", m: a.ruhe * 60 + " s" }] });
      items.push({ id: "co-ruhe", b: "abend", n: "Meditieren", i: a.ruhe + " Minuten", p: "co-ruhe" });
    }
    return { plaene, items };
  }

  /** Höchstens zwei Tricks auf einmal, sonst weiß man nie, was geholfen hat. Der Rest kommt in den nächsten Stufen. */
  function tricks(karten, a, supps, stufe) {
    const stoff = supps.map((n) => n.toLowerCase().split(/[\s+(]/)[0]).filter((x) => x.length > 3);
    const gut = karten.filter((t) => {
      const e = t.e;
      if (t.stand !== "fertig" || e?.thema !== "gesundheit" || !e.passt || !e.schritte?.length) return false;
      if (!["gut", "etwas"].includes(e.beleg) && !(e.beleg === "tradition" && !e.vorsicht)) return false;
      if (e.meiden?.some((x) => a.gesund?.includes(x)) || verboten(e, a)) return false;
      const schlucken = ["getraenk", "essen"].includes(e.art);
      if (schlucken && a.gesund?.some((x) => ["medikamente", "nieren_leber"].includes(x))) return false;
      const text = [e.titel, e.vorsicht, ...(e.brauchst || [])].join(" ").toLowerCase();
      return !(schlucken && stoff.some((x) => text.includes(x)));
    });
    const rang = { gut: 0, etwas: 1, tradition: 2 };
    gut.sort((x, y) => rang[x.e.beleg] - rang[y.e.beleg]);
    return { alle: gut.length, jetzt: gut.slice((stufe - 1) * 2, stufe * 2) };
  }

  /** Vorkochen und lagern in Worten. Gekochtes höchstens 3 Tage im Kühlschrank, auch wenn die Karte mehr sagt. */
  function lagern(e, a) {
    const tage = Math.min(3, e.kuehl || 0);
    if (!a.vor || (!tage && !e.frost)) return "Jeden Tag frisch machen.";
    if (a.vor === 1 && e.frost && a.frost) return `Sonntag 7 Portionen kochen. ${Math.max(2, tage)} in den Kühlschrank, den Rest einfrieren. Am Abend vorher eine in den Kühlschrank zum Auftauen.`;
    if (tage < 2) return "Jeden Tag frisch machen.";
    return a.vor === 2 || !e.frost
      ? `Für ${tage} Tage vorkochen, luftdicht in den Kühlschrank. Danach neu kochen.`
      : `Sonntag für ${tage} Tage vorkochen, luftdicht in den Kühlschrank. Mitte der Woche noch einmal.`;
  }

  /** Der ganze Plan. `wahl`: {platz: wievielte Mahlzeit}, damit „Andere“ einfach weiterblättert. */
  function plan(a, karten, supps = [], stufe = 1, wahl = {}) {
    const b = bedarf(a), essen = {}, vergeben = new Set();
    for (const p of ["frueh", "mittag", "abend", "shake"]) {
      const l = mahlzeiten(p, karten, a, b).filter((x) => !vergeben.has(x.id));
      if (!l.length) continue;
      const x = l[(wahl[p] || 0) % l.length];
      vergeben.add(x.id);
      essen[p] = { ...x, von: l.length, kcal: Math.round(x.e.kcal * x.f), eiweiss: Math.round(x.e.eiweiss * x.f), cent: Math.round(x.e.cent * x.f), zut: x.e.brauchst.map((z) => menge(z, x.f / (x.e.portionen || 1))), lager: lagern(x.e, a) };
    }
    const summe = (k) => Object.values(essen).reduce((n, x) => n + x[k], 0);
    const t = training(karten, a, stufe), ab = abends(karten, a, stufe);
    const euro = Math.round((summe("cent") * 7) / 100), hinweise = [...b.hinweise];
    if (euro > a.geld * 1.05) hinweise.push(`Das Essen kostet etwas mehr als dein Ziel von ${a.geld} €. Tippe bei einer Mahlzeit auf „Andere“.`);
    if (summe("eiweiss") < b.eiweiss * 0.85) hinweise.push("Beim Eiweiß fehlt noch etwas. Tippe bei einer Mahlzeit auf „Andere“ oder iss eine größere Portion.");
    if (summe("kcal") < b.kcal * 0.85) hinweise.push(`Dir fehlen am Tag noch etwa ${Math.round((b.kcal - summe("kcal")) / 50) * 50} kcal. Iss größere Portionen oder einen Snack dazu.`);
    if (!essen.frueh || !essen.mittag || !essen.abend) hinweise.push("Für eine Mahlzeit passt gerade nichts zu deinen Antworten. Trag sie selbst unter Essen ein.");
    return { stufe, ziel: b, essen, kcal: summe("kcal"), eiweiss: summe("eiweiss"), euro, plaene: [...t.plaene, ...ab.plaene], woche: t.woche, items: ab.items, tricks: tricks(karten, a, supps, stufe), hinweise };
  }

  /** Nächste Stufe erst, wenn es sitzt: 30 Tage dabei, davon 24 zu mindestens 80 % geschafft. */
  function bereit(tage, seit, heute) {
    const l = Object.entries(tage).filter(([k]) => k >= seit && k < heute).sort().slice(-30);
    const vergangen = Math.round((new Date(heute + "T12:00") - new Date(seit + "T12:00")) / 864e5);
    const gut = l.filter(([, t]) => (t._p || 0) >= 0.8).length;
    return { vergangen, gut, ja: vergangen >= 30 && gut >= 24 };
  }

  return { FRAGEN, TAGE, plan, bedarf, menge, enthaelt, bereit, offen: (a) => FRAGEN.filter((f) => !f.wenn || f.wenn(a)) };
})();
if (typeof module !== "undefined") module.exports = Coach;
