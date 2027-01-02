"use strict";
// Training, Dehnen und Extra-Fach (Gründer 02.01.2027, 02:58). Hier steht nur allgemeines Übungswissen in eigenen Worten.
// Was jemand kann, wiegt oder spart, liegt nur in S auf dem Handy.
// Grundlage: ACSM 2009 (Anfänger 2 bis 3 Tage je Muskel), ACSM 2026 (jede große Muskelgruppe mindestens 2-mal pro Woche, etwa 10 Sätze, nicht bis zum Umfallen).
// Dehnen: vorher bewegt, gehalten erst danach. Halten ab 60 s kurz vor dem Training kann Kraft kosten (Übersichten 2011 und 2012).
const Training = (() => {
  // v: Kurzvideo mit der Technik, von: wer es zeigt, nein: Beschwerden, bei denen es wegfällt, je: pro Seite, sek: gehalten statt gezählt,
  // re: so heißt die Übung in den eigenen Videos, erst: kommt frühestens, wenn diese Übung sitzt.
  const U = {
    druecken: { n: "Schulterdrücken", je: 1, kb: 1, v: "eiyVKP_ddWs", von: "Trevor", re: /schulterdr|shoulder press|overhead press/i, nein: ["schulter", "herz"], s: ["Kettlebell vorn an der Schulter halten, Faust etwa auf Kinnhöhe, Ellbogen zeigt nach vorn.", "Bauch und Po fest, gerade nach oben drücken.", "Langsam zurück an die Schulter."], f: "Nicht ins Hohlkreuz fallen." },
    liege: { n: "Liegestütze", v: "Od202jvTVOY", von: "Trevor", re: /^(breite |enge |normale )?(liegest|push.?up)/i, nein: ["schulter"], s: ["Hände schulterbreit, Körper gerade wie ein Brett.", "Brust bis kurz über den Boden.", "Hochdrücken, bis die Arme gestreckt sind."], f: "Keine halben: ganz runter, ganz hoch. Geht das nicht, Knie auf den Boden." },
    halo: { n: "Halo", kb: 1, g: "5 je Richtung", v: "KY6fvKYsGD4", von: "Trevor", re: /\bhalos?\b/i, nein: ["schulter", "nacken"], s: ["Kettlebell mit beiden Händen vor das Gesicht.", "Langsam eng um den Kopf kreisen.", "Nach 5 Runden die Richtung wechseln."], f: "Der Kopf bleibt still, nur die Arme kreisen." },
    klopfen: { n: "Schulter antippen", sek: 30, re: /schulterklopf|shoulder tap/i, nein: ["schulter"], s: ["Oben in der Liegestütze bleiben, leichter auf den Knien.", "Abwechselnd mit einer Hand die andere Schulter antippen."], f: "Die Hüfte soll dabei nicht wackeln." },
    rudern: { n: "Rudern", je: 1, kb: 1, v: "4R9TeeyViIs", von: "Trevor", re: /rudern|\brows?\b/i, nein: ["ruecken"], s: ["Hüfte nach hinten schieben, Oberkörper nach vorn, Rücken gerade.", "Kettlebell zum Bauch ziehen.", "Langsam ablassen."], f: "Nie mit rundem Rücken. Zum Üben eine Hand auf einen Stuhl stützen." },
    ueberzug: { n: "Überzug", kb: 1, v: "6Xw3hR97tpA", von: "Trevor", re: /pull.?over|überzug|überzüge/i, nein: ["schulter"], s: ["Kettlebell mit beiden Händen fest halten.", "Kontrolliert über den Kopf nach hinten führen.", "Mit fester Körpermitte zurückholen."], f: "Nicht nur aus den Armen: Der Bauch arbeitet mit." },
    koffer: { n: "Koffertragen", je: 1, kb: 1, sek: 30, v: "6MUR2TGSYZo", von: "Trevor", re: /koffer|suitcase|farmer/i, nein: [], s: ["Kettlebell in eine Hand wie einen schweren Koffer.", "Aufrecht und langsam gehen, Schultern auf einer Höhe."], f: "Nicht zur Seite kippen." },
    superman: { n: "Superman", sek: 30, re: /superman|r(ü|ue)ckenstrecker/i, nein: ["ruecken"], s: ["Auf den Bauch legen, Blick zum Boden.", "Arme und Beine ein kleines Stück anheben und halten.", "Ruhig weiter atmen."], f: "Nicht den Kopf in den Nacken reißen." },
    swing: { n: "Swing", kb: 1, erst: "rudern", v: "cQYaYVauotE", von: "Trevor", re: /\bswings?\b/i, nein: ["ruecken", "herz"], s: ["Kettlebell zwischen den Beinen nach hinten schwingen.", "Hüfte kräftig nach vorn, die Kettlebell fliegt von selbst hoch.", "Arme bleiben locker, Rücken gerade."], f: "Das ist keine Kniebeuge und kein Heben mit den Armen." },
    curl: { n: "Curls mit beiden Händen", kb: 1, v: "vX7gZ7ZYoA4", von: "Trevor", re: /\bcurls?\b|bizeps/i, nein: [], s: ["Kettlebell mit beiden Händen am Griff halten.", "Ellbogen bleiben am Körper, zur Brust heben.", "Langsam ablassen."], f: "Nicht mit Schwung arbeiten." },
    brett: { n: "Unterarmstütz", sek: 30, re: /unterarmst|^planks?$|^plank\b(?! ?jack)/i, nein: ["schulter"], s: ["Auf Unterarme und Zehen, Ellbogen unter den Schultern.", "Bauch und Po fest, Körper gerade.", "Ruhig weiter atmen."], f: "Die Hüfte nicht durchhängen lassen." },
    goblet: { n: "Goblet Squat", kb: 1, v: "PwYnHgZOWLc", von: "Trevor", re: /goblet/i, nein: ["knie"], s: ["Kettlebell mit beiden Händen vor der Brust.", "Langsam in die Hocke, ganze Füße am Boden.", "Wieder aufstehen."], f: "Die Knie nicht nach innen fallen lassen." },
    trizeps: { n: "Trizeps über Kopf", kb: 1, v: "vX7gZ7ZYoA4", von: "Trevor", re: /tri[zc]eps/i, nein: ["schulter"], s: ["Kettlebell mit beiden Händen über den Kopf.", "Nur die Unterarme langsam hinter den Kopf senken.", "Arme wieder strecken."], f: "Die Ellbogen nicht nach außen wandern lassen." },
    kaefer: { n: "Dead Bug", re: /dead ?bug|käfer/i, nein: [], s: ["Auf den Rücken, Arme hoch, Knie über der Hüfte.", "Rechten Arm und linkes Bein strecken, zurück, dann andersherum."], f: "Der untere Rücken bleibt am Boden." },
  };
  // Reihenfolge ist die Lernreihenfolge: Erst sitzen die vorderen, dann kommt hinten eine dazu. Beine bewusst nur einmal (Gründer: „vorerst wenig Beine“).
  const TEIL = {
    druck: { n: "Drücken: Schultern und Brust", l: ["druecken", "liege", "halo", "klopfen", "trizeps"] },
    zug: { n: "Ziehen: Rücken", l: ["rudern", "ueberzug", "superman", "koffer", "swing"] },
    rumpf: { n: "Arme und Bauch", l: ["curl", "brett", "goblet", "koffer", "kaefer"] },
    ganz: { n: "Ganzer Körper", l: ["rudern", "druecken", "goblet", "liege", "brett"] },
  };
  // Bewegtes Aufwärmen, 5 Minuten, je Einheit eine andere Reihe. Ein Video je Reihe zum Mitmachen.
  const W = {
    arme: { v: "53rSMAT0r-I", von: "Trevor", l: [["Arme kreisen", "Große Kreise, nach der Hälfte andersherum."], ["Arme hoch und runter schwingen", "Locker schwingen, Bauch fest."], ["Brust öffnen", "Arme vorn zusammen, dann weit nach hinten öffnen."], ["Spiralen", "Oberkörper von Seite zu Seite drehen, Arme schwingen mit."], ["Ausschütteln", "Drehen und die Arme ganz locker hängen lassen."]] },
    dreh: { v: "A39EAsO-0v0", von: "Trevor", l: [["Oberkörper drehen", "Links und rechts, die Fersen dürfen abheben."], ["Arme kreisen", "Große Kreise, nach der Hälfte andersherum."], ["Seitneige mit Spirale", "Arme öffnen, zur Seite neigen, Seite wechseln."], ["Körperwelle", "Wirbel für Wirbel nach unten rollen und wieder hoch."], ["Seitliche Hocke", "Breiter Stand, Gewicht auf ein Bein, dann aufs andere."]] },
    ruecken: { v: "KCRaTsJrq_4", von: "Mike", l: [["Locker schütteln", "Knie leicht gebeugt, die Füße bleiben am Boden."], ["Körperwelle", "Fließend runter und wieder hoch, Atmung geht mit."], ["Arme schwingen", "Hin und her, die Hüfte gibt leicht nach."], ["Oberkörper drehen", "Fester Stand, sanft drehen, weiter atmen."], ["Schritt zurück mit Schwung", "Arme schwingen, ein Fuß geht kurz nach hinten, dann wechseln."]] },
    puls: { v: "q9wCfhF8Urw", von: "Trevor", sek: 30, l: [["Federn", "Locker in den Knien wippen."], ["Oberkörper drehen", "Links und rechts, Arme locker."], ["Hampelmann", "Leise landen."], ["Knie hoch", "Auf der Stelle, Knie Richtung Hüfte."], ["Fersen zum Po", "Auf der Stelle, Fersen hoch."], ["Seite zu Seite", "Kleine Schritte nach links und rechts."], ["Arme kreisen", "Große Kreise, nach der Hälfte andersherum."], ["Spiralen", "Oberkörper und Arme schwingen mit."], ["Ausfallschritt zurück", "Ein Bein nach hinten, dann wechseln."], ["Runter und wieder hoch", "Hände zum Boden, Füße zurück, wieder aufstehen. Ohne Sprung geht auch."]] },
  };
  const WARM = { druck: ["arme", "dreh"], zug: ["ruecken", "dreh"], rumpf: ["puls", "dreh"], ganz: ["puls", "arme", "ruecken"] };
  // Gehaltene Dehnungen. karte: gibt es nur, wenn die passende Karte in seinen Videos liegt.
  const D = {
    kobra: { n: "Kobra", sek: 60, v: "gGVRfdWTL6A", von: "Trevor", re: /cobra|kobra/i, nein: ["ruecken"], s: "Auf den Bauch legen, Oberkörper sanft hochdrücken, Schultern weg von den Ohren.", lang: 1 },
    twist: { n: "Drehung im Liegen", je: 1, sek: 45, v: "gGVRfdWTL6A", von: "Trevor", re: /(spinal|supine|lying) twist/i, nein: [], s: "Auf den Rücken, Arme wie ein T. Beide Knie zu einer Seite ablegen, Schultern bleiben unten.", lang: 1 },
    strecker: { n: "Rückenstrecker halten", sek: 30, karte: 1, re: /r(ü|ue)ckenstrecker/i, nein: ["ruecken"], s: "Auf den Bauch, Hände hinter dem Rücken, Schulterblätter zusammen, Brust leicht anheben." },
    stuhl: { n: "Schultern am Stuhl", sek: 45, karte: 1, re: /schulterdehnung am stuhl/i, nein: ["schulter", "knie"], s: "Hinknien, Hände auf die Sitzfläche, Brust langsam Richtung Boden sinken lassen." },
    haende: { n: "Hände hinter dem Rücken", sek: 45, karte: 1, re: /h(ä|ae)nde hinter dem r/i, nein: ["schulter"], s: "Im Stehen die Hände hinter dem Rücken greifen, Schultern nach hinten, Brust auf." },
    pumpe: { n: "Hund runter, Hund hoch", sek: 60, v: "dLQGtx48hV8", von: "Trevor", re: /pump stretch|down ?dog/i, nein: ["schulter", "ruecken"], s: "Hände und Füße am Boden, Hüfte hoch. Dann Hüfte senken und Brust nach vorn. Langsam wechseln.", lang: 1 },
    eidechse: { n: "Eidechse", je: 1, sek: 45, v: "gGVRfdWTL6A", von: "Trevor", re: /lizard|eidechse/i, nein: ["knie"], s: "Großer Ausfallschritt, hinteres Knie ablegen, Hände innen neben den vorderen Fuß.", lang: 1 },
    taube: { n: "Taube", je: 1, sek: 60, v: "gGVRfdWTL6A", von: "Trevor", re: /pigeon|taube/i, nein: ["knie"], s: "Ein Bein angewinkelt vor dir ablegen, das andere lang nach hinten. Hüfte gerade.", lang: 1 },
    knauf: { n: "Türknauf drehen", sek: 60, v: "3Z1rgUY06mg", von: "Mike", nein: ["schulter"], s: "Arme seitlich lang. Eine Hand zeigt hoch, eine runter, dann langsam tauschen.", lang: 1 },
    hocke: { n: "Tiefe Hocke", sek: 45, v: "ZChjBmWDeTc", von: "Trevor", re: /deep squat|tiefe hocke/i, nein: ["knie"], s: "Tief hinhocken, Fersen am Boden, Ellbogen drücken die Knie sanft nach außen.", lang: 1 },
    bauch: { n: "Schultern in Bauchlage", sek: 60, karte: 1, re: /schulter ?mobilisation/i, nein: ["schulter"], s: "Auf den Bauch, Arme zur Seite und langsam große Kreise ziehen." },
    nacken: { n: "Nacken drehen", sek: 60, v: "a2l2eT1QMqQ", von: "Mike", nein: ["nacken"], s: "Hände vor der Brust zusammen. Den Kopf langsam nach links und rechts drehen, ruhig atmen.", lang: 1 },
    fussknie: { n: "Fuß über dem Knie", je: 1, sek: 45, karte: 1, re: /r(ü|ue)ckendehnung/i, nein: ["ruecken"], s: "Auf den Rücken, einen Fuß über das andere Knie legen, Bein sanft heranziehen." },
    vorbeuge: { n: "Vorbeuge", sek: 60, v: "ZChjBmWDeTc", von: "Trevor", re: /forward fold|vorbeuge/i, nein: ["ruecken"], s: "Knie leicht gebeugt, Ellbogen greifen, Oberkörper locker hängen lassen.", lang: 1 },
    hwand: { n: "Hüfte vorn an der Wand", je: 1, sek: 30, karte: 1, re: /h(ü|ue)ftbeuger dehnung/i, nein: ["knie"], s: "Ein Knie auf ein Handtuch an der Wand, anderer Fuß vorn, Hüfte nach vorn schieben." },
    graetsche: { n: "Grätsche", sek: 60, v: "gGVRfdWTL6A", von: "Trevor", re: /straddle|grätsch/i, nein: [], s: "Im Sitzen die Beine weit auseinander, mit geradem Rücken nach vorn beugen.", lang: 1 },
    falter: { n: "Schmetterling", sek: 60, v: "dLQGtx48hV8", von: "Trevor", re: /butterfly|schmetterling/i, nein: ["knie"], s: "Im Sitzen die Fußsohlen zusammen, mit langem Rücken nach vorn beugen.", lang: 1 },
    frosch: { n: "Frosch", sek: 45, v: "GAyr4Fd4ufQ", von: "Trevor", re: /\bfrog|frosch/i, nein: ["knie"], s: "Auf alle viere, Knie weit auseinander, Hüfte langsam nach hinten.", lang: 1 },
  };
  const THEMA = [["Rücken und Haltung", ["kobra", "twist", "strecker", "vorbeuge"]], ["Schultern und Brust", ["stuhl", "haende", "pumpe", "bauch"]], ["Hüfte für die Kettlebell", ["eidechse", "taube", "hwand"]], ["Gelenke und Beweglichkeit", ["knauf", "hocke", "nacken"]]];

  const frei = (x, a) => !x.nein.some((y) => a.gesund?.includes(y));
  const pool = (tr, a) => TEIL[tr].l.filter((id) => (!U[id].kb || a.kb) && frei(U[id], a));
  const ORD = (d) => (Number(d) + 6) % 7;
  /** Welche Einheit an welchem Tag. Ab vier Tagen getrennt nach Körperbereich, so ist jeder Tag anders und jeder Bereich hat Pause. Sieben Tage gibt es nicht. */
  function woche(tage) {
    const t = [...new Set((tage || []).map(Number))].sort((x, y) => ORD(x) - ORD(y)).slice(0, 6);
    const folge = t.length <= 3 ? ["ganz"] : t.length === 4 ? ["druck", "zug"] : ["druck", "zug", "rumpf"];
    return Object.fromEntries(t.map((d, i) => [d, "co-" + folge[i % folge.length]]));
  }
  /** Woran gerade gearbeitet wird: vier Übungen (mit drei wären es nur 25 Minuten, er will 30 bis 40), sitzt eine, kommt die fünfte. Was noch nicht sitzt, kommt jedes Mal wieder. */
  function aktiv(tr, a, S) {
    const l = pool(tr, a).filter((id) => !U[id].erst || S.kann[U[id].erst]), n = Math.min(5, l.length, 4 + l.filter((id) => S.kann[id]).length);
    const da = l.slice(0, n), rest = l.slice(n);
    if (!rest.length) return da;
    const offen = da.filter((id) => !S.kann[id]), sitzt = [...da, ...rest].filter((id) => S.kann[id]), z = S.uz["t-" + tr] || 0;
    return [...offen, ...sitzt.map((_, i) => sitzt[(i + z) % sitzt.length]).slice(0, n - offen.length)].sort((x, y) => l.indexOf(x) - l.indexOf(y));
  }
  /** Mengen: 8 sauber, bis es sitzt. Danach jede zweite Einheit eine mehr, bis 15. Dann ist die Kettlebell zu leicht. */
  function mengen(tr, a, S) {
    const l = aktiv(tr, a, S), zeit = Math.min(40, Math.max(15, a.min || 35)) - 5, saetze = Math.min(4, Math.max(2, Math.floor(zeit / (l.length * 1.8))));
    return l.map((id) => {
      const u = U[id], k = S.kann[id], plus = k ? Math.floor(Math.max(0, (S.uz[id] || 0) - (k.z || 0)) / 2) : 0;
      const g = u.g || (id === "liege" ? Math.min(30, Math.max(5, Math.round((a.liege || 8) * 0.6)) + plus) : Math.min(15, 8 + plus));
      return { id, n: u.n + (u.je ? " je Seite" : ""), m: `${saetze} x ${u.sek ? Math.min(60, u.sek + 5 * plus) + " s" : g}`, saetze, sek: u.sek ? Math.min(60, u.sek + 5 * plus) : 0, g: String(g), d: u.s.join(" "), schwer: !!u.kb && !u.sek && !u.g && g >= 15 };
    });
  }
  const warm = (tr, S) => W[WARM[tr][(S.uz["t-" + tr] || 0) % WARM[tr].length]];
  const plaene = (a, S = { kann: {}, uz: {} }) => [...new Set(Object.values(woche(a.tage)))].map((id) => { const tr = id.slice(3); return { id, tr, name: TEIL[tr].n, kb: 1, kg: a.kb ? String(a.kb) : "", ueb: mengen(tr, a, S).map(({ n, m, d }) => ({ n, m, d })) }; });

  /** Dehnen heute: zwei bleiben die ganze Woche, damit sie sitzen. Eine wechselt jeden Abend. Jeden vierten Abend frischt sie etwas Gekonntes auf. */
  function dehnen(tag, a, S, hat) {
    const geht = Object.keys(D).filter((id) => frei(D[id], a) && (D[id].v || hat(D[id].re))), w = Math.floor((tag + 3) / 7) - (S.dw0 || 0), kann = (id) => !!S.kann["d-" + id];
    let kern, thema;
    for (let i = 0; i < 4; i++) { const [n, l] = THEMA[(((w + i) % 4) + 4) % 4], da = l.filter((id) => geht.includes(id)); if (da.length < 2) continue; kern = [...da.filter((id) => !kann(id)), ...da.filter(kann)].slice(0, 2); thema = n; break; }
    kern ??= geht.slice(0, 2);
    const rest = geht.filter((id) => !kern.includes(id)), neu = rest.filter((id) => !kann(id)).slice(0, 5), alt = rest.filter(kann), l = (tag % 4 === 3 && alt.length) || !neu.length ? alt : neu;
    return { thema: thema || "", kern, heute: l.length ? l[tag % l.length] : null };
  }
  return { U, D, TEIL, woche, aktiv, mengen, warm, plaene, dehnen, pool };
})();
if (typeof module !== "undefined") module.exports = Training;

/* ---------- Ab hier Oberfläche. Läuft in index.html und benutzt dessen S, e, T, key und so weiter. ---------- */
const YT = (v, lang) => "https://www.youtube.com/" + (lang ? "watch?v=" : "shorts/") + v;
const tagNr = () => Math.round(datum(key()) / 864e5);
// Eine eigene Karte zählt nur, wenn sie höchstens vier Übungen hat. In einem Video mit vierzehn findet er die eine nicht.
const eigenV = (re, thema) => (!re ? [] : S.tricks.filter((t) => t.stand === "fertig" && t.e && thema.includes(t.e.thema) && t.e.passt && (t.e.uebungen || []).length < 5 && !EXNEIN.test(Coach.umlaut(t.e.titel)) && [...(t.e.uebungen || []).map((u) => u.n), ...(thema.includes("dehnen") ? t.e.schritte : [])].some((n) => re.test(Coach.umlaut(n)) || re.test(n)) && /^https:/.test(t.link)));
const hatDehn = (re) => eigenV(re, ["dehnen", "gesundheit"]).length > 0;
const dehnHeute = () => Training.dehnen(tagNr(), S.coach.a, S, hatDehn);
/** Übung oder Dehnung mit Links, das eigene Video zuerst. Nur bei der Kettlebell-Technik geht Trevor vor. */
function uebung(x) {
  const d = x.startsWith("d-"), u = d ? Training.D[x.slice(2)] : Training.U[x], ei = eigenV(u.re, d ? ["dehnen", "gesundheit"] : x === "superman" ? ["training", "dehnen"] : ["training"]).slice(0, 2).map((t) => ({ l: t.link, t: "Dein Video: " + TN(t) }));
  const fremd = u.v ? [{ l: YT(u.v, u.lang), t: "Video von " + u.von }] : [];
  return { ...u, id: x, s: [].concat(u.s), links: d ? [...ei, ...fremd] : [...fremd, ...ei] };
}
const aLink = (l, k = "neben") => `<a class="${k}" href="${e(l.l)}" target="_blank" rel="noopener">${e(l.t)}</a>`;
function kannBlatt(x) {
  const u = uebung(x), k = S.kann[x];
  $("#o").innerHTML = `<div class="blatt"><div role="dialog" aria-modal="true" aria-label="${e(u.n)}"><h2>${e(u.n)}${u.je ? " je Seite" : ""}</h2><div class="karteikarte"><ol>${u.s.map((z) => `<li>${e(z)}</li>`).join("")}</ol>${u.f ? `<div class="acht">${e(u.f)}</div>` : ""}</div>${u.links.length ? u.links.map((l, i) => aLink(l, i ? "neben" : "haupt")).join("") : '<p class="leer" style="padding:14px 0 0">Dafür habe ich noch kein gutes Video.</p>'}<button class="neben" data-a="kann" data-x="${x}" aria-pressed="${!!k}">${k ? "✓ Sitzt. Doch noch üben" : "Kann ich"}</button><button class="neben" id="ab">Schließen</button></div></div>`;
  $("#ab").onclick = zu; $(".blatt").onclick = (v) => { if (v.target === v.currentTarget) zu(); };
}
const uebZ = (x, m) => { const u = uebung(x); return `<div class="s"><div class="r"><button class="mitte" style="padding-left:18px" data-a="ueb" data-x="${x}"><span class="name">${e(u.n)}</span><small>${e(m)}${u.je ? " je Seite" : ""}</small></button><button class="andere" data-a="kann" data-x="${x}" data-y="1" aria-pressed="${!!S.kann[x]}">${S.kann[x] ? "✓ Sitzt" : "Kann ich"}</button></div></div>`; };
const mengeVon = (p) => Training.mengen(p.tr, S.coach.a, S);
const uebVon = (p) => (p.tr ? mengeVon(p) : p.dehn ? [...dehnHeute().kern, dehnHeute().heute].filter(Boolean).map((id) => ({ n: Training.D[id].n, m: Training.D[id].sek + " s" })) : p.ueb);
const dauer = (p) => { const l = mengeVon(p); return Math.round((5 + l.reduce((s, u) => s + u.saetze * (Training.U[u.id].je ? 2 : 1.6), 0)) / 5) * 5; };

/** Schritte zum Mitmachen. u merkt sich die Übung, damit „Kann ich“ und das Zählen wissen, worum es ging. */
function folge(p) {
  const s = [], L = (x) => uebung(x).links[0];
  if (p.tr) {
    const w = Training.warm(p.tr, S);
    w.l.forEach(([n, d], i) => s.push({ n, d, t: w.sek || 60, h: `Aufwärmen ${i + 1} von ${w.l.length}`, l: i ? null : { l: YT(w.v, 1), t: "Video von " + w.von } }));
    for (const u of mengeVon(p)) { const q = Training.U[u.id]; for (let i = 1; i <= u.saetze; i++) {
      const b = { n: q.n, d: u.d, u: u.id, l: L(u.id), kb: q.kb }, h = `Satz ${i} von ${u.saetze}`;
      if (u.sek && q.je) s.push({ ...b, t: u.sek, h: h + ", links" }, { ...b, t: u.sek, h: h + ", rechts" });
      else if (u.sek) s.push({ ...b, t: u.sek, h }); else s.push({ ...b, g: u.g, je: q.je, h });
      s.push({ n: "Pause", t: 60, pause: 1 });
    } }
  } else for (const id of [...dehnHeute().kern, dehnHeute().heute].filter(Boolean)) {
    const q = Training.D[id], b = { n: q.n, d: q.s, u: "d-" + id, l: L("d-" + id) };
    for (const h of q.je ? ["Links", "Rechts"] : [""]) s.push({ ...b, t: q.sek, h });
  }
  return s;
}
// Ein Video öffnet YouTube oder Instagram. Wirft das iPhone die App dabei raus, geht es danach an derselben Stelle weiter.
const SPK = "mein-tag-lauf";
const spMerken = () => { try { sp ? localStorage.setItem(SPK, JSON.stringify({ ...sp, um: Date.now() })) : localStorage.removeItem(SPK); } catch {} };
function spHolen() { try { const x = JSON.parse(localStorage.getItem(SPK)); if (x?.s?.length && x.i < x.s.length && Date.now() - x.um < 36e5) { delete x.um; sp = x; if (sp.s[sp.i].t) { schritt(); const c = sp.s[sp.i]; clearInterval(uhr); sp.halt = c.t * 1000; laeuft(); $('[data-a="halt"]').textContent = "Weiterlaufen"; } else schritt(); } else localStorage.removeItem(SPK); } catch { sp = null; } }

function trainSeite() {
  const w = (d) => planVon(S.woche.find((x) => x.id === "d" + d)?.p), h = w(heuteT()), tage = WO.filter(w), neu = S.plaene.filter((p) => p.tr), alt = S.plaene.filter((p) => !p.tr && !p.dehn && !p.id.startsWith("co-")), ab = WO.indexOf(heuteT());
  const nah = h || w([...WO.slice(ab + 1), ...WO.slice(0, ab)].find(w)), p = nah?.tr ? nah : null, d = S.items.some((i) => i.id === "co-dehn") && dehnHeute(), kg = S.coach.a.kb;
  const zl = (p) => `<div class="s"><div class="r">${icon(p.kb ? "hantel" : "figur")}<button class="mitte" data-a="plan" data-x="${p.id}"><span class="name">${e(p.name)}</span><small>${p.tr ? `etwa ${dauer(p)} Minuten` : (p.ueb.length === 1 ? "1 Übung" : p.ueb.length + " Übungen") + (p.kg ? ", " + e(p.kg) + " kg" : "")}</small></button><button class="start" data-a="start" data-x="${p.id}">Start</button></div></div>`;
  return kopf("Training", h ? "Heute: " + e(h.name) : "Heute ist Pause")
    + sek("Meine Woche", `<div class="woche">${WO.map((d) => `<button data-a="wtag" data-x="${d}" class="${w(d) ? "tr" : ""} ${d === heuteT() ? "h" : ""}" aria-label="${WT[d]}: ${e(w(d)?.name || "Pause")}">${WT[d]}<b>${e(w(d)?.name[0] || "–")}</b></button>`).join("")}</div><p class="leer" style="padding-top:0">${[...new Set(tage.map(w))].map((p) => `${e(p.name[0])}: ${e(p.name)}`).join("<br>") || "Tippe auf einen Tag."}</p>`)
    + (p ? sek(h ? "Heute" : "Als Nächstes", `<div class="s"><p class="leer" style="padding-bottom:2px">${e(p.name)}, etwa ${dauer(p)} Minuten mit Aufwärmen</p></div>` + mengeVon(p).map((u) => uebZ(u.id, u.m)).join("") + `<div style="padding:0 14px 16px"><button class="haupt" data-a="start" data-x="${p.id}" data-y="training">Starten</button></div>`, `<button class="andere" data-a="kg">${kg ? e(kg) + " kg" : "Gewicht"}</button>`) : "")
    + (p && mengeVon(p).some((u) => u.schwer) ? `<section><p class="leer" style="padding-top:0">15 Wiederholungen sitzen. Zeit für eine schwerere Kettlebell, tippe dann oben auf das Gewicht.</p></section>` : "")
    + (d ? sek("Dehnen heute Abend", `<div class="s"><p class="leer" style="padding-bottom:2px">Diese Woche: ${e(d.thema)}</p></div>` + [...d.kern, d.heute].filter(Boolean).map((id, i) => uebZ("d-" + id, `${Training.D[id].sek} Sekunden${i < 2 ? "" : ", nur heute"}`)).join("")) : "")
    + (neu.length ? sek("Alle Einheiten", neu.map(zl).join("") + '<button class="neben" data-a="warum">Warum so?</button>') : "")
    + sek("Eigene Pläne", alt.map(zl).join("") || '<p class="leer">Hier kannst du selbst etwas zusammenstellen.</p>', '<button class="plus" data-a="planneu" data-x="1" aria-label="Neuer Plan">+</button>')
    + (S.log.length ? sek("Zuletzt", S.log.slice(-8).reverse().map((l) => `<div class="s"><div class="r"><span class="mitte" style="padding-left:6px"><span class="name">${e(l.n)}</span><small>${datum(l.d).toLocaleDateString("de", { weekday: "short", day: "numeric", month: "short" })}${l.kg ? ", " + e(l.kg) + " kg" : ""}</small></span><span class="menge">${l.min} min</span></div></div>`).join("")) : "");
}

/** Training und Dehnen in den Tag setzen. Eigene Pläne bleiben, nur die vom Coach werden ersetzt. */
function trainSetzen(S) {
  const a = S.coach.a, p = Training.plaene(a, S), w = Training.woche(a.tage);
  S.plaene = [...p, { id: "co-dehn", dehn: 1, name: "Dehnen", ueb: [] }, ...S.plaene.filter((q) => !/^co-(beine|oberkoerper|ruecken_bauch|ganz|druck|zug|rumpf|dehn)$/.test(q.id))];
  S.woche.forEach((d) => (d.p = w[d.id.slice(1)] || ""));
  if (!S.items.some((i) => i.id === "co-dehn") && !S.weg["co-dehn"]) S.items.push({ id: "co-dehn", b: "abend", n: "Dehnen", i: "", z: "", t: [], p: "co-dehn", co: 1 });
}
const MEINV = "https://www.instagram.com/reel/DMItySHxQiJ/";
/** Einmal beim Update: neues Training ohne neuen Plan, und sein Wunschvideo in den Morgen (02.01.2027, 03:22). Löscht er es, bleibt es weg. */
function trainHoch(S) {
  S.kann ??= {}; S.uz ??= {}; S.ex ??= { da: [], d: "", x: [] };
  S.dw0 ??= Math.floor((Math.round(Date.now() / 864e5) + 5) / 7); // am Wochenende zählt schon die nächste Woche, damit er montags mit dem ersten Thema anfängt
  if (!S.tf && S.coach.a.tage?.length) { trainSetzen(S); S.tf = 1; }
  if (!S.mv) { S.mv = 1;
    const sein = (l) => /DMItySHxQiJ|FRbyAmaYe/.test(l || "");
    if (S.coach.a.tage?.length && !S.items.some((i) => sein(i.link) || sein(S.tricks.find((t) => t.id === i.tr)?.link))) {
      const r = S.items.map((i, n) => (i.b === "routine" && (i.id === "wach" || i.ic === "figur" || /beweg|dehn|mobil|lymph|körper/i.test(i.n)) ? n : -1)).filter((n) => n >= 0).at(-1), l = S.items.findLastIndex((i) => i.b === "routine");
      S.items.splice((r ?? l) + 1, 0, { id: "meinvideo", b: "routine", n: "Mein Video", i: "", z: "", t: [], ic: "figur", link: MEINV });
      const R = S.reihe.morgen, vor = S.items[r ?? l]; if (R && !R.includes("meinvideo")) { const k = R.indexOf(vor?.tr || vor?.id); if (k >= 0) R.splice(k + 1, 0, "meinvideo"); }
    } }
  return S;
}

// Extra-Fach: freiwillig, zählt nicht. Alles kommt einmal dran, dann von vorn. Lieber eine Karte zu wenig als eine, die schadet oder Heilung verspricht.
const EXNEIN = /wim.?hof|co2|luft anhalten|drittes auge|lymph|entzündung|durchblut|detox|entgift|entschlack|entwässer|saftkur|fasten|eisbad|kältebad|kalt duschen|minoxidil|krebs|diabet|blutzucker|fluorid|testosteron|potenz|hormon|koochi|kuchi|fettverbrenn|fatburn|abnehm|augentee|augentrost|augentropf|schwarzkümmel|sonnencreme|handstand|gewichtsweste|ausleit|heilt|heilung|schmerz|doppelkinn|apfelessig|cayenne|größer werden|körpergröße/i;
function exPool() {
  const a = S.coach.a, su = suppN();
  return S.tricks.filter((t) => t.stand === "fertig" && t.e && (["gesundheit", "dehnen", "meditation", "lernen"].includes(t.e.thema) || t.e.art === "getraenk") && t.e.art !== "essen" && !(t.e.kcal > 250) && !(t.e.minuten > 30) && !Coach.trickNein(t.e, a, su) && !Coach.schonDrin(t.e, a) && !EXNEIN.test(Coach.umlaut([t.e.titel, t.e.wofuer, ...(t.e.brauchst || [])].join(" "))) && !woDrin(t) && !S.plaene.some((p) => p.id === "co-ruhe-" + t.id)).filter((t, i, l) => l.findIndex((x) => TN(x) === TN(t)) === i).reverse(); // zwei Videos zum selben Thema sind eine Idee
}
function exHeute() {
  const P = exPool(), X = S.ex, tg = T(), da = (id) => P.some((t) => t.id === id) || (tg["x-" + id] && trick(id)), vor = JSON.stringify(X);
  if (X.d !== key()) { X.d = key(); X.x = []; }
  X.x = X.x.filter(da);
  while (X.x.length < 2) {
    let l = P.filter((t) => !X.da.includes(t.id) && !X.x.includes(t.id));
    if (!l.length) { X.da = [...X.x]; l = P.filter((t) => !X.x.includes(t.id)); }
    if (!l.length) break;
    const g = X.x[0] && grVon(trick(X.x[0])), t = l.find((t) => grVon(t) !== g) || l[0];
    X.x.push(t.id); X.da.push(t.id);
  }
  if (JSON.stringify(X) !== vor) sichern();
  return X.x.map(trick);
}
const extraSeite = () => { const l = exHeute(), t = T(); return `<section><div class="karte">${l.map((x) => `<div class="s ${t["x-" + x.id] ? "an" : ""}"><div class="r">${bildTag(x, "foto", icon(TI[x.e.art] || "blatt"))}<button class="mitte" data-a="trick" data-x="${e(x.id)}"><span class="name">${e(TN(x))}</span><small>${(GR.find((g) => g[0] === grVon(x))?.[1] || "").replace("Getränke", "Getränk").replace("Körper-Tricks", "Körper")}${x.e.minuten ? `, ${x.e.minuten} ${x.e.minuten === 1 ? "Minute" : "Minuten"}` : ""}</small></button>${hk({ h: "x-" + x.id, an: !!t["x-" + x.id], n: TN(x) })}</div></div>`).join("") || '<p class="leer">Sobald deine Videos da sind, liegen hier jeden Tag zwei Ideen.</p>'}</div><p class="leer">Nur wenn du Lust hast, das zählt nicht gegen deinen Tag. Morgen liegen hier zwei andere.</p></section>`; };

const TRAIN_A = {
  ueb: (x) => kannBlatt(x),
  kann: (x, y, b) => { if (S.kann[x]) delete S.kann[x]; else S.kann[x] = { d: key(), z: S.uz[x] || 0 }; sichern(); if (sp) { b.textContent = S.kann[x] ? "✓ Sitzt" : "Kann ich"; b.setAttribute("aria-pressed", !!S.kann[x]); return; } malen(); if (!y) kannBlatt(x); },
  kg: () => blatt("Deine Kettlebell", feld("Gewicht in kg", "kg", S.coach.a.kb || "", 'inputmode="decimal"'), (f) => { const n = parseFloat(f.kg.replace(",", ".")); if (!(n >= 2 && n <= 60)) { alert("Bitte ein Gewicht zwischen 2 und 60 kg."); return false; } S.coach.a.kb = n; S.plaene.forEach((p) => { if (p.tr) p.kg = String(n); }); }),
  warum: () => rezept("Warum so?", null, null, `<div class="karteikarte"><p>Jeder Tag hat seinen Bereich. So hat jeder Muskel Pause und du kannst oft trainieren.</p><p style="margin-top:10px">Fünf Tage gehen, weil es kurz und leicht bleibt. Drei reichen am Anfang genauso. Wird es zu viel, lass zuerst den Mittwoch weg. Und hör jeden Satz auf, solange noch zwei saubere gingen.</p><p style="margin-top:10px">Es sind wenige Übungen, bis sie sitzen. Drückst du „Kann ich“, kommt eine neue dazu.</p><p style="margin-top:10px">Vor dem Training bewegst du dich locker, lange gehalten wird erst danach. Zwei Dehnungen bleiben eine Woche, damit du sie lernst. Eine wechselt jeden Abend.</p><div class="acht"><b>Bei Schmerzen aufhören.</b><p>Drücken, Ziehen und Anstrengung sind normal, Stechen nicht.</p></div><p style="margin-top:14px;color:var(--leise);font-size:14px">Quelle: American College of Sports Medicine, Empfehlungen zum Krafttraining von 2009 und 2026. Übungen in eigenen Worten nach öffentlichen Videos von Trevor und Mike.</p></div>`),
};
