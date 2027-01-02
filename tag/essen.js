"use strict";
// Nährwerte des Tages, eigene Mahlzeiten und die Zutaten mit Gramm (Gründer 02.01.2027, 02:58).
// Läuft vor index.html und benutzt dessen S, T, mahl, blatt … erst beim Aufruf.
const NG = (x) => Math.round(x).toLocaleString("de"), N0 = () => [0, 0, 0, 0];
const PLATZ = { frueh: 0.25, mittag: 0.33, abend: 0.32, snack: 0.1 };
/** Was steckt in einer Mahlzeit? {w:[kcal, Eiweiß, Kohlenhydrate, Fett], sicher}. null heißt: Dazu weiß ich nichts. */
function mahlN(m) {
  if (!m) return null;
  const s = Naehr.summe(m.zut), luecke = s.offen > s.g * 0.1 || s.ohne || s.etwa > s.g * 0.3;
  // Fehlen in einem Rezept Mengen, wäre die Summe zu klein. Dann gilt die Zahl der Karte, der Rest wird im selben Verhältnis geschätzt.
  if (m.re?.kcal && !m.selbstG && (s.ohne || !s.kcal || s.offen > s.g * 0.25)) {
    const rest = Math.max(0, m.re.kcal - m.re.eiweiss * 4), fett = s.fett || s.kh ? (s.fett * 9) / (s.fett * 9 + s.kh * 4) : 0.35;
    return { w: [m.re.kcal, m.re.eiweiss, (rest * (1 - fett)) / 4, (rest * fett) / 9], sicher: 0 };
  }
  return s.kcal ? { w: [s.kcal, s.ew, s.kh, s.fett], sicher: luecke ? 0 : 1 } : null;
}
// Mittag kann für einen Tag anders sein. Steht dort Gramm, wird gerechnet, sonst bleibt es offen.
const heuteN = (id) => { const x = id === "mittag" && S.essen[key()]; return x ? mahlN({ zut: x.split(/,|\n/).join("\n") }) : mahlN(mahl(id)); };
/** Beim Abhaken wird festgehalten, was es war. Ändert er morgen das Essen, bleibt gestern richtig. */
const merkN = (id) => { const n = heuteN(id), t = T(); if (n) (t.n ??= {})[id] = [...n.w.map((x) => Math.round(x)), n.sicher]; else if (t.n) delete t.n[id]; };
const mahlIds = () => S.mahl.map((m) => m.c || m.id);
function gegessen() {
  const t = T(), g = N0(); let sicher = 1, fehlt = 0;
  for (const id of mahlIds()) if (t["m-" + id]) { if (!t.n?.[id]) merkN(id); const n = t.n?.[id]; if (!n) { fehlt++; continue; } for (let i = 0; i < 4; i++) g[i] += n[i]; if (!n[4]) sicher = 0; }
  for (const x of t.extra || []) { for (let i = 0; i < 4; i++) g[i] += (x.w[i] * x.g) / 100; if (x.etwa) sicher = 0; }
  return { g, sicher, fehlt };
}
function zielN() { const a = S.coach.a; if (!(a.kg > 0) || !(a.cm > 0) || !a.alter) return null; try { const b = Coach.bedarf(a); return isFinite(b.kcal) ? b : null; } catch { return null; } }
// Der Bogen ist der Weg der Sonne über den Tag: Je mehr gegessen ist, desto weiter ist sie gewandert. Abends ist es der Mond.
function bogen() {
  const { g, sicher, fehlt } = gegessen(), z = zielN(), R = 128, teil = z ? Math.min(1, g[0] / z.kcal) : 0, w = Math.PI * (1 - teil), x = 160 + R * Math.cos(w), y = 146 - R * Math.sin(w), L = Math.PI * R, rest = z ? z.kcal - g[0] : 0;
  const b = z && [["Kohlenhydrate", g[2], z.kh], ["Eiweiß", g[1], z.eiweiss], ["Fett", g[3], z.fett]], et = sicher ? "" : "etwa ";
  return `<section><button class="karte nw" data-a="naehr" aria-label="Nährwerte: gegessen ${et}${NG(g[0])} Kalorien${z ? `, übrig ${NG(Math.max(0, rest))}` : ""}. Öffnen">`
    + (z ? `<svg viewBox="0 0 320 166" aria-hidden="true"><path class="w0" d="M32 146a128 128 0 0 1 256 0"/><path class="w1" d="M32 146a128 128 0 0 1 256 0" stroke-dasharray="${(teil * L).toFixed(1)} 999"/>${(ph === "extra" ? phase() : ph) === "abend" ? `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15" class="k"/><path transform="translate(${(x - 12).toFixed(1)} ${(y - 12).toFixed(1)})" d="M19 14A8 8 0 0 1 10 5a8 8 0 1 0 9 9z" class="mo"/>` : `<g class="st">${Array.from({ length: 8 }, (_, i) => { const q = (i * Math.PI) / 4; return `<path d="M${(x + 14 * Math.cos(q)).toFixed(1)} ${(y + 14 * Math.sin(q)).toFixed(1)}L${(x + 19 * Math.cos(q)).toFixed(1)} ${(y + 19 * Math.sin(q)).toFixed(1)}"/>`; }).join("")}</g><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="10" class="k so"/>`}</svg><span class="mi"><small>${rest >= 0 ? "Übrig" : "Darüber"}</small><b>${NG(Math.abs(rest))}</b><small>von ${NG(z.kcal)} kcal</small></span><span class="ge"><span>Gegessen</span><b>${et}${NG(g[0])} kcal</b></span>`
      + `<span class="bk">${b.map(([n, i, s], k) => `<span class="b${k}"><small>${n}</small><span class="balken"><i style="width:${Math.min(100, (i / s) * 100)}%"></i></span><b>${NG(i)} <em>/ ${s} g</em></b></span>`).join("")}</span><span class="zs">${zielSatz(z)}</span>`
      : `<span class="ge" style="margin-top:0"><span>Gegessen</span><b>${et}${NG(g[0])} kcal</b></span><span class="zs">Dein Ziel steht hier, sobald du unter Tricks die Fragen beantwortet hast.</span>`)
    + (fehlt ? `<span class="zs">${fehlt === 1 ? "Bei einer Mahlzeit fehlen" : `Bei ${fehlt} Mahlzeiten fehlen`} die Zutaten, sie zählt noch nicht mit.</span>` : "") + `</button></section>`;
}
const zielSatz = (z) => z.beides ? "Ziel: Muskeln aufbauen, Fett verlieren" : { auf: "Ziel: Muskeln aufbauen", ab: "Ziel: Fett verlieren, ohne zu hungern" }[z.ziel] || "Ziel: Gewicht halten, fit werden";
const QUELLE = '<p class="leer" style="padding:12px 0 0;font-size:13px">Nährwerte: Max Rubner-Institut (2025), Bundeslebensmittelschlüssel 4.0, <a href="https://doi.org/10.25826/Data20251217-134202-0" target="_blank" rel="noopener" style="color:inherit">DOI 10.25826/Data20251217-134202-0</a>, Lizenz CC BY 4.0, auf Gramm umgerechnet.</p>';

// Große Liste, 7.140 Lebensmittel. Lädt erst, wenn er sucht.
let BLS = null;
const blsHolen = async () => (BLS ??= (await (await fetch("bls.txt")).text()).split("\n").filter(Boolean).map((z) => { const p = z.split("|"); return [p[0], +p[1], +p[2], +p[3], +p[4], 1]; }));
function suchN(q) {
  const w = Naehr.klein(q).split(" ").filter(Boolean); if (!w.length || w[0].length < 2) return [];
  const eig = Object.entries(S.naehr).map(([n, x]) => [x.n || n, ...x.w, 1]), alle = [...eig, ...Naehr.liste(), ...(BLS || [])], da = new Set();
  return alle.map((x, i) => { const n = Naehr.klein(x[0]); return w.every((y) => n.includes(y)) ? [(n.startsWith(w[0]) ? 0 : 1000) + n.length + (x[5] && i >= eig.length ? 40 : 0), x] : null; }).filter(Boolean).sort((a, b) => a[0] - b[0]).map((x) => x[1]).filter((x) => !da.has(Naehr.klein(x[0])) && da.add(Naehr.klein(x[0]))).slice(0, 12);
}
const merken = () => Naehr.merken(Object.fromEntries(Object.entries(S.naehr).map(([k, x]) => [k, x.w])));
// Kommas und Prozente im Namen würden die Zutatenzeile beim Lesen zerreißen.
const glatt = (n) => n.replace(/\d+([.,]\d+)?\s*%/g, (x) => x.replace(",", "-").replace(/\s*%/, " Prozent")).replace(/[,;:/()]+/g, " ").replace(/\s+/g, " ").trim();
function nimmN(x) { const n = x[5] ? glatt(x[0]) : x[0]; if (x[5]) { S.naehr[Naehr.klein(n)] ??= { n, w: x.slice(1, 5) }; merken(); } return n; }
/** Suchfeld mit Treffern. wahl(name, werte) bei Tippen. */
function suchfeld(el, wahl, text = "Lebensmittel suchen") {
  el.innerHTML = `<input type="search" class="ns" placeholder="${text}" aria-label="${text}" autocomplete="off"><div class="nt"></div>`;
  const i = el.firstChild, t = el.lastChild; let l = [];
  const zeig = () => { l = suchN(i.value); t.innerHTML = l.map((x, n) => `<button type="button" class="nz" data-n="${n}"><span>${e(x[0])}</span><small>${NG(x[1])} kcal, ${NG(x[2])} g Eiweiß je 100 g</small></button>`).join("") + (i.value.trim().length > 2 ? `<button type="button" class="nz" data-n="neu"><span>${e(i.value.trim())} selbst eintragen</span><small>Werte von der Packung abschreiben</small></button>` : ""); };
  i.onfocus = () => blsHolen().then(zeig, () => {}); i.oninput = () => { zeig(); if (!BLS) blsHolen().then(zeig, () => {}); }; i.onkeydown = (v) => { if (v.key === "Enter") v.preventDefault(); };
  t.onclick = (v) => { const b = v.target.closest("[data-n]"); if (!b) return; const q = i.value.trim(); i.value = ""; t.innerHTML = ""; if (b.dataset.n === "neu") wahl(glatt(q), null); else { const x = l[+b.dataset.n]; wahl(nimmN(x), x.slice(1, 5)); } };
}
const komma = (x) => parseFloat(String(x).replace(",", "."));
// Vier Zahlen von der Packung. Sie gehen vor die Tabelle.
const packung = (n, w) => `<div class="np">${["kcal", "Eiweiß", "Kohlenh.", "Fett"].map((l, i) => `<label>${l}<input inputmode="decimal" data-w="${i}" value="${w ? String(w[i]).replace(".", ",") : ""}"></label>`).join("")}<small>je 100 g, steht auf der Packung</small></div>`;
function packungLesen(el, n) { const w = [...el.querySelectorAll("[data-w]")].map((i) => komma(i.value)); if (w.some((x) => !(x >= 0 && x <= 950)) || w[1] + w[2] + w[3] > 101) return false; S.naehr[Naehr.klein(n)] = { n, w }; merken(); return true; }

/** Zutaten einer Mahlzeit als Zeilen mit Gramm. Das Textfeld bleibt die Wahrheit, die Zeilen schreiben hinein. */
function zutaten(el, feldT) {
  const Z = () => feldT.value.split("\n").filter((x) => x.trim()); let auf = -1;
  const setz = (i, z) => { const l = Z(); if (z === null) l.splice(i, 1); else l[i] = z; feldT.value = l.join("\n"); };
  const fuss = () => { const s = mahlN({ zut: feldT.value }); el.querySelector(".nsum").innerHTML = s ? `<b>${s.sicher ? "" : "etwa "}${NG(s.w[0])} kcal</b><small>${NG(s.w[1])} g Eiweiß, ${NG(s.w[2])} g Kohlenhydrate, ${NG(s.w[3])} g Fett</small>` : "<small>Trag Gramm ein, dann rechne ich mit.</small>"; };
  const wert = (z) => { const x = Naehr.zeile(z); return x.g ? `${x.art === "tabelle" || x.art === "selbst" ? "" : "geschätzt "}${NG((x.w[0] * x.g * x.r) / 100)} kcal` : "Gramm fehlt"; };
  function mal() {
    el.innerHTML = `<label style="margin-bottom:4px">Zutaten für eine Portion</label><div class="nl">${Z().map((z, i) => { const x = Naehr.zeile(z); return `<div class="nr" data-i="${i}"><button type="button" class="nn" data-b="auf"><span>${e(x.n)}</span><small>${wert(z)}</small></button><input inputmode="decimal" aria-label="Gramm ${e(x.n)}" value="${x.g ? String(Math.round(x.g * 10) / 10).replace(".", ",") : ""}"><i>${/^\s*[\d.,]+\s*ml\b/i.test(z) ? "ml" : "g"}</i><button type="button" class="nx" data-b="weg" aria-label="${e(x.n)} entfernen">✕</button>${auf === i ? `<div class="nd">${packung(x.n, x.art === "offen" ? null : x.w)}<button type="button" class="neben" data-b="pack">Werte übernehmen</button></div>` : ""}</div>`; }).join("")}</div><div class="nsuch"></div><div class="nsum"></div>`;
    suchfeld(el.querySelector(".nsuch"), (n, w) => { feldT.value = [...Z(), "100 g " + n].join("\n"); auf = w ? -1 : Z().length - 1; mal(); }, "Zutat dazu, zum Beispiel Skyr"); fuss();
  }
  el.oninput = (v) => { const r = v.target.closest(".nr"); if (!r || v.target.dataset.w) return; const i = +r.dataset.i, z = Z()[i], n = Naehr.zeile(z).n, g = komma(v.target.value), ml = /^\s*[\d.,]+\s*ml\b/i.test(z); setz(i, (g > 0 ? `${String(g).replace(".", ",")} ${ml ? "ml" : "g"} ` : "") + n); r.querySelector(".nn small").textContent = wert(Z()[i]); fuss(); };
  el.onclick = (v) => { const b = v.target.closest("[data-b]"), r = b?.closest(".nr"); if (!r) return; const i = +r.dataset.i; if (b.dataset.b === "weg") { setz(i, null); auf = -1; } else if (b.dataset.b === "auf") auf = auf === i ? -1 : i; else { if (!packungLesen(r, Naehr.zeile(Z()[i]).n)) { alert("Bitte alle vier Zahlen von der Packung eintragen."); return; } auf = -1; } mal(); };
  mal(); feldT.addEventListener("change", mal);
}

// ---- Eigene Wahl geht immer vor ----
let losPl = {}; // Plätze, die er im offenen Plan ausdrücklich freigegeben hat
const eigenM = (p) => { const m = mahl(p); return m?.selbst && m.was && !losPl[p] ? m : null; };
/** Was er selbst gewählt hat, als feste Vorgabe für den Coach. Der Rest des Tages rechnet drumherum. */
function festM() {
  const z = zielN(), f = {};
  for (const p in PLATZ) { const m = eigenM(p); if (!m) continue; const n = mahlN(m);
    f[p] = { id: m.re?.id, titel: m.was, zut: m.zut.split("\n").filter((x) => x.trim()), kcal: Math.round(n?.w[0] ?? (z?.kcal || 2200) * PLATZ[p]), eiweiss: Math.round(n?.w[1] ?? (z?.eiweiss || 100) * PLATZ[p]), minuten: m.re?.min || 0, schritte: m.re?.schritte || [], lager: m.re?.lager, por: m.re?.por }; }
  return f;
}
/** Nach einer eigenen Wahl passen die Mengen der übrigen Coach-Gerichte nicht mehr. Die Gerichte bleiben, nur die Gramm ändern sich. */
function neuRechnen() {
  if (!S.coach.seit || !zielN()) return;
  const wahl = { ...S.coach.wahl }; for (const p in PLATZ) { const m = mahl(p); if (m && !m.selbst && m.re) wahl[p] = m.re.id; }
  let p; try { p = Coach.plan(S.coach.a, S.tricks, suppN(), S.coach.stufe, wahl, festM()); } catch { return; }
  for (const k in PLATZ) { const m = mahl(k), x = p.essen[k]; if (m && !m.selbst && m.re && x?.id === m.re.id) essenSetzen(k, x); }
}
function essenHoch(S) {
  S.naehr ??= {};
  if (S.ef >= 1) return S;
  // Was er früher selbst gepackt oder getippt hat, zählt ab jetzt als seine Wahl.
  for (const m of S.mahl) { const p = m.c || m.id; if (m.was && p !== "shake" && (!m.re || S.coach.wahl[p] === m.re.id)) m.selbst = 1;
    if (p === "shake" && m.re) { Object.assign(m, { was: "", zut: "" }); delete m.re; } }
  // Ohne laufenden Plan gelten alte Blätter-Nummern nicht mehr. Mittag schlägt die Schüssel vor, im Plan kann er sie tauschen.
  if (!S.coach.seit) S.coach.wahl = { ...Object.fromEntries(Object.entries(S.coach.wahl || {}).filter(([, x]) => typeof x === "string")) }, S.coach.wahl.mittag ??= "instagram-DEPu3Tmoytq";
  S.ef = 1; return S;
}

// ---- Vorbereiten am Abend: Frühstück machen und auftauen ----
// Sonntag wird gekocht. Mit Reis bleiben zwei Tage im Kühlschrank, sonst drei, der Rest liegt im Gefrierfach.
const ausFrost = (m, d) => S.coach.a.frost && m?.re?.por === 7 && d > (/reis/i.test(m.zut) ? 2 : 3);
function vorher() { const d = (heuteT() + 1) % 7, f = mahl("frueh"), L = [];
  if (f?.was) L.push(["Frühstück machen", TNm(f)]); const tau = ["mittag", "abend"].map(mahl).filter((m) => m?.was && ausFrost(m, d) && !(m === mahl("mittag") && S.essen[key(1)])); if (tau.length) L.push(["In den Kühlschrank zum Auftauen", tau.map(TNm).join(" und ")]);
  if (S.essen[key(1)]) L.push(["Mittag morgen", S.essen[key(1)]]); return L; }
const TNm = (m) => m.was;

const ESSEN_A = {
  naehr: () => {
    const t = T(), da = mahlIds().filter((id) => t["m-" + id]); gegessen();
    blatt("Heute gegessen", `<div class="nl">${da.map((id) => { const n = t.n?.[id]; return `<div class="nr fest"><span class="nn"><span>${e((id === "mittag" && S.essen[key()]) || mahl(id).was || mahl(id).n)}</span><small>${e(mahl(id).n)}</small></span><b>${n ? (n[4] ? "" : "etwa ") + NG(n[0]) + " kcal" : "Zutaten fehlen"}</b></div>`; }).join("")}${(t.extra || []).map((x, i) => `<div class="nr fest"><span class="nn"><span>${e(x.n)}</span><small>${NG(x.g)} g</small></span><b>${NG((x.w[0] * x.g) / 100)} kcal</b><button type="button" class="nx" data-weg="${i}" aria-label="${e(x.n)} entfernen">✕</button></div>`).join("")}${da.length || t.extra?.length ? "" : '<p class="leer" style="padding:4px 0 12px">Hake eine Mahlzeit ab, dann zählt sie hier mit.</p>'}</div><label>Etwas anderes gegessen?</label><div class="nsuch"></div><div class="nneu"></div>${QUELLE}`, () => { const n = $(".nneu"); if (n.firstChild && !nehmen()) return false; });
    let offenN = null; const nehmen = () => { const el = $(".nneu"), g = komma(el.querySelector(".ng").value); if (!offenN.w) { if (!packungLesen(el, offenN.n)) { alert("Bitte alle vier Zahlen von der Packung eintragen."); return false; } offenN.w = S.naehr[Naehr.klein(offenN.n)].w; } if (!(g > 0 && g < 5000)) { alert("Wie viel Gramm waren es?"); return false; } (T().extra ??= []).push({ n: offenN.n, g, w: offenN.w }); return true; };
    suchfeld($(".nsuch"), (n, w) => { offenN = { n, w }; const el = $(".nneu"); el.innerHTML = `<label>${e(n)}, wie viel Gramm?<input class="ng" inputmode="decimal" value="100"></label>${w ? "" : packung(n)}<button type="button" class="neben">Dazuzählen</button>`; el.querySelector(".neben").onclick = () => { if (nehmen()) { mach(); ESSEN_A.naehr(); } }; });
    $("#o .nl").onclick = (v) => { const b = v.target.closest("[data-weg]"); if (!b) return; T().extra.splice(+b.dataset.weg, 1); if (!T().extra.length) delete T().extra; mach(); ESSEN_A.naehr(); };
  },
};
