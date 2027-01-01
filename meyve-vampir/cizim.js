/* Meyve karakterleri ve köy sahnesi (hepsi kodla çizilir) */
'use strict';
const TAU = Math.PI * 2;
const RENK = { cilek: '#f0384f', muz: '#ffd43b', karpuz: '#3fae55', uzum: '#9357d6', ananas: '#f5a623', portakal: '#ff8c2b', armut: '#b9d84a', limon: '#ffe94f', elma: '#d92d3a', kiraz: '#b3123f' };
const KOYU = { cilek: '#a81535', muz: '#d99a10', karpuz: '#1d6b35', uzum: '#55298f', ananas: '#bd6a10', portakal: '#cf5a0c', armut: '#7c9f22', limon: '#d6ac17', elma: '#8f1224', kiraz: '#6d0629' };

/* x,y = gövde ortası, r = yarıçap. s: {uyku, hayalet, yuru, rol, t, mutlu} */
function meyveCiz(c, tur, x, y, r, s) {
  s = s || {}; const t = s.t || 0, yuru = s.yuru ? Math.sin(t * 13) : 0;
  const nefes = 1 + Math.sin(t * 2.2 + x * .1) * .018;
  c.save(); c.translate(x, y - (s.hayalet ? 6 + Math.sin(t * 2 + x) * 5 : Math.abs(yuru) * r * .12)); c.scale(r / 50, r / 50);
  c.lineCap = 'round'; c.lineJoin = 'round';
  if (s.hayalet) c.globalAlpha *= .5;
  // pelerin gövdenin arkasında
  if (s.rol === 'vampir') {
    c.fillStyle = '#25102e'; c.beginPath(); c.moveTo(-30, -18); c.quadraticCurveTo(-66, 25, -56, 72); c.lineTo(-30, 62); c.lineTo(0, 74); c.lineTo(30, 62); c.lineTo(56, 72); c.quadraticCurveTo(66, 25, 30, -18); c.fill();
    c.fillStyle = '#b3173d'; c.beginPath(); c.moveTo(-28, -8); c.lineTo(-44, 58); c.lineTo(44, 58); c.lineTo(28, -8); c.fill();
  }
  const koyu = KOYU[tur];
  if (!s.hayalet) { // bacaklar
    c.strokeStyle = koyu; c.lineWidth = 8;
    for (const k of [-1, 1]) {
      const a = yuru * k * 9;
      c.beginPath(); c.moveTo(k * 15, 38); c.lineTo(k * 16 + a, 64); c.stroke();
      c.fillStyle = '#fff6e6'; c.beginPath(); c.ellipse(k * 19 + a, 67, 12, 7, 0, 0, TAU); c.fill();
    }
  }
  c.strokeStyle = koyu; c.lineWidth = 7; // kollar
  const kol = s.mutlu ? -26 + Math.sin(t * 9) * 7 : 20 + yuru * 7;
  c.beginPath(); c.moveTo(-38, 8); c.quadraticCurveTo(-54, 12, -58, kol); c.stroke();
  c.beginPath(); c.moveTo(38, 8); c.quadraticCurveTo(54, 12, 58, s.mutlu ? kol : 20 - yuru * 7); c.stroke();
  c.save(); c.scale(2 - nefes, nefes); govde(c, tur); c.restore();
  yuz(c, tur, s, t);
  if (s.rol) aksesuar(c, s.rol);
  c.restore();
}
function dolgu(c, tur) { const g = c.createRadialGradient(-17, -22, 5, 0, 4, 64); g.addColorStop(0, '#fff3c9'); g.addColorStop(.16, RENK[tur]); g.addColorStop(.62, RENK[tur]); g.addColorStop(1, KOYU[tur]); return g; }
function yaprak(c, x, y, a, b, r) { c.save(); c.translate(x, y); c.rotate(a); c.fillStyle = r || '#4fa83d'; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(b * .45, -b * .38, b, 0); c.quadraticCurveTo(b * .45, b * .38, 0, 0); c.fill(); c.restore(); }
function sap(c, x1, y1, x2, y2) { c.strokeStyle = '#6b4222'; c.lineWidth = 6; c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(x1, y2, x2, y2); c.stroke(); }
function govde(c, tur) {
  c.fillStyle = dolgu(c, tur); c.beginPath();
  if (tur === 'cilek') {
    c.moveTo(0, 50); c.bezierCurveTo(-26, 44, -52, 6, -44, -20); c.bezierCurveTo(-36, -42, -12, -40, 0, -34); c.bezierCurveTo(12, -40, 36, -42, 44, -20); c.bezierCurveTo(52, 6, 26, 44, 0, 50); c.fill();
    c.fillStyle = '#ffe08a'; for (const [x, y] of [[-32, -18], [32, -18], [-36, 2], [36, 2], [0, -24], [-24, 22], [24, 22], [0, 38], [-15, -27], [15, -27]]) { c.beginPath(); c.ellipse(x, y, 2, 3.4, 0, 0, TAU); c.fill(); }
    for (let i = 0; i < 5; i++) yaprak(c, 0, -38, Math.PI * (.02 + i * .24), 30); sap(c, 0, -38, 6, -54);
  } else if (tur === 'muz') {
    c.moveTo(14, -56); c.bezierCurveTo(50, -28, 52, 30, 12, 50); c.bezierCurveTo(-6, 56, -36, 46, -38, 34); c.bezierCurveTo(-34, 10, -40, -28, 2, -56); c.fill();
    c.strokeStyle = '#d99a1066'; c.lineWidth = 3; c.beginPath(); c.moveTo(20, -38); c.bezierCurveTo(44, -10, 38, 28, 10, 44); c.stroke();
    c.fillStyle = '#6b4222'; c.beginPath(); c.roundRect(0, -64, 15, 13, 4); c.fill(); c.beginPath(); c.ellipse(-36, 37, 5, 7, .5, 0, TAU); c.fill();
  } else if (tur === 'karpuz') {
    c.ellipse(0, 2, 49, 47, 0, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#1b5e2fcc'; c.lineWidth = 7;
    for (const k of [-38, -21, 21, 38]) { c.beginPath(); for (let y = -50; y <= 54; y += 9) { const yy = (y - 2) / 50, q = k * Math.sqrt(Math.max(0, 1 - yy * yy)) * 1.15 + ((y / 9 | 0) % 2 ? 3 : -3); y === -50 ? c.moveTo(q, y) : c.lineTo(q, y); } c.stroke(); } c.restore();
    sap(c, 0, -44, 12, -56);
  } else if (tur === 'uzum') {
    for (const [x, y] of [[0, 42], [-15, 27], [15, 27], [-31, 9], [31, 9], [0, 12], [-36, -14], [36, -14], [-13, -4], [13, -4], [-22, -31], [22, -31], [0, -26]]) { const g = c.createRadialGradient(x - 6, y - 7, 2, x, y, 19); g.addColorStop(0, '#dcb8ff'); g.addColorStop(.35, RENK.uzum); g.addColorStop(1, KOYU.uzum); c.fillStyle = g; c.beginPath(); c.arc(x, y, 18, 0, TAU); c.fill(); }
    sap(c, 0, -42, -5, -58); yaprak(c, 0, -46, -.25, 34);
  } else if (tur === 'ananas') {
    for (let i = -3; i <= 3; i++) yaprak(c, 0, -34, -Math.PI / 2 + i * .3, 44 - Math.abs(i) * 5, i % 2 ? '#3d8f35' : '#5cb848');
    c.fillStyle = dolgu(c, tur); c.beginPath(); c.ellipse(0, 6, 41, 45, 0, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = '#bd6a1088'; c.lineWidth = 3;
    for (let i = -100; i < 110; i += 18) { c.beginPath(); c.moveTo(i, -50); c.lineTo(i + 70, 60); c.moveTo(i, -50); c.lineTo(i - 70, 60); c.stroke(); } c.restore();
  } else if (tur === 'portakal') {
    c.arc(0, 2, 47, 0, TAU); c.fill(); c.fillStyle = '#cf5a0c55'; for (let i = 0; i < 16; i++) { const a = i * 2.4, q = 28 + i % 4 * 4; c.beginPath(); c.arc(Math.cos(a) * q, Math.sin(a) * q + 2, 1.8, 0, TAU); c.fill(); }
    sap(c, 0, -44, 3, -52); yaprak(c, 2, -46, -.35, 32);
  } else if (tur === 'armut') {
    c.moveTo(0, -50); c.bezierCurveTo(26, -50, 20, -22, 34, -6); c.bezierCurveTo(58, 24, 34, 50, 0, 50); c.bezierCurveTo(-34, 50, -58, 24, -34, -6); c.bezierCurveTo(-20, -22, -26, -50, 0, -50); c.fill(); sap(c, 0, -46, 6, -62); yaprak(c, 3, -54, -.2, 26);
  } else if (tur === 'limon') {
    c.moveTo(0, -54); c.bezierCurveTo(9, -42, 48, -36, 47, 2); c.bezierCurveTo(47, 38, 10, 42, 0, 54); c.bezierCurveTo(-10, 42, -47, 38, -47, 2); c.bezierCurveTo(-48, -36, -9, -42, 0, -54); c.fill(); yaprak(c, 0, -50, -.5, 30);
  } else if (tur === 'elma') {
    c.moveTo(0, -34); c.bezierCurveTo(20, -50, 52, -36, 48, 2); c.bezierCurveTo(46, 36, 20, 54, 0, 46); c.bezierCurveTo(-20, 54, -46, 36, -48, 2); c.bezierCurveTo(-52, -36, -20, -50, 0, -34); c.fill(); sap(c, 0, -32, 5, -54); yaprak(c, 2, -44, -.35, 30);
  } else {
    c.arc(0, 5, 44, 0, TAU); c.fill(); c.strokeStyle = '#4f8f35'; c.lineWidth = 5; c.beginPath(); c.moveTo(0, -36); c.quadraticCurveTo(4, -58, 24, -66); c.stroke(); yaprak(c, 22, -65, .5, 30);
  }
}
function yuz(c, tur, s, t) {
  const y = tur === 'armut' ? 10 : tur === 'ananas' ? 2 : -2, a = '#2a1228';
  c.strokeStyle = a; c.lineWidth = 4;
  const kirp = s.uyku || (t * .33 + tur.length * .37) % 1 > .965;
  for (const k of [-1, 1]) {
    if (kirp) { c.beginPath(); c.arc(k * 15, y, 7, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
    else {
      c.fillStyle = '#fff'; c.beginPath(); c.ellipse(k * 15, y, 10.5, 12.5, 0, 0, TAU); c.fill();
      c.fillStyle = s.rol === 'vampir' ? '#b3173d' : a; c.beginPath(); c.arc(k * 15 - k * 1.5, y + 1.5, 6.8, 0, TAU); c.fill();
      c.fillStyle = '#fff'; c.beginPath(); c.arc(k * 15 - 3.5, y - 2.5, 2.6, 0, TAU); c.fill();
      if (s.rol === 'vampir') { c.beginPath(); c.moveTo(k * 6, y - 11); c.lineTo(k * 25, y - 17); c.stroke(); }
    }
    c.fillStyle = '#ff5b7a55'; c.beginPath(); c.ellipse(k * 27, y + 13, 7, 4.5, 0, 0, TAU); c.fill();
  }
  c.beginPath();
  if (s.uyku) { c.fillStyle = a; c.ellipse(0, y + 18, 3.5, 4.5, 0, 0, TAU); c.fill(); }
  else if (s.mutlu || s.rol === 'vampir') {
    c.fillStyle = '#6b1330'; c.moveTo(-12, y + 13); c.quadraticCurveTo(0, y + 33, 12, y + 13); c.closePath(); c.fill(); c.stroke();
    if (s.rol === 'vampir') { c.fillStyle = '#fff'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 9, y + 13); c.lineTo(k * 6.5, y + 22); c.lineTo(k * 3.5, y + 13); c.fill(); } }
  } else { c.arc(0, y + 12, 8, .15 * Math.PI, .85 * Math.PI); c.stroke(); }
}
function aksesuar(c, rol) {
  if (rol === 'vampir') { c.fillStyle = '#25102e'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(k * 8, -2 + 46); c.lineTo(k * 42, 20); c.lineTo(k * 34, 50); c.fill(); } c.fillStyle = '#ffc94a'; c.beginPath(); c.arc(0, 44, 6, 0, TAU); c.fill(); }
  else if (rol === 'dedektif') {
    c.fillStyle = '#8a5a33'; c.beginPath(); c.ellipse(0, -35, 47, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-28, -36); c.quadraticCurveTo(-26, -72, 0, -66); c.quadraticCurveTo(26, -72, 28, -36); c.fill(); c.fillStyle = '#4d2c16'; c.beginPath(); c.roundRect(-28, -46, 56, 9, 2); c.fill();
    c.strokeStyle = '#ffc94a'; c.lineWidth = 6; c.fillStyle = '#bfe9ff88'; c.beginPath(); c.arc(62, 2, 16, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = '#4d2c16'; c.beginPath(); c.moveTo(59, 19); c.lineTo(55, 40); c.stroke();
  } else if (rol === 'bastonlu') {
    c.strokeStyle = '#4d2c16'; c.lineWidth = 11; const b = () => { c.beginPath(); c.moveTo(62, 72); c.lineTo(62, -22); c.arc(50, -22, 12, 0, Math.PI, true); c.stroke(); }; b(); c.strokeStyle = '#c98242'; c.lineWidth = 7; b();
    c.fillStyle = '#35507a'; c.beginPath(); c.ellipse(0, -34, 36, 9, 0, 0, TAU); c.fill(); c.beginPath(); c.ellipse(-3, -42, 30, 15, -.1, 0, TAU); c.fill();
    c.fillStyle = '#fff6e6'; for (const k of [-1, 1]) { c.beginPath(); c.moveTo(0, 10); c.quadraticCurveTo(k * 16, 5, k * 25, 15); c.quadraticCurveTo(k * 12, 20, 0, 14); c.fill(); }
  }
}
function kucukMeyve(kanvas, tur, s, boy) {
  const b = boy || 124; kanvas.width = kanvas.height = b; const c = kanvas.getContext('2d');
  meyveCiz(c, tur, b * .5, b * .5, b * .31, Object.assign({ t: .5 }, s)); return kanvas;
}

/* ---------- KÖY ---------- */
const CATI = ['#d8553f', '#3f86b5', '#8a5cc2', '#d99a2b', '#3f9a72', '#c94f86', '#5a68c4'];
const Sahne = {
  k: null, c: null, W: 0, H: 0, olcek: 1, gece: 1, yer: {}, figur: {}, balon: {}, hedefler: new Set(), secili: null, olay: null, altBosluk: 0,
  kur(k) { this.k = k; this.c = k.getContext('2d'); this.yildiz = Array.from({ length: 90 }, (_, i) => [(i * .618034) % 1, (i * .41421) % .5, .6 + i % 4 * .4, i]); },
  boyut() {
    const k = this.k, d = Math.min(2, devicePixelRatio || 1), w = k.clientWidth, h = k.clientHeight;
    if (k.width !== Math.round(w * d) || k.height !== Math.round(h * d)) { k.width = Math.round(w * d); k.height = Math.round(h * d); }
    this.ekran = [w, h, d];
    const kul = Math.max(190, h - this.altBosluk); // panelin üstünde kalan alan
    this.olcek = Math.min(w / 700, kul / 585, 1.6); this.W = w / this.olcek; this.H = h / this.olcek; this.kulH = kul / this.olcek;
  },
  yerlestir(o) {
    const arka = Math.ceil(o.length / 2), on = o.length - arka, W = this.W; this.yer = {};
    const kay = Math.max(0, (this.kulH - 585) * .55);
    this.ufuk = 205 + kay;
    o.forEach((p, i) => {
      const a = i < arka, n = a ? arka : on, j = a ? i : i - arka, ara = Math.min(W / n, a ? 255 : 285);
      this.yer[p.id] = { x: W / 2 + (j - (n - 1) / 2) * ara, y: (a ? 310 : 518) + kay, i, s: a ? .88 : 1 };
    });
  },
  vurus(ex, ey) {
    const x = ex / this.olcek, y = ey / this.olcek; let en = null, m = 1e9;
    for (const id in this.yer) { const e = this.yer[id], d = Math.hypot(x - e.x, (y - e.y + 45) * .9); if (d < 88 && d < m) { m = d; en = id; } }
    return en;
  },
  ciz(v, t, dt) {
    this.boyut(); const c = this.c, [w, h, d] = this.ekran, q = this.olcek * d;
    const o = v ? v.o : []; this.yerlestir(o);
    const gecemi = !v || ['lobi', 'rol', 'gece'].includes(v.faz) || (v.faz === 'bitti' && v.kazanan === 'vampir');
    this.gece += ((gecemi ? 1 : v.faz === 'safak' ? .45 : 0) - this.gece) * Math.min(1, dt * 1.6);
    const g = this.gece, W = this.W, H = this.H; c.setTransform(q, 0, 0, q, 0, 0);
    const U = this.ufuk;
    // gökyüzü
    const gk = c.createLinearGradient(0, 0, 0, U + 30); gk.addColorStop(0, kar('#58b7e8', '#160f35', g)); gk.addColorStop(.65, kar('#a9e0ef', '#3b2468', g)); gk.addColorStop(1, kar('#ffe9b8', '#8a3f78', g)); c.fillStyle = gk; c.fillRect(0, 0, W, H);
    for (const [x, y, r, i] of this.yildiz) { c.globalAlpha = g * (.45 + .5 * Math.sin(t * 1.5 + i)); if (c.globalAlpha > 0 && g > .1) { c.fillStyle = '#fff3cf'; c.beginPath(); c.arc(x * W, y * U * 1.6, r, 0, TAU); c.fill(); } }
    c.globalAlpha = 1;
    const ax = W * .78, ay = 88 + (1 - g) * 190; // ay
    c.fillStyle = '#fff0bd22'; c.beginPath(); c.arc(ax, ay, 66, 0, TAU); c.fill(); c.fillStyle = '#fff0bd'; c.beginPath(); c.arc(ax, ay, 42, 0, TAU); c.fill(); c.fillStyle = '#e8d08f'; for (const [x, y, r] of [[-14, -8, 8], [12, 12, 10], [14, -16, 5]]) { c.beginPath(); c.arc(ax + x, ay + y, r, 0, TAU); c.fill(); }
    const gy = 92 + g * 220; c.fillStyle = '#ffdf5c55'; c.beginPath(); c.arc(W * .2, gy, 62, 0, TAU); c.fill(); c.fillStyle = '#ffdf5c'; c.beginPath(); c.arc(W * .2, gy, 40, 0, TAU); c.fill();
    c.fillStyle = kar('#ffffff', '#5b4488', g); c.globalAlpha = .75; for (let i = 0; i < 4; i++) { const x = ((i * .29 + t * .004) % 1.2 - .1) * W, y = 78 + i % 3 * 34; c.beginPath(); c.ellipse(x, y, 50, 13, 0, 0, TAU); c.ellipse(x - 14, y - 9, 22, 15, 0, 0, TAU); c.ellipse(x + 14, y - 6, 18, 12, 0, 0, TAU); c.fill(); } c.globalAlpha = 1;
    // tepeler
    for (const [b, r1, r2, f, y0] of [[38, '#8fc9a0', '#3c2a66', .008, -26], [24, '#63b56f', '#2e2355', .013, 0]]) { c.fillStyle = kar(r1, r2, g); c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, U + y0 - Math.sin(x * f + b) * b * .6 - Math.sin(x * f * 2.3) * b * .3); c.lineTo(W, H); c.fill(); }
    for (let i = 0; i < W / 62; i++) { const x = i * 62 + 20 + i * 37 % 29, b = .7 + i * 7 % 5 * .1, y = U + 24; c.fillStyle = kar('#7a5230', '#241a3d', g); c.fillRect(x - 4, y - 30 * b, 8, 34 * b); c.fillStyle = kar(i % 2 ? '#3f9a50' : '#54ad52', i % 2 ? '#251d4b' : '#2c2356', g); c.beginPath(); c.arc(x, y - 48 * b, 25 * b, 0, TAU); c.arc(x - 16 * b, y - 34 * b, 17 * b, 0, TAU); c.arc(x + 16 * b, y - 34 * b, 17 * b, 0, TAU); c.fill(); }
    const ze = c.createLinearGradient(0, U, 0, H); ze.addColorStop(0, kar('#86cc62', '#33305c', g)); ze.addColorStop(1, kar('#55a844', '#1c1a3c', g)); c.fillStyle = ze; c.beginPath(); c.moveTo(0, H); for (let x = 0; x <= W + 20; x += 20) c.lineTo(x, U + 22 - Math.sin(x * .006 + 1) * 7); c.lineTo(W, H); c.fill();
    // yollar
    const ys = Object.values(this.yer);
    if (ys.length) {
      const m = (ys[0].y + ys[ys.length - 1].y) / 2 + 8; c.strokeStyle = kar('#e6c98b', '#57487a', g); c.lineCap = 'round';
      c.lineWidth = 27; c.beginPath(); c.moveTo(-20, m); c.bezierCurveTo(W * .3, m + 12, W * .7, m - 12, W + 20, m); c.stroke(); c.lineWidth = 17;
      for (const e of ys) { c.beginPath(); c.moveTo(e.x, e.y + 6); if (e.y < m) c.quadraticCurveTo(e.x - 2, e.y + 30, e.x, m); else { c.quadraticCurveTo(e.x - 8, e.y + 22, e.x - 72, e.y + 14); c.quadraticCurveTo(e.x - 112, e.y, e.x - 96, m); } c.stroke(); }
    }
    for (let i = 0; i < 60; i++) { const x = (i * .618034 % 1) * W, y = U + 55 + (i * .7548 % 1) * (H - U - 60); if (i % 3) { c.strokeStyle = kar('#3f8f38', '#2b2a58', g); c.lineWidth = 2; c.beginPath(); c.moveTo(x - 4, y); c.lineTo(x - 6, y - 7); c.moveTo(x, y); c.lineTo(x, y - 9); c.moveTo(x + 4, y); c.lineTo(x + 6, y - 7); c.stroke(); } else { c.fillStyle = kar(['#fff', '#ffd6e4', '#ffe16b'][i % 9 / 3], '#6b5c9c', g); for (let k = 0; k < 5; k++) { c.beginPath(); c.arc(x + Math.cos(k * 1.257) * 3.6, y + Math.sin(k * 1.257) * 3.6, 2.5, 0, TAU); c.fill(); } } }
    // evler
    for (const p of o) this.ev(c, p, this.yer[p.id], g, t, v);
    // oyuncular
    for (const p of o) this.oyuncu(c, p, g, t, dt, v);
    if (this.olay) this.olayCiz(c, v, t, dt);
    if (g > .4) for (let i = 0; i < 16; i++) { const x = (i * .37 + Math.sin(t * .2 + i) * .04) % 1 * W, y = U + 30 + (i * .53 % 1) * (H - U - 60) + Math.sin(t * .8 + i * 2) * 14; c.globalAlpha = g * Math.max(0, Math.sin(t * 1.7 + i * 1.9)); c.fillStyle = '#fff2a033'; c.beginPath(); c.arc(x, y, 9, 0, TAU); c.fill(); c.fillStyle = '#fff2a0'; c.beginPath(); c.arc(x, y, 2.3, 0, TAU); c.fill(); } c.globalAlpha = 1;
    for (const p of o) this.etiket(c, p, v, t);
  },
  ev(c, p, e, g, t, v) {
    c.save(); c.translate(e.x, e.y); c.scale(e.s, e.s); const cati = CATI[e.i % CATI.length], sonuk = !p.canli;
    const sec = this.hedefler.has(p.id);
    c.fillStyle = '#00000033'; c.beginPath(); c.ellipse(0, 2, 76, 13, 0, 0, TAU); c.fill();
    if (sec || this.secili === p.id) { c.strokeStyle = this.secili === p.id ? '#6fd06a' : '#ffc94a'; c.globalAlpha = this.secili === p.id ? 1 : .55 + .4 * Math.sin(t * 5); c.lineWidth = 7; c.beginPath(); c.ellipse(0, 2, 84, 18, 0, 0, TAU); c.stroke(); c.globalAlpha = 1; }
    c.fillStyle = kar('#8d4b3a', '#3c2748', g); c.fillRect(30, -128, 17, 40); // baca
    if (!sonuk) for (let i = 0; i < 3; i++) { const u = (t * .25 + i / 3 + e.i * .13) % 1; c.globalAlpha = (1 - u) * .35; c.fillStyle = '#fff'; c.beginPath(); c.arc(39 + Math.sin(u * 5 + i) * 7, -132 - u * 44, 5 + u * 9, 0, TAU); c.fill(); } c.globalAlpha = 1;
    const du = c.createLinearGradient(-60, 0, 60, 0); du.addColorStop(0, kar('#fff3d6', '#75629c', g)); du.addColorStop(1, kar('#eccf9e', '#4c3c77', g)); c.fillStyle = du; c.beginPath(); c.roundRect(-60, -72, 120, 72, 5); c.fill();
    c.fillStyle = kar('#b58a5d', '#392b5c', g); c.fillRect(-60, -9, 120, 9);
    // çatı
    c.fillStyle = kar(sonuk ? '#8b8794' : cati, sonuk ? '#3a3350' : karR(cati, '#2a1c50', .5), g); c.beginPath(); c.moveTo(-76, -66); c.quadraticCurveTo(-34, -84, 0, -128); c.quadraticCurveTo(34, -84, 76, -66); c.quadraticCurveTo(0, -55, -76, -66); c.fill();
    c.strokeStyle = '#00000024'; c.lineWidth = 3; for (const [y, b] of [[-80, 46], [-95, 29], [-109, 15]]) { c.beginPath(); c.moveTo(-b, y); c.quadraticCurveTo(0, y + 9, b, y); c.stroke(); }
    // pencereler
    for (const k of [-38, 38]) { const isik = !sonuk && g > .3; if (isik) { c.fillStyle = '#ffd76a22'; c.beginPath(); c.arc(k, -42, 30, 0, TAU); c.fill(); } c.fillStyle = sonuk ? '#2b2340' : kar('#9fdcf0', '#ffd76a', g); c.beginPath(); c.roundRect(k - 13, -54, 26, 24, 4); c.fill(); c.strokeStyle = kar('#8a5a33', '#2c1f47', g); c.lineWidth = 4; c.stroke(); c.lineWidth = 2.5; c.beginPath(); c.moveTo(k, -54); c.lineTo(k, -30); c.moveTo(k - 13, -42); c.lineTo(k + 13, -42); c.stroke(); }
    // kapı
    c.fillStyle = kar(karR(cati, '#4d2c16', .45), karR(cati, '#1c1238', .6), g); c.beginPath(); c.moveTo(-17, 0); c.lineTo(-17, -35); c.arc(0, -35, 17, Math.PI, 0); c.lineTo(17, 0); c.fill(); c.fillStyle = '#ffc94a'; c.beginPath(); c.arc(9, -22, 3, 0, TAU); c.fill();
    if (sonuk) { c.strokeStyle = '#8a6a4a'; c.lineWidth = 8; c.beginPath(); c.moveTo(-24, -38); c.lineTo(24, -12); c.moveTo(-24, -12); c.lineTo(24, -38); c.stroke(); }
    c.restore();
  },
  oyuncu(c, p, g, t, dt, v) {
    const e = this.yer[p.id], evde = { x: e.x + (p.canli ? 52 : 50) * e.s, y: e.y + 1 }; let hx = evde.x, hy = evde.y;
    if (p.id === v.ben && v.eylem && v.eylem.hedef && v.faz === 'gece') { const q = this.yer[v.eylem.hedef]; if (q) { hx = q.x - 42; hy = q.y + 6; } }
    let f = this.figur[p.id]; if (!f || v.faz === 'lobi') f = this.figur[p.id] = { x: hx, y: hy, ex: e.x };
    if (f.ex !== e.x || f.ey !== e.y) { f.x = hx; f.y = hy; f.ex = e.x; f.ey = e.y; }
    const dx = hx - f.x, dy = hy - f.y, u = Math.hypot(dx, dy), ad = Math.min(u, dt * 190); if (u > 1) { f.x += dx / u * ad; f.y += dy / u * ad; }
    const r = 25; c.fillStyle = '#00000038'; c.beginPath(); c.ellipse(f.x, f.y + 20, 22, 6, 0, 0, TAU); c.fill();
    const uyku = v.faz === 'gece' && p.canli && !(p.id === v.ben && (!v.eylem || v.eylem.hedef));
    const rol = p.rol && p.rol !== 'koylu' ? p.rol : null;
    meyveCiz(c, p.meyve, f.x, f.y - 14, r, { t, uyku, hayalet: !p.canli, yuru: u > 3, rol, mutlu: v.faz === 'bitti' && ((v.kazanan === 'vampir') === (p.rol === 'vampir')) });
    if (uyku) { c.fillStyle = '#fff6e6'; for (let i = 0; i < 3; i++) { const z = (t * .4 + i / 3 + e.i * .2) % 1; c.globalAlpha = Math.sin(z * Math.PI) * .9; c.font = `bold ${10 + z * 9}px "Trebuchet MS",sans-serif`; c.fillText('z', f.x + 14 + z * 16, f.y - 38 - z * 26); } c.globalAlpha = 1; }
  },
  etiket(c, p, v, t) {
    const e = this.yer[p.id], f = this.figur[p.id], by = Math.max(15, 12.5 / this.olcek); c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = `bold ${by}px "Trebuchet MS",sans-serif`;
    const yz = p.ad + (p.id === v.ben ? ' (sen)' : ''), gen = c.measureText(yz).width + 14, ty = e.y + 30;
    c.fillStyle = p.id === v.ben ? '#ffc94a' : '#170f2bcc'; c.beginPath(); c.roundRect(e.x - gen / 2, ty - by * .7, gen, by * 1.4, 7); c.fill(); c.fillStyle = p.id === v.ben ? '#3a2000' : p.canli ? '#fff6e6' : '#a79bc0'; c.fillText(yz, e.x, ty + 1);
    if (v.faz === 'sonuc' && v.sonuc.say[p.id]) { const n = v.sonuc.say[p.id] + ' oy'; c.fillStyle = '#f2495c'; c.beginPath(); c.roundRect(e.x - 32, e.y - 108, 64, 32, 10); c.fill(); c.fillStyle = '#fff'; c.font = 'bold 20px "Trebuchet MS",sans-serif'; c.fillText(n, e.x, e.y - 91); }
    else if (p.oyVerdi) { c.fillStyle = '#6fd06a'; c.beginPath(); c.arc(f.x + 24, f.y - 40, 11, 0, TAU); c.fill(); c.strokeStyle = '#123d18'; c.lineWidth = 3.5; c.beginPath(); c.moveTo(f.x + 19, f.y - 40); c.lineTo(f.x + 23, f.y - 36); c.lineTo(f.x + 30, f.y - 45); c.stroke(); }
    const b = this.balon[p.id];
    if (b && b.bit > t) {
      c.font = `${by}px "Trebuchet MS",sans-serif`; const enc = Math.min(210, this.W * .32), sat = []; let s = ''; for (const k of b.yazi.split(' ')) { if (s && c.measureText(s + ' ' + k).width > enc) { sat.push(s); s = k; } else s = s ? s + ' ' + k : k; } sat.push(s); if (sat.length > 3) { sat.length = 3; sat[2] += '…'; }
      const bw = Math.min(enc + 20, Math.max(...sat.map(x => c.measureText(x).width)) + 18), bh = sat.length * by * 1.2 + 11, bx = Math.max(bw / 2 + 4, Math.min(this.W - bw / 2 - 4, f.x)), yy = f.y - 52 - bh;
      c.fillStyle = b.tur === 'ilan' ? '#bfe9ff' : b.tur === 'suphe' ? '#ffd0d8' : '#fff6e6'; c.beginPath(); c.roundRect(bx - bw / 2, yy, bw, bh, 10); c.fill(); c.beginPath(); c.moveTo(f.x - 7, yy + bh - 1); c.lineTo(f.x + 7, yy + bh - 1); c.lineTo(f.x, yy + bh + 9); c.fill();
      c.fillStyle = '#2a1228'; sat.forEach((x, i) => c.fillText(x, bx, yy + 6 + by * .6 + i * by * 1.2, bw - 8));
    }
    c.textAlign = 'left'; c.textBaseline = 'alphabetic';
  },
  olayCiz(c, v, t, dt) { // şafakta yarasa eve uçar: girer ya da bastondan kaçar
    const o = this.olay, e = this.yer[o.ev]; o.t += dt; if (!e || o.t > 5) { this.olay = null; return; }
    const u = Math.min(1, o.t / 1.7), k = u * u * (3 - 2 * u); let x = this.W * .78 + (e.x - this.W * .78) * k, y = 88 + (e.y - 40 - 88) * k - Math.sin(k * Math.PI) * 60, a = 1;
    if (o.t > 1.7) { const z = o.t - 1.7; if (o.korundu) { x += z * 230; y -= z * 190; } else a = Math.max(0, 1 - z * 3); }
    if (o.korundu) { c.save(); c.translate(e.x - 4, e.y - 30); c.rotate(-.5 + Math.sin(Math.min(1, Math.max(0, o.t - 1.45) * 4) * Math.PI) * 1.3); c.strokeStyle = '#4d2c16'; c.lineWidth = 13; c.beginPath(); c.moveTo(0, 34); c.lineTo(0, -34); c.arc(-12, -34, 12, 0, Math.PI, true); c.stroke(); c.strokeStyle = '#e39a52'; c.lineWidth = 8; c.stroke(); c.restore(); }
    if (o.t > 1.65 && o.t < 2.5) { const z = (o.t - 1.65) / .85; c.globalAlpha = 1 - z; c.strokeStyle = o.korundu ? '#ffe16b' : '#f2495c'; c.lineWidth = 7; for (let i = 0; i < 9; i++) { const q = i * TAU / 9; c.beginPath(); c.moveTo(e.x + Math.cos(q) * (24 + z * 42), e.y - 40 + Math.sin(q) * (24 + z * 42)); c.lineTo(e.x + Math.cos(q) * (38 + z * 62), e.y - 40 + Math.sin(q) * (38 + z * 62)); c.stroke(); } }
    c.globalAlpha = a; c.save(); c.translate(x, y); c.scale(1.5, 1.5); const k2 = Math.sin(t * 22) * 13; c.fillStyle = '#25102e';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(s * 16, -18 - k2, s * 36, -4 - k2); c.quadraticCurveTo(s * 26, 0 - k2 * .4, s * 22, 7); c.quadraticCurveTo(s * 13, 2, 0, 9); c.fill(); c.beginPath(); c.moveTo(s * 2, -9); c.lineTo(s * 8, -19); c.lineTo(s * 9, -5); c.fill(); }
    c.beginPath(); c.arc(0, 0, 10, 0, TAU); c.fill(); c.fillStyle = '#ffdf5c'; c.beginPath(); c.arc(-4, -2, 2.4, 0, TAU); c.arc(4, -2, 2.4, 0, TAU); c.fill(); c.restore(); c.globalAlpha = 1;
  }
};
function onalti(h) { if (h.length === 4) h = '#' + h[1] + h[1] + h[2] + h[2] + h[3] + h[3]; const n = parseInt(h.slice(1, 7), 16); return [n >> 16, n >> 8 & 255, n & 255]; }
function karR(a, b, k) { const x = onalti(a), y = onalti(b); return '#' + x.map((q, i) => Math.round(q + (y[i] - q) * k).toString(16).padStart(2, '0')).join(''); }
function kar(a, b, k) { return karR(a, b, Math.max(0, Math.min(1, k))); }
