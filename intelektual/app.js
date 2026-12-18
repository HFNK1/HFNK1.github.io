// MARK: Intelektuál · web
(function () {
  "use strict";
  var klid = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // MARK: Menu na mobilu
  var tlacitko = document.querySelector(".menu-tlacitko");
  var menu = document.getElementById("menu");
  if (tlacitko && menu) {
    tlacitko.addEventListener("click", function () {
      var otevrit = !menu.classList.contains("otevrene");
      menu.classList.toggle("otevrene", otevrit);
      tlacitko.setAttribute("aria-expanded", otevrit ? "true" : "false");
    });
    menu.addEventListener("click", function (e) {
      if (e.target.tagName === "A") { menu.classList.remove("otevrene"); tlacitko.setAttribute("aria-expanded", "false"); }
    });
  }

  // MARK: Odpočet do nových hádanek a datum
  var odpocet = document.querySelector("[data-odpocet]");
  function dvojice(n) { return (n < 10 ? "0" : "") + n; }
  function tik() {
    if (!odpocet) return;
    var ted = new Date();
    var pulnoc = new Date(ted.getFullYear(), ted.getMonth(), ted.getDate() + 1);
    var s = Math.max(0, Math.floor((pulnoc - ted) / 1000));
    odpocet.textContent = dvojice(Math.floor(s / 3600)) + ":" + dvojice(Math.floor(s % 3600 / 60)) + ":" + dvojice(s % 60);
  }
  tik(); setInterval(tik, 1000);
  var datum = document.querySelector("[data-datum]");
  if (datum) {
    try { datum.textContent = new Date().toLocaleDateString("cs-CZ", { weekday: "long", day: "numeric", month: "long" }); } catch (e) {}
  }

  // MARK: Domovská obrazovka v telefonu
  var karty = Array.prototype.slice.call(document.querySelectorAll(".o-karta"));
  var postup = document.querySelector("[data-postup]");
  var pruh = document.querySelector("[data-pruh]");
  var poradi = [1, 0, 2, 4, 3, 6, 5];
  var krok = 0;
  function ukaz(n) {
    karty.forEach(function (k) { k.classList.remove("hotovo"); });
    for (var i = 0; i < n; i++) { if (karty[poradi[i]]) karty[poradi[i]].classList.add("hotovo"); }
    if (postup) postup.textContent = n === 7 ? "Vše hotovo!" : n + " ze 7";
    if (pruh) pruh.style.width = (n / 7 * 100) + "%";
  }
  if (karty.length) {
    if (klid) { ukaz(3); }
    else {
      ukaz(0);
      setInterval(function () { krok = krok >= 8 ? 0 : krok + 1; ukaz(Math.min(krok, 7)); }, 1400);
    }
  }

  // MARK: Vynořování při posunu
  var prvky = document.querySelectorAll(".vynorit");
  if ("IntersectionObserver" in window && !klid) {
    var pozorovatel = new IntersectionObserver(function (zaznamy) {
      zaznamy.forEach(function (z) { if (z.isIntersecting) { z.target.classList.add("videt"); pozorovatel.unobserve(z.target); } });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    prvky.forEach(function (p) { pozorovatel.observe(p); });
  } else {
    prvky.forEach(function (p) { p.classList.add("videt"); });
  }

  // MARK: Ukázka Pětky
  var hra = document.querySelector("[data-petka]");
  if (!hra) return;
  var SLOVA = ["SLOVO", "KNIHA", "MOZEK", "HLAVA", "ŠACHY", "RÁDIO", "KÁMEN", "MĚSTO", "LÉKAŘ", "VČELA", "OBLAK", "TÝDEN", "VIDLE", "PÍSEŇ", "ZÁMEK"];
  var den = Math.floor((Date.now() - new Date(2026, 10, 28).getTime()) / 864e5);
  var index = ((den % SLOVA.length) + SLOVA.length) % SLOVA.length;
  var cil, cilN, radek, sloupec, konec, stavy;
  var mrizka = hra.querySelector(".p-mrizka");
  var zprava = hra.querySelector(".p-zprava");
  var klavesnice = hra.querySelector(".klavesnice");
  var znovu = hra.querySelector(".p-znovu");
  var tabulka = { "Á": "A", "Č": "C", "Ď": "D", "É": "E", "Ě": "E", "Í": "I", "Ň": "N", "Ó": "O", "Ř": "R", "Š": "S", "Ť": "T", "Ú": "U", "Ů": "U", "Ý": "Y", "Ž": "Z" };
  function norm(s) { return s.toUpperCase().split("").map(function (c) { return tabulka[c] || c; }).join(""); }

  var RADY = ["QWERTZUIOP", "ASDFGHJKL", "YXCVBNM"];
  RADY.forEach(function (r, i) {
    var d = document.createElement("div");
    if (i === 2) d.appendChild(klavesa("Enter", "OK", true));
    r.split("").forEach(function (c) { d.appendChild(klavesa(c, c)); });
    if (i === 2) d.appendChild(klavesa("Backspace", "⌫", true));
    klavesnice.appendChild(d);
  });
  function klavesa(kod, text, siroke) {
    var b = document.createElement("button");
    b.type = "button"; b.textContent = text; b.dataset.k = kod;
    if (siroke) b.className = "siroke";
    if (kod === "Backspace") b.setAttribute("aria-label", "Smazat");
    if (kod === "Enter") b.setAttribute("aria-label", "Potvrdit");
    b.addEventListener("click", function () { stisk(kod); });
    return b;
  }

  function start() {
    cil = SLOVA[index % SLOVA.length]; cilN = norm(cil);
    radek = 0; sloupec = 0; konec = false; stavy = {};
    mrizka.innerHTML = "";
    for (var r = 0; r < 6; r++) {
      var rd = document.createElement("div"); rd.className = "p-radek";
      for (var c = 0; c < 5; c++) { var p = document.createElement("div"); p.className = "p-pole"; rd.appendChild(p); }
      mrizka.appendChild(rd);
    }
    klavesnice.querySelectorAll("button").forEach(function (b) { b.classList.remove("g", "y", "x"); });
    zprava.textContent = "Napiš první slovo.";
    znovu.style.display = "none";
  }

  function pole(r, c) { return mrizka.children[r].children[c]; }

  function stisk(k) {
    if (konec) return;
    if (k === "Enter") return potvrdit();
    if (k === "Backspace") {
      if (sloupec > 0) { sloupec--; var p = pole(radek, sloupec); p.textContent = ""; p.classList.remove("plne"); }
      return;
    }
    var c = norm(k);
    if (!/^[A-Z]$/.test(c) || sloupec >= 5) return;
    var q = pole(radek, sloupec); q.textContent = c; q.classList.add("plne"); sloupec++;
  }

  function potvrdit() {
    if (sloupec < 5) {
      zprava.textContent = "Slovo musí mít pět písmen.";
      var rd = mrizka.children[radek]; rd.classList.remove("trhnuti"); void rd.offsetWidth; rd.classList.add("trhnuti");
      return;
    }
    var tip = ""; for (var c = 0; c < 5; c++) tip += pole(radek, c).textContent;
    var vysledek = ["x", "x", "x", "x", "x"], zbyva = {};
    for (c = 0; c < 5; c++) { if (tip[c] === cilN[c]) vysledek[c] = "g"; else zbyva[cilN[c]] = (zbyva[cilN[c]] || 0) + 1; }
    for (c = 0; c < 5; c++) { if (vysledek[c] !== "g" && zbyva[tip[c]]) { vysledek[c] = "y"; zbyva[tip[c]]--; } }
    var poradiBarev = { x: 0, y: 1, g: 2 };
    for (c = 0; c < 5; c++) {
      var p = pole(radek, c); p.style.setProperty("--i", c); p.classList.add(vysledek[c]);
      var pis = tip[c];
      if (!stavy[pis] || poradiBarev[vysledek[c]] > poradiBarev[stavy[pis]]) stavy[pis] = vysledek[c];
    }
    setTimeout(function () {
      klavesnice.querySelectorAll("button").forEach(function (b) {
        var s = stavy[b.dataset.k]; if (s) { b.classList.remove("g", "y", "x"); b.classList.add(s); }
      });
    }, 650);
    var vyhra = tip === cilN;
    radek++; sloupec = 0;
    if (vyhra) {
      konec = true;
      var chvala = ["Génius!", "Skvělé!", "Výborně!", "Pěkně!", "Uf, to bylo těsné!", "Na poslední chvíli!"][radek - 1];
      setTimeout(function () { zprava.textContent = chvala + " Slovo bylo " + cil + "."; znovu.style.display = "block"; }, 700);
    } else if (radek >= 6) {
      konec = true;
      setTimeout(function () { zprava.textContent = "Hledané slovo bylo " + cil + ". Zítra nová šance!"; znovu.style.display = "block"; }, 700);
    } else {
      zprava.textContent = ["Dobrý začátek.", "Přituhuje.", "Už se to rýsuje.", "Ještě dva pokusy.", "Poslední pokus!"][radek - 1];
    }
  }

  znovu.addEventListener("click", function () { index++; start(); });
  document.addEventListener("keydown", function (e) {
    if (e.metaKey || e.ctrlKey || e.altKey) return;
    var r = hra.getBoundingClientRect();
    if (r.bottom < 0 || r.top > window.innerHeight) return;
    if (e.target && /INPUT|TEXTAREA/.test(e.target.tagName)) return;
    if (e.key === "Enter" || e.key === "Backspace") { e.preventDefault(); stisk(e.key); }
    else if (e.key.length === 1) stisk(e.key);
  });
  start();
})();
