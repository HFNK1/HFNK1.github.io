/* Živé scény Intelektuálu, přepsané z aplikace (LiveScenes.swift). */
(function () {
  "use strict";
  var PI = Math.PI, sin = Math.sin, cos = Math.cos, abs = Math.abs;
  var klid = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  function nahoda(s) { return function () { s = (s * 1664525 + 1013904223) >>> 0; return (s >>> 8) / 16777216; }; }
  function kruh(c, x, y, r, f) { c.beginPath(); c.arc(x, y, Math.max(0, r), 0, 2 * PI); c.fillStyle = f; c.fill(); }
  function elipsa(c, x, y, w, h, f) { c.beginPath(); c.ellipse(x + w / 2, y + h / 2, w / 2, h / 2, 0, 0, 2 * PI); if (f) { c.fillStyle = f; c.fill(); } }
  function obdelnik(c, x, y, w, h, r, f) { c.beginPath(); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); c.fillStyle = f; c.fill(); }
  function mnoho(c, b, f) { c.beginPath(); b.forEach(function (p, i) { i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1]); }); c.closePath(); c.fillStyle = f; c.fill(); }
  function obloha(c, w, h, barvy) { var g = c.createLinearGradient(0, 0, 0, h); barvy.forEach(function (b, i) { g.addColorStop(i / (barvy.length - 1), b); }); c.fillStyle = g; c.fillRect(0, 0, w, h); }
  function zare(c, x, y, r0, r, rgb, a) { var g = c.createRadialGradient(x, y, r0, x, y, r); g.addColorStop(0, "rgba(" + rgb + "," + a + ")"); g.addColorStop(1, "rgba(" + rgb + ",0)"); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 2 * PI); c.fill(); }
  function slunce(c, x, y, r, b, rgb) { zare(c, x, y, r, r * 3, rgb || "255,227,163", .4); kruh(c, x, y, r, b); }
  function mrak(c, x, y, w, a) {
    c.fillStyle = "rgba(255,255,255," + a + ")"; c.beginPath();
    c.ellipse(x, y + w * .02, w * .5, w * .14, 0, 0, 2 * PI);
    c.ellipse(x - w * .09, y - w * .1, w * .21, w * .18, 0, 0, 2 * PI);
    c.ellipse(x + w * .15, y - w * .07, w * .17, w * .15, 0, 0, 2 * PI); c.fill("nonzero");
  }
  function mraky(c, w, h, t, n, max) {
    for (var i = 0; i < n; i++) { var m = Math.min(210, w * (.28 + .06 * (i % 2))), span = w + m * 2; mrak(c, (t * (6 + i * 3) + i * 230) % span - m, h * (.06 + max * i / Math.max(1, n)), m, .75); }
  }
  function kopec(c, w, h, base, amp, f, ph, b) {
    c.beginPath(); c.moveTo(0, h);
    for (var x = 0; x <= w + 10; x += 10) c.lineTo(x, h * base + amp * sin(x / w * PI * f + ph));
    c.lineTo(w + 10, h); c.closePath(); c.fillStyle = b; c.fill();
    return function (x) { return h * base + amp * sin(x / w * PI * f + ph); };
  }
  function kopretina(c, x, y, r, rot) {
    c.save(); c.translate(x, y); c.rotate(rot || 0); c.fillStyle = "#fff";
    for (var k = 0; k < 8; k++) { c.save(); c.rotate(k * PI / 4); c.beginPath(); c.ellipse(0, -r * .62, r * .26, r * .42, 0, 0, 2 * PI); c.fill(); c.restore(); }
    kruh(c, 0, 0, r * .3, "#F5C542"); c.restore();
  }
  function kvitek(c, x, y, v, r, naklon) {
    c.save(); c.translate(x, y); c.rotate(naklon); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(4, -v / 2, 0, -v);
    c.strokeStyle = "#5E9E4E"; c.lineWidth = 2; c.stroke(); kopretina(c, 0, -v, r * 1.35, 0); c.restore();
  }
  function vcela(c, x, y, s, mav, k) {
    c.save(); c.translate(x, y); c.scale(s * (k || 1), k || 1); var kr = abs(sin(mav)) * 5 + 3;
    elipsa(c, -6, -6 - kr, 9, kr + 2, "rgba(255,255,255,.8)"); elipsa(c, -1, -5 - kr, 8, kr + 1, "rgba(255,255,255,.7)");
    elipsa(c, -9, -5, 18, 11, "#F6C343"); c.fillStyle = "rgba(43,33,24,.85)"; c.fillRect(-4, -5, 2.5, 11); c.fillRect(1, -5, 2.5, 11); elipsa(c, 6, -2, 3, 3, "#2B2118"); c.restore();
  }
  var S = {};
  S.domu = function (c, w, h, t) {
    obloha(c, w, h, ["#A9D4F5", "#F4EED9"]); slunce(c, w * .82, h * .1, 26, "#FFE3A3"); mraky(c, w, h, t, 3, .3);
    kopec(c, w, h, .88, 18, 1.4, .5, "#A8D88F"); kopec(c, w, h, .93, 14, 2.2, 2, "#84C46A");
  };
  S.kopretina = function (c, w, h, t) {
    obloha(c, w, h, ["#A6D6F6", "#F8EFCB"]); slunce(c, w * .85, h * .08, 28, "#FFE08A", "255,224,138"); mraky(c, w, h, t, 2, .15);
    kopec(c, w, h, .82, 22, 1.2, 1, "#9DD679"); var z = kopec(c, w, h, .89, 16, 2, .2, "#6DBE52"), r = nahoda(42);
    for (var i = 0; i < 14; i++) { var x = r() * w, g = z(x), y = g + 8 + r() * Math.max(0, h - g - 20); kvitek(c, x, y, 18 + r() * 22, 5 + r() * 3, sin(t * 1.4 + i) * .12); }
    for (i = 0; i < 4; i++) { var p = i * 1.7; vcela(c, w * (.5 + .38 * sin(t * .35 + p)), h * (.55 + .2 * sin(t * .7 + p * 1.3)), cos(t * .35 + p) >= 0 ? 1 : -1, t * 30 + p); }
  };
  S.mapa = function (c, w, h, t) {
    obloha(c, w, h, ["#9FCDF0", "#F8E3C4"]); slunce(c, w * .18, h * .09, 24, "#FFDDA0"); mraky(c, w, h, t, 3, .3);
    var bx = (t * 22) % (w + 80) - 40, by = h * .2 + 10 * sin(t * .8), wf = sin(t * 6) * 4;
    c.beginPath(); c.moveTo(bx - 8, by - wf); c.quadraticCurveTo(bx - 4, by - 4 - wf, bx, by); c.quadraticCurveTo(bx + 4, by - 4 - wf, bx + 8, by - wf); c.strokeStyle = "rgba(58,74,90,.7)"; c.lineWidth = 1.6; c.stroke();
    kopec(c, w, h, .84, 14, 1.3, .8, "#A3D18A");
    var zem = h * .9, r = nahoda(7), st = ["#C8604A", "#B4533F", "#D9825E", "#8E6A55"], zd = ["#F4E6CF", "#EFD9C0", "#F7EEDD", "#E9DCC6"], x = -10, k = 0;
    while (x < w) {
      var dw = 34 + r() * 26, dh = 30 + r() * 34;
      if (k === 3) { c.fillStyle = "#EDE3D2"; c.fillRect(x, zem - 92, 26, 92); mnoho(c, [[x - 3, zem - 92], [x + 13, zem - 132], [x + 29, zem - 92]], "#4E6E5A"); kruh(c, x + 13, zem - 74, 6, "#fff"); x += 30; k++; continue; }
      c.fillStyle = zd[k % 4]; c.fillRect(x, zem - dh, dw, dh); mnoho(c, [[x - 4, zem - dh], [x + dw / 2, zem - dh - dw * .45], [x + dw + 4, zem - dh]], st[k % 4]);
      var n = Math.max(1, Math.floor(dw / 16));
      for (var i = 0; i < n; i++) obdelnik(c, x + 6 + i * (dw - 12) / n, zem - dh + 8, 8, 10, 1.5, "rgba(255,217,138," + (.35 + .5 * (.5 + .5 * sin(t * .4 + k * 3 + i))) + ")");
      x += dw + 4; k++;
    }
    c.fillStyle = "#7DBE62"; c.fillRect(0, zem, w, h - zem);
  };
  S.vicmin = function (c, w, h, t) {
    obloha(c, w, h, ["#9CC8EE", "#F2E9D6"]); mraky(c, w, h, t, 3, .25);
    function hory(b, v, f, snih) {
      mnoho(c, [[0, h], [0, h * b]].concat(v.map(function (p) { return [w * p[0], h * (b - p[1])]; }), [[w, h * b], [w, h]]), f);
      if (snih) v.forEach(function (p) { if (p[1] <= .12) return; var x = w * p[0], y = h * (b - p[1]); mnoho(c, [[x, y], [x - 12, y + 18], [x - 3, y + 13], [x + 4, y + 19], [x + 11, y + 16]], "rgba(255,255,255,.9)"); });
    }
    hory(.86, [[.1, .1], [.28, .2], [.45, .08], [.62, .24], [.82, .12], [.95, .16]], "#8FA9CC", true); hory(.92, [[.15, .06], [.4, .12], [.7, .07], [.9, .1]], "#6FA86A");
    var x = w * (.2 + .08 * sin(t * .15)), y = h * (.42 + .08 * sin(t * .3));
    c.strokeStyle = "#6B5A48"; c.lineWidth = 1; c.beginPath(); c.moveTo(x - 10, y + 12); c.lineTo(x - 5, y + 26); c.moveTo(x + 10, y + 12); c.lineTo(x + 5, y + 26); c.stroke();
    elipsa(c, x - 16, y - 20, 32, 36, "#E9875F"); elipsa(c, x - 6, y - 20, 12, 36, "#F4C25B"); obdelnik(c, x - 6, y + 25, 12, 8, 2, "#8E6A48");
  };
  S.petka = function (c, w, h, t) {
    obloha(c, w, h, ["#E6F2E3", "#DDEBD8"]); var zn = "ABCDEFGHIJKLMNOPRSTUVZ", b = ["#6AAA64", "#C9B458", "#9AA0A6"], r = nahoda(3);
    c.textAlign = "center"; c.textBaseline = "middle";
    for (var i = 0; i < 16; i++) {
      var x = r() * w, v = 10 + r() * 14, s = 22 + r() * 14, sp = h + s * 2, y = (t * v + r() * sp) % sp - s;
      c.save(); c.translate(x, y); c.rotate(sin(t * .5 + i) * .4); c.globalAlpha = .42; obdelnik(c, -s / 2, -s / 2, s, s, 4, b[i % 3]); c.fillStyle = "#fff"; c.font = "800 " + s * .6 + "px Nunito,sans-serif"; c.fillText(zn[i % zn.length], 0, 1); c.restore();
    }
  };
  S.ctverice = function (c, w, h, t) {
    obloha(c, w, h, ["#FBEFD3", "#EDE6F7"]); var b = ["#F9DF6D", "#A0C35A", "#B0C4EF", "#BA81C5"], r = nahoda(9);
    for (var i = 0; i < 14; i++) {
      var x = r() * w, v = 6 + r() * 8, s = 40 + r() * 26, sp = h + s, y = h - (t * v + r() * sp) % sp;
      c.save(); c.translate(x + 10 * sin(t * .6 + i), y); c.rotate(sin(t * .3 + i * 2) * .25); c.globalAlpha = .5; obdelnik(c, -s / 2, -s * .3, s, s * .6, 8, b[i % 4]); c.restore();
    }
  };
  S.vlakna = function (c, w, h, t) {
    obloha(c, w, h, ["#F6EEDD", "#E3EEF7"]); var b = ["#55A8F2", "#7BD389", "#F2B84B", "#E58FB0"], q = [.04, .09, .91, .96];
    c.lineWidth = 6; c.lineCap = "round"; c.globalAlpha = .75;
    for (var i = 0; i < 4; i++) { c.beginPath(); for (var x = -10; x <= w + 10; x += 8) c.lineTo(x, h * q[i] + 10 * sin(x / w * PI * 3 + t * (.4 + .1 * i) + i)); c.strokeStyle = b[i]; c.stroke(); }
    c.globalAlpha = 1;
  };
  S.odhad = function (c, w, h, t) {
    obloha(c, w, h, ["#DCE8F8", "#F6EBD4"]); var p = h - 26, r = nahoda(21), i = 0;
    c.fillStyle = "rgba(242,213,138,.6)"; c.fillRect(0, p, w, 26); c.beginPath();
    for (var x = 0; x < w; x += 8, i++) { c.moveTo(x, p); c.lineTo(x, p - (i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6)); }
    c.strokeStyle = "rgba(138,114,64,.5)"; c.lineWidth = 1; c.stroke(); c.textAlign = "center"; c.fillStyle = "#4F7CAC";
    for (var k = 0; k < 14; k++) { var px = r() * w, y = h - 40 - (t * (8 + r() * 10) + r() * h) % h, hod = Math.floor(r() * 9000) + 10; c.globalAlpha = .45 * Math.max(0, Math.min(1, y / (h * .6))); c.font = "800 " + (18 + k % 3 * 6) + "px Nunito,sans-serif"; c.fillText(hod, px, y); }
    c.globalAlpha = 1;
  };
  // Úvod webu: louka přes celou šířku, klepnutím se dá zasadit kopretina
  var zasazene = [];
  S.louka = function (c, w, h, t) {
    var uzky = w < 700; obloha(c, w, h, ["#86C7F9", "#B9E1FC", "#E3F3FB"]);
    var sx = uzky ? w * .86 : w * .9, sr = uzky ? 30 : 54, sy = uzky ? 112 : 150; zare(c, sx, sy, sr * .6, sr * 3.6, "255,221,120", .6); var g = c.createLinearGradient(0, sy - sr, 0, sy + sr); g.addColorStop(0, "#FFE27A"); g.addColorStop(1, "#FFCB45"); kruh(c, sx, sy, sr, g);
    [[.08, .15, 200, 5], [.42, .1, 170, 8], [.63, .32, 220, 6], [.2, .5, 150, 9], [.86, .44, 170, 7]].forEach(function (m, i) { var s = m[2] * (uzky ? .6 : 1), sp = w + s * 2; mrak(c, (m[0] * sp + t * m[3]) % sp - s, h * m[1] * (uzky ? .5 : 1), s, i % 2 ? .7 : .88); });
    var d = uzky ? 90 : 150, b1 = 1 - (d + 95) / h, b2 = 1 - d / h; kopec(c, w, h, b1, 34, uzky ? 1.6 : 2.3, .9, "#A6DB7E"); var z = kopec(c, w, h, b2, 24, uzky ? 1.8 : 2.8, 3, "#7CCB5B"), r = nahoda(42), n = uzky ? 16 : Math.min(60, Math.round(w / 26));
    for (var i = 0; i < n; i++) { var x = r() * w, y = z(x) + 14 + r() * Math.max(0, h - z(x) - 60); kopretina(c, x, y, 7 + r() * 8, sin(t * .9 + i) * .2 + i); }
    zasazene.forEach(function (k) { var v = Math.min(1, (t - k.t) * 2.4), e = 1 + 1.7 * Math.pow(v - 1, 3) + .7 * Math.pow(v - 1, 2); kopretina(c, k.x * w, h - k.y, k.r * Math.max(0, e), k.o + sin(t + k.o) * .15); });
    for (i = 0; i < (uzky ? 3 : 5); i++) { var p = i * 1.9; vcela(c, w * (.5 + .44 * sin(t * .22 + p)), h - d - 40 - 60 * (1 + sin(t * .6 + p * 1.3)), cos(t * .22 + p) >= 0 ? 1 : -1, t * 30 + p, uzky ? 1 : 1.25); }
  };
  function cas() { return performance.now() / 1000 + 40; }
  // canvas, funkce vracející jméno scény, měřítko kreslení
  function spust(platno, jmeno, o) {
    o = o || {}; var c = platno.getContext("2d"), vidno = false, posledni = 0, w = 0, h = 0, zoom = o.zoom || 1, hraje = !o.stoji;
    function velikost() { var d = Math.min(window.devicePixelRatio || 1, 2); w = platno.clientWidth; h = platno.clientHeight; platno.width = Math.round(w * d); platno.height = Math.round(h * d); platno._d = d; kresli(); }
    function kresli() { if (!w || !h) return; c.setTransform(platno._d * zoom, 0, 0, platno._d * zoom, 0, 0); c.globalAlpha = 1; (S[jmeno()] || S.domu)(c, w / zoom, h / zoom, klid ? 52 : cas()); }
    function smycka(ts) { if (!vidno || !hraje || klid || document.hidden) { bezi = false; return; } if (ts - posledni > 32) { posledni = ts; kresli(); } requestAnimationFrame(smycka); }
    var bezi = false; function start() { if (!bezi) { bezi = true; requestAnimationFrame(smycka); } }
    new ResizeObserver(velikost).observe(platno);
    new IntersectionObserver(function (z) { vidno = z[0].isIntersecting; if (vidno) { kresli(); start(); } }).observe(platno);
    document.addEventListener("visibilitychange", start);
    if (document.fonts) document.fonts.ready.then(kresli);
    return { kresli: kresli, hraj: function (a) { hraje = a; if (a) start(); } };
  }
  window.Scena = { spust: spust, zasad: function (x, y) { zasazene.push({ x: x, y: y, r: 10 + Math.random() * 9, o: Math.random() * 6, t: klid ? 0 : cas() }); if (zasazene.length > 80) zasazene.shift(); } };
})();
