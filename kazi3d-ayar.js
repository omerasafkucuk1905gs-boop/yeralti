// =====================================================================================
// YERALTI 2 — 300 FİKİR: 5. PAKET (3. KISIM) — KARAKTER VE HAREKET, GRAFİK, KONTROLLER
// 221 çömelme (Ctrl) · 222 duvara tırmanma (Boşluk + W) · 223 sürünme · 224 oksijen çubuğu · 225 çamur · 226 ayak sesi
// 227 nefes nefese · 228 acıkma ve susama · 229 kıyafetler · 230 kask çıkartması · 231 sırt çantası · 232 3. şahıs kamera (F5)
// 233 ayna · 234 el sallama / alkış (Ş) · 235 beceri ağacı · 236 sendeleme · 237 yorgunluk · 239 zıplama botu · 240 koşu ayakkabısı
// 261 yeni dokular (mermer, granit, kumtaşı, kömür) · 262 kabartma (normal map) · 263 su dalgası · 265 toz ve duman
// 266 ekran sarsıntısı ayarı · 268 güneşe göre dönen gölgeler · 269/271 görüş mesafesi · 273 renk filtresi · 274 kenar yumuşatma
// 275 blok çizgisi · 276 yükleme ekranında bilgiler (index.html) · 277 sallanan çimen ve ağaçlar · 278 ayak izi · 279 kazma izi
// 280 su altında kabarcık · 283 tuş atama · 284 oyun kolu · 285 nişangâh · 288 görev oku · 289 kayıt yuvaları · 290 tohum
// 291 2B görünüm · 292 ses ayarları · 293 büyük yazı ve renk körlüğü · 298 büyük dokunmatik düğmeler · 300 açılış sahnesi
// =====================================================================================
const K3C = { o2: 100, st: 100, foot: 0, steps: 0, prints: [], marks: [], smoke: [], pvy: 0, intro: null, gp: { b: [] } };
const B_CAMUR = 46, B_KOMUR = 47;
K3H.hud = K3H.hud || [];
function k3cO() { const o = k3eOpt(); for (const [k, v] of Object.entries({ view: 2, filter: 0, aa: false, grid: false, shake: true, shadow: false, sfx: 1, amb: 1, big: false, cb: false, cross: 0, bigBtn: false, twoD: false, intro: true, keys: {} })) if (o[k] === undefined) o[k] = v; return o; }

// ===== YENİ BLOKLAR VE DOKULAR (225, 261) =====
K3_INFO[B_CAMUR] = { ad: 'Çamur (yavaşlatır)', sert: 0.4, t2: 'DIRT' }; K3_INFO[B_KOMUR] = { ad: 'Kömür', sert: 0.9 };
Object.assign(K3_PAINT, { camur: ['toprak', '#4e3424', 1.9], komur: ['kaya', '#55524e', 1.3] });
if (typeof k3MatKey === 'function') { const old = k3MatKey; k3MatKey = function (t, top) { return t === B_CAMUR ? 'camur' : t === B_KOMUR ? 'komur' : old(t, top); }; }
if (typeof k3PaintTex === 'function') {
  const old = k3PaintTex;
  k3PaintTex = function (cv, key, em) {
    const g = cv.getContext('2d'), S = cv.width;
    if (typeof B_MERMER !== 'undefined' && key === 'ore' + B_MERMER) { // 261) damarlı mermer
      if (em) { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); return; }
      g.fillStyle = '#eeeae4'; g.fillRect(0, 0, S, S); let s = 99; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < 900; i++) { g.fillStyle = `rgba(${R() < 0.5 ? '120,115,110' : '255,255,255'},0.05)`; g.beginPath(); g.arc(R() * S, R() * S, 4 + R() * 18, 0, 7); g.fill(); }
      for (let v = 0; v < 9; v++) { g.strokeStyle = `rgba(90,88,95,${0.25 + R() * 0.35})`; g.lineWidth = 0.6 + R() * 2.5; g.beginPath(); let x = R() * S, y = 0; g.moveTo(x, y); while (y < S) { x += (R() - 0.5) * 50; y += 20 + R() * 30; g.lineTo(x, y); } g.stroke(); }
    } else old(cv, key, em);
    if (em) return;
    if (key === 'kumtasi') { for (let y = 0; y < S; y += 18 + (y * 7) % 22) { g.fillStyle = `rgba(${(y % 3) ? '120,80,30' : '255,240,200'},0.12)`; g.fillRect(0, y, S, 6 + (y % 9)); } } // katmanlı kumtaşı
    if (key === 'anakaya' || key === 'tas') { let s = key.length * 31; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 700; i++) { g.fillStyle = ['rgba(20,20,20,0.18)', 'rgba(230,225,220,0.1)', 'rgba(150,90,70,0.12)'][i % 3]; g.fillRect(R() * S, R() * S, 1 + R() * 2.5, 1 + R() * 2.5); } } // granit benekleri
    if (key === 'komur') { let s = 7; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 40; i++) { const x = R() * S, y = R() * S, r = 10 + R() * 22; g.fillStyle = '#151515'; g.beginPath(); for (let k = 0; k < 6; k++) { const a = k * 1.05 + R() * 0.4; k ? g.lineTo(x + Math.cos(a) * r, y + Math.sin(a) * r) : g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); } g.fill(); g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(x - r * 0.3, y - r * 0.3, r * 0.3, 2); } }
    if (key === 'camur') { let s = 3; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,0.12)'; g.beginPath(); g.ellipse(R() * S, R() * S, 6 + R() * 20, 3 + R() * 8, R() * 3, 0, 7); g.fill(); } }
    if (k3cO().grid && key !== 'su' && key !== 'lav') { g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 3; for (let i = 0; i <= S; i += S / 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); } } // 275) blok çizgisi
  };
}
if (typeof k3Generate === 'function') { const old = k3Generate; k3Generate = function (seed) { old(seed); try { k3cGenerate(seed); } catch (e) { console.warn(e); } }; }
function k3cGenerate(seed) {
  const V = K3.V; let s = (seed * 131 + 5) % 233280; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 45; i++) { let x = 2 + Math.floor(R() * (K3_SX - 4)), y = K3_TOP - 6 - Math.floor(R() * 30), z = 2 + Math.floor(R() * (K3_SZ - 4)); for (let k = 0; k < 4; k++) { if (x > 1 && z > 1 && x < K3_SX - 2 && z < K3_SZ - 2 && V[k3Idx(x, y, z)] === B_TAS) V[k3Idx(x, y, z)] = B_KOMUR; x += Math.round(R() * 2 - 1); z += Math.round(R() * 2 - 1); } }
  const pd = K3.pond; if (pd) for (let z = pd.z - 10; z <= pd.z + 10; z++) for (let x = pd.x - 13; x <= pd.x + 13; x++) { const e = ((x - pd.x) / 10) ** 2 + ((z - pd.z) / 7) ** 2; if (e > 1.05 && e < 1.45 && x > 1 && z > 1 && V[k3Idx(x, K3_TOP - 1, z)] === B_CIMEN && R() < 0.7) V[k3Idx(x, K3_TOP - 1, z)] = B_CAMUR; }
}

// ===== MENÜ: karakter yükseltmeleri, ayna =====
[
  { id: 'canta', ad: 'Sırt çantası', ic: '🎒', tl: 100, tab: 'alet', buy: 1, max: 3, info: 'Her seviye satışlara +%5 kazanç (daha çok taşırsın).' },
  { id: 'bot', ad: 'Zıplama botu', ic: '🥾', tl: 80, tab: 'alet', buy: 1, max: 3, info: 'Daha yükseğe zıplarsın.' },
  { id: 'ayakkabi', ad: 'Koşu ayakkabısı', ic: '👟', tl: 90, tab: 'alet', buy: 1, max: 2, info: 'Daha hızlı yürürsün.' },
  { id: 'ayna', ad: 'Ayna (kendini gör)', ic: '🔲', tl: 30, obj: true, wall: true },
].forEach(k3pItem);
K3B.models.ayna = (o, g) => { g.add(k3yB(1.0, 1.5, 0.06, k3yM('#8d6e63'), 0, 0, 0)); const m = new THREE.Mesh(new THREE.PlaneGeometry(0.88, 1.38), new THREE.MeshBasicMaterial({ color: '#b0bec5' })); m.position.z = 0.035; g.add(m); g.userData.glass = m; g.rotation.y = o.a || 0; return g; };
K3B.onPlace.ayna = o => { o.a = Math.atan2(o.fx || 0, o.fz || 0); };
K3B.acts.ayna = () => showMsg('🔲 Aynada kendini görüyorsun! Kıyafetini M → KİTAP → Karakter\'den değiştir.');

// ===== KIYAFET (229, 230, 231) =====
const K3C_SUITS = ['#ef6c00', '#1e88e5', '#43a047', '#8e24aa', '#e53935', '#ffd54f'], K3C_HELMS = ['#fdd835', '#eceff1', '#e53935', '#1e88e5', '#ffb300'], K3C_STICK = ['yok', '⭐', '❤', '⚡', '🌙'];
function k3cLook() { const S = game.k3; return S.look || (S.look = { suit: 0, helm: 0, vest: true, glove: false, stick: 0 }); }
function k3cDress(av) {
  const L = k3cLook(), U = av.userData, M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  av.traverse(m => { if (!m.isMesh || !m.material.color) return; const h = m.material.color.getHexString(); if (h === 'ef6c00') { m.material = m.material.clone(); m.material.color.set(K3C_SUITS[L.suit]); } if (h === 'fdd835') { m.material = m.material.clone(); m.material.color.set(K3C_HELMS[L.helm]); if (L.helm === 4) { m.material.metalness = 0.7; m.material.roughness = 0.25; } } if (h === 'e0e0e0') m.visible = L.vest; });
  if (L.glove) for (const a of [U.armL, U.armR]) { const gm = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.14, 0.17), M('#3e2723')); gm.position.set(0, -0.58, 0); a.add(gm); }
  if (L.stick) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.font = '48px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(K3C_STICK[L.stick], 32, 36); const t = new THREE.CanvasTexture(cv); const p = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.14), new THREE.MeshBasicMaterial({ map: t, transparent: true })); p.position.set(0.2, 0.33, 0.02); p.rotation.y = Math.PI / 2; U.head.add(p); }
  const bag = (k3pT().canta || 0); if (bag) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.3 + bag * 0.08, 0.16 + bag * 0.03), M('#5d4037')); b.position.set(0, 1.1, 0.22); av.add(b); }
  return av;
}
// ===== KARAKTER: her kare =====
K3H.update.push(dt => {
  const P = K3.P, S = game.k3, O = k3cO(), M = typeof K3X !== 'undefined' && K3X.mount, L = K3P.lines, T2 = k3pT();
  const lx = K3C.lx === undefined ? P.x : K3C.lx, lz = K3C.lz === undefined ? P.z : K3C.lz, moved = Math.hypot(P.x - lx, P.z - lz);
  // 300) açılış sahnesi sırasında oyuncu bekler
  if (K3C.intro) { if (K3C.intro.p) Object.assign(P, K3C.intro.p); if (K3C.intro.t > 0.6 && (pressed.size || mouse.down || K3.digHeld)) { K3C.intro = null; game.k3.introSeen = true; K3.digHeld = false; mouse.down = false; } K3C.lx = P.x; K3C.lz = P.z; return; }
  const ctrl = (keys.has('ControlLeft') || keys.has('ControlRight')) && !M;
  // 223) sürünme: Ctrl basılıyken boy kısalır; başın üstü doluysa kalkamazsın
  if (ctrl) K3C.crawl = true; else if (K3C.crawl) { K3C.crawl = false; if (k3Collide(P.x, P.y, P.z)) K3C.crawl = true; }
  // 221) çömelme: yavaş yürür, kenardan düşmez
  if (ctrl && !M && moved > 0) { P.x = lx + (P.x - lx) * 0.5; P.z = lz + (P.z - lz) * 0.5; if (K3C.wasGround && !k3Solid(Math.floor(P.x), Math.floor(P.y - 0.05), Math.floor(P.z)) && !k3Solid(Math.floor(P.x), Math.floor(P.y - 1.05), Math.floor(P.z)) && K3_TOP - P.y > -50) { P.x = lx; P.z = lz; P.y = K3C.ly; P.vy = 0; P.ground = true; } }
  // 225) çamur: yavaşlatır
  const under = k3Get(Math.floor(P.x), Math.floor(P.y - 0.05), Math.floor(P.z));
  if (under === B_CAMUR && P.ground && !M) { P.x = lx + (P.x - lx) * 0.6; P.z = lz + (P.z - lz) * 0.6; }
  // 240) koşu ayakkabısı
  if ((T2.ayakkabi || 0) && P.ground && !M && !ctrl && moved > 0.001 && under !== B_CAMUR) { const k = 0.12 * T2.ayakkabi, dx = (P.x - lx) * k, dz = (P.z - lz) * k; if (!k3Collide(P.x + dx, P.y, P.z)) P.x += dx; if (!k3Collide(P.x, P.y, P.z + dz)) P.z += dz; }
  // 227) koşunca nefes nefese
  const run = (keys.has('ShiftLeft') || keys.has('ShiftRight')) && !M && moved > 0.04 && P.ground;
  K3C.st = Math.max(0, Math.min(100, K3C.st + (run ? -dt * 11 : dt * 14))); if (K3C.st <= 0) K3C.tired = true; if (K3C.st > 45) K3C.tired = false;
  if (K3C.tired && run) { P.x = lx + (P.x - lx) * 0.7; P.z = lz + (P.z - lz) * 0.7; K3C.pantT = (K3C.pantT || 0) - dt; if (K3C.pantT <= 0) { K3C.pantT = 0.55; beep(180, 0.18, 'sine', 0.008 * O.sfx, -60); } }
  if (K3C.st < 100) L.push([K3C.tired ? '😓 Nefes nefese! Biraz yürü' : `🏃 Nefes %${Math.round(K3C.st)}`, K3C.tired ? '#ff8a80' : '#b2ebf2']);
  // 222) duvara tutunarak tırman: havadayken Boşluk + W, önünde duvar
  if (!M && !P.ground && keys.has('Space') && (keys.has('KeyW') || keys.has('ArrowUp')) && !K3.swim && P.energy > 3) { const fx = -Math.sin(P.yaw) * 0.45, fz = -Math.cos(P.yaw) * 0.45; if (k3Collide(P.x + fx, P.y, P.z + fz) || k3Collide(P.x + fx, P.y + 1, P.z + fz)) { P.vy = 2.4; P.energy = Math.max(0, P.energy - dt * 9); if (!K3C.climbSaid) { K3C.climbSaid = true; showMsg('🧗 Duvara tutunup tırmanıyorsun! (enerji harcar)'); } } }
  // 239) zıplama botu
  if (pressed.has('Space') && K3C.wasGround && !P.ground && P.vy > 5 && (T2.bot || 0)) P.vy += 1.1 * T2.bot;
  // 236) sendeleme
  if (P.ground && K3C.pvy < -12.5 && !M) { K3C.wob = 1.3; showMsg('😵 Ayy! Yüksekten düşünce biraz sendeledin.'); for (let i = 0; i < 8; i++) K3.parts.push({ x: P.x + Math.cos(i) * 0.4, y: P.y + 2, z: P.z + Math.sin(i) * 0.4, vx: Math.cos(i), vy: 2, vz: Math.sin(i), t: 0.8, col: '#ffeb3b' }); }
  K3C.wob = Math.max(0, (K3C.wob || 0) - dt);
  // 224, 280) oksijen ve kabarcıklar
  const head = k3Get(Math.floor(P.x), Math.floor(P.y + (K3C.crawl ? 0.6 : K3_EYE)), Math.floor(P.z)) === B_SU;
  K3C.under = head; K3C.o2 = Math.max(0, Math.min(100, K3C.o2 + (head ? -dt * 5 : dt * 30)));
  if (head) { if (Math.random() < 0.3) K3.parts.push({ x: P.x + (Math.random() - 0.5) * 0.6, y: P.y + 1.4, z: P.z + (Math.random() - 0.5) * 0.6, vx: 0, vy: 1.6, vz: 0, t: 0.5, col: '#e1f5fe' }); if (K3C.o2 <= 0) { game.hp = Math.max(0, game.hp - dt * 4); K3.hurt = 0.3; if (message.t <= 0) showMsg('🔵 Oksijenin bitti! Hemen yüzeye çık (Boşluk).'); } }
  if (K3C.o2 < 100) L.push([`🔵 Oksijen %${Math.round(K3C.o2)}`, K3C.o2 < 30 ? '#ff8a80' : '#81d4fa']);
  // 228) acıkma ve susama (yavaş; aç kalınca enerji yavaş dolar)
  if (typeof S.hun !== 'number') { S.hun = 100; S.thr = 100; }
  S.hun = Math.max(0, S.hun - dt * 100 / 1500); S.thr = Math.max(0, S.thr - dt * 100 / 1100);
  if (S.hun < 20 || S.thr < 20) { P.energy = Math.max(0, P.energy - dt * 4); K3C.needT = (K3C.needT || 0) - dt; if (K3C.needT <= 0) { K3C.needT = 60; showMsg(S.hun < 20 ? '🍞 Acıktın! Yiyecek ye, meyve topla ya da M → KİTAP → Karakter → Ekmek ye.' : '💧 Susadın! Lavabo, çeşme, kuyu ya da suya bakıp E ile su iç.'); } }
  if (S.hun < 60) L.push([`🍞 Tokluk %${Math.round(S.hun)}`, S.hun < 20 ? '#ff8a80' : '#ffe0b2']); if (S.thr < 60) L.push([`💧 Su %${Math.round(S.thr)}`, S.thr < 20 ? '#ff8a80' : '#b3e5fc']);
  // 235) beceri: keşif → fener pili yavaş biter
  const sk = S.sk || {}; if (sk.kesif && K3_TOP - P.y > 3) S.bat = Math.min(100, (S.bat || 0) + dt / 7 * 0.15 * sk.kesif);
  // 226) ayak sesi, 278) ayak izi
  if (P.ground && moved > 0.01 && !M) { K3C.foot += moved; K3C.steps += moved;
    if (K3C.foot > (run ? 1.3 : 1.0)) { K3C.foot = 0; const v = 0.014 * O.sfx; let winter = false; try { winter = isWinter(); } catch (e) { /* yok */ }
      if (k3InWater(0.1)) beep(300, 0.12, 'sine', v, -150); else if (under === B_CIMEN) winter && K3_TOP - P.y < 1.5 ? beep(1800, 0.04, 'triangle', v * 0.6, -400) : beep(120, 0.06, 'triangle', v); else if (under === B_TAS || under === B_ANAKAYA || under === B_KUMTASI || under === B_SERAMIK) beep(420, 0.03, 'square', v * 0.6); else if (under === B_PARKE || under === B_ISKELE) beep(220, 0.05, 'sine', v); else if (under === B_CAKIL || under === B_TOPRAK || under === B_KIL) { beep(160, 0.03, 'sawtooth', v * 0.5); } else if (under === B_BUZ) beep(2200, 0.03, 'sine', v * 0.5); else if (under === B_CAMUR) beep(90, 0.12, 'sine', v, -40); else beep(200, 0.04, 'triangle', v);
      if (under === B_CAMUR || (winter && under === B_CIMEN && K3_TOP - P.y < 1.5)) k3cPrint(P.x, P.y, P.z, P.yaw, (K3C.side = !K3C.side)); } }
  // 237) yorgunluk mesajı
  if (P.energy < 12 && !K3C.tiredSaid) { K3C.tiredSaid = true; showMsg('😴 Çok yoruldun: sandalyeye otur, yatakta uyu ya da biraz dur, dinlen.'); } if (P.energy > 40) K3C.tiredSaid = false;
  // 234) el salla (Ş) · Shift+Ş: alkış · 232) F5: kamera
  if (pressed.has('KeyŞ')) { const clap = keys.has('ShiftLeft') || keys.has('ShiftRight'); K3P.emote = { k: clap ? 'clap' : 'wave', t: 2.4 }; showMsg(clap ? '👏 Alkış!' : '👋 El salladın!'); if (clap) for (let i = 0; i < 6; i++) setTimeout(() => beep(1500, 0.03, 'square', 0.02), i * 160); }
  if (K3P.emote) { K3P.emote.t -= dt; if (K3P.emote.t <= 0) K3P.emote = null; }
  if (pressed.has('F5')) { K3P.third = !K3P.third; showMsg(K3P.third ? '🎥 3. şahıs kamera (F5: geri)' : '🎥 1. şahıs kamera'); }
  K3C.pvy = P.vy; K3C.wasGround = P.ground; K3C.lx = P.x; K3C.lz = P.z; K3C.ly = P.y;
  // 284) oyun kolu
  k3cGamepad(dt);
  // 266) sarsıntı ayarı
  if (!O.shake) K3.shake = 0; else if (K3.shake > 0) K3.shake = Math.max(0, K3.shake - dt);
});
// 223) sürünürken boy kısa: çarpışma
if (typeof k3Collide === 'function') { const old = k3Collide; k3Collide = function (x, y, z) { if (!K3C.crawl) return old(x, y, z); for (let yy = Math.floor(y); yy <= Math.floor(y + 0.78); yy++) for (let zz = Math.floor(z - K3_RAD); zz <= Math.floor(z + K3_RAD); zz++) for (let xx = Math.floor(x - K3_RAD); xx <= Math.floor(x + K3_RAD); xx++) if (k3Solid(xx, yy, zz)) return true; return false; }; }
// 228) yemek ve su: yiyecek eşyası, meyve, lavabo, çeşme, kuyu, su
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const S = game.k3, P = K3.P, r = old(slot, ray, ob);
    if (slot === 'food') S.hun = Math.min(100, (S.hun || 0) + 40);
    if (ob && ob.k === 'lavabo') S.thr = 100;
    const near = o => o && Math.hypot(o.x - P.x, o.z - P.z) < 2 && Math.abs((o.y || K3_TOP) - P.y) < 2.5;
    if (typeof K3Y !== 'undefined' && (near(K3Y.fountain) || near(K3Y.villageWell))) S.thr = 100;
    if (typeof K3Y !== 'undefined' && K3Y.trees.some(t => near(t) && t.k !== 'agac')) S.hun = Math.min(100, (S.hun || 0) + 20);
    if (!r && !ob && !K3B.tool && typeof k3xWaterAhead === 'function' && k3xWaterAhead(3)) { S.thr = 100; showMsg('💧 Kana kana su içtin.'); beep(700, 0.15, 'sine', 0.03, -300); return true; }
    return r;
  };
}
// 231, 235) sırt çantası ve ticaret becerisi: satışa bonus
if (typeof sellAll === 'function') { const old = sellAll; sellAll = function () { const b = game.money; old(); const g = game.money - b; if (g > 0 && game.k3) { const pct = 5 * ((game.k3t || {}).canta || 0) + 5 * (((game.k3.sk || {}).ticaret) || 0); if (pct) { const add = Math.round(g * pct / 100); game.money += add; if (typeof K3 !== 'undefined' && K3.float) K3.float.push({ text: `🎒 +%${pct} bonus: +${add} TL`, t: 1.8, col: '#ffcc80' }); } } }; }
// 235) beceri: kazma → kazı hızı
if (typeof k3pDigMul === 'function') { const old = k3pDigMul; k3pDigMul = function (t) { return old(t) * (1 + 0.1 * (((game.k3 && game.k3.sk) || {}).kaz || 0)); }; }
// 279) kazma izleri, 265) toz
if (typeof k3Break === 'function') { const old = k3Break; k3Break = function (ray) { const i = k3Idx(ray.x, ray.y, ray.z), t0 = ray.type; old(ray); if (K3.V[i] !== B_HAVA) return; if (t0 === B_KOMUR) k3pAdd('komur', 1); k3cMarks(ray.x, ray.y, ray.z); for (let k = 0; k < 5; k++) K3.parts.push({ x: ray.x + Math.random(), y: ray.y + Math.random(), z: ray.z + Math.random(), vx: (Math.random() - 0.5) * 0.8, vy: 0.4 + Math.random() * 0.6, vz: (Math.random() - 0.5) * 0.8, t: 0.9, col: '#a1887f' }); if (K3B.tool === 'balyoz' || (game.k3.dmode === 2)) K3.shake = Math.max(K3.shake || 0, 0.1); }; }
function k3cMarks(x, y, z) {
  if (!K3C.markMat) { const cv = document.createElement('canvas'); cv.width = cv.height = 64; const g = cv.getContext('2d'); g.strokeStyle = 'rgba(30,20,10,0.7)'; g.lineWidth = 3; for (let k = 0; k < 3; k++) { g.beginPath(); g.moveTo(14 + k * 12, 10); g.lineTo(24 + k * 12, 54); g.stroke(); } K3C.markMat = new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3 }); K3C.markGeo = new THREE.PlaneGeometry(0.6, 0.6); }
  for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]]) { const t = k3Get(x + dx, y + dy, z + dz); if (!(t === B_TAS || t === B_ANAKAYA || t === B_KOMUR || (K3_INFO[t] && K3_INFO[t].gem)) || Math.random() < 0.5) continue; const m = new THREE.Mesh(K3C.markGeo, K3C.markMat); m.position.set(x + 0.5 + dx * 0.49, y + 0.5, z + 0.5 + dz * 0.49); m.rotation.y = Math.atan2(-dx, -dz); m.rotation.z = Math.random() * 0.6; K3.scene.add(m); K3C.marks.push({ m, x: x + dx, y, z: z + dz }); if (K3C.marks.length > 60) K3.scene.remove(K3C.marks.shift().m); }
  K3C.marks = K3C.marks.filter(q => { if (k3Get(q.x, q.y, q.z) === B_HAVA) { K3.scene.remove(q.m); return false; } return true; });
}
function k3cPrint(x, y, z, yaw, side) { // 278) ayak izi
  if (!K3C.printGeo) { K3C.printGeo = new THREE.CircleGeometry(0.09, 10).scale(1, 1.8, 1).rotateX(-Math.PI / 2); }
  const m = new THREE.Mesh(K3C.printGeo, new THREE.MeshBasicMaterial({ color: '#3e2723', transparent: true, opacity: 0.5, depthWrite: false })); const s = side ? 0.12 : -0.12;
  m.position.set(x + Math.cos(yaw) * s, Math.floor(y + 0.05) + 0.015, z - Math.sin(yaw) * s); m.rotation.y = yaw; K3.scene.add(m); K3C.prints.push({ m, t: 25 }); if (K3C.prints.length > 40) { const o = K3C.prints.shift(); K3.scene.remove(o.m); o.m.material.dispose(); }
}

// ===== ÇİZİM: kamera, ayna, çimen, duman, gölgeler, filtreler, görüş mesafesi, normal map, su dalgası =====
K3H.render.push(G => {
  const P = K3.P, O = k3cO(), now = performance.now() / 1000, M = typeof K3X !== 'undefined' && K3X.mount;
  if (!K3C.ready) k3cInit(G);
  // kıyafet değişince karakteri yeniden giydir
  const key = JSON.stringify(k3cLook()) + (k3pT().canta || 0); if (typeof K3F !== 'undefined' && K3F.av && K3C.lookKey !== key) { K3C.lookKey = key; const v = K3F.av.visible; G.scene.remove(K3F.av); K3F.av = k3cDress(k3pAvatar()); K3F.av.visible = v; G.scene.add(K3F.av); }
  // 300) açılış sahnesi
  if (K3C.intro) { const I = K3C.intro; I.t += 1 / 60; const E = K3.entry, R = K3.room, path = [[K3_SX / 2 + 34, K3_TOP + 30, K3_SZ / 2 + 44], [E.x - 6, K3_TOP + 6, E.z + 1], [E.x + 1, K3_TOP + 1.5, E.z + 1], [E.x + 8, K3_TOP - 6, E.z + 1], [R.x - 1, R.y + 1.6, R.z]], seg = Math.min(path.length - 2, Math.floor(I.t / 2)), u = Math.min(1, (I.t - seg * 2) / 2), a = path[seg], b = path[seg + 1], e = u * u * (3 - 2 * u);
    G.cam.position.set(a[0] + (b[0] - a[0]) * e, a[1] + (b[1] - a[1]) * e, a[2] + (b[2] - a[2]) * e); const look = path[Math.min(path.length - 1, seg + 1)]; G.cam.lookAt(look[0] + (seg === path.length - 2 ? 3 : 0), look[1] - 0.5, look[2]); G.hand.visible = false; G.head.position.copy(G.cam.position);
    if (I.t > path.length * 2 - 1.5) K3C.intro = null; return; }
  // 232) 3. şahıs kamera (ve el sallarken kısa süre)
  const third = (K3P.third || (K3P.emote && !K3P.third)) && !(M && M.type === 'drone');
  if (third) { const eye = new THREE.Vector3(P.x, P.y + K3_EYE, P.z), dir = new THREE.Vector3(-Math.sin(P.yaw) * Math.cos(P.pitch), Math.sin(P.pitch), -Math.cos(P.yaw) * Math.cos(P.pitch)); let d = 3.4; for (let s = 0.3; s <= 3.4; s += 0.1) { const p = eye.clone().addScaledVector(dir, -s); if (k3Solid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) { d = s - 0.25; break; } } G.cam.position.copy(eye.addScaledVector(dir, -Math.max(0.3, d))).add(new THREE.Vector3(0, 0.3, 0)); }
  K3P.thirdView = third; if (typeof K3F !== 'undefined' && K3F.av && third && !(M && M.type === 'drone')) { K3F.av.visible = true; K3F.av.position.set(P.x, P.y, P.z); K3F.av.rotation.y = P.yaw; }
  G.hand.visible = !third;
  // 221, 223) çömelince göz alçalır · 236) sendeleme
  if (!third && !M) { if (K3C.crawl) G.cam.position.y -= (keys.has('ControlLeft') || keys.has('ControlRight')) && !k3Collide(P.x, P.y + 0.9, P.z) ? 0.4 : 0.95; if (K3C.wob > 0) G.cam.rotation.z = Math.sin(now * 9) * 0.08 * K3C.wob; }
  // 233) ayna: en yakın aynada görüntün
  const mir = (game.k3.objs || []).filter(o => o.k === 'ayna').map(o => [o, Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z)]).filter(a => a[1] < 7 && Math.abs(a[0].y - P.y) < 3).sort((a, b) => a[1] - b[1])[0];
  if (mir && typeof K3F !== 'undefined' && K3F.av && (K3C.mirT = (K3C.mirT || 0) + 1) % 3 === 0) { const o = mir[0], m = K3.objMesh.get(o); if (m && m.userData.glass) { if (!K3C.mirRT) { K3C.mirRT = new THREE.WebGLRenderTarget(256, 384); K3C.mirRT.texture.encoding = THREE.sRGBEncoding; K3C.mirCam = new THREE.PerspectiveCamera(55, 256 / 384, 0.1, 40); } const gl = m.userData.glass; if (gl.material.map !== K3C.mirRT.texture) { gl.material = new THREE.MeshBasicMaterial({ map: K3C.mirRT.texture }); gl.material.map.repeat.x = -1; gl.material.map.offset.x = 1; } const a = o.a || 0, nx = Math.sin(a), nz = Math.cos(a), c = m.position; K3C.mirCam.position.set(c.x + nx * 0.1, c.y, c.z + nz * 0.1); K3C.mirCam.lookAt(c.x + nx * 5, c.y, c.z + nz * 5); const v = K3F.av.visible; K3F.av.visible = true; K3F.av.position.set(P.x, P.y, P.z); K3F.av.rotation.y = P.yaw; gl.visible = false; G.R.setRenderTarget(K3C.mirRT); G.R.clear(); G.R.render(G.scene, K3C.mirCam); G.R.setRenderTarget(null); gl.visible = true; K3F.av.visible = v || third; } }
  // 277) sallanan çimen ve ağaçlar
  if (K3C.grassU) K3C.grassU.value = now; if (K3C.grass) { K3C.grass.visible = K3_TOP - P.y < 12; K3C.gT = (K3C.gT || 0) - 1 / 60; if (K3C.gT <= 0 && K3C.grass.visible) { K3C.gT = 3; let ch = false; const zero = new THREE.Matrix4().makeScale(0, 0, 0); let winter = false; try { winter = isWinter(); } catch (e) { /* yok */ } K3C.grassCells.forEach(([fx, fz, m], i) => { const ok = !winter && k3Get(fx, K3_TOP - 1, fz) === B_CIMEN && k3Get(fx, K3_TOP, fz) === B_HAVA; if (ok !== (K3C.grassOk || [])[i]) { (K3C.grassOk = K3C.grassOk || [])[i] = ok; K3C.grass.setMatrixAt(i, ok ? m : zero); ch = true; } }); if (ch) K3C.grass.instanceMatrix.needsUpdate = true; } }
  if (typeof K3P !== 'undefined') for (const [i, l] of (K3P.leaves || []).entries()) l.rotation.z = Math.sin(now * 1.3 + i) * 0.03;
  if (typeof K3Y !== 'undefined') for (const t of K3Y.trees) if (t.m) t.m.rotation.z = Math.sin(now * 1.1 + t.id) * 0.02;
  // 265) duman: ateş, soba, fırın
  K3C.smT = (K3C.smT || 0) - 1 / 60; if (K3C.smT <= 0) { K3C.smT = 0.12; for (const o of game.k3.objs || []) if ((o.k === 'fire' || o.k === 'soba' || o.k === 'firin') && Math.hypot(o.x - P.x, o.z - P.z) < 20) { const h = o.k === 'fire' ? 0.8 : o.k === 'soba' ? 2.1 : 2.1; K3C.smoke.push({ x: o.x + 0.5 + (Math.random() - 0.5) * 0.2, y: o.y + h, z: o.z + 0.5, t: 0 }); } if (K3C.smoke.length > 60) K3C.smoke.splice(0, K3C.smoke.length - 60); }
  if (K3C.smokePts) { const pos = K3C.smokePts.geometry.attributes.position; K3C.smoke.forEach((s, i) => { s.t += 1 / 60; s.y += 0.012; s.x += Math.sin(now + i) * 0.004; pos.setXYZ(i, s.x, s.y, s.z); }); for (let i = K3C.smoke.length; i < 60; i++) pos.setXYZ(i, 0, -99, 0); pos.needsUpdate = true; K3C.smoke = K3C.smoke.filter(s => s.t < 3); }
  // 278) ayak izleri silinir
  for (const p of K3C.prints) { p.t -= 1 / 60; p.m.material.opacity = Math.max(0, Math.min(0.5, p.t / 10)); }
  // 268) güneş günün saatine göre döner, gölge
  let dtm = 0; try { dtm = game.dayTime / (DAY_LENGTH - NIGHT_LENGTH); } catch (e) { /* yok */ } const sa = Math.max(0.05, Math.min(Math.PI - 0.05, dtm * Math.PI));
  G.sun.position.set(P.x + Math.cos(sa) * 90, P.y + Math.sin(sa) * 110 + 10, P.z + 30); G.sun.target.position.set(P.x, P.y, P.z); G.sun.target.updateMatrixWorld();
  if (G.sunDisc) G.sunDisc.position.set(P.x + Math.cos(sa) * 420, K3_TOP + Math.sin(sa) * 380 + 20, P.z + 140);
  const wantSh = O.shadow && O.q === 2; if (wantSh !== K3C.sh) { K3C.sh = wantSh; G.R.shadowMap.enabled = wantSh; G.R.shadowMap.type = THREE.PCFSoftShadowMap; G.sun.castShadow = wantSh; Object.assign(G.sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 300 }); G.sun.shadow.mapSize.set(1024, 1024); G.sun.shadow.camera.updateProjectionMatrix(); G.sun.shadow.bias = -0.0008; for (const m of K3.chunks.values()) { m.castShadow = m.receiveShadow = wantSh; } G.scene.traverse(o => { if (o.isMesh && o.position.y > K3_TOP - 0.5 && !o.parent.isScene === false) o.castShadow = wantSh; if (o.material) (Array.isArray(o.material) ? o.material : [o.material]).forEach(mm => { mm.needsUpdate = true; }); }); }
  // 269, 271) görüş mesafesi
  K3C.visT = (K3C.visT || 0) - 1 / 60; if (K3C.visT <= 0) { K3C.visT = 0.5; const vd = [28, 44, 70, 120][O.view]; for (const [k, m] of K3.chunks) { const [a, b, c] = k.split(',').map(Number); m.visible = Math.hypot((a + 0.5) * K3_CS - P.x, (b + 0.5) * K3_CS - P.y, (c + 0.5) * K3_CS - P.z) < vd + 8; } K3C.vd = vd; }
  if (K3C.vd) { G.scene.fog.far = Math.min(G.scene.fog.far, K3C.vd); G.scene.fog.near = Math.min(G.scene.fog.near, K3C.vd * 0.6); }
  // 273, 293) renk filtresi ve renk körlüğü
  const filt = ['', 'saturate(1.35) contrast(1.05)', 'contrast(1.15) saturate(0.8) brightness(0.95)', 'sepia(0.45) saturate(0.85) contrast(0.95)'][O.filter] + (O.cb ? ' url(#k3cb)' : ''); if (K3.cv.style.filter !== filt) K3.cv.style.filter = filt;
  // 262) kabartmalı dokular (YÜKSEK kalitede), 263) su dalgası
  K3C.nmT = (K3C.nmT || 0) + 1; if (K3C.nmT === 200 || K3C.nmQ !== O.q) { K3C.nmQ = O.q; k3cNormals(O.q === 2); }
  if (K3.mats.su && K3.mats.su.normalMap) { K3.mats.su.normalMap.offset.x = now * 0.02; K3.mats.su.normalMap.offset.y = now * 0.013; }
});
function k3cInit(G) {
  K3C.ready = true; const O = k3cO();
  // 293) renk körlüğü filtresi (kırmızı-yeşil ayrımı)
  if (!document.getElementById('k3cbsvg')) { const d = document.createElement('div'); d.id = 'k3cbsvg'; d.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden'; d.innerHTML = '<svg width="0" height="0"><filter id="k3cb"><feColorMatrix type="matrix" values="0.8 0.2 0 0 0  0.26 0.74 0.2 0 0  0 0.4 1 0 0  0 0 0 1 0"/></filter></svg>'; document.body.appendChild(d); }
  // 277) çimen öbekleri (rüzgârda sallanır)
  const N = 1400, geo = new THREE.ConeGeometry(0.035, 0.32, 3).translate(0, 0.16, 0), mat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 1 }); K3C.grassU = { value: 0 };
  mat.onBeforeCompile = sh => { sh.uniforms.uTime = K3C.grassU; sh.vertexShader = 'uniform float uTime;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n float k3w = sin(uTime * 2.2 + instanceMatrix[3][0] * 0.6 + instanceMatrix[3][2] * 0.4); transformed.x += k3w * 0.07 * position.y * 3.0; transformed.z += k3w * 0.03 * position.y * 3.0;'); };
  const im = new THREE.InstancedMesh(geo, mat, N), mt = new THREE.Matrix4(), col = new THREE.Color(); let n = 0, s = 11; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const cells = []; for (let i = 0; i < N * 3 && n < N; i++) { const x = 1 + R() * (K3_SX - 2), z = 1 + R() * (K3_SZ - 2), fx = Math.floor(x), fz = Math.floor(z); if (k3Get(fx, K3_TOP - 1, fz) !== B_CIMEN || k3Get(fx, K3_TOP, fz) !== B_HAVA) continue; mt.makeRotationY(R() * 6); mt.setPosition(x, K3_TOP, z); const sc = 0.7 + R() * 0.8; mt.scale(new THREE.Vector3(sc, sc, sc)); im.setMatrixAt(n, mt); cells.push([fx, fz, mt.clone()]); im.setColorAt(n, col.setHSL(0.27 + R() * 0.06, 0.55, 0.28 + R() * 0.12)); n++; }
  im.count = n; G.scene.add(im); K3C.grass = im; K3C.grassCells = cells;
  // 265) duman noktaları
  const sp = new Float32Array(60 * 3); for (let i = 0; i < 60; i++) sp[i * 3 + 1] = -99; const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); K3C.smokePts = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#9e9e9e', size: 0.45, transparent: true, opacity: 0.35, depthWrite: false })); G.scene.add(K3C.smokePts);
  // 263) su dalgası
  { const cv = document.createElement('canvas'); cv.width = cv.height = 128; const g = cv.getContext('2d'), id = g.createImageData(128, 128); for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) { const a = Math.sin(x / 128 * Math.PI * 6) * 0.5 + Math.sin((x + y) / 128 * Math.PI * 4) * 0.3, b = Math.cos(y / 128 * Math.PI * 6) * 0.5 + Math.sin((x - y) / 128 * Math.PI * 4) * 0.3, i = (y * 128 + x) * 4; id.data[i] = 128 + a * 60; id.data[i + 1] = 128 + b * 60; id.data[i + 2] = 255; id.data[i + 3] = 255; } g.putImageData(id, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(0.5, 0.5); if (K3.mats.su) { K3.mats.su.normalMap = t; K3.mats.su.normalScale.set(0.35, 0.35); K3.mats.su.roughness = 0.12; K3.mats.su.metalness = 0.25; K3.mats.su.needsUpdate = true; } }
  // 300) açılış sahnesi (oturumda bir kez)
  if (O.intro && !K3C.introDone && !game.k3.introSeen) { K3C.introDone = true; game.k3.introSeen = true; K3C.intro = { t: 0, p: { x: K3.P.x, y: K3.P.y, z: K3.P.z } }; }
  if (O.aa) k3eQuality(O.q);
  k3cTwoDButton();
}
function k3cNormals(on) { // 262) her dokudan kabartma haritası
  for (const [tx, cv, key, em] of K3.texList || []) { if (em) continue; const mat = K3.mats[key]; if (!mat) continue; if (!on) { if (mat.normalMap) { mat.normalMap = null; mat.needsUpdate = true; } continue; } if (mat.normalMap) continue;
    try { const W = 128, c2 = document.createElement('canvas'); c2.width = c2.height = W; const g2 = c2.getContext('2d'); g2.drawImage(cv, 0, 0, W, W); const src = g2.getImageData(0, 0, W, W).data, out = g2.createImageData(W, W), L = (x, y) => { x = (x + W) % W; y = (y + W) % W; const i = (y * W + x) * 4; return (src[i] + src[i + 1] + src[i + 2]) / 765; };
      for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) { const dx = (L(x + 1, y) - L(x - 1, y)) * 3, dy = (L(x, y + 1) - L(x, y - 1)) * 3, i = (y * W + x) * 4; out.data[i] = 128 - dx * 127; out.data[i + 1] = 128 - dy * 127; out.data[i + 2] = 255; out.data[i + 3] = 255; }
      g2.putImageData(out, 0, 0); const nt = new THREE.CanvasTexture(c2); nt.wrapS = nt.wrapT = THREE.RepeatWrapping; nt.repeat.copy(tx.repeat); mat.normalMap = nt; mat.normalScale.set(0.7, 0.7); mat.needsUpdate = true; } catch (e) { /* doku okunamadı: kabartmasız */ } }
}
function k3cTwoDButton() { // 291) 2B görünüm ve geri dönüş düğmesi
  if (document.getElementById('k3c2d')) return; const b = document.createElement('button'); b.id = 'k3c2d'; b.textContent = '🧊 3B dünyaya dön'; b.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:40;display:none;padding:10px 18px;border-radius:999px;border:2px solid #ffd54f;background:#263238;color:#fff;font:bold 14px system-ui,sans-serif;cursor:pointer';
  b.onclick = () => { k3cO().twoD = false; b.style.display = 'none'; }; document.body.appendChild(b);
  setInterval(() => { try { b.style.display = game && game.k3opt && game.k3opt.twoD && state === 'playing' && !overlay ? 'block' : 'none'; } catch (e) { /* yok */ } }, 500);
}
if (typeof k3Active === 'function') { const old = k3Active; k3Active = function () { if (typeof game !== 'undefined' && game && game.k3opt && game.k3opt.twoD) return false; return old(); }; }
// 274) kenar yumuşatma: daha yüksek çözünürlük
if (typeof k3eQuality === 'function') { const old = k3eQuality; k3eQuality = function (q) { old(q); const o = k3eOpt(); if (o.aa && K3.R) { K3.R.setPixelRatio(Math.min(2, K3.R.getPixelRatio() * 1.4)); K3.w = 0; } }; }
// 292) ses ayarları: efekt sesi
if (typeof beep === 'function') { const old = beep; beep = function (f, d, t, v, s) { const o = typeof game !== 'undefined' && game && game.k3opt; return old(f, d, t, (v === undefined ? 0.05 : v) * (o && o.sfx !== undefined ? o.sfx : 1), s); }; }
if (typeof k3pNoise === 'function') { const old = k3pNoise; k3pNoise = function (g) { return old(g * k3cO().amb); }; }
// 293) büyük yazı
if (typeof text === 'function') { const old = text; text = function (s, x, y, font, col, al) { const o = typeof game !== 'undefined' && game && game.k3opt; if (o && o.big && font && typeof K3 !== 'undefined' && K3.on) font = font.replace(/(\d+)px/, (m, n) => `${Math.round(n * 1.15)}px`); return old(s, x, y, font, col, al); }; }
// 298) büyük dokunmatik düğmeler
if (typeof k3Pads === 'function') { const old = k3Pads; k3Pads = function () { const p = old(), o = typeof game !== 'undefined' && game && game.k3opt; if (o && o.bigBtn) for (const k in p) p[k].r = Math.round(p[k].r * 1.3); return p; }; }

// ===== EKRAN: nişangâh (285), yorgunluk (237), su altı (280), açılış yazısı (300) =====
K3H.hud.push(() => {
  const O = k3cO(), P = K3.P;
  if (K3C.intro) { ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); text('YERALTI 2', VIEW_W / 2, VIEW_H / 2 - 10, 'bold 64px system-ui, sans-serif', '#ffb300', 'center'); text('Derinlere in...', VIEW_W / 2, VIEW_H / 2 + 30, '20px system-ui, sans-serif', '#ffe0b2', 'center'); text('Tıkla ya da bir tuşa bas: geç', VIEW_W / 2, VIEW_H - 60, '14px system-ui, sans-serif', 'rgba(255,255,255,0.7)', 'center'); return; }
  if (O.cross) { ctx.clearRect(VIEW_W / 2 - 9, VIEW_H / 2 - 9, 18, 18); ctx.strokeStyle = 'rgba(255,255,255,0.9)'; ctx.fillStyle = 'rgba(255,255,255,0.9)'; ctx.lineWidth = 2; if (O.cross === 1) { ctx.beginPath(); ctx.arc(VIEW_W / 2, VIEW_H / 2, 2.5, 0, 7); ctx.fill(); } if (O.cross === 2) { ctx.beginPath(); ctx.arc(VIEW_W / 2, VIEW_H / 2, 7, 0, 7); ctx.stroke(); } }
  if (P.energy < 15) { const a = (15 - P.energy) / 15 * 0.45, g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.2, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.75); g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(0,0,0,${a})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if (K3C.under) { ctx.fillStyle = 'rgba(20,90,160,0.18)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
});

// ===== 283) TUŞ ATAMA ve 284) OYUN KOLU =====
const K3C_ACTS = [['lamba', 'Lamba as', 'KeyL'], ['kazmod', 'Kazı modu', 'KeyN'], ['seslen', 'Seslen / hayvanlar', 'KeyU'], ['kamera', 'Kamera', 'F5'], ['yapi', 'Yapı menüsü', 'KeyB'], ['harita', 'Harita', 'KeyM'], ['sat', 'Sat', 'KeyG'], ['vur', 'Vur / at', 'KeyF']];
addEventListener('keydown', e => {
  if (typeof K3 !== 'undefined' && K3.on && e.code === 'F5') e.preventDefault(); // F5: kamera (sayfa yenilenmesin)
  if (typeof K3 === 'undefined' || !K3.on || typeof game === 'undefined' || !game || !game.k3opt) return;
  if (K3C.wait) { e.stopImmediatePropagation(); e.preventDefault(); if (e.code !== 'Escape') { const km = game.k3opt.keys || (game.k3opt.keys = {}); for (const a in km) if (km[a] === e.code) delete km[a]; const def = K3C_ACTS.find(a => a[0] === K3C.wait)[2]; if (e.code === def) delete km[K3C.wait]; else km[K3C.wait] = e.code; showMsg(`⌨ ${K3C_ACTS.find(a => a[0] === K3C.wait)[1]}: ${e.code.replace('Key', '')}`); } K3C.wait = null; return; }
  if (overlay || (typeof K3B !== 'undefined' && K3B.menu && e.code !== 'Escape')) return;
  const km = game.k3opt.keys || {}; let act = Object.keys(km).find(a => km[a] === e.code);
  if (act) { const def = K3C_ACTS.find(a => a[0] === act); if (!def) return; e.stopImmediatePropagation(); e.preventDefault(); if (!e.repeat) pressed.add(def[2]); keys.add(def[2]); return; }
  if (K3C_ACTS.some(a => km[a[0]] && a[2] === e.code)) { e.stopImmediatePropagation(); e.preventDefault(); } // eski tuşu başka tuşa taşındı
}, true);
addEventListener('keyup', e => { if (typeof game === 'undefined' || !game || !game.k3opt) return; const km = game.k3opt.keys || {}, act = Object.keys(km).find(a => km[a] === e.code); if (act) { const def = K3C_ACTS.find(a => a[0] === act); if (def) keys.delete(def[2]); } }, true);
function k3cGamepad(dt) {
  let gp = null; try { gp = [...(navigator.getGamepads ? navigator.getGamepads() : [])].find(g => g && g.connected); } catch (e) { return; } if (!gp) return;
  if (!K3C.gpSaid) { K3C.gpSaid = true; showMsg('🎮 Oyun kolu bağlandı! Sol çubuk yürü, sağ çubuk bak, RT kaz, A zıpla, X kullan, Y lamba, LB/RB eşya.'); }
  const P = K3.P, dz = v => Math.abs(v) < 0.2 ? 0 : v, ax = gp.axes, bt = i => gp.buttons[i] && gp.buttons[i].pressed, was = K3C.gp.b;
  const lx = dz(ax[0] || 0), ly = dz(ax[1] || 0); K3.joy = lx || ly ? { x: lx, y: ly } : (K3C.gpJoy ? { x: 0, y: 0 } : K3.joy); K3C.gpJoy = !!(lx || ly);
  const s = 2.4 * dt * ((game.k3opt || {}).sens || 1); P.yaw -= dz(ax[2] || 0) * s; P.pitch = Math.max(-1.45, Math.min(1.45, P.pitch - dz(ax[3] || 0) * s * ((game.k3opt || {}).invert ? -1 : 1)));
  const edge = i => bt(i) && !was[i];
  if (edge(0)) K3.jumpTap = true; if (edge(2)) K3.useTap = true; if (edge(1)) K3.attackTap = true; if (edge(3)) K3.lampTap = true;
  if (bt(7) || bt(6)) { K3.digHeld = true; K3C.gpDig = true; } else if (K3C.gpDig) { K3.digHeld = false; K3C.gpDig = false; }
  if (edge(4)) hotbarSel = (hotbarSel + HOTBAR_SIZE - 1) % HOTBAR_SIZE; if (edge(5)) hotbarSel = (hotbarSel + 1) % HOTBAR_SIZE;
  if (edge(9)) toggleHud(); if (edge(8)) { K3.bigMap = !K3.bigMap; K3.mapFind = false; }
  K3C.gp.b = gp.buttons.map(b => b.pressed);
}

// ===== 289, 290) KAYIT YUVALARI VE TOHUM =====
function k3cSlots() { return game.k3slots || (game.k3slots = { cur: 0, list: [null, null, null], names: ['Dünya 1', 'Dünya 2', 'Dünya 3'] }); }
function k3cWorld(i, seed) {
  const W = k3cSlots(); if (i === W.cur && seed === undefined) return;
  k3Save(); W.list[W.cur] = game.k3; let w = W.list[i]; if (seed !== undefined) w = null; W.list[i] = null; W.cur = i;
  if (!w) w = { v: K3_VER, dims: k3Dims(), seed: seed !== undefined ? seed : 1 + Math.floor(Math.random() * 99999), dug: [], opened: [], lamps: [], best: 0 };
  game.k3 = w; try { save(); } catch (e) { /* kayıt */ } showMsg('🌍 Dünya değişiyor...'); setTimeout(() => location.reload(), 300);
}

// ===== KİTAP: 🧑 Karakter · 🎛 Ayarlar =====
K3P.book.push(['karakter', '🧑 Karakter', (x, y) => {
  const L = k3cLook(), S = game.k3, Q = (S.q || { done: [] }), btn = (bx, by, bw, l, fn, on) => uiButton(bx, by, bw, 26, l, fn, { bg: on ? '#00695c' : '#37474f', font: 'bold 11px system-ui, sans-serif' });
  text('👕 Tulum', x + 30, y + 14, 'bold 13px system-ui, sans-serif', '#ffe082'); K3C_SUITS.forEach((c, k) => { const lock = k === 5 && Q.done.length < 10; uiButton(x + 110 + k * 34, y, 28, 26, lock ? '🔒' : '', () => { if (lock) { showMsg('🥇 Altın tulum: görev panosunda 10 görev bitir.'); return; } L.suit = k; }, { bg: lock ? '#37474f' : c, border: L.suit === k ? '#fff' : '#000' }); });
  text('⛑ Kask', x + 330, y + 14, 'bold 13px system-ui, sans-serif', '#ffe082'); K3C_HELMS.forEach((c, k) => { const lock = k === 4 && Q.done.length < 5; uiButton(x + 400 + k * 34, y, 28, 26, lock ? '🔒' : k === 4 ? '⭐' : '', () => { if (lock) { showMsg('⭐ Özel kask: görev panosunda 5 görev bitir.'); return; } L.helm = k; }, { bg: lock ? '#37474f' : c, border: L.helm === k ? '#fff' : '#000' }); });
  btn(x + 30, y + 34, 110, L.vest ? '🦺 Yelek: var' : '🦺 Yelek: yok', () => { L.vest = !L.vest; }, L.vest); btn(x + 146, y + 34, 120, L.glove ? '🧤 Eldiven: var' : '🧤 Eldiven: yok', () => { L.glove = !L.glove; }, L.glove);
  text('Çıkartma:', x + 280, y + 52, 'bold 12px system-ui, sans-serif', '#ffe082'); K3C_STICK.forEach((s2, k) => btn(x + 348 + k * 48, y + 34, 44, s2, () => { L.stick = k; }, L.stick === k));
  btn(x + 30, y + 70, 160, K3P.third ? '🎥 3. şahıs (F5)' : '🎥 1. şahıs (F5)', () => { K3P.third = !K3P.third; }, K3P.third); btn(x + 196, y + 70, 120, '👋 El salla (Ş)', () => { K3P.emote = { k: 'wave', t: 2.4 }; K3.bigMap = false; K3E.panel = null; }); btn(x + 322, y + 70, 130, '👏 Alkış (Shift+Ş)', () => { K3P.emote = { k: 'clap', t: 2.4 }; K3.bigMap = false; K3E.panel = null; });
  btn(x + 458, y + 70, 150, `🍞 Ekmek ye (${game.inv.bread || 0})`, () => { if ((game.inv.bread || 0) < 1) { showMsg('Ekmeğin yok: mutfak tezgâhı, değirmen ya da köy pazarı.'); return; } game.inv.bread--; S.hun = Math.min(100, (S.hun || 0) + 50); game.hp = Math.min(maxHp(), game.hp + 10); showMsg('🍞 Ekmek yedin: tok tuttu!'); });
  // 235) beceri ağacı
  const sk = S.sk || (S.sk = { kaz: 0, kesif: 0, ticaret: 0 }), pts = Math.floor(((S.stats || {}).blocks || 0) / 150) + (S.found || []).length + Q.done.length, used = sk.kaz + sk.kesif + sk.ticaret;
  text(`🌳 Beceri ağacı · puan: ${pts - used} (150 blokta, her keşifte ve her görevde 1 puan)`, x + 30, y + 124, 'bold 13px system-ui, sans-serif', '#ffe082');
  [['kaz', '⛏ Kazma', 'her seviye +%10 kazı hızı'], ['kesif', '🧭 Keşif', 'fener pili %15 daha yavaş biter'], ['ticaret', '💰 Ticaret', 'satışlara +%5']].forEach(([k, n, d], i) => { const yy = y + 136 + i * 40; text(`${n}: ${'★'.repeat(sk[k])}${'☆'.repeat(3 - sk[k])}`, x + 30, yy + 18, 'bold 14px system-ui, sans-serif', '#fff'); text(d, x + 210, yy + 18, '12px system-ui, sans-serif', '#b0bec5'); if (sk[k] < 3) btn(x + 470, yy, 120, `+1 (${pts - used > 0 ? 'puan var' : 'puan yok'})`, () => { if (pts - used <= 0) { showMsg('Beceri puanın yok: kaz, keşfet, görev yap!'); return; } sk[k]++; happySound(); }, pts - used > 0); });
  text(`🍞 Tokluk %${Math.round(S.hun === undefined ? 100 : S.hun)} · 💧 Su %${Math.round(S.thr === undefined ? 100 : S.thr)} · 🏃 Nefes %${Math.round(K3C.st)} · 🎒 Çanta sv ${(k3pT().canta || 0)} · 🥾 Bot sv ${k3pT().bot || 0} · 👟 Ayakkabı sv ${k3pT().ayakkabi || 0}`, x + 30, y + 272, '12px system-ui, sans-serif', '#cfd8dc');
  text('Ctrl: çömel / sürün · Havada Boşluk + W: duvara tırman · Ş: el salla · F5: kamera', x + 30, y + 296, '12px system-ui, sans-serif', '#90a4ae');
}], ['ayar', '🎛 Ayarlar', (x, y) => {
  const O = k3cO(), W = k3cSlots(), btn = (bx, by, bw, l, fn, on) => uiButton(bx, by, bw, 24, l, fn, { bg: on ? '#00695c' : '#37474f', font: 'bold 11px system-ui, sans-serif' }), row = (i, l) => text(l, x + 24, y + 16 + i * 29, 'bold 12px system-ui, sans-serif', '#cfd8dc');
  row(0, 'Görüş mesafesi'); ['Yakın', 'Orta', 'Uzak', 'Çok uzak'].forEach((l, k) => btn(x + 170 + k * 84, y, 80, l, () => { O.view = k; }, O.view === k));
  row(1, 'Renk filtresi'); ['Normal', 'Canlı', 'Sinematik', 'Nostaljik'].forEach((l, k) => btn(x + 170 + k * 84, y + 29, 80, l, () => { O.filter = k; }, O.filter === k));
  row(2, 'Nişangâh'); ['Artı', 'Nokta', 'Daire', 'İnce artı'].forEach((l, k) => btn(x + 170 + k * 84, y + 58, 80, l, () => { O.cross = k === 3 ? 0 : k; }, O.cross === k));
  row(3, 'Görüntü'); btn(x + 170, y + 87, 80, O.aa ? 'Yumuşatma ✔' : 'Yumuşatma', () => { O.aa = !O.aa; k3eQuality(O.q); }, O.aa); btn(x + 254, y + 87, 80, O.grid ? 'Çizgi ✔' : 'Blok çizgisi', () => { O.grid = !O.grid; for (const [tx, cv, key, em] of K3.texList) { k3PaintTex(cv, key, em); tx.needsUpdate = true; } }, O.grid); btn(x + 338, y + 87, 80, O.shake ? 'Sarsıntı ✔' : 'Sarsıntı', () => { O.shake = !O.shake; }, O.shake); btn(x + 422, y + 87, 80, O.shadow ? 'Gölge ✔' : 'Gölge', () => { O.shadow = !O.shadow; if (O.shadow && O.q !== 2) showMsg('Gölgeler YÜKSEK grafikte görünür (AYARLAR).'); }, O.shadow);
  row(4, 'Ses (efekt / ortam)'); [0, 0.5, 1].forEach((v, k) => btn(x + 170 + k * 56, y + 116, 52, `🔊 ${['0', '½', '1'][k]}`, () => { O.sfx = v; }, O.sfx === v)); [0, 0.5, 1].forEach((v, k) => btn(x + 346 + k * 56, y + 116, 52, `🌊 ${['0', '½', '1'][k]}`, () => { O.amb = v; }, O.amb === v)); btn(x + 520, y + 116, 80, typeof musicOn !== 'undefined' && musicOn ? 'Müzik ✔' : 'Müzik', () => toggleMusic(), typeof musicOn !== 'undefined' && musicOn);
  row(5, 'Erişilebilirlik'); btn(x + 170, y + 145, 100, O.big ? 'Büyük yazı ✔' : 'Büyük yazı', () => { O.big = !O.big; }, O.big); btn(x + 274, y + 145, 120, O.cb ? 'Renk körlüğü ✔' : 'Renk körlüğü', () => { O.cb = !O.cb; }, O.cb); btn(x + 398, y + 145, 120, O.bigBtn ? 'Büyük düğme ✔' : 'Büyük düğme', () => { O.bigBtn = !O.bigBtn; }, O.bigBtn); btn(x + 522, y + 145, 80, '▶ Açılış', () => { K3.bigMap = false; K3E.panel = null; K3C.intro = { t: 0, p: { x: K3.P.x, y: K3.P.y, z: K3.P.z } }; });
  row(6, 'Tuş atama'); K3C_ACTS.forEach(([id, n, def], k) => { const c = (O.keys || {})[id] || def; btn(x + 170 + (k % 4) * 108, y + 174 + Math.floor(k / 4) * 28, 104, K3C.wait === id ? '⌨ bir tuşa bas...' : `${n}: ${c.replace('Key', '')}`, () => { K3C.wait = id; }, K3C.wait === id); }); btn(x + 170, y + 232, 104, '↺ Tuşları sıfırla', () => { O.keys = {}; });
  row(9, 'Dünyalar'); [0, 1, 2].forEach(k => btn(x + 170 + k * 120, y + 261, 116, `${k === W.cur ? '▶ ' : ''}${W.names[k]}${k !== W.cur && !W.list[k] ? ' (yeni)' : ''}`, () => { if (k === W.cur) return; if (window.confirm(`${W.names[k]}'ya geçilsin mi? (Bu dünya kaydedilir)`)) k3cWorld(k); }, k === W.cur));
  btn(x + 530, y + 261, 76, '🌱 Tohum', () => { const s = k3bAsk(`Yeni dünya tohumu (sayı). Şu anki: ${game.k3.seed}`, ''); const n = parseInt(s, 10); if (!isNaN(n) && n > 0 && window.confirm(`${W.names[W.cur]} bu tohumla YENİDEN kurulsun mu? (kazdıkların silinir)`)) k3cWorld(W.cur, n); });
  row(10, 'Görünüm'); btn(x + 170, y + 290, 160, '🗺 2B görünüme geç', () => { O.twoD = true; K3.bigMap = false; K3E.panel = null; showMsg('2B görünüm: sağ alttaki düğmeyle 3B\'ye dönersin.'); });
  text('Oyun kolu: bağlayınca kendiliğinden çalışır. · Dünya tohumu aynıysa dünya da aynı olur.', x + 24, y + 336, '11px system-ui, sans-serif', '#90a4ae');
}]);
// 296) tuş listesi güncel
if (typeof k3eKeysPanel === 'function') {
  k3eKeysPanel = function () {
    const { x, y } = k3ePanelBox('❓ NASIL OYNANIR?'), km = (game.k3opt || {}).keys || {}, k = (id, d) => (km[id] || d).replace('Key', '');
    const cols = [
      [['Fare', 'etrafına bak'], ['W A S D', 'yürü'], ['Shift', 'koş'], ['Boşluk', 'zıpla / yüz / tırman'], ['Ctrl', 'çömel / sürün'], ['Sol tık', 'kaz'], [k('vur', 'F'), 'vur / taş at'], ['Sağ tık / E', 'kullan, aç, bin/in'], ['1 - 9', 'eşya seç'], [k('lamba', 'L'), 'lamba as'], ['Q', 'merdiveni seç']],
      [[k('harita', 'M'), 'harita · KİTAP'], [k('yapi', 'B'), 'yapı menüsü'], [k('kazmod', 'N'), 'kazı modu'], [k('seslen', 'U'), 'seslen / hayvanlar'], ['Tab', 'menü'], ['C / K', 'çanta / market'], ['İ (i) / T', 'telefon / tablet'], [k('sat', 'G'), 'madenleri sat'], ['H / O', 'iksir / oksijen'], ['ESC / P', 'duraklat'], ['Ctrl + E', 'döndür / etiket']],
      [['R', 'albüm (F-16: radar)'], ['F2', 'fotoğraf çek'], [k('kamera', 'F5'), '1. / 3. şahıs'], ['Ş', 'el salla (Shift: alkış)'], ['V', 'elitra'], ['Ğ', 'ışınlanma taşı'], ['J / X', 'başarım / yetenek'], ['Y / Z', 'evcil / şans çarkı'], ['I / Ü', 'lig / dünya haritası'], ['Ç / Ö', 'gazete / müzik'], ['Shift + E', 'yapıyı sök']],
    ];
    const cw = 196; cols.forEach((col, ci) => col.forEach(([a, v], i) => { const cx = x + 22 + ci * (cw + 8), cy = y + 70 + i * 31; text(fitText(a, 'bold 13px system-ui, sans-serif', 70), cx, cy, 'bold 13px system-ui, sans-serif', '#ffe082'); text(fitText(v, '13px system-ui, sans-serif', cw - 78), cx + 74, cy, '13px system-ui, sans-serif', '#eceff1'); }));
  };
}
