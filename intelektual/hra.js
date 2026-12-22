/* Hratelná aplikace v telefonu. Pravidla, texty a barvy odpovídají verzi pro iOS. */
(function () {
  "use strict";
  var tel = document.querySelector("[data-telefon]"); if (!tel || !window.UKAZKY) return;
  var WEB = "https://hfnk1.github.io/intelektual/", STORE = "https://apps.apple.com/cz/app/id6828835879";
  var dnes = new Date(), den = Math.round((new Date(dnes.getFullYear(), dnes.getMonth(), dnes.getDate()) - new Date(2026, 10, 28)) / 864e5);
  var N = UKAZKY.dny.length, D = UKAZKY.dny[((den % N) + N) % N];
  var HRY = [["ctverice", "Čtveřice", "Rozděl 16 slov do čtyř skupin"], ["petka", "Pětka", "Slovo o pěti písmenech na šest pokusů"], ["kopretina", "Kopretina", "Co nejvíc slov z písmen na květu"], ["odhad", "Odhad dne", "Tři otázky, jedno číslo, co nejblíž"], ["vicmin", "Víc nebo míň", "Každý den jiná kategorie: výš, dál, nebo dřív?"], ["vlakna", "Vlákna", "Najdi slova na téma v mřížce"], ["mapa", "Kde leží?", "Najdi město na prázdné mapě Česka"]];
  var NAPOVEDA = {
    ctverice: "Rozděl 16 slov do čtyř skupin po čtyřech. Máš čtyři omyly.", petka: "Uhodni slovo na šest pokusů. Zelené písmeno sedí, žluté je ve slově jinde. Háčky a čárky psát nemusíš.",
    kopretina: "Skládej slova s písmenem ze středu. Hodnost Kopretina znamená splněný den.", odhad: "Tři otázky denně. Čím blíž tipneš, tím víc bodů.", vicmin: "Je další hodnota vyšší, nebo nižší? Máš dva pokusy.",
    vlakna: "Táhni prstem přes písmena a najdi slova k tématu. Dohromady pokryjí celou mřížku.", mapa: "Klepni na mapu tam, kde leží město. Pět měst denně."
  };
  var hotovo = {}; try { var u = JSON.parse(localStorage.getItem("intelektual.web") || "{}"); if (u.den === den) hotovo = u.hotovo || {}; } catch (e) {}
  function uloz() { try { localStorage.setItem("intelektual.web", JSON.stringify({ den: den, hotovo: hotovo })); } catch (e) {} }

  // MARK: Pomůcky
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h != null) e.innerHTML = h; if (t === "button") e.type = "button"; return e; }
  function norm(s) { return s.toUpperCase().normalize("NFD").replace(/[\u0300-\u036f]/g, ""); }
  function pl(n, a, b, c) { return n === 1 ? a : n >= 2 && n <= 4 ? b : c; }
  function body(n) { return n + " " + pl(n, "bod", "body", "bodů"); }
  function cislo(v) { return Number(v).toLocaleString("cs-CZ", { maximumFractionDigits: 3 }); }
  function michej(p) { p = p.slice(); for (var i = p.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)), x = p[i]; p[i] = p[j]; p[j] = x; } return p; }
  function anim(e, c) { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); }
  function pil(text, hl, f) { var b = el("button", "pilulka" + (hl ? " hlavni" : ""), text); b.onclick = f; return b; }

  // MARK: Kostra telefonu
  tel.innerHTML = '<div class="displej"><div class="vnitrek" data-vzhled="zive"><canvas class="t-scena"></canvas><div class="t-stav"><b>9:41</b><i></i><svg viewBox="0 0 60 14" aria-hidden="true"><path d="M1 10h3v3H1zM6 7.500h3V13H6zM11 5h3v8h-3zM16 2h3v11h-3z" fill="currentColor"/><path d="M25 5.500a9 9 0 0 1 12 0M27.500 8.300a5.300 5.300 0 0 1 7 0" fill="none" stroke="currentColor" stroke-width="1.800" stroke-linecap="round"/><circle cx="31" cy="11.300" r="1.500" fill="currentColor"/><rect x="42.500" y="2.500" width="14" height="9.500" rx="2.800" fill="none" stroke="currentColor" opacity=".5"/><rect x="44" y="4" width="11" height="6.500" rx="1.500" fill="currentColor"/></svg></div><div class="t-lista"></div><div class="t-obsah"></div><div class="t-dole"></div><div class="t-vrstva"></div></div></div>';
  var vn = tel.querySelector(".vnitrek"), lista = tel.querySelector(".t-lista"), obsah = tel.querySelector(".t-obsah"), dole = tel.querySelector(".t-dole"), vrstva = tel.querySelector(".t-vrstva");
  var hra = null, klavesa = null, casovace = [], karta = 0;
  function pozdeji(f, ms) { casovace.push(setTimeout(f, ms)); }
  function meritko() { var d = tel.querySelector(".displej"); vn.style.transform = "scale(" + d.clientWidth / 390 + ")"; }
  new ResizeObserver(meritko).observe(tel); meritko();
  var platno = Scena.spust(tel.querySelector(".t-scena"), function () { return hra || "domu"; });

  // MARK: Domů
  function domu() {
    casovace.forEach(clearTimeout); casovace = []; hra = null; klavesa = null; dole.innerHTML = ""; dole.hidden = true; vrstva.innerHTML = ""; vn.classList.remove("ve-hre");
    lista.innerHTML = ""; var pr = el("div", "sklo prepinac");
    [["zarovka", "Hádanky"], ["lide", "S ostatními"]].forEach(function (z, i) { var b = el("button", karta === i ? "ano" : "", Ikona(z[0]) + "<span>" + z[1] + "</span>"); b.setAttribute("aria-pressed", karta === i); b.onclick = function () { karta = i; domu(); }; pr.append(b); });
    var n = el("div", "sklo nastroje"); [["darek", "Tajemný poklad", function () { skoc("#sbirka"); }], ["pohar", "Hraní s přáteli", function () { skoc("#pratele"); }]].forEach(function (z) { var b = el("button", "", Ikona(z[0])); b.setAttribute("aria-label", z[1]); b.onclick = z[2]; n.append(b); });
    lista.append(pr, n); obsah.innerHTML = ""; obsah.scrollTop = 0; platno.kresli();
    if (karta) return ostatni();
    var poc = HRY.filter(function (h) { return hotovo[h[0]] != null; }).length, b = poc * 45;
    obsah.append(el("div", "t-hlava", "<small>" + dnes.toLocaleDateString("cs-CZ", { weekday: "long", day: "numeric", month: "long" }) + '</small><div class="logo">' + Bryle + '<b><span class="svitici">' + Ikona("zarovka") + "I</span>ntelektuál</b></div><p>Pro všechny, kdo rádi přemýšlí.</p>"));
    obsah.append(el("div", "panel odmeny", '<div class="r1"><span class="ohen' + (poc ? " hori" : "") + '">' + Ikona("plamen") + "</span><div><b>" + (poc ? "Série právě začala" : "Začni sérii ještě dnes") + "</b><small>" + (poc === 7 ? "Dnes máš všechny hry hotové. Krása." : poc ? "Dnes " + poc + " ze 7 her. Dohraj všechny." : "Stačí dohrát jednu hru.") + '</small></div><span class="prsten" style="--p:' + poc / 7 + '"><b>' + poc + '/7</b></span></div><div class="r2">' + Ikona("darek") + "<b>Další odměna: vzhled Vlny</b><small>" + b + " / 500</small></div><i class=\"prouzek\"><i style=\"width:" + Math.max(4, b / 5) + '%"></i></i><small>' + "Chybí " + body(500 - b) + "</small>"));
    HRY.forEach(function (h, i) {
      var k = el("button", "panel karta-hry", '<span class="dlazdicka t-' + h[0] + '" style="--i:' + i + '">' + Ikona(h[0]) + "</span><span><b>" + h[1] + "</b><small>" + h[2] + '</small></span><span class="kon' + (hotovo[h[0]] ? " ok" : "") + '">' + Ikona(hotovo[h[0]] != null ? "hotovo" : "dal") + "</span>");
      k.onclick = function () { otevri(h[0]); }; obsah.append(k);
    });
    var ar = el("a", "panel karta-hry", '<span class="dlazdicka t-archiv">' + Ikona("knihy") + "</span><span><b>Archiv</b><small>Hádanky z minulých dní najdeš v aplikaci.</small></span><span class=\"kon\">" + Ikona("dal") + "</span>"); ar.href = STORE; obsah.append(ar);
    obsah.append(el("p", "patka-t", "Každý den nové hádanky."));
  }
  function ostatni() {
    obsah.append(el("div", "t-hlava", "<h3>Hraj s ostatními</h3><p>Soutěže s kamarády na několik dní.</p>"));
    var v = el("button", "panel karta-hry", '<span class="dlazdicka t-vyzvy">' + Ikona("pohar") + "</span><span><b>Výzvy s přáteli</b><small>Několikadenní soutěž: kdo nasbírá víc bodů v denních hrách.</small></span><span class=\"kon\">" + Ikona("dal") + "</span>"); v.onclick = function () { skoc("#pratele"); }; obsah.append(v);
  }
  function skoc(kam) { document.querySelector(kam).scrollIntoView({ behavior: "smooth", block: "start" }); }

  // MARK: Otevření hry
  function otevri(k, posun) {
    casovace.forEach(clearTimeout); casovace = []; klavesa = null; hra = k; vn.classList.add("ve-hre"); vrstva.innerHTML = ""; var h = HRY.filter(function (x) { return x[0] === k; })[0];
    lista.innerHTML = ""; var z = el("button", "sklo kolecko", Ikona("zpet")), o = el("button", "sklo kolecko", Ikona("otaznik")); z.setAttribute("aria-label", "Zpět na hry"); o.setAttribute("aria-label", "Jak hrát"); z.onclick = domu;
    o.onclick = function () { var l = el("div", "list", "<h4>Jak na to?</h4><p>" + NAPOVEDA[k] + "</p>"), za = el("div", "zaves"); l.append(pil("Rozumím", true, function () { vrstva.innerHTML = ""; })); za.append(l); za.onclick = function (e) { if (e.target === za) vrstva.innerHTML = ""; }; vrstva.innerHTML = ""; vrstva.append(za); };
    lista.append(z, el("b", "", h[1]), o); obsah.innerHTML = ""; obsah.scrollTop = 0; dole.innerHTML = ""; dole.hidden = true;
    obsah.append(el("div", "nadpis-hry" + (k === "ctverice" || k === "petka" ? " stred" : ""), "<b>" + h[1] + "</b> <small>ukázka</small>")); platno.kresli();
    ({ ctverice: ctverice, petka: petka, kopretina: kopretina, odhad: odhad, vicmin: vicmin, vlakna: vlakna, mapa: mapa })[k](obsah, dole);
    if (posun) { var r = tel.getBoundingClientRect(); if (r.top < 60 || r.bottom > innerHeight + 40) window.scrollTo({ top: scrollY + r.top - Math.max(76, (innerHeight - r.height) / 2), behavior: "smooth" }); }
  }
  function konec(k, vyhra, titul, sdileni, znovu) {
    if (hotovo[k] == null || vyhra) hotovo[k] = vyhra ? 1 : 0; uloz(); klavesa = null; dole.hidden = true; dole.innerHTML = "";
    var c = el("div", "panel vysledek", "<h4>" + titul + "</h4><p>Dnešní kolo na tebe čeká v aplikaci. Každý den je nové.</p>"), a = el("a", "pilulka hlavni", Ikona("obchod") + "Stáhnout zdarma"); a.href = STORE;
    var r = el("div", "radek-t"); r.append(pil(Ikona("sdilet") + "Sdílet", false, function () { sdilej(sdileni, this); }), pil("Další hra", false, domu)); c.append(a, r); if (znovu) { var zn = el("button", "odkaz-t", "Zahrát znovu"); zn.onclick = function () { otevri(k); }; c.append(zn); }
    obsah.append(c); if (vyhra) slava(); pozdeji(function () { obsah.scrollTo({ top: obsah.scrollHeight, behavior: "smooth" }); }, 350);
  }
  function sdilej(text, b) {
    var t = text + "\nZahraj si taky: " + WEB + "#hra-" + hra;
    function potvrd(x) { var p = b.innerHTML; b.textContent = x; setTimeout(function () { b.innerHTML = p; }, 1800); }
    if (navigator.share && matchMedia("(pointer:coarse)").matches) navigator.share({ text: t }).catch(function () {});
    else if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { potvrd("Zkopírováno"); }, function () { potvrd("Nejde zkopírovat"); }); else potvrd("Nejde zkopírovat");
  }
  function slava() { var s = el("div", "slava"), b = ["#FFD166", "#7AD48A", "#6EC7FF", "#C49CFF", "#F5B3D0"]; for (var i = 0; i < 34; i++) { var x = el("i"); x.style.cssText = "left:" + Math.random() * 100 + "%;background:" + b[i % 5] + ";animation-delay:" + Math.random() * .5 + "s;--x:" + (Math.random() * 120 - 60) + "px;--r:" + (Math.random() * 900 - 450) + "deg"; s.append(x); } vn.append(s); setTimeout(function () { s.remove(); }, 3200); }
  function zpravy(r) { var z = el("div", "zprava"); z.setAttribute("role", "status"); r.append(z); return function (t, d) { z.className = "zprava " + (d || ""); z.textContent = t; if (t) anim(z, "vyskoc"); }; }
  function zivoty(n, m) { var s = "<span class=\"zivoty\">Životy"; for (var i = 0; i < m; i++) s += Ikona("srdce", i < n ? "je" : ""); return s + "</span>"; }

  // MARK: Čtveřice
  function ctverice(r, d) {
    var sk = D.ctverice.s, zb = michej([].concat.apply([], sk.map(function (s) { return s.slice(1); }))), vyb = [], hot = [], ziv = 4, zk = {}, stopa = [], kde = {}, bezi = false;
    sk.forEach(function (s, i) { s.slice(1).forEach(function (w) { kde[w] = i; }); });
    var h = el("div", "ct-hlava"), hs = el("div", "ct-hotove"), m = el("div", "ct-mrizka"); r.append(h, hs, m); var zpr = zpravy(r);
    var bM = pil("Zamíchat", false, function () { zb = michej(zb); kresli(); }), bZ = pil("Zrušit", false, function () { vyb = []; stav(); }), bO = pil("Odeslat", true, odesli); d.hidden = false; d.append(bM, bZ, bO);
    function hlava() { h.innerHTML = (D.ctverice.z ? '<span class="zakerna">Zákeřná</span>' : "<span></span>") + zivoty(ziv, 4); }
    function stav() { [].forEach.call(m.children, function (b) { var a = vyb.indexOf(b.textContent) >= 0; b.classList.toggle("vybrane", a); b.setAttribute("aria-pressed", a); }); bZ.disabled = !vyb.length; bO.disabled = vyb.length !== 4; }
    function kresli() { m.innerHTML = ""; zb.forEach(function (w, i) { var b = el("button", "ct-slovo", w); b.style.setProperty("--i", i); b.style.fontSize = w.length > 9 ? "10.5px" : w.length > 7 ? "12px" : ""; b.onclick = function () { if (bezi) return; var j = vyb.indexOf(w); if (j >= 0) vyb.splice(j, 1); else if (vyb.length < 4) vyb.push(w); zpr(""); stav(); }; m.append(b); }); stav(); }
    function skupina(g) { hs.append(el("div", "ct-skupina u" + hot.length, "<b>" + sk[g][0] + "</b><span>" + sk[g].slice(1).join(", ") + "</span>")); hot.push(g); }
    function odesli() {
      if (vyb.length !== 4 || bezi) return; var kl = vyb.slice().sort().join(); if (zk[kl]) return zpr("Tuhle čtveřici už máš vyzkoušenou."); zk[kl] = 1; stopa.push(vyb.map(function (w) { return ["🟥", "🟦", "🟪", "🟫"][kde[w]]; }).join(""));
      var po = [0, 0, 0, 0]; vyb.forEach(function (w) { po[kde[w]]++; }); var g = po.indexOf(4);
      if (g >= 0) {
        bezi = true; [].forEach.call(m.children, function (b) { var i = vyb.indexOf(b.textContent); if (i >= 0) { b.style.setProperty("--i", i); b.style.setProperty("--barva", "var(--u" + hot.length + ")"); b.classList.add("splyva"); } });
        pozdeji(function () { zb = zb.filter(function (w) { return vyb.indexOf(w) < 0; }); vyb = []; skupina(g); kresli(); bezi = false; zpr(["Výborně.", "Přesně tak.", "Krásně.", "Hotovo."][hot.length - 1], "dobre"); if (hot.length === 4) pozdeji(function () { fin(true); }, 700); }, 700);
      } else {
        ziv--; hlava(); [].forEach.call(m.children, function (b) { if (b.classList.contains("vybrane")) anim(b, "trese"); }); if (Math.max.apply(0, po) === 3) { var s = el("div", "skoro", "Skoro! Jedno slovo je jinde"); vn.append(s); setTimeout(function () { s.remove(); }, 2200); } zpr(Math.max.apply(0, po) === 3 ? "Jedno slovo chybí." : "Tohle skupina není.", "spatne");
        if (!ziv) pozdeji(function () { zb = []; vyb = []; m.innerHTML = ""; [0, 1, 2, 3].forEach(function (i) { if (hot.indexOf(i) < 0) skupina(i); }); fin(false); }, 700);
      }
    }
    function fin(v) { m.remove(); var ch = 4 - ziv; zpr(v ? ch ? "Vyřešeno s " + ch + " " + (ch === 1 ? "chybou" : "chybami") + "." : "Bez jediné chyby!" : "Došly ti životy. Tady je řešení.", v ? "dobre" : "spatne"); konec("ctverice", v, v ? "Vyřešeno" : "Tentokrát ne", "Intelektuál · Čtveřice\n" + stopa.join("\n"), true); }
    hlava(); kresli();
  }

  // MARK: Pětka
  var slovnik = null; function nactiSlovnik() { if (!slovnik) { slovnik = "nacita"; fetch("slovnik5.txt").then(function (o) { if (!o.ok) throw 0; return o.text(); }).then(function (t) { slovnik = new Set(t.split(/\s+/)); }).catch(function () { slovnik = null; }); } }
  function petka(r, d) {
    nactiSlovnik(); var od = D.petka, cil = norm(od), tipy = [], ted = "", bezi = false, st = {}, m = el("div", "p-mrizka"), kl = el("div", "klavesnice");
    for (var i = 0; i < 6; i++) { var rd = el("div", "p-radek"); for (var j = 0; j < 5; j++) rd.append(el("div", "p-pole")); m.append(rd); } r.append(m, el("p", "drobne-t", "Slovo může mít čárku. Psát ji nemusíš, Á je stejné jako A.")); var zpr = zpravy(r);
    ["QWERTZUIOP", "ASDFGHJKL", "+YXCVBNM-"].forEach(function (s) { var x = el("div"); s.split("").forEach(function (z) { var b = el("button", z === "+" || z === "-" ? "siroke" : "", z === "+" ? "OK" : z === "-" ? "⌫" : z); b.dataset.k = z === "+" ? "Enter" : z === "-" ? "Backspace" : z; if (z === "-") b.setAttribute("aria-label", "Smazat"); if (z === "+") b.setAttribute("aria-label", "Potvrdit"); b.onclick = function () { stisk(b.dataset.k); }; x.append(b); }); kl.append(x); }); d.hidden = false; d.append(kl);
    function pis() { for (var c = 0; c < 5; c++) { var p = m.children[tipy.length].children[c]; if (p.textContent !== (ted[c] || "")) { p.textContent = ted[c] || ""; p.classList.toggle("plne", !!ted[c]); } } }
    function chyba(t) { zpr(t, "spatne"); anim(m.children[tipy.length], "trese"); }
    function stisk(k) {
      if (bezi || tipy.length >= 6) return; if (k === "Backspace") { ted = ted.slice(0, -1); return pis(); }
      if (k !== "Enter") { k = norm(k); if (/^[A-Z]$/.test(k) && ted.length < 5) { ted += k; zpr(""); pis(); } return; }
      if (ted.length < 5) return chyba("Málo písmen."); if (slovnik instanceof Set && !slovnik.has(ted) && ted !== cil) return chyba("Tohle slovo ve slovníku není.");
      var v = ["x", "x", "x", "x", "x"], zb = {}, c, tip = ted, radek = m.children[tipy.length]; for (c = 0; c < 5; c++) if (tip[c] === cil[c]) v[c] = "g"; else zb[cil[c]] = (zb[cil[c]] || 0) + 1; for (c = 0; c < 5; c++) if (v[c] !== "g" && zb[tip[c]]) { v[c] = "y"; zb[tip[c]]--; }
      tipy.push(v.join("")); ted = ""; bezi = true;
      v.forEach(function (x, c) { radek.children[c].style.setProperty("--i", c); radek.children[c].classList.add("otoc"); pozdeji(function () { radek.children[c].classList.add(x); if (st[tip[c]] !== "g" && !(st[tip[c]] === "y" && x === "x")) st[tip[c]] = x; }, c * 230 + 170); });
      pozdeji(function () { bezi = false; kl.querySelectorAll("button").forEach(function (b) { var s = st[b.dataset.k]; if (s) { b.classList.remove("g", "y", "x"); b.classList.add(s); } }); var vy = tip === cil; if (!vy && tipy.length < 6) return; if (vy) radek.classList.add("vlna"); zpr(vy ? ["Génius!", "Skvělé!", "Výborně!", "Dobrá práce.", "Tak tak.", "Uf, na poslední chvíli!"][tipy.length - 1] + " Slovo: " + od : "Bylo to: " + od, vy ? "dobre" : "spatne"); klavesa = null;
        pozdeji(function () { konec("petka", vy, vy ? "Uhodnuto na " + tipy.length + ". pokus" : "Tentokrát ne", "Intelektuál · Pětka " + (vy ? tipy.length : "X") + "/6\n" + tipy.map(function (t) { return t.replace(/g/g, "🟩").replace(/y/g, "🟨").replace(/x/g, "⬜"); }).join("\n"), !vy); }, vy ? 900 : 400); }, 1400);
    }
    klavesa = stisk;
  }

  // MARK: Kopretina
  var HOD = [["Semínko", 0], ["Klíček", .02], ["Lísteček", .05], ["Poupátko", .08], ["Kvítek", .15], ["Kopretina", .2], ["Kytice", .4], ["Louka", .5], ["Zahradník", .7], ["Královna louky", 1]];
  function kopretina(r, d) {
    var K = D.kopretina, st = norm(K.s), ok = K.o.slice(), psat = "", naj = [], bon = [], mapa_ = {}, nav = {}, dosel = false; K.a.forEach(function (w) { mapa_[norm(w)] = w; }); K.n.forEach(function (w) { nav[norm(w)] = w; });
    var p = el("div", "k-postup"), v = el("div", "k-slovo"), kv = el("div", "k-kvet"), se = el("details", "panel k-seznam"); r.append(p, v); var zpr = zpravy(r); r.append(kv, se); d.hidden = false; d.append(pil("Smazat", false, function () { psat = psat.slice(0, -1); pis(); }), pil(Ikona("michat"), false, function () { ok = michej(ok); kvet(); }), pil("Zadat", true, zadej)); d.children[1].setAttribute("aria-label", "Zamíchat písmena");
    function bodu(w) { w = norm(w); return (w.length === 4 ? 1 : w.length) + (new Set(w).size === 7 ? 7 : 0); }
    function skore() { return naj.reduce(function (a, w) { return a + bodu(w); }, 0); }
    function hod() { var s = skore(), i = 0; HOD.forEach(function (h, j) { if (s >= Math.ceil(h[1] * K.c)) i = j; }); return i; }
    function stav() { var s = skore(), h = hod(), t = ""; for (var i = 0; i < 9; i++) t += "<i class=\"" + (i < h ? "za" : i === h ? "tu" : "") + '"></i>'; p.innerHTML = "<div><b>" + HOD[h][0] + "</b><span>" + body(s) + '</span></div><div class="stupne">' + t + "</div><small>" + (h < 9 ? "Do hodnosti " + HOD[h + 1][0] + " chybí " + body(Math.ceil(HOD[h + 1][1] * K.c) - s) : "Limit je splněný. Teď jdeš nad rámec.") + "</small>"; se.innerHTML = "<summary>Nalezená slova: " + naj.length + "</summary><p>" + (naj.concat(bon).join(" · ") || "Zatím nic. Začni třeba krátkými slovy se zvýrazněným písmenem.") + "</p>"; }
    function pis() { v.innerHTML = psat ? psat.split("").map(function (z) { return "<span" + (z === st ? ' class="s"' : "") + ">" + z + "</span>"; }).join("") : "<small>Piš nebo klepej na písmena</small>"; }
    function kvet() { kv.innerHTML = ""; ok.forEach(function (z, i) { var b = el("button", "k-listek", "<i></i><b>" + z + "</b>"), a = (i * 60 - 90) * Math.PI / 180; b.style.cssText = "--x:" + 81 * Math.cos(a) + "px;--y:" + 81 * Math.sin(a) + "px;--u:" + i * 60 + "deg;--i:" + i; b.setAttribute("aria-label", "Písmeno " + z); b.onclick = function () { klep(z); }; kv.append(b); }); var s = el("button", "k-stred", K.s); s.setAttribute("aria-label", "Střed květu, písmeno " + K.s); s.onclick = function () { klep(st); }; kv.append(s); }
    function klep(z) { if (psat.length < 16) { psat += norm(z); zpr(""); pis(); } }
    function zadej() {
      var w = psat; psat = ""; if (!w) return; function ch(t) { zpr(t, "spatne"); anim(v, "trese"); } pis(); if (w.length < 4) return ch("Příliš krátké, aspoň 4 písmena."); if (w.indexOf(st) < 0) return ch("Chybí prostřední písmeno " + K.s + ".");
      if (naj.concat(bon).some(function (x) { return norm(x) === w; })) return ch("Tohle slovo už máš.");
      if (mapa_[w]) { naj.push(mapa_[w]); var b = bodu(w), pan = new Set(w).size === 7; zpr(pan ? "Pangram! " + mapa_[w] + " +" + b : ["Dobře!", "Pěkně!", "Výborně!", "Bravo!"][Math.min(3, w.length - 4)] + " +" + b, "dobre"); if (pan) slava(); stav(); if (!dosel && hod() >= 5) { dosel = true; hotovo.kopretina = 1; uloz(); slava(); var k = el("div", "panel vysledek", "<h4>Máš Kopretinu!</h4><p>Den je splněný. Můžeš sbírat dál, nebo si zahrát dnešní květ v aplikaci.</p>"), a = el("a", "pilulka hlavni", Ikona("obchod") + "Stáhnout zdarma"); a.href = STORE; var rr = el("div", "radek-t"); rr.append(pil(Ikona("sdilet") + "Sdílet", false, function () { sdilej("Intelektuál · Kopretina\n🌼 " + HOD[hod()][0] + ", " + body(skore()), this); }), pil("Další hra", false, domu)); k.append(a, rr); r.append(k); } }
      else if (nav[w]) { bon.push(nav[w]); zpr(nav[w] + " existuje, ale dnes ho nesbíráme.", ""); stav(); } else ch("Tohle slovo ve slovníku nemám.");
    }
    klavesa = function (k) { if (k === "Enter") zadej(); else if (k === "Backspace") { psat = psat.slice(0, -1); pis(); } else { k = norm(k); if (k === st || ok.map(norm).indexOf(k) >= 0) klep(k); } }; stav(); pis(); kvet();
  }

  // MARK: Odhad dne
  function odhad(r) {
    var Q = D.odhad, kolo = 0, bd = [], p = el("div", "o-body"), t = el("div"); r.append(p, t);
    function soucet() { return bd.reduce(function (a, b) { return a + b; }, 0); }
    function hlava() { p.innerHTML = [0, 1, 2].map(function (i) { return '<i class="' + (bd[i] == null ? "" : bd[i] >= 80 ? "z" : bd[i] >= 40 ? "l" : "n") + '">' + (bd[i] != null ? bd[i] : i === kolo ? i + 1 + "." : "·") + "</i>"; }).join("") + "<b>" + soucet() + " b.</b>"; }
    function fmt(v, q) { return q[3] ? String(v) : cislo(v) + (q[2] ? " " + q[2] : ""); }
    function otazka() {
      var q = Q[kolo], psat = ""; hlava(); t.innerHTML = '<p class="o-otazka">' + q[0] + "</p>"; var di = el("div", "panel o-displej"), ks = el("div", "o-klavesy"), ti = pil("Tipnout", true, tip); ti.classList.add("sirsi");
      function pis() { di.innerHTML = (psat ? "<b>" + (q[3] ? psat : psat.replace(/^\d+/, function (x) { return x.replace(/\B(?=(\d{3})+$)/g, "\u00a0"); })) + "</b>" : "<b class=\"nic\">" + (q[3] ? "rok" : "tvůj odhad") + "</b>") + (q[2] ? "<span>" + q[2] + "</span>" : ""); ti.disabled = !(parseFloat(psat.replace(",", ".")) > 0); }
      function st(k) { if (k === "Enter") return tip(); if (k === "Backspace") psat = psat.slice(0, -1); else if (k === "," || k === ".") { if (!q[3] && psat.indexOf(",") < 0) psat = (psat || "0") + ","; } else if (/^\d$/.test(k)) { if (psat.indexOf(",") >= 0 ? psat.split(",")[1].length < 2 : psat.length < (q[3] ? 4 : 12)) psat = psat === "0" ? k : psat + k; } pis(); }
      "123456789,0<".split("").forEach(function (k) { var b = el("button", "panel", k === "<" ? "⌫" : k); if (k === "<") b.setAttribute("aria-label", "Smazat"); if (k === "," && q[3]) b.style.visibility = "hidden"; b.onclick = function () { st(k === "<" ? "Backspace" : k); }; ks.append(b); }); t.append(di, ks, ti); klavesa = st; pis();
      function tip() {
        var v = parseFloat(psat.replace(",", ".")); if (!(v > 0)) return; klavesa = function (k) { if (k === "Enter") dal(); }; var b = q[3] ? Math.max(0, 100 - Math.round(Math.abs(v - q[1])) * 2) : Math.max(0, Math.round(100 * (1 - Math.abs(Math.log(v / q[1])) / Math.LN2))); bd.push(b); hlava();
        var c = el("div", "panel o-vysledek", '<div class="dv"><span><small>TVŮJ ODHAD</small><b>' + fmt(v, q) + "</b></span><span><small>SPRÁVNĚ</small><b class=\"dobre\">" + fmt(q[1], q) + '</b></span></div><div class="dv"><b>' + (b >= 100 ? "Přesně!" : b >= 95 ? "Skoro přesně!" : b >= 80 ? "Výborný odhad." : b >= 50 ? "Docela blízko." : b ? "Trochu vedle." : "Tohle bylo daleko.") + '</b><b class="velke">+' + b + " b.</b></div>" + (q[4] ? '<div class="zajimavost">' + Ikona("zarovka") + "<p><small>VĚDĚL JSI, ŽE…</small>" + q[4] + "</p></div>" : "")), n = pil(kolo < 2 ? "Další otázka" : "Výsledek", true, dal); n.classList.add("sirsi"); c.append(n); di.remove(); ks.remove(); ti.remove(); t.append(c);
      }
      function dal() { if (kolo < 2) { kolo++; otazka(); } else { klavesa = null; t.innerHTML = '<div class="panel prehled">' + Q.map(function (q, i) { return "<div><span>" + q[0] + "<small>správně " + fmt(q[1], q) + "</small></span><b>+" + bd[i] + "</b></div>"; }).join("") + "</div>"; konec("odhad", soucet() >= 150, soucet() + " z 300 bodů", "Intelektuál · Odhad dne\n" + bd.map(function (b) { return b >= 80 ? "🟩" : b >= 40 ? "🟨" : "⬜"; }).join("") + " " + soucet() + "/300", true); } }
    }
    otazka();
  }

  // MARK: Víc nebo míň
  function vicmin(r) {
    var V = D.vicmin, poz = 0, ser = 0, chyb = 0, bezi = false, p = michej(V.p), rada = [p.shift()];
    function rozdil(a, b) { return V.y ? Math.abs(a - b) / 50 : a > 0 && b > 0 ? Math.abs(Math.log(a / b)) : Math.abs(a - b); }
    while (p.length) { var ted = rada[rada.length - 1][1], ch = Math.max(.12, (V.y ? 3 : 2.6) * Math.pow(.8, rada.length - 1)), kand = p.filter(function (x) { return x[1] !== ted; }); if (!kand.length) break; kand.sort(function (a, b) { return Math.abs(rozdil(a[1], ted) - ch) - Math.abs(rozdil(b[1], ted) - ch); }); var vy = kand[Math.floor(Math.random() * Math.min(2, kand.length))]; rada.push(vy); p.splice(p.indexOf(vy), 1); }
    function f(x) { return V.y ? String(x[1]) : cislo(x[1]) + " " + V.u; }
    r.append(el("div", "v-hlava", "<small>DNESKA HRAJEŠ</small><b>" + V.n.toUpperCase() + "</b><p>" + V.q + "</p>")); var k = el("div", "v-karty"), s = el("div", "v-serie"), o = el("p", "v-otazka"), t = el("div", "v-tlacitka"), a = pil(Ikona("nahoru") + V.v, true, function () { tip(true); }), b = pil(Ikona("dolu") + V.m, true, function () { tip(false); }); t.append(a, b); r.append(k, s, o, t);
    function kresli() { var L = rada[poz], P = rada[poz + 1]; k.innerHTML = '<div class="panel v-karta"><small>ZNÁMÁ HODNOTA</small><b>' + L[0] + "</b><span>" + f(L) + '</span></div><div class="v-otoc"><div class="panel v-karta hada"><small>' + (V.v + ", nebo " + V.m).toUpperCase() + "?</small><b>" + P[0] + '</b><span class="q">?</span></div><div class="panel v-karta zada"><small>' + (V.v + ", nebo " + V.m).toUpperCase() + "?</small><b>" + P[0] + "</b><span>" + f(P) + "</span></div></div><i>" + Ikona("dal") + "</i>"; anim(k, "prijezd"); o.innerHTML = chyb ? '<em class="posledni">' + Ikona("srdce") + "POSLEDNÍ POKUS</em>" : "Je <b>" + P[0] + "</b> oproti <b>" + L[0] + "</b>…"; stav(); }
    function stav() { s.innerHTML = "<span>Série <b>" + ser + "</b></span>" + zivoty(2 - chyb, 2); a.disabled = b.disabled = bezi; }
    function tip(vic) { if (bezi) return; bezi = true; var L = rada[poz][1], P = rada[poz + 1][1], ok = vic ? P > L : P < L, x = k.querySelector(".v-otoc"); x.classList.add("otocene", ok ? "ano" : "ne"); if (ok) ser++; else chyb++; stav(); pozdeji(function () { bezi = false; if (chyb >= 2) return fin(); poz++; if (poz + 1 >= rada.length) return fin(); kresli(); }, ok ? 1100 : 1500); }
    function fin() { klavesa = null; o.remove(); t.remove(); konec("vicmin", ser > 0, poz + 1 >= rada.length ? "Celý balíček je tvůj!" : "Série: " + ser + " " + pl(ser, "správná odpověď", "správné odpovědi", "správných odpovědí"), "Intelektuál · Víc nebo míň (" + V.n + ")\nSérie " + ser + " 🔥", true); }
    klavesa = function (z) { if (z === "ArrowUp") tip(true); if (z === "ArrowDown") tip(false); }; kresli();
  }

  // MARK: Vlákna
  function vlakna(r, d) {
    var V = D.vlakna, pis = V.r.join("").split(""), naj = [], mimo = [], vyb = [], tah = null, nap = null, uz = 0, W = 330, P = W / 6, h = el("div", "l-tema"), g = el("div", "panel l-mrizka"), NS = "http://www.w3.org/2000/svg", svg = document.createElementNS(NS, "svg"); svg.setAttribute("viewBox", "0 0 " + W + " " + P * 8); g.append(svg);
    pis.forEach(function (z, i) { var e = el("span", "", z); e.style.cssText = "left:" + (i % 6 + .5) * P + "px;top:" + (Math.floor(i / 6) + .5) * P + "px;--i:" + (Math.floor(i / 6) + i % 6); g.append(e); }); r.append(h, g); var zpr = zpravy(r), bN = pil(Ikona("zarovka") + "Nápověda", false, napoveda), bZ = pil("Zrušit výběr", false, function () { vyb = []; kresli(); }); d.hidden = false; d.append(bN, bZ);
    function maj(c) { for (var i = 0; i < naj.length; i++) if (V.w[naj[i]][1].indexOf(c) >= 0) return naj[i]; return -1; }
    function sous(a, b) { return a !== b && Math.abs(Math.floor(a / 6) - Math.floor(b / 6)) <= 1 && Math.abs(a % 6 - b % 6) <= 1; }
    function cara(c, b) { var e = document.createElementNS(NS, "polyline"); e.setAttribute("points", c.map(function (i) { return (i % 6 + .5) * P + "," + (Math.floor(i / 6) + .5) * P; }).join(" ")); e.setAttribute("class", b); svg.append(e); }
    function kresli() { svg.innerHTML = ""; naj.forEach(function (i) { cara(V.w[i][1], i ? "nit" : "nit hl"); }); if (vyb.length > 1) cara(vyb, "nit vy"); [].forEach.call(g.querySelectorAll("span"), function (e, i) { var m = maj(i); e.className = m === 0 ? "hl" : m > 0 ? "ma" : vyb.indexOf(i) >= 0 ? "vy" : nap != null && V.w[nap][1].indexOf(i) >= 0 ? "na" : ""; }); h.innerHTML = "<div><small>TÉMA DNE</small><b>" + V.t + "</b></div><div><b>" + naj.length + "/" + V.w.length + "</b><small>mimo téma " + mimo.length + "</small></div>"; bZ.disabled = !vyb.length; bN.disabled = nap != null; }
    function bod(e) { var b = g.getBoundingClientRect(), m = b.width / g.offsetWidth, x = ((e.clientX - b.left) / m - g.clientLeft - svg.offsetLeftX) / P, y = ((e.clientY - b.top) / m - g.clientTop - 6) / P, c = Math.floor(x), q = Math.floor(y); if (c < 0 || c > 5 || q < 0 || q > 7) return -1; if (Math.hypot(x - c - .5, y - q - .5) > (tah && tah.tahne ? .43 : .5)) return -1; return q * 6 + c; } svg.offsetLeftX = 6;
    g.addEventListener("pointerdown", function (e) { var c = bod(e); if (c < 0 || maj(c) >= 0 || naj.length === V.w.length) return; e.preventDefault(); try { g.setPointerCapture(e.pointerId); } catch (x) {} var l = vyb[vyb.length - 1]; if (vyb.length && (vyb.indexOf(c) >= 0 || sous(l, c))) tah = { c: c, novy: false }; else { vyb = [c]; tah = { c: c, novy: true }; zpr(""); } kresli(); });
    g.addEventListener("pointermove", function (e) { if (!tah) return; var c = bod(e); if (c < 0) return; if (!tah.tahne) { if (c === tah.c) return; tah.tahne = true; if (!tah.novy) vyb = [tah.c]; } var l = vyb[vyb.length - 1]; if (c === l || maj(c) >= 0) return; if (vyb.length > 1 && c === vyb[vyb.length - 2]) vyb.pop(); else if (sous(l, c) && vyb.indexOf(c) < 0) vyb.push(c); else return; kresli(); });
    g.addEventListener("pointerup", function () { if (!tah) return; var t = tah; tah = null; if (t.tahne) { if (vyb.length > 1) odesli(); return; } if (t.novy) return; var i = vyb.indexOf(t.c); if (t.c === vyb[vyb.length - 1]) return odesli(); if (i >= 0) vyb = vyb.slice(0, i + 1); else vyb.push(t.c); kresli(); }); g.addEventListener("pointercancel", function () { tah = null; vyb = []; kresli(); });
    function odesli() {
      var c = vyb, w = c.map(function (i) { return pis[i]; }).join(""), ob = w.split("").reverse().join(""); vyb = []; function ch(t) { zpr(t, "spatne"); anim(g, "trese"); kresli(); } if (c.length < 4) return ch("Slovo musí mít aspoň 4 písmena."); var kl = c.join(), kr = c.slice().reverse().join(), n = -1; V.w.forEach(function (x, i) { if (naj.indexOf(i) < 0 && (x[1].join() === kl || x[1].join() === kr || x[0] === w || x[0] === ob)) n = i; });
      if (n >= 0) { naj.push(n); if (nap === n) nap = null; zpr(n ? "Ano: " + V.w[n][0] : "Modrá nit! Téma je " + V.w[0][0] + ".", "dobre"); kresli(); if (naj.length === V.w.length) { zpr("Všechna vlákna nalezena!", "dobre"); pozdeji(function () { konec("vlakna", true, "Vyřešeno", "Intelektuál · Vlákna: " + V.t + "\n" + naj.map(function (i) { return i ? "🟢" : "🔵"; }).join("") + (uz ? " 💡" + uz : ""), true); }, 700); } return; }
      if (V.n.indexOf(w) >= 0) { if (mimo.indexOf(w) >= 0) return ch(w + " už máš."); mimo.push(w); zpr(w + " je slovo, ale ne z tématu."); return kresli(); } ch(w + " není ve slovníku.");
    }
    function napoveda() { var z = V.w.map(function (_, i) { return i; }).filter(function (i) { return naj.indexOf(i) < 0; }); nap = z.filter(function (i) { return i; })[0]; if (nap == null) nap = z[0]; uz++; zpr("Písmena jednoho slova jsou zvýrazněná."); kresli(); }
    kresli();
  }

  // MARK: Kde leží?
  function mapa(r, d) {
    var M = D.mapa, kolo = 0, b = null, bd = [], tipy = [], KX = Math.cos(49.8 * Math.PI / 180), W = 350, SI = 6.85 * KX, VY = 2.57, H = W * VY / SI, kr = ["krajské město", "okresní město", "menší město"];
    function xy(la, lo) { return [(lo - 12.05) * KX / SI * W, (51.09 - la) / VY * H]; } function km(a, o, c, e) { var R = Math.PI / 180, x = Math.pow(Math.sin((c - a) * R / 2), 2) + Math.cos(a * R) * Math.cos(c * R) * Math.pow(Math.sin((e - o) * R / 2), 2); return 12742 * Math.asin(Math.min(1, Math.sqrt(x))); }
    var c = el("div", "panel m-mesto"), m = el("div", "m-mapa"), t = el("div", "m-body"); r.append(c, m, t); d.hidden = false; var bt = pil("Tady to je", true, potvrd); d.append(bt);
    var obrys = '<path class="cesko" d="M' + UKAZKY.obrys.map(function (p) { return xy(p[1], p[0]).map(function (v) { return v.toFixed(1); }).join(" "); }).join("L") + 'Z"/>';
    function cil(i) { var a = tipy[i], z = xy(M[i][2], M[i][3]); return '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + z[0] + '" y2="' + z[1] + '"/><circle class="tip" cx="' + a[0] + '" cy="' + a[1] + '" r="6"/><circle class="cil" cx="' + z[0] + '" cy="' + z[1] + '" r="8"/><text x="' + Math.max(40, Math.min(W - 40, z[0])) + '" y="' + (z[1] - 14) + '">' + M[i][0] + "</text>"; }
    function kresli(konecny) {
      var od = tipy.length > kolo, s = obrys; if (konecny) M.forEach(function (_, i) { s += cil(i); }); else if (od) s += cil(kolo); else if (b) s += '<g class="spendlik" transform="translate(' + b[0] + " " + b[1] + ')"><path d="M0 0C-4-9-13-15-13-25a13 13 0 0 1 26 0C13-15 4-9 0 0Z"/><circle cy="-25" r="5"/></g>'; m.innerHTML = '<svg viewBox="0 -12 ' + W + " " + (H + 18) + '">' + s + "</svg>";
      if (!konecny) c.innerHTML = "<small>" + (kolo + 1 + ". z 5 · " + kr[M[kolo][1] - 1]).toUpperCase() + "</small><b>" + M[kolo][0] + "</b><span class=\"" + (od ? bd[kolo] >= 70 ? "dobre" : bd[kolo] >= 30 ? "" : "spatne" : "nic") + '">' + (od ? "Vedle o " + tipy[kolo][2] + " km · +" + body(bd[kolo]) : b ? "Špendlík můžeš přetáhnout, pak potvrď" : "Klepni do mapy") + "</span>";
      t.innerHTML = [0, 1, 2, 3, 4].map(function (i) { return '<i class="' + (bd[i] == null ? "" : bd[i] >= 70 ? "z" : bd[i] >= 30 ? "l" : "n") + '">' + (bd[i] == null ? "·" : bd[i]) + "</i>"; }).join("") + "<b>" + bd.reduce(function (a, x) { return a + x; }, 0) + " b.</b>"; bt.textContent = od ? kolo < 4 ? "Další město" : "Výsledek" : "Tady to je"; bt.disabled = !od && !b;
    }
    var drzi = false; function kam(e) { var q = m.getBoundingClientRect(), k = W / q.width; b = [Math.max(0, Math.min(W, (e.clientX - q.left) * k)), Math.max(0, Math.min(H, (e.clientY - q.top) * k - 12))]; kresli(); }
    m.addEventListener("pointerdown", function (e) { if (tipy.length > kolo || tipy.length > 4) return; e.preventDefault(); drzi = true; try { m.setPointerCapture(e.pointerId); } catch (x) {} kam(e); }); m.addEventListener("pointermove", function (e) { if (drzi) kam(e); }); m.addEventListener("pointerup", function () { drzi = false; }); m.addEventListener("pointercancel", function () { drzi = false; });
    function potvrd() {
      if (tipy.length > kolo) { if (kolo < 4) { kolo++; b = null; return kresli(); } c.remove(); kresli(true); var s = bd.reduce(function (a, x) { return a + x; }, 0); return konec("mapa", s >= 250, s + " z 500 bodů", "Intelektuál · Kde leží?\n📍 " + bd.map(function (x) { return x >= 70 ? "🟩" : x >= 30 ? "🟨" : "⬜"; }).join("") + " " + s + "/500", true); }
      var la = 51.09 - b[1] / H * VY, lo = 12.05 + b[0] / W * SI / KX, v = km(la, lo, M[kolo][2], M[kolo][3]); bd.push(v <= 10 ? 100 : Math.round(Math.pow(Math.max(0, 1 - (v - 10) / 140), 1.3) * 100)); tipy.push([b[0], b[1], Math.round(v)]); kresli();
    }
    klavesa = function (k) { if (k === "Enter" && !bt.disabled) potvrd(); }; kresli();
  }

  // MARK: Klávesnice počítače a odkazy ze stránky
  document.addEventListener("keydown", function (e) {
    if (!klavesa || e.metaKey || e.ctrlKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(e.target.tagName)) return; var r = tel.getBoundingClientRect(); if (r.bottom < 120 || r.top > innerHeight - 120) return;
    if ((e.key === "Enter" || e.key === " ") && e.target.closest && e.target.closest("a,button,summary") && !tel.contains(e.target)) return;
    if (e.key === "Enter" || e.key === "Backspace" || /^Arrow(Up|Down)$/.test(e.key) && hra === "vicmin") { e.preventDefault(); klavesa(e.key); } else if (e.key.length === 1 && e.key !== " ") klavesa(e.key);
  });
  document.addEventListener("click", function (e) { var b = e.target.closest("[data-hraj]"); if (b) { e.preventDefault(); karta = 0; otevri(b.dataset.hraj, true); } });
  function zHashe() { var m = /^#hra-([a-z]+)$/.exec(location.hash); if (m && NAPOVEDA[m[1]]) otevri(m[1], true); }
  addEventListener("hashchange", zHashe); domu(); zHashe();
})();
