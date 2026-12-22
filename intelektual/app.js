/* Intelektuál · web: menu, odpočet, louka, ukázky scén. */
(function () {
  "use strict";
  var klid = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function $(s) { return document.querySelector(s); }
  function vse(s) { return Array.prototype.slice.call(document.querySelectorAll(s)); }

  // MARK: Menu
  var tl = $(".menu-tlacitko"), menu = $("#menu");
  if (tl && menu) {
    tl.addEventListener("click", function () { tl.setAttribute("aria-expanded", menu.classList.toggle("otevrene")); });
    menu.addEventListener("click", function (e) { if (e.target.tagName === "A") { menu.classList.remove("otevrene"); tl.setAttribute("aria-expanded", "false"); } });
  }

  // MARK: Odpočet do půlnoci
  var od = vse("[data-odpocet]");
  function tik() { var n = new Date(), s = Math.max(0, Math.floor((new Date(n.getFullYear(), n.getMonth(), n.getDate() + 1) - n) / 1000)); function d(x) { return (x < 10 ? "0" : "") + x; } od.forEach(function (e) { e.textContent = d(Math.floor(s / 3600)) + ":" + d(Math.floor(s % 3600 / 60)) + ":" + d(s % 60); }); }
  if (od.length) { tik(); setInterval(tik, 1000); }

  // Vánoční štítek jen 22.–24. 12.
  var vn = $("[data-vanoce]"), dn = new Date(); if (vn && dn.getMonth() === 11 && dn.getDate() >= 22 && dn.getDate() <= 24) { vn.hidden = false; if (dn.getDate() === 24) vn.querySelector("span").textContent = "Vánoční level je dnes v aplikaci"; }

  if (!window.Scena) return;

  // MARK: Louka v úvodu, klepnutím vyroste kopretina
  var lo = $("[data-louka]"), hr = $(".hrdina");
  if (lo) { var sc = Scena.spust(lo, function () { return "louka"; }); hr.addEventListener("click", function (e) { if (e.target.closest("a,button,[data-telefon],h1,p")) return; var r = lo.getBoundingClientRect(), y = r.bottom - e.clientY; if (y < (r.width < 700 ? 120 : 190)) { Scena.zasad((e.clientX - r.left) / r.width, y); sc.kresli(); } }); }
  vse("[data-scena]").forEach(function (p) {
    var s = Scena.spust(p, function () { return p.dataset.scena; }, { zoom: +p.dataset.zoom || .7, stoji: p.hasAttribute("data-stoji") }), k = p.closest("button");
    if (k && p.hasAttribute("data-stoji")) ["mouseenter", "focus"].forEach(function (u) { k.addEventListener(u, function () { s.hraj(true); }); }), ["mouseleave", "blur"].forEach(function (u) { k.addEventListener(u, function () { s.hraj(false); }); });
  });

})();
