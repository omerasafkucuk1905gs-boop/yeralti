// =====================================================================================
// YERALTI 2 — 300 FİKİR: 1. PAKET (kazi3d.js ve kazi3d-esya.js'in kancalarına bağlanır)
// 1 çatlaklar · 12 çakıl düşer · 15 koyma önizlemesi · 19 kazı istatistiği · 47 damlayan su · 48 parlak cevher
// 51 yıldız ve ay · 57/267 kayan bulutlar · 162/163 katman ve sıcaklık · 264 kıvılcım · 270 grafik ayarı · 272 FPS
// 281 fare hassasiyeti · 282 ters fare · 287 pusula çubuğu · 294 kamera sallanması ayarı · 296 tuş listesi
// 297 ilk açılış eğitimi · 299 F2 ile fotoğraf
// =====================================================================================
const K3E = { ready: false, panel: null, dripT: 2, fps: 60, ft: 16, last: 0, tut: { yaw: 0, walk: 0, t: 0 } };
function k3eOpt() { if (!game.k3opt) game.k3opt = { sens: 1, invert: false, bob: true, compass: true, fps: false, q: 2 }; return game.k3opt; }
function k3eStats() { const S = game.k3; if (!S.stats) S.stats = { blocks: 0, ores: {}, kills: 0 }; return S.stats; }
const K3E_RARE = ['Mermer', 'Demir', 'Lületaşı', 'Zümrüt', 'Krom', 'Altın', 'Bor', 'Lapis', 'Ametist', 'Oltu Taşı', 'Kızıltaş', 'Geod', 'Elmas', 'Obsidyen', 'Meteor Taşı']; // nadirlik sırası (en nadiri sonda)
K3H.hud = K3H.hud || [];

// ===== KURULUM (ilk karede) =====
function k3eInit(G) {
  K3E.ready = true;
  // 1) çatlak dokuları (3 aşama)
  K3E.crackTex = [1, 2, 3].map(st => {
    const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d');
    g.strokeStyle = 'rgba(20,12,6,0.85)'; g.lineWidth = 2.5; let s = st * 97; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < st * 4; i++) { let x = 64, y = 64; g.beginPath(); g.moveTo(x, y); const a = R() * 6.28; for (let k = 0; k < 5 + st * 2; k++) { x += Math.cos(a + (R() - 0.5) * 1.4) * 9; y += Math.sin(a + (R() - 0.5) * 1.4) * 9; g.lineTo(x, y); } g.stroke(); }
    const t = new THREE.CanvasTexture(c); return t;
  });
  K3E.crack = new THREE.Mesh(new THREE.BoxGeometry(1.015, 1.015, 1.015), new THREE.MeshBasicMaterial({ map: K3E.crackTex[0], transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  K3E.crack.visible = false; G.scene.add(K3E.crack);
  // 15) koyma önizlemesi
  K3E.prev = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), new THREE.MeshBasicMaterial({ color: '#b9f6ca', transparent: true, opacity: 0.28, depthWrite: false }));
  K3E.prevEdge = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1, 1, 1)), new THREE.LineBasicMaterial({ color: '#69f0ae' }));
  K3E.prev.add(K3E.prevEdge); K3E.prev.visible = false; G.scene.add(K3E.prev);
  // 51) yıldızlar ve ay
  const sp = []; for (let i = 0; i < 700; i++) { const u = Math.random() * Math.PI * 2, v = 0.08 + Math.random() * 1.4; sp.push(Math.cos(u) * Math.cos(v) * 500, Math.sin(v) * 500, Math.sin(u) * Math.cos(v) * 500); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute(sp, 3));
  K3E.stars = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false })); G.scene.add(K3E.stars);
  K3E.moon = new THREE.Mesh(new THREE.SphereGeometry(16, 20, 12), new THREE.MeshBasicMaterial({ color: '#f4f0dc', fog: false })); G.scene.add(K3E.moon);
  // 57/267) kayan bulutlar
  const cc = document.createElement('canvas'); cc.width = 256; cc.height = 128; const cg = cc.getContext('2d');
  for (let i = 0; i < 14; i++) { const x = 40 + Math.random() * 176, y = 50 + Math.random() * 40, r = 20 + Math.random() * 34, gr = cg.createRadialGradient(x, y, 2, x, y, r); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); cg.fillStyle = gr; cg.fillRect(0, 0, 256, 128); }
  const ct = new THREE.CanvasTexture(cc); K3E.clouds = [];
  for (let i = 0; i < 14; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: ct, transparent: true, depthWrite: false, fog: false })); s.position.set(K3_SX / 2 + (Math.random() - 0.5) * 900, K3_TOP + 70 + Math.random() * 50, K3_SZ / 2 + (Math.random() - 0.5) * 900); s.scale.set(120 + Math.random() * 90, 45 + Math.random() * 25, 1); G.scene.add(s); K3E.clouds.push(s); }
  // 48) cevherler karanlıkta daha belirgin parlasın
  for (const k in K3.mats) if (k.startsWith('ore')) K3.mats[k].emissiveIntensity = 0.95;
  k3eQuality(k3eOpt().q);
}
function k3eQuality(q) { const o = k3eOpt(); o.q = q; if (K3.R) { K3.R.setPixelRatio([0.75, 1, Math.min(window.devicePixelRatio || 1, 1.5)][q] || 1); K3.w = 0; } }

// ===== ÇİZİM (her kare) =====
K3H.render.push(G => {
  if (!K3E.ready) k3eInit(G);
  const P = K3.P, now = performance.now();
  const fdt = K3E.last ? Math.min(0.1, (now - K3E.last) / 1000) : 0; // kare süresi (sn): bulutlar kare hızından bağımsız kayar
  if (K3E.last) { const dt = now - K3E.last; if (dt < 500) K3E.ft = K3E.ft * 0.92 + dt * 0.08; } K3E.last = now; K3E.fps = Math.round(1000 / K3E.ft);
  // 1) çatlak: kırılmak üzere olan blokta 3 aşama
  const T = K3.target, D = K3.dig;
  if (T && D && D.key === `${T.x},${T.y},${T.z}` && D.p > 0.05) { K3E.crack.visible = true; K3E.crack.position.set(T.x + 0.5, T.y + 0.5, T.z + 0.5); const st = Math.min(2, Math.floor(D.p * 3)); if (K3E.crack.material.map !== K3E.crackTex[st]) { K3E.crack.material.map = K3E.crackTex[st]; K3E.crack.material.needsUpdate = true; } }
  else K3E.crack.visible = false;
  // 15) koyma önizlemesi: koyulacak eşya seçiliyken yer yarı saydam görünür
  const slot = HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : '', placeable = ['obsidian', 'endBlack', 'sandstone', 'knightWood', 'ironBlock', 'tnt', 'ladder', 'campfire', 'tent', 'seed', 'tpStone', 'rail', 'station', 'robot', 'aquarium', 'chest', 'bed', 'egg', 'rocket'].includes(slot);
  const c = placeable && T && !K3.chestT && !(typeof K3X !== 'undefined' && K3X.mount) ? k3Cell(T) : null;
  if (c) { K3E.prev.visible = true; K3E.prev.position.set(c.x + 0.5, c.y + 0.5, c.z + 0.5); const bad = slot !== 'ladder' && k3BodyIn(c); K3E.prev.material.color.set(bad ? '#ff8a80' : '#b9f6ca'); K3E.prevEdge.material.color.set(bad ? '#ff1744' : '#69f0ae'); }
  else K3E.prev.visible = false;
  // 51, 57) gökyüzü: gece yıldız ve ay, gündüz kayan bulutlar (sadece yüzeye yakınken)
  const depth = K3_TOP - P.y, sf = Math.max(0, Math.min(1, 1 - (depth - 1) / 6)); let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  const cam = G.cam.position;
  K3E.stars.position.copy(cam); K3E.stars.material.opacity = nf * sf;
  K3E.moon.visible = nf > 0.3 && sf > 0.05; K3E.moon.position.set(cam.x - 300, cam.y + 380, cam.z - 220);
  for (const s of K3E.clouds) { s.position.x += 1.8 * fdt; /* saniyede 1,8 m */ if (s.position.x > K3_SX / 2 + 450) s.position.x -= 900; s.material.opacity = sf * (1 - nf * 0.7) * 0.9; s.visible = sf > 0.02; }
});

// ===== GÜNCELLEME (her kare) =====
K3H.update.push(dt => {
  const P = K3.P, depth = K3_TOP - P.y;
  // 299) F2: fotoğraf (albüme)
  if (pressed.has('F2')) { snapPhoto('3B Dünya'); showMsg('📷 Fotoğraf çekildi! Albüm: R'); }
  // 47) derinde tavandan damlayan su
  if (depth > 5 && !(typeof K3X !== 'undefined' && K3X.mount)) {
    K3E.dripT -= dt;
    if (K3E.dripT <= 0) {
      K3E.dripT = 1.5 + Math.random() * 3;
      const x = Math.floor(P.x + (Math.random() - 0.5) * 8), z = Math.floor(P.z + (Math.random() - 0.5) * 8);
      for (let y = Math.floor(P.y + 2); y < P.y + 9; y++) if (k3Solid(x, y, z)) { if (k3Get(x, y - 1, z) === B_HAVA) { K3.parts.push({ x: x + 0.3 + Math.random() * 0.4, y: y - 0.05, z: z + 0.3 + Math.random() * 0.4, vx: 0, vy: -0.5, vz: 0, t: 1.2, col: '#a8d8ff' }); K3E.drips = (K3E.drips || 0) + 1; if (Math.hypot(x - P.x, z - P.z) < 5) setTimeout(() => beep(1700 + Math.random() * 400, 0.03, 'sine', 0.012, -600), 600); } break; }
    }
  }
  k3eTutorial(dt);
});

// ===== KAZI: istatistik (19), çakıl düşmesi (12), kıvılcım (264) =====
if (typeof k3Break === 'function') {
  const k3eBreakOld = k3Break;
  k3Break = function (ray) {
    const i = k3Idx(ray.x, ray.y, ray.z), t = ray.type;
    k3eBreakOld(ray);
    if (K3.V[i] !== B_HAVA) return; // kırılmadı (ana kaya, sınır)
    const S = k3eStats(), I = K3_INFO[t]; S.blocks++;
    if (I && (I.gem || t === B_OBSIDYEN)) S.ores[I.ad] = (S.ores[I.ad] || 0) + 1;
    k3eGravel(ray.x, ray.y + 1, ray.z);
  };
}
function k3eGravel(x, y, z) { // altı boşalan çakıl aşağı düşer (üst üste olanlar da)
  for (let n = 0; n < 20 && k3Get(x, y, z) === B_CAKIL; n++, y++) {
    let ly = y - 1; while (ly > 0 && k3Get(x, ly, z) === B_HAVA) ly--;
    const land = ly + 1; if (land >= y || k3BodyIn({ x, y: land, z })) continue;
    const i = k3Idx(x, y, z); K3.V[i] = B_HAVA; k3MarkDug(i); game.k3.placed = (game.k3.placed || []).filter(p => p[0] !== i); k3Dirty(x, y, z);
    k3SetBlock({ x, y: land, z }, B_CAKIL);
    for (let k = 0; k < 6; k++) K3.parts.push({ x: x + Math.random(), y: land + 1, z: z + Math.random(), vx: (Math.random() - 0.5) * 2, vy: Math.random() * 2, vz: (Math.random() - 0.5) * 2, t: 0.6, col: '#b8b2aa' });
    beep(120, 0.08, 'triangle', 0.03, -40);
  }
}
if (typeof k3Burst === 'function') {
  const k3eBurstOld = k3Burst;
  k3Burst = function (ray, n, color) {
    k3eBurstOld(ray, n, color);
    const hard = ray.type === B_TAS || ray.type === B_OBSIDYEN || ray.type === B_DEMIRBLOK || (K3_INFO[ray.type] && K3_INFO[ray.type].gem);
    if (hard && !color && Math.random() < 0.7) { const hx = ray.o[0] + ray.dir[0] * ray.t, hy = ray.o[1] + ray.dir[1] * ray.t, hz = ray.o[2] + ray.dir[2] * ray.t; for (let k = 0; k < 3; k++) K3.parts.push({ x: hx, y: hy, z: hz, vx: (Math.random() - 0.5) * 5 - ray.dir[0] * 2, vy: 1 + Math.random() * 3, vz: (Math.random() - 0.5) * 5 - ray.dir[2] * 2, t: 0.25 + Math.random() * 0.2, col: '#ffcc55' }); } // kıvılcım
  };
}
if (typeof k3xKill === 'function') { const old = k3xKill; k3xKill = function (z) { if (!z.dead) { z.dead = true; k3eStats().kills++; } return old(z); }; /* her zombi bir kez sayılır */ }

// ===== EKRAN: katman ve sıcaklık (162, 163), pusula çubuğu (287), FPS (272), eğitim (297) =====
function k3eLayer(d) { return d <= 0 ? 'Yüzey' : d < 7 ? 'Toprak katmanı' : d < 22 ? 'Kil ve kaya' : d < 50 ? 'Kaya katmanı' : d < K3_TOP - 5 ? 'Derin kaya' : 'Ana kaya'; }
K3H.hud.push(() => {
  const P = K3.P, o = k3eOpt(), d = Math.max(0, Math.round(K3_TOP - P.y));
  // katman ve sıcaklık: derine indikçe ısınır (yaklaşık her 4 m'de 1 °C — oyun için hızlandırılmış)
  const temp = Math.round(15 + d / 4), txt = `🌡 ${temp}°C · ${k3eLayer(d)}${o.fps ? ` · ${K3E.fps} FPS` : ''}`;
  ctx.font = 'bold 13px system-ui, sans-serif'; const w = ctx.measureText(txt).width + 22, x0 = VIEW_W / 2 + 116;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(x0, 14, w, 26, 13); ctx.fill(); text(txt, x0 + 11, 32, 'bold 13px system-ui, sans-serif', temp > 25 ? '#ffab91' : '#e0f2f1');
  // pusula çubuğu
  if (o.compass) {
    const cx = VIEW_W / 2, y = 48, W = 300, h = -P.yaw, wrap = a => { a = (a + Math.PI) % (Math.PI * 2); if (a < 0) a += Math.PI * 2; return a - Math.PI; };
    ctx.fillStyle = 'rgba(0,0,0,0.45)'; roundRect(cx - W / 2, y, W, 16, 8); ctx.fill();
    for (let deg = 0; deg < 360; deg += 15) { const r = wrap(deg * Math.PI / 180 - h); if (Math.abs(r) > 1.75) continue; const px = cx + r / 1.75 * (W / 2 - 10); const card = { 0: 'K', 90: 'D', 180: 'G', 270: 'B' }[deg]; if (card) text(card, px, y + 13, 'bold 12px system-ui, sans-serif', card === 'K' ? '#ff8a80' : '#fff', 'center'); else { ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(px - 0.5, y + 5, 1, deg % 45 ? 4 : 7); } }
    ctx.fillStyle = '#ffd54f'; ctx.beginPath(); ctx.moveTo(cx - 5, y + 16); ctx.lineTo(cx + 5, y + 16); ctx.lineTo(cx, y + 10); ctx.fill();
  }
  k3eTutorialDraw();
});

// ===== İLK AÇILIŞ EĞİTİMİ (297): bak, yürü, kaz, eşya seç, harita =====
const K3E_TUT = [
  ['👀 Etrafına bak', 'Fareyi oynat (önce ekrana tıkla)', 'Sağ tarafı sürükle'],
  ['🚶 Yürü', 'W A S D tuşları', 'Sol alttaki joystick'],
  ['⛏ Kaz', 'Sol tıkı basılı tut', '⛏ düğmesine basılı tut'],
  ['🎒 Eşya seç ve kullan', '1-9 ile seç, sağ tık / E ile kullan', 'Alttaki kutuya dokun, E ile kullan'],
  ['📍 Harita ve menü', 'M: harita · Tab: menü · ESC: duraklat', 'Sol üstteki BÜYÜK düğmesi: harita'],
];
function k3eTutorial(dt) {
  const S = game.k3; if (S.tut === undefined) S.tut = (S.dug || []).length > 20 ? 99 : 0; // eski / deneyimli oyuncuya gösterilmez
  if (S.tut >= K3E_TUT.length) return;
  const P = K3.P, E = K3E.tut;
  if (E.py === undefined) { E.py = P.yaw; E.px = P.x; E.pz = P.z; E.b0 = k3eStats().blocks; E.sel = hotbarSel; }
  E.t += dt;
  const next = () => { S.tut++; E.t = 0; E.b0 = k3eStats().blocks; E.sel = hotbarSel; happySound(); };
  if (S.tut === 0) { E.yaw += Math.abs(P.yaw - E.py); E.py = P.yaw; if (E.yaw > 1.5) next(); }
  else if (S.tut === 1) { E.walk += Math.hypot(P.x - E.px, P.z - E.pz); E.px = P.x; E.pz = P.z; if (E.walk > 4) next(); }
  else if (S.tut === 2) { if (k3eStats().blocks > E.b0) next(); }
  else if (S.tut === 3) { if (hotbarSel !== E.sel) next(); }
  else if (S.tut === 4) { if (E.t > 6 || K3.bigMap) next(); }
}
function k3eTutorialDraw() {
  const S = game.k3; if (S.tut === undefined || S.tut >= K3E_TUT.length) return;
  const [title, pc, ph] = K3E_TUT[S.tut], phone = isPhone(), w = 380, x = VIEW_W / 2 - w / 2, y = VIEW_H - 166; // ipucu kutusunun üstünde, nişangâhtan uzakta
  ctx.fillStyle = 'rgba(13,71,161,0.85)'; roundRect(x, y, w, 40, 12); ctx.fill(); ctx.strokeStyle = '#90caf9'; ctx.lineWidth = 2; ctx.stroke();
  text(`${S.tut + 1}/${K3E_TUT.length} ${title}`, x + 12, y + 17, 'bold 14px system-ui, sans-serif', '#fff');
  text(phone ? ph : pc, x + 12, y + 34, '12px system-ui, sans-serif', '#bbdefb');
  uiButton(x + w - 58, y + 8, 50, 24, 'Geç ✕', () => { S.tut = 99; }, { bg: 'rgba(0,0,0,0.35)', font: 'bold 11px system-ui, sans-serif' });
}

// ===== HARİTA EKRANINA: İSTATİSTİK (19, 100), AYARLAR (270, 272, 281, 282, 287, 294), TUŞLAR (296) =====
if (typeof k3BigMap === 'function') {
  const k3eBigMapOld = k3BigMap;
  k3BigMap = function () {
    if (!K3E.panel) k3eBigMapOld();
    else { ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ({ stats: k3eStatsPanel, opts: k3eOptsPanel, keys: k3eKeysPanel })[K3E.panel](); uiButton(VIEW_W - 150, 20, 130, 34, '✕ KAPAT (M)', () => { K3.bigMap = false; K3E.panel = null; }, { bg: '#c62828', font: 'bold 13px system-ui, sans-serif' }); }
    [['📊 İSTATİSTİK', 'stats'], ['⚙ AYARLAR', 'opts'], ['❓ TUŞLAR', 'keys']].forEach(([l, p], i) => uiButton(VIEW_W - 150 - (3 - i) * 136, 20, 128, 34, K3E.panel === p ? '◀ HARİTA' : l, () => { K3E.panel = K3E.panel === p ? null : p; }, { bg: K3E.panel === p ? '#455a64' : '#263238', border: '#4fc3f7', font: 'bold 12px system-ui, sans-serif' }));
  };
}
K3H.update.push(() => { if (!K3.bigMap) K3E.panel = null; });
function k3ePanelBox(title) { const w = 640, h = 420, x = (VIEW_W - w) / 2, y = 70; ctx.fillStyle = '#1b2631'; roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 2; ctx.stroke(); text(title, x + 24, y + 36, 'bold 20px system-ui, sans-serif', '#ffe082'); return { x, y, w, h }; }
function k3eStatsPanel() {
  const { x, y } = k3ePanelBox('📊 KAZI İSTATİSTİĞİ'), S = k3eStats(), k3 = game.k3, open = (k3.opened || []).length, all = K3.chests.length;
  const rare = K3E_RARE.filter(n => S.ores[n]).pop();
  const rows = [['Kazılan blok', S.blocks], ['En derin nokta', `${k3.best || 0} m`], ['En nadir cevher', rare || '—'], ['Açılan sandık', `${open} / ${all} (kalan ${Math.max(0, all - open)})`], ['Yenilen zombi', S.kills || 0]];
  rows.forEach(([a, b], i) => { text(a, x + 30, y + 80 + i * 30, '15px system-ui, sans-serif', '#b0bec5'); text(String(b), x + 250, y + 80 + i * 30, 'bold 15px system-ui, sans-serif', '#fff'); });
  text('Bulunan cevherler (nadirlik sırasıyla)', x + 30, y + 248, 'bold 15px system-ui, sans-serif', '#ffe082');
  K3E_RARE.forEach((n, i) => { const cx = x + 30 + (i % 5) * 118, cy = y + 275 + Math.floor(i / 5) * 25; text(fitText(`${n}: ${S.ores[n] || 0}`, '13px system-ui, sans-serif', 112), cx, cy, '13px system-ui, sans-serif', S.ores[n] ? '#fff' : '#607d8b'); });
}
function k3eOptsPanel() {
  const { x, y } = k3ePanelBox('⚙ AYARLAR'), o = k3eOpt(), row = (i, label, val, fn, extra) => { const yy = y + 70 + i * 46; text(label, x + 30, yy + 22, '15px system-ui, sans-serif', '#cfd8dc'); if (extra) extra(yy); else uiButton(x + 330, yy, 150, 34, val, fn, { bg: '#37474f', border: '#90a4ae', font: 'bold 13px system-ui, sans-serif' }); };
  row(0, 'Fare / dokunma hassasiyeti', '', null, yy => { uiButton(x + 330, yy, 40, 34, '−', () => { o.sens = Math.max(0.3, Math.round((o.sens - 0.1) * 10) / 10); }, { bg: '#37474f' }); text(`${o.sens.toFixed(1)}x`, x + 405, yy + 23, 'bold 15px system-ui, sans-serif', '#fff', 'center'); uiButton(x + 440, yy, 40, 34, '+', () => { o.sens = Math.min(2.5, Math.round((o.sens + 0.1) * 10) / 10); }, { bg: '#37474f' }); });
  row(1, 'Ters fare (yukarı-aşağı)', o.invert ? 'AÇIK' : 'KAPALI', () => { o.invert = !o.invert; });
  row(2, 'Kamera sallanması', o.bob !== false ? 'AÇIK' : 'KAPALI', () => { o.bob = o.bob === false; });
  row(3, 'Pusula çubuğu', o.compass ? 'AÇIK' : 'KAPALI', () => { o.compass = !o.compass; });
  row(4, 'FPS göstergesi', o.fps ? 'AÇIK' : 'KAPALI', () => { o.fps = !o.fps; });
  row(5, 'Grafik kalitesi', '', null, yy => ['DÜŞÜK', 'ORTA', 'YÜKSEK'].forEach((l, q) => uiButton(x + 330 + q * 92, yy, 86, 34, l, () => k3eQuality(q), { bg: o.q === q ? '#2e7d32' : '#37474f', font: 'bold 12px system-ui, sans-serif' })));
  row(6, 'İlk açılış eğitimini tekrar göster', 'BAŞLAT', () => { game.k3.tut = 0; K3E.tut = { yaw: 0, walk: 0, t: 0 }; K3.bigMap = false; K3E.panel = null; });
  text('Yavaş bilgisayarda ya da telefonda DÜŞÜK seç: oyun daha akıcı olur.', x + 30, y + 404, '12px system-ui, sans-serif', '#90a4ae');
}
function k3eKeysPanel() {
  const { x, y } = k3ePanelBox('❓ NASIL OYNANIR?');
  const cols = [ // 3 sütun: yazılar sütun genişliğine sığdırılır (yandakine değmez)
    [['Fare', 'etrafına bak'], ['W A S D', 'yürü'], ['Shift', 'koş'], ['Boşluk', 'zıpla / yüz / tırman'], ['Sol tık', 'kaz'], ['F', 'vur'], ['Sağ tık / E', 'kullan, aç, bin/in'], ['1 - 9', 'eşya seç'], ['L', 'lamba as'], ['Q', 'merdiveni seç']],
    [['M', 'harita · YER ARA'], ['Tab', 'menü'], ['C', 'çanta'], ['K', 'market'], ['İ (i)', 'telefon'], ['T', 'tablet'], ['G', 'madenleri sat'], ['H', 'can iksiri iç'], ['O', 'oksijen tüpü'], ['ESC / P', 'duraklat']],
    [['R', 'albüm (F-16: radar)'], ['F2', 'fotoğraf çek'], ['V', 'elitra'], ['Ğ', 'ışınlanma taşı'], ['J', 'başarımlar'], ['X', 'yetenekler'], ['Y', 'evcil hayvanlar'], ['Z', 'şans çarkı'], ['I / Ü', 'lig / dünya haritası'], ['Ç / Ö', 'gazete / müzik']],
  ];
  const cw = 196;
  cols.forEach((col, ci) => col.forEach(([k, v], i) => { const cx = x + 22 + ci * (cw + 8), cy = y + 72 + i * 32; text(fitText(k, 'bold 13px system-ui, sans-serif', 68), cx, cy, 'bold 13px system-ui, sans-serif', '#ffe082'); text(fitText(v, '13px system-ui, sans-serif', cw - 76), cx + 72, cy, '13px system-ui, sans-serif', '#eceff1'); }));
}
