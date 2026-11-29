// =====================================================================================
// YERALTI 2 — 300 FİKİR: 5. PAKET (1. KISIM) — BİLİM VE KEŞİF, BULMACALAR
// 161 jeoloji kitabı · 164 mikroskop · 165 numune çantası · 166 bilim merkezine rapor · 167 dinozor iskeleti · 168 deprem tatbikatı
// 169 yeraltı suyu ölçer · 170 barometre · 171 robot keşifçi · 172 uydu görüntüsü · 173 yanardağ deneyi · 174 mağara oluşumu
// 175 taşların yaşı oyunu · 176 pusula (demirde sapar) · 177 hava istasyonu · 178 güneş paneli · 179 su değirmeni · 180 bilim rozetleri
// 201-220 BULMACA MAĞARASI: 10 oda — kol ve kapı, taş itme + basınç plakası, nota sarkıtları, ayna ve ışık, renkli kristaller,
//   labirent + kırık heykel, duvar yazısı şifresi + yıldız haritası, su kanalı + dişli + ağırlık dengesi,
//   ray makası + su seviyesi + kayan blok, gölge + domino + hafıza kapısı; rekor süre
// =====================================================================================
const K3S = { ready: false, sciTab: 'jeo', rover: null, pz: [], doors: [], quiz: null };
K3H.hud = K3H.hud || [];
function k3sPZ() { const S = game.k3; return S.pz || (S.pz = { s: [], st: null, notes: [], cry: [0, 0, 0, 0], pieces: [], code: false, best: 0 }); }
function k3sBadge(id, name) { const S = game.k3, b = S.badges || (S.badges = []); if (b.includes(id)) return; b.push(id); setTimeout(() => showMsg(`🏅 Yeni bilim rozeti: ${name}! (+25 XP)`), 400); try { gainXp(25); } catch (e) { /* XP yok */ } happySound(); }

// ===== MENÜ: bilim ve oyun =====
[
  { id: 'mikroskop', ad: 'Mikroskop', ic: '🔬', tl: 60, tab: 'bilim', obj: true },
  { id: 'iskelet', ad: 'Dinozor iskeleti (fosil koy)', ic: '🦖', tl: 50, tab: 'bilim', obj: true, h: 2 },
  { id: 'yanardag', ad: 'Yanardağ maketi', ic: '🌋', tl: 40, tab: 'bilim', obj: true },
  { id: 'havaist', ad: 'Hava istasyonu', ic: '🌦', tl: 70, tab: 'bilim', obj: true, surf: true, h: 2 },
  { id: 'gunes', ad: 'Güneş paneli', ic: '☀', tl: 120, tab: 'bilim', obj: true, surf: true },
  { id: 'sudeg', ad: 'Su değirmeni (suyun yanına)', ic: '💧', tl: 100, tab: 'bilim', obj: true },
  { id: 'suolcer', ad: 'Yeraltı suyu ölçer', ic: '💧', tl: 80, tab: 'bilim', buy: 1, equip: 1, info: 'En yakın suyun uzaklığını gösterir.' },
  { id: 'barometre', ad: 'Barometre', ic: '🧭', tl: 60, tab: 'bilim', buy: 1, info: 'Hava basıncından derinliği hesaplar (solda yazar).' },
  { id: 'kesifci', ad: 'Robot keşifçi', ic: '🤖', tl: 300, tab: 'bilim', buy: 1, equip: 1, info: 'E: robotu önüne gönder, tehlikeleri haber versin.' },
  { id: 'pusula', ad: 'Pusula', ic: '🧭', tl: 30, tab: 'bilim', buy: 1, info: 'Sağ altta kuzeyi gösterir (demirin yanında sapar!).' },
].forEach(k3pItem);

// ===== BULMACA MAĞARASI: dünya üretimi =====
const K3S_Y = K3_TOP - 46, K3S_ROOMS = ['🔧 Kol ve Kapı', '🗿 Taş ve Plaka', '🎵 Nota Sarkıtları', '🔲 Ayna ve Işık', '💎 Renkli Kristaller', '🌀 Labirent ve Heykel', '⭐ Şifre ve Yıldızlar', '⚙ Su, Dişli, Denge', '🚃 Makas, Su, Kayan Blok', '🌗 Gölge, Domino, Hafıza'];
const K3S_MAZE = ['...#...', '.#.#.#.', '.#...#.', '.###.#.', '...#...', '##.#.##', '...#...', '.#...#.'];
function k3sRoom(i) { const x0 = 10 + i * 8; return { x0, x1: x0 + 6, z0: 85, z1: 92, y: K3S_Y }; }
if (typeof k3Generate === 'function') { const old = k3Generate; k3Generate = function (seed) { old(seed); try { k3sGenerate(); } catch (e) { console.warn('bulmaca mağarası kurulamadı', e); } }; }
function k3sGenerate() {
  const V = K3.V, Y = K3S_Y, set = (x, y, z, t) => { if (x > 0 && z > 0 && x < K3_SX - 1 && z < K3_SZ - 1 && y > 0 && y < K3_SY - 1) V[k3Idx(x, y, z)] = t; };
  const box = (x0, y0, z0, x1, y1, z1, t) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, t); };
  box(9, Y - 1, 84, 90, Y + 3, 93, B_ANAKAYA); // kırılmaz kabuk: bulmaca hile ile geçilmez
  for (let i = 0; i < 10; i++) { const R = k3sRoom(i); box(R.x0, Y, R.z0, R.x1, Y + 2, R.z1, B_HAVA); if (i < 9) box(R.x1 + 1, Y, 88, R.x1 + 1, Y + 1, 89, B_HAVA); }
  { const R = k3sRoom(5); K3S_MAZE.forEach((row, r) => [...row].forEach((c, k) => { if (c === '#') box(R.x0 + k, Y, R.z0 + r, R.x0 + k, Y + 2, R.z0 + r, B_ANAKAYA); })); }
  // eski madenin batısındaki yoldan merdivenle iniş
  for (let z = 80; z <= 92; z++) { const f = K3_TOP - 35 - (z - 80); box(6, f, z, 7, f, z, B_TAS); box(6, f + 1, z, 7, f + 3, z, B_HAVA); }
  box(8, Y, 91, 9, Y + 1, 92, B_HAVA); box(8, Y - 1, 91, 9, Y - 1, 92, B_TAS);
  K3E2.places.push({ name: 'Bulmaca Mağarası', icon: '🧩', box: [6, Y, 84, 90, Y + 2, 93], dest: { x: 7, y: Y, z: 91.5 } });
}
// kapılar kapalıyken geçilmez, taş da engeldir
if (typeof k3Collide === 'function') { const old = k3Collide; k3Collide = function (x, y, z) { if (old(x, y, z)) return true; if (y > K3S_Y + 2.5 || y + K3_H < K3S_Y - 0.5 || z < 84 || z > 94) return false; const pz = k3sPZ(); for (let i = 0; i < 9; i++) { if (pz.s[i]) continue; const dx = k3sRoom(i).x1 + 1; if (x + K3_RAD > dx && x - K3_RAD < dx + 1 && z + K3_RAD > 88 && z - K3_RAD < 90) return true; } const st = pz.st || k3sStoneHome(); if (x + K3_RAD > st[0] && x - K3_RAD < st[0] + 1 && z + K3_RAD > st[1] && z - K3_RAD < st[1] + 1) return true; return false; }; }
function k3sStoneHome() { const R = k3sRoom(1); return [R.x0 + 1, 87]; }

// ===== İLK KAREDE: bulmaca odalarının eşyaları, tabelalar =====
function k3sInit(G) {
  K3S.ready = true; const S = G.scene, Y = K3S_Y, M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.6 }, o || {})), B = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); S.add(b); return b; };
  const pz = k3sPZ();
  for (let i = 0; i < 10; i++) { const R = k3sRoom(i); if (typeof k3e2Sign === 'function') k3e2Sign(G, R.x0 + 0.6, Y, 85.6, `${i + 1}) ${K3S_ROOMS[i]}`); if (i < 9) K3S.doors[i] = B(0.9, 2, 2, M('#6d4c41', { roughness: 0.9 }), R.x1 + 1.5, Y + 1, 89); if (![0, 1, 2, 4, 5].includes(i)) { const t = B(0.7, 0.9, 0.5, M('#78909c'), R.x0 + 3.5, Y + 0.45, 85.5); B(0.6, 0.4, 0.05, M('#4dd0e1', { emissive: '#00bcd4', emissiveIntensity: 1 }), R.x0 + 3.5, Y + 0.95, 85.78).rotation.x = -0.4; K3S['tab' + i] = t; } }
  K3S.light = new THREE.PointLight('#fff3c4', 0, 10, 1.6); S.add(K3S.light); // bulunduğun odayı aydınlatır (tek ışık)
  { const R = k3sRoom(0); K3S.lever = new THREE.Group(); K3S.lever.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 0.1), M('#455a64'))); const h = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.6, 8), M('#e53935')); h.position.y = 0.28; K3S.lever.add(h); K3S.lever.position.set(R.x0 + 3.5, Y + 1.3, 85.06); S.add(K3S.lever); K3S.lever.rotation.z = pz.s[0] ? -0.9 : 0.9; }
  { const R = k3sRoom(1); K3S.stone = B(0.96, 0.96, 0.96, M('#9e9e9e', { roughness: 0.95 }), 0, 0, 0); B(0.95, 0.06, 0.95, M('#ffca28', { emissive: '#ff8f00', emissiveIntensity: 0.6 }), R.x0 + 5.5, Y + 0.03, 87.5); }
  { const R = k3sRoom(2), cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5']; K3S.notes = cols.map((c, k) => { const m = new THREE.Mesh(new THREE.ConeGeometry(0.2, 1, 8), M(c, { emissive: c, emissiveIntensity: 0.4 })); m.rotation.x = Math.PI; m.position.set(R.x0 + 1 + k * 1.2, Y + 2.4, 86); S.add(m); return m; }); if (typeof k3e2Sign === 'function') k3e2Sign(G, R.x0 + 3.5, Y, 91.5, '🎵 Sarı Kırmızı Yeşil Mavi Turuncu'); }
  { const R = k3sRoom(4); K3S.cry = [0, 1, 2, 3].map(k => { B(0.5, 0.6, 0.5, M('#5d4037'), R.x0 + 1 + k * 1.5, Y + 0.3, 89); const c = new THREE.Mesh(new THREE.OctahedronGeometry(0.28), M('#fff', { emissive: '#fff', emissiveIntensity: 0.5, roughness: 0.2 })); c.scale.y = 1.6; c.position.set(R.x0 + 1 + k * 1.5, Y + 1.0, 89); S.add(c); return c; }); if (typeof k3e2Sign === 'function') k3e2Sign(G, R.x0 + 3.5, Y, 91.5, '🖼 Kırmızı · Sarı · Yeşil · Mavi'); }
  { const R = k3sRoom(5), spots = [[0, 7], [6, 7], [2, 0]]; K3S.pieces = spots.map(([c, r], k) => { const m = new THREE.Mesh(k === 0 ? new THREE.SphereGeometry(0.22, 12, 8) : new THREE.BoxGeometry(0.25, 0.45, 0.25), M('#eceff1', { roughness: 0.4 })); m.position.set(R.x0 + c + 0.5, Y + 0.3, R.z0 + r + 0.5); S.add(m); m.visible = !pz.pieces.includes(k); return { m, x: R.x0 + c + 0.5, z: R.z0 + r + 0.5, k }; }); K3S.statue = new THREE.Group(); K3S.statue.add(new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.6, 0.6), M('#8d6e63'))); K3S.statue.position.set(R.x0 + 5.5, Y + 0.3, R.z0 + 4.5); S.add(K3S.statue); K3S.statueTop = new THREE.Group(); K3S.statueTop.add(new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.6, 0.25), M('#eceff1')), new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 8), M('#eceff1')).translateY(0.45)); K3S.statueTop.position.set(R.x0 + 5.5, Y + 0.9, R.z0 + 4.5); S.add(K3S.statueTop); }
  { const R = k3sRoom(6); if (typeof k3e2Sign === 'function') k3e2Sign(G, R.x0 + 1.2, Y, 91.5, '3 sarkıt · 1 kristal · 4 lamba'); for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.7, 6), M('#9e958c')); m.rotation.x = Math.PI; m.position.set(R.x0 + 4 + k * 0.7, Y + 2.6, 90); S.add(m); } const cr = new THREE.Mesh(new THREE.OctahedronGeometry(0.2), M('#ea80fc', { emissive: '#aa00ff', emissiveIntensity: 1 })); cr.position.set(R.x0 + 5.5, Y + 0.3, 91.5); S.add(cr); for (let k = 0; k < 4; k++) { const l = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), M('#fff59d', { emissive: '#ffd54f', emissiveIntensity: 2 })); l.position.set(R.x0 + 0.3, Y + 1.2 + k * 0.3, 87 + k * 0.6); S.add(l); }
    const dip = [[0, 0], [0.8, 0.1], [1.6, 0.1], [2.4, 0.2], [2.6, 1.0], [3.5, 1.1], [3.4, 0.2]]; for (const [a, b] of dip) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.06, 6, 4), new THREE.MeshBasicMaterial({ color: '#ffffff' })); s.position.set(R.x0 + 1.5 + a, Y + 2.95, 87 + b); S.add(s); } }
  { const R = k3sRoom(9); K3S.dom = []; for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.6, 0.35), M(k % 2 ? '#fafafa' : '#212121')); m.position.set(R.x0 + 0.6 + k * 0.7, Y + 0.3, 91.3); m.visible = k !== 4 || !!pz.domGap; S.add(m); K3S.dom.push(m); } }
}

// ===== E: bulmaca odaları =====
function k3sRoomAt(x, z, y) { if (Math.abs(y - K3S_Y) > 1.5 || z < 84.5 || z > 93) return -1; for (let i = 0; i < 10; i++) { const R = k3sRoom(i); if (x >= R.x0 && x < R.x1 + 1) return i; } return -1; }
function k3sSolve(i) { const pz = k3sPZ(); if (pz.s[i]) return; pz.s[i] = true; beep(400, 0.2, 'triangle', 0.05, 300); setTimeout(() => beep(800, 0.3, 'triangle', 0.05, 200), 200);
  if (i < 9) showMsg(`🧩 ${K3S_ROOMS[i]} çözüldü! Kapı açıldı → ${i + 2}. oda`); else k3sFinish(); }
function k3sFinish() { const pz = k3sPZ(), t = pz.t0 ? (performance.now() - pz.t0) / 1000 : 0; earn(500); try { gainXp(150); } catch (e) { /* XP yok */ } k3sBadge('bulmaca', '🧩 Bulmaca Ustası'); const rec = t > 0 && (!pz.best || t < pz.best); if (rec) pz.best = t; showMsg(`🏆 BULMACA MAĞARASI BİTTİ! +500 TL${t ? ` · süre ${Math.floor(t / 60)} dk ${Math.round(t % 60)} sn${rec ? ' — YENİ REKOR!' : ''}` : ''}`); happySound(); }
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const P = K3.P, shift = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (typeof K3X !== 'undefined' && K3X.mount) return old(slot, ray, ob);
    const i = k3sRoomAt(P.x, P.z, P.y);
    if (i >= 0 && !ob) { const pz = k3sPZ(), R = k3sRoom(i), near = (x, z, r) => Math.hypot(x - P.x, z - P.z) < (r || 2);
      if (i === 0 && near(R.x0 + 3.5, 85.5, 2.4)) { K3S.lever.rotation.z = -0.9; beep(200, 0.15, 'square', 0.04); k3sSolve(0); return true; }
      if (i === 1) { const st = pz.st || k3sStoneHome(); if (near(st[0] + 0.5, st[1] + 0.5, 1.8)) { if (shift) { pz.st = k3sStoneHome(); showMsg('🗿 Taş başa döndü.'); return true; } const dx = st[0] + 0.5 - P.x, dz = st[1] + 0.5 - P.z, ax = Math.abs(dx) > Math.abs(dz), nx = st[0] + (ax ? Math.sign(dx) : 0), nz = st[1] + (ax ? 0 : Math.sign(dz)); if (nx < R.x0 || nx > R.x1 || nz < R.z0 || nz > R.z1 || k3Get(nx, K3S_Y, nz) !== B_HAVA) { showMsg('🗿 Taş o yöne gitmiyor (Shift+E: başa al).'); return true; } pz.st = [nx, nz]; beep(90, 0.15, 'triangle', 0.04); if (nx === R.x0 + 5 && nz === 87) { showMsg('🟨 Taş basınç plakasına oturdu: klik!'); k3sSolve(1); } return true; } }
      if (i === 2 && !pz.s[2]) { let best = -1, bd = 2.2; K3S.notes.forEach((m, k) => { const d = Math.hypot(m.position.x - P.x, m.position.z - P.z); if (d < bd) { bd = d; best = k; } }); if (best >= 0) { const f = [262, 294, 330, 392, 440][best]; beep(f, 0.35, 'sine', 0.05); const want = [2, 0, 3, 4, 1]; pz.notes.push(best); if (want[pz.notes.length - 1] !== best) { pz.notes = []; showMsg('🎵 Melodi bozuldu, baştan çal: Sarı Kırmızı Yeşil Mavi Turuncu'); } else if (pz.notes.length === 5) { pz.notes = []; k3sSolve(2); } else showMsg(`🎵 ${pz.notes.length}/5`); return true; } }
      if (i === 4 && !pz.s[4]) { let best = -1, bd = 1.6; K3S.cry.forEach((m, k) => { const d = Math.hypot(m.position.x - P.x, m.position.z - P.z); if (d < bd) { bd = d; best = k; } }); if (best >= 0) { pz.cry[best] = (pz.cry[best] + 1) % 6; beep(600 + pz.cry[best] * 100, 0.08, 'sine', 0.04); if (pz.cry.join() === '1,3,4,5') k3sSolve(4); return true; } }
      if (i === 5) { const pc = K3S.pieces.find(p => !pz.pieces.includes(p.k) && near(p.x, p.z, 1.3)); if (pc) { pz.pieces.push(pc.k); pc.m.visible = false; showMsg(`🗿 Heykel parçası buldun (${pz.pieces.length}/3)!`); beep(700, 0.1, 'triangle', 0.04); return true; } if (near(R.x0 + 5.5, R.z0 + 4.5, 1.8)) { if (pz.pieces.length < 3) showMsg(`🗿 Kırık heykel: ${3 - pz.pieces.length} parça eksik. Labirentte ara!`); else k3sSolve(5); return true; } }
      if (i === 6 && near(R.x0 + 3.5, 85.5, 2.2) && !pz.s[6]) { if (!pz.code) { const c = k3bAsk('Kapının şifresi nedir? (duvardaki yazıya bak)'); if (c === '314') { pz.code = true; showMsg('✅ Şifre doğru! Şimdi tavana bak...'); } else showMsg('❌ Yanlış şifre. Duvardaki yazıdaki sayılara bak.'); return true; } const s = k3bAsk('Tavanda Büyükayı takımyıldızı var. Kaç yıldızdan oluşuyor?'); if (s === '7') k3sSolve(6); else showMsg('⭐ Tavandaki yıldızları say!'); return true; }
      if (i === 9 && !pz.dom) { const R9 = R; if (!pz.domGap && near(R9.x0 + 0.6 + 4 * 0.7, 91.3, 1.3)) { pz.domGap = true; K3S.dom[4].visible = true; showMsg('🁢 Eksik domino taşını yerine koydun.'); return true; } if (near(R9.x0 + 0.6, 91.3, 1.3)) { if (!pz.domGap) { K3S.domFall = { t: 0, stop: 4 }; showMsg('🁢 Domino durdu: aradaki boşluğu bul ve doldur!'); } else { K3S.domFall = { t: 0, stop: 8 }; pz.dom = true; showMsg('🁢 Şakır şakır... tüm dominolar devrildi!'); k3sCheck9(); } return true; } }
      if (K3S['tab' + i] && near(R.x0 + 3.5, 85.5, 2.2)) { if (pz.s[i]) { showMsg('Bu oda çözüldü.'); return true; } k3pPanel(() => k3sPanel(i)); return true; }
    }
    // bilim eşyaları
    if (K3B.tool === 'kesifci' && !ob) { k3sRover(); return true; }
    return old(slot, ray, ob);
  };
}
function k3sCheck9() { const pz = k3sPZ(); if (pz.dom && pz.shadow && pz.simon) k3sSolve(9); }

// ===== BULMACA TABLETLERİ (panel) =====
function k3sPanel(i) {
  const { x, y, w } = k3pBox(`🧩 ${i + 1}. ODA · ${K3S_ROOMS[i]}`, 400), pz = k3sPZ(), now = performance.now() / 1000, Bt = (bx, by, bw, bh, l, fn, bg) => uiButton(bx, by, bw, bh, l, fn, { bg: bg || '#4e342e', font: 'bold 13px system-ui, sans-serif' });
  if (i === 3) { // 202) ayna: ışını kristale ulaştır
    const m = pz.mir || (pz.mir = ['/', '/', '/']), cells = { '2,1': 0, '2,3': 1, '4,3': 2 }, gx = x + 40, gy = y + 70, cs = 60;
    ctx.fillStyle = '#263238'; ctx.fillRect(gx, gy, 5 * cs, 4 * cs); ctx.strokeStyle = '#37474f'; for (let a = 0; a <= 5; a++) { ctx.beginPath(); ctx.moveTo(gx + a * cs, gy); ctx.lineTo(gx + a * cs, gy + 4 * cs); ctx.stroke(); } for (let b = 0; b <= 4; b++) { ctx.beginPath(); ctx.moveTo(gx, gy + b * cs); ctx.lineTo(gx + 5 * cs, gy + b * cs); ctx.stroke(); }
    let cx = 0, cy = 1, dx = 1, dy = 0, hit = false; const path = [[gx, gy + 1.5 * cs]]; for (let n = 0; n < 30; n++) { path.push([gx + (cx + 0.5) * cs, gy + (cy + 0.5) * cs]); if (cx === 4 && cy === 0) { hit = true; break; } const k = cells[cx + ',' + cy]; if (k !== undefined) { const t = m[k] === '/' ? [-dy, -dx] : [dy, dx]; dx = t[0]; dy = t[1]; } cx += dx; cy += dy; if (cx < 0 || cy < 0 || cx > 4 || cy > 3) { path.push([gx + (cx + 0.5) * cs, gy + (cy + 0.5) * cs]); break; } }
    ctx.strokeStyle = '#ffeb3b'; ctx.lineWidth = 4; ctx.beginPath(); path.forEach(([a, b], k) => k ? ctx.lineTo(a, b) : ctx.moveTo(a, b)); ctx.stroke(); ctx.lineWidth = 1;
    text('💡', gx - 26, gy + 1.5 * cs + 8, '22px system-ui, sans-serif', '#fff'); text('💎', gx + 4.5 * cs - 12, gy + 0.5 * cs + 10, '26px system-ui, sans-serif', '#fff');
    Object.entries(cells).forEach(([key, k]) => { const [a, b] = key.split(',').map(Number); Bt(gx + a * cs + 6, gy + b * cs + 6, cs - 12, cs - 12, m[k], () => { m[k] = m[k] === '/' ? '\\' : '/'; beep(500, 0.04, 'square', 0.03); }, '#546e7a'); });
    text('Aynalara tıklayıp çevir: ışık kristale ulaşsın.', x + 360, y + 90, '13px system-ui, sans-serif', '#d7ccc8');
    if (hit) { k3sSolve(3); K3B.menu = false; }
    return;
  }
  if (i === 7) { // 204) su kanalı, 213) dişli, 214) denge
    const v = pz.valve || (pz.valve = [false, false, false, false]), g = pz.gear || (pz.gear = [0, 0, 0]), wgt = pz.wgt || 0;
    text('💧 Su değirmene gitsin ama tarlayı basmasın:', x + 20, y + 62, 'bold 13px system-ui, sans-serif', '#b3e5fc');
    ['Depo→Kanal', 'Kanal→Tarla', 'Kanal→Değirmen', 'Değirmen→Dere'].forEach((l, k) => Bt(x + 20 + k * 130, y + 72, 124, 32, `${v[k] ? '🟢' : '🔴'} ${l}`, () => { v[k] = !v[k]; }));
    const waterOk = v[0] && !v[1] && v[2] && v[3]; text(waterOk ? '✅ Su değirmeni çeviriyor!' : '...', x + 20, y + 124, '13px system-ui, sans-serif', waterOk ? '#a5d6a7' : '#90a4ae');
    text('⚙ Motor → ? → ? → ? → çark. İpucu: büyük-küçük-büyük', x + 20, y + 156, 'bold 13px system-ui, sans-serif', '#ffe082');
    g.forEach((s, k) => Bt(x + 20 + k * 110, y + 166, 100, 32, ['boş', '⚙ küçük', '⚙ BÜYÜK'][s], () => { g[k] = (g[k] + 1) % 3; }));
    const gearOk = g.join() === '2,1,2'; text(gearOk ? '✅ Çark dönüyor!' : '...', x + 360, y + 188, '13px system-ui, sans-serif', gearOk ? '#a5d6a7' : '#90a4ae');
    text(`⚖ Asansör dengesi: sol 7 kg · sağ ${wgt} kg`, x + 20, y + 230, 'bold 13px system-ui, sans-serif', '#ffe082');
    [[1, '+1'], [2, '+2'], [5, '+5'], [-1, '−1']].forEach(([d, l], k) => Bt(x + 20 + k * 70, y + 240, 62, 32, l, () => { pz.wgt = Math.max(0, (pz.wgt || 0) + d); }));
    const balOk = wgt === 7; text(balOk ? '✅ Dengede!' : wgt > 7 ? 'Sağ ağır' : 'Sol ağır', x + 320, y + 262, '13px system-ui, sans-serif', balOk ? '#a5d6a7' : '#90a4ae');
    if (waterOk && gearOk && balOk) { k3sSolve(7); K3B.menu = false; }
    return;
  }
  if (i === 8) { // 208) ray makası, 216) su seviyesi, 218) kayan blok
    const sw = pz.sw || (pz.sw = ['L', 'L', 'L']), j = pz.jug || (pz.jug = [8, 0, 0]);
    if (!pz.tiles) { const t = [1, 2, 3, 4, 5, 6, 7, 8, 0]; let e = 8, seed = 7; const mv = [[1, 3], [-1, 3], [3, 0], [-3, 0]]; for (let n = 0; n < 12; n++) { seed = (seed * 9301 + 49297) % 233280; const opts = [e - 1, e + 1, e - 3, e + 3].filter(q => q >= 0 && q < 9 && (Math.abs(q % 3 - e % 3) + Math.abs(Math.floor(q / 3) - Math.floor(e / 3))) === 1); const q = opts[seed % opts.length]; t[e] = t[q]; t[q] = 0; e = q; } pz.tiles = t; void mv; }
    text('🚃 Vagonu MAVİ istasyona gönder', x + 20, y + 62, 'bold 13px system-ui, sans-serif', '#b3e5fc');
    ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 3; const tx = x + 30, ty = y + 76; ctx.beginPath(); ctx.moveTo(tx, ty + 40); ctx.lineTo(tx + 50, ty + 40); ctx.lineTo(tx + 90, ty + 15); ctx.lineTo(tx + 140, ty + 5); ctx.moveTo(tx + 90, ty + 15); ctx.lineTo(tx + 140, ty + 28); ctx.moveTo(tx + 50, ty + 40); ctx.lineTo(tx + 90, ty + 65); ctx.lineTo(tx + 140, ty + 55); ctx.moveTo(tx + 90, ty + 65); ctx.lineTo(tx + 140, ty + 78); ctx.stroke(); ctx.lineWidth = 1;
    [['Kırmızı', '#e53935', 5], ['Mavi', '#1e88e5', 28], ['Yeşil', '#43a047', 55], ['Sarı', '#fdd835', 78]].forEach(([n, c, dy]) => { ctx.fillStyle = c; ctx.fillRect(tx + 142, ty + dy - 6, 12, 12); text(n, tx + 160, ty + dy + 5, '12px system-ui, sans-serif', '#fff'); });
    ['1. makas', '2. makas (üst)', '3. makas (alt)'].forEach((l, k) => Bt(x + 260 + (k % 3) * 0, y + 70 + k * 30, 150, 26, `${l}: ${sw[k] === 'L' ? '↖ yukarı' : '↘ aşağı'}`, () => { sw[k] = sw[k] === 'L' ? 'R' : 'L'; }));
    const railOk = sw[0] === 'L' && sw[1] === 'R';
    text('🥛 8 L, 5 L ve 3 L kaplarla tam 4 litre ölç:', x + 20, y + 180, 'bold 13px system-ui, sans-serif', '#b3e5fc'); const cap = [8, 5, 3];
    j.forEach((v, k) => { ctx.fillStyle = '#37474f'; ctx.fillRect(x + 30 + k * 60, y + 192, 40, 64); ctx.fillStyle = '#4fc3f7'; const h = 64 * v / 8; ctx.fillRect(x + 30 + k * 60, y + 256 - h, 40, h); text(`${v}/${cap[k]}`, x + 50 + k * 60, y + 272, '12px system-ui, sans-serif', '#fff', 'center'); });
    [[0, 1], [0, 2], [1, 0], [1, 2], [2, 0], [2, 1]].forEach(([a, b], k) => Bt(x + 210 + (k % 3) * 58, y + 194 + Math.floor(k / 3) * 34, 54, 28, `${cap[a]}→${cap[b]}`, () => { const n = Math.min(j[a], cap[b] - j[b]); j[a] -= n; j[b] += n; beep(500, 0.05, 'sine', 0.03); }, '#455a64'));
    Bt(x + 384, y + 194, 54, 28, '↺', () => { pz.jug = [8, 0, 0]; }, '#5d4037');
    const jugOk = j.includes(4);
    const T = pz.tiles, sx = x + w - 150, sy = y + 70; text('🧩 Sırala 1-8:', sx, y + 62, 'bold 13px system-ui, sans-serif', '#b3e5fc');
    T.forEach((v, k) => { if (!v) return; Bt(sx + (k % 3) * 42, sy + Math.floor(k / 3) * 42, 38, 38, String(v), () => { const e = T.indexOf(0); if (Math.abs(e % 3 - k % 3) + Math.abs(Math.floor(e / 3) - Math.floor(k / 3)) === 1) { T[e] = v; T[k] = 0; beep(400, 0.03, 'square', 0.02); } }, '#6d4c41'); });
    const tileOk = T.join() === '1,2,3,4,5,6,7,8,0';
    text(`${railOk ? '✅' : '⬜'} Makas  ${jugOk ? '✅' : '⬜'} 4 litre  ${tileOk ? '✅' : '⬜'} Kayan blok`, x + 20, y + 330, 'bold 14px system-ui, sans-serif', '#fff');
    if (railOk && jugOk && tileOk) { k3sSolve(8); K3B.menu = false; }
    return;
  }
  if (i === 9) { // 212) gölge, 219) hafıza
    const rot = pz.rot || 0, tgt = 2, draw = (cx, cy, r, col) => { const L = [[0, 0], [0, 1], [0, 2], [1, 2]]; L.forEach(([a, b]) => { let p = [a - 0.5, b - 1]; for (let n = 0; n < r; n++) p = [-p[1], p[0]]; ctx.fillStyle = col; ctx.fillRect(cx + p[0] * 22 - 11, cy + p[1] * 22 - 11, 22, 22); }); };
    text('🌗 Gölge: nesneyi çevir, gölgesi duvardakine benzesin', x + 20, y + 62, 'bold 13px system-ui, sans-serif', '#b3e5fc');
    draw(x + 90, y + 140, rot, '#eceff1'); draw(x + 260, y + 140, tgt, '#263238'); text('nesne', x + 90, y + 205, '12px system-ui, sans-serif', '#cfd8dc', 'center'); text('duvardaki gölge', x + 260, y + 205, '12px system-ui, sans-serif', '#cfd8dc', 'center');
    if (!pz.shadow) Bt(x + 340, y + 110, 120, 34, '↻ Döndür', () => { pz.rot = ((pz.rot || 0) + 1) % 4; if (pz.rot === tgt) { pz.shadow = true; showMsg('🌗 Gölge eşleşti!'); k3sCheck9(); } }); else text('✅ Gölge eşleşti', x + 340, y + 130, 'bold 13px system-ui, sans-serif', '#a5d6a7');
    text('🧠 Hafıza kapısı: yanan renkleri aynı sırayla bas', x + 20, y + 240, 'bold 13px system-ui, sans-serif', '#b3e5fc');
    const S2 = K3S.simon || (K3S.simon = { seq: [0, 2, 1, 3, 2], t0: now, inp: [] }), cols = ['#e53935', '#43a047', '#1e88e5', '#fdd835'], showing = !pz.simon && now - S2.t0 < S2.seq.length * 0.7 + 0.3, lit = showing ? S2.seq[Math.floor((now - S2.t0) / 0.7)] : -1;
    cols.forEach((c, k) => { const on = lit === k && (now - S2.t0) % 0.7 < 0.5; Bt(x + 20 + k * 90, y + 252, 80, 60, '', () => { if (showing || pz.simon) return; beep(300 + k * 150, 0.12, 'sine', 0.04); S2.inp.push(k); if (S2.seq[S2.inp.length - 1] !== k) { S2.inp = []; S2.t0 = performance.now() / 1000; showMsg('🧠 Yanlış! Tekrar izle.'); } else if (S2.inp.length === S2.seq.length) { pz.simon = true; showMsg('🧠 Hafıza kapısı açıldı!'); k3sCheck9(); } }, on ? c : '#37474f'); ctx.fillStyle = c; ctx.globalAlpha = on ? 1 : 0.35; ctx.fillRect(x + 24 + k * 90, y + 256, 72, 52); ctx.globalAlpha = 1; });
    text(pz.simon ? '✅ Hafıza tamam' : showing ? '👀 izle...' : 'sıra sende', x + 390, y + 286, 'bold 13px system-ui, sans-serif', '#fff');
    text(`${pz.dom ? '✅' : '⬜'} Domino (odadaki taşlar: önce boşluğu doldur, sonra ilk taşa E)`, x + 20, y + 350, '13px system-ui, sans-serif', '#d7ccc8');
    return;
  }
}

// ===== BİLİM NESNELERİ =====
Object.assign(K3B.models, {
  mikroskop: (o, g) => { const M = k3yM; g.add(k3yB(0.4, 0.06, 0.3, M('#37474f'), 0, 0.03, 0), k3yB(0.06, 0.45, 0.06, M('#eceff1'), 0, 0.25, -0.1), k3yB(0.2, 0.05, 0.2, M('#90a4ae'), 0, 0.2, 0)); const t = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.06, 0.32, 10), M('#eceff1')); t.position.set(0, 0.45, -0.03); t.rotation.x = 0.4; g.add(t); g.rotation.y = o.a || 0; return g; },
  iskelet: (o, g) => { const n = o.n || 0, bone = k3yM('#efe6d6', { roughness: 0.5 }); g.add(k3yB(1.6, 0.1, 0.6, k3yM('#5d4037'), 0, 0.05, 0)); const parts = [() => k3yB(0.35, 0.3, 0.28, bone, -0.75, 1.3, 0), () => k3yB(0.9, 0.12, 0.12, bone, -0.2, 1.15, 0), () => { const r = new THREE.Group(); for (let k = 0; k < 4; k++) r.add(k3yB(0.05, 0.4, 0.4, bone, -0.4 + k * 0.18, 0.95, 0)); return r; }, () => k3yB(0.1, 0.9, 0.1, bone, -0.3, 0.5, 0.15), () => k3yB(0.1, 0.9, 0.1, bone, 0.2, 0.5, 0.15), () => { const t = k3yB(0.8, 0.08, 0.08, bone, 0.6, 0.95, 0); t.rotation.z = -0.4; return t; }]; for (let k = 0; k < Math.min(n, 6); k++) g.add(parts[k]()); g.rotation.y = o.a || 0; return g; },
  yanardag: (o, g) => { g.add(new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.6, 14), k3yM('#795548')).translateY(0.3), k3yB(0.8, 0.04, 0.8, k3yM('#4e342e'), 0, 0.02, 0)); return g; },
  havaist: (o, g) => { const M = k3yM; g.add(k3yB(0.06, 2, 0.06, M('#b0bec5'), 0, 1, 0), k3yB(0.4, 0.3, 0.3, M('#eceff1'), 0, 1.2, 0)); const cups = new THREE.Group(); for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6, 0, Math.PI), M('#e53935')); const a = k * 2.09; c.position.set(Math.cos(a) * 0.25, 0, Math.sin(a) * 0.25); cups.add(c, k3yB(0.25, 0.015, 0.015, M('#90a4ae'), Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12)); } cups.position.y = 2.05; g.add(cups); g.userData.spin = cups; return g; },
  gunes: (o, g) => { const p = k3yB(1.2, 0.05, 0.8, k3yM('#1a237e', { metalness: 0.6, roughness: 0.2, emissive: '#0d47a1', emissiveIntensity: 0.15 }), 0, 0.7, 0); p.rotation.x = -0.6; g.add(p, k3yB(0.06, 0.7, 0.06, k3yM('#90a4ae'), 0, 0.35, 0)); g.rotation.y = o.a || 0; return g; },
  sudeg: (o, g) => { const w = new THREE.Group(); for (let k = 0; k < 6; k++) { const b = k3yB(0.08, 0.9, 0.3, k3yM('#8d6e4f'), 0, 0, 0); b.rotation.x = k * Math.PI / 6; w.add(b); } w.position.y = 0.45; w.rotation.y = o.a || 0; g.add(w, k3yB(0.08, 0.6, 0.08, k3yM('#5d4037'), 0, 0.3, 0.2)); g.userData.wheel = w; return g; },
});
Object.assign(K3B.acts, {
  mikroskop: () => k3pPanel(k3sMicroPanel),
  iskelet: o => { const n = o.n || 0; if (n >= 6) { showMsg('🦖 Dinozor iskeleti tamam! Müzeler bunu çok sever.'); return; } if ((game.inv.fosil || 0) < 1) { showMsg(`🦖 İskelete fosil lazım (${n}/6). Taşlardaki fosilleri fırçayla kaz!`); return; } game.inv.fosil--; o.n = n + 1; k3bRefresh(o); if (o.n >= 6) { earn(200); k3sBadge('paleo', '🦖 Paleontolog'); showMsg('🦖 DİNOZOR İSKELETİ TAMAMLANDI! Gerçek bir paleontolog gibisin: +200 TL'); happySound(); } else showMsg(`🦴 Fosili yerine taktın (${o.n}/6).`); },
  yanardag: o => { for (let k = 0; k < 60; k++) K3.parts.push({ x: o.x + 0.5, y: o.y + 0.65, z: o.z + 0.5, vx: (Math.random() - 0.5) * 1.2, vy: 2 + Math.random() * 3, vz: (Math.random() - 0.5) * 1.2, t: 0.8 + Math.random() * 0.6, col: ['#ff7043', '#ffffff', '#ffab91', '#ffe0b2'][k % 4] }); beep(150, 0.6, 'sawtooth', 0.03, 200); showMsg('🌋 Fışşş! Karbonat + sirke = köpük (karbondioksit gazı). Gerçek yanardağda ise magma yükselir.'); },
  havaist: () => { let wt = 'clear', sid = 'summer'; try { wt = weather.type; sid = season().id; } catch (e) { /* yok */ } const base = { spring: 16, summer: 28, autumn: 14, winter: 2 }[sid] || 18, temp = Math.round(base + Math.sin(performance.now() / 9e4) * 4), wind = Math.round(6 + Math.random() * 10 + (wt === 'storm' ? 30 : 0)), rain = { clear: 5, rain: 90, storm: 100, snow: 80 }[wt] || 20; showMsg(`🌦 Hava istasyonu: ${temp}°C · rüzgâr ${wind} km/sa · yağış ihtimali %${rain}${wt === 'snow' ? ' (kar)' : ''}`); k3sBadge('meteo', '🌦 Meteorolog'); },
  gunes: o => { const e = Math.floor(o.e || 0); if (e < 1) { showMsg('☀ Güneş paneli güneşten elektrik üretiyor... (gündüz dakikada 2 TL)'); return; } o.e = 0; earn(e); showMsg(`☀ Güneş paneli elektrik sattı: +${e} TL`); k3sEnergyBadge(); },
  sudeg: o => { const e = Math.floor(o.e || 0); if (e < 1) { showMsg('💧 Su değirmeni dönüyor, elektrik birikiyor (dakikada 3 TL).'); return; } o.e = 0; earn(e); showMsg(`💧 Su değirmeni elektrik üretti: +${e} TL`); k3sEnergyBadge(); },
});
K3B.onPlace.sudeg = (o, c) => { const wet = [[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => k3Get(c.x + a, c.y, c.z + b) === B_SU || k3Get(c.x + a, c.y - 1, c.z + b) === B_SU); if (!wet) { showMsg('💧 Su değirmeni akan suyun (dere, nehir) hemen yanına kurulur.'); return false; } };
function k3sEnergyBadge() { const ob = game.k3.objs || []; if (ob.some(o => o.k === 'gunes') && ob.some(o => o.k === 'sudeg')) k3sBadge('enerji', '⚡ Yenilenebilir Enerji'); }
function k3sMicroPanel() {
  const { x, y, w } = k3pBox('🔬 MİKROSKOP', 340), S = (game.k3.stats || { ores: {} }).ores, have = Object.values(K3_INFO).filter(I => I.gem && S[I.ad]);
  if (!have.length) { text('Önce bir cevher kaz, sonra mikroskopla incele!', x + 20, y + 70, '14px system-ui, sans-serif', '#d7ccc8'); return; }
  const k = K3S.microK || 0, I = have[k % have.length], cx = x + 140, cy = y + 190;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.clip(); ctx.fillStyle = '#111'; ctx.fillRect(cx - 110, cy - 110, 220, 220);
  for (let r = -6; r <= 6; r++) for (let q = -6; q <= 6; q++) { const px = cx + q * 22 + (r % 2) * 11, py = cy + r * 19; ctx.fillStyle = I.gem; ctx.globalAlpha = 0.5 + 0.5 * Math.abs(Math.sin(q * 1.3 + r)); ctx.beginPath(); for (let s = 0; s < 6; s++) { const a = s * Math.PI / 3; s ? ctx.lineTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9) : ctx.moveTo(px + Math.cos(a) * 9, py + Math.sin(a) * 9); } ctx.closePath(); ctx.fill(); }
  ctx.globalAlpha = 1; ctx.restore(); ctx.strokeStyle = '#90a4ae'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(cx, cy, 110, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
  text(`${I.ad} — kristal yapısı`, x + 280, y + 90, 'bold 16px system-ui, sans-serif', '#ffe082');
  const info = (typeof K3P_STONE_INFO !== 'undefined' && K3P_STONE_INFO[I.ad]) || 'Atomlar düzenli bir kafes gibi dizilir: buna kristal denir.';
  text(fitText(info, '13px system-ui, sans-serif', w - 300), x + 280, y + 120, '13px system-ui, sans-serif', '#eceff1'); text('Kristallerde atomlar tekrar eden', x + 280, y + 150, '13px system-ui, sans-serif', '#b0bec5'); text('desenlerle dizilir.', x + 280, y + 168, '13px system-ui, sans-serif', '#b0bec5');
  uiButton(x + 280, y + 230, 160, 36, '▶ Başka taş', () => { K3S.microK = (K3S.microK || 0) + 1; K3S.microN = (K3S.microN || 0) + 1; if (K3S.microN >= 3) k3sBadge('mikro', '🔬 Mikroskop Meraklısı'); }, { bg: '#455a64', font: 'bold 13px system-ui, sans-serif' });
}
// 171) robot keşifçi
function k3sRover() {
  if (K3S.rover) { showMsg('🤖 Robot zaten yolda.'); return; }
  const P = K3.P, fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); let x = P.x, z = P.z, y = Math.floor(P.y + 0.1), dist = 0, note = '';
  for (let s = 0; s < 50; s++) { const nx = x + fx * 0.5, nz = z + fz * 0.5, cx = Math.floor(nx), cz = Math.floor(nz);
    if (k3Solid(cx, y, cz)) { if (!k3Solid(cx, y + 1, cz) && !k3Solid(cx, y + 2, cz)) y++; else { note = 'önünde duvar var'; break; } }
    let drop = 0; while (drop < 6 && !k3Solid(cx, y - 1 - drop, cz) && k3Get(cx, y - 1 - drop, cz) !== B_SU && k3Get(cx, y - 1 - drop, cz) !== B_LAV) drop++;
    const below = k3Get(cx, y - 1 - drop, cz); if (below === B_LAV) { note = '🔥 LAV var, dikkat!'; dist = s * 0.5; break; } if (below === B_SU && drop > 0) { note = '💧 su var'; dist = s * 0.5; break; } if (drop >= 3) { note = `⚠ ${drop >= 6 ? 'çok derin' : drop + ' m'} çukur var`; dist = s * 0.5; break; } y -= drop;
    x = nx; z = nz; dist = (s + 1) * 0.5;
    const ch = K3.chests.find(c => !c.open && Math.hypot(c.x + 0.5 - x, c.z + 0.5 - z) < 1.2 && Math.abs(c.y - y) < 2); if (ch) { note = '🎁 SANDIK buldu!'; break; } }
  const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.25, 0.5), new THREE.MeshStandardMaterial({ color: '#ff7043' }))); const eye = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshStandardMaterial({ color: '#00e5ff', emissive: '#00e5ff', emissiveIntensity: 1.5 })); eye.position.set(0, 0.18, -0.2); m.add(eye); K3.scene.add(m);
  K3S.rover = { m, a: [P.x, P.y, P.z], b: [x, y, z], t: 0, note: `🤖 Robot ${dist.toFixed(1)} m gitti: ${note || 'yol güvenli'}` }; m.rotation.y = P.yaw; showMsg('🤖 Robot keşfe çıktı...'); beep(700, 0.1, 'square', 0.03, 300);
}

// ===== HER KARE: yeraltı suyu ölçer, barometre, enerji, bulmaca odaları, rover, deprem tatbikatı =====
K3H.update.push(dt => {
  const P = K3.P, S = game.k3, T2 = k3pT(), d = K3_TOP - P.y, L = K3P.lines;
  if (K3B.tool === 'suolcer') { K3S.wT = (K3S.wT || 0) - dt; if (K3S.wT <= 0) { K3S.wT = 0.6; let best = 99; const x0 = Math.floor(P.x), y0 = Math.floor(P.y + 1), z0 = Math.floor(P.z); for (let y = y0 - 8; y <= y0 + 8; y += 1) for (let z = z0 - 10; z <= z0 + 10; z += 1) for (let x = x0 - 10; x <= x0 + 10; x += 1) if (k3Get(x, y, z) === B_SU) { const dd = Math.hypot(x - P.x, y - P.y, z - P.z); if (dd < best) best = dd; } K3S.wD = best; } L.push([K3S.wD < 99 ? `💧 Su ${K3S.wD.toFixed(0)} m uzakta` : '💧 Yakında su yok', '#81d4fa']); }
  if (T2.barometre) L.push([`🧭 ${Math.round(1013 + Math.max(0, d) * 0.12)} hPa → ~${Math.max(0, Math.round(d))} m derin`, '#e1bee7']);
  // 178, 179) elektrik birikir
  let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  for (const o of S.objs || []) { if (o.k === 'gunes' && nf < 0.5) o.e = Math.min(60, (o.e || 0) + dt * 2 / 60); if (o.k === 'sudeg') o.e = Math.min(60, (o.e || 0) + dt * 3 / 60); }
  // bulmaca odası: süre, oda ışığı
  const i = k3sRoomAt(P.x, P.z, P.y), pz = k3sPZ();
  if (i === 0 && !pz.t0 && !pz.s[9]) pz.t0 = performance.now();
  if (K3S.light) { if (i >= 0) { const R = k3sRoom(i); K3S.light.position.set(R.x0 + 3.5, K3S_Y + 2.3, 88.5); K3S.light.intensity = 0.9; } else K3S.light.intensity = 0; }
  if (i >= 0 && K3S.saidRoom !== i) { K3S.saidRoom = i; if (!pz.s[i]) showMsg(`🧩 ${i + 1}. oda: ${K3S_ROOMS[i]}${[3, 7, 8].includes(i) ? ' — tablete E' : ''}`); }
  if (i < 0) K3S.saidRoom = -1;
  // 171) rover gidip gelir
  const Rv = K3S.rover; if (Rv) { Rv.t += dt; const u = Rv.t < 2 ? Rv.t / 2 : Math.max(0, 1 - (Rv.t - 2.5) / 2); Rv.m.position.set(Rv.a[0] + (Rv.b[0] - Rv.a[0]) * u, Rv.a[1] + (Rv.b[1] - Rv.a[1]) * u + 0.15, Rv.a[2] + (Rv.b[2] - Rv.a[2]) * u); if (Rv.t >= 2 && !Rv.said) { Rv.said = true; showMsg(Rv.note); beep(900, 0.08, 'square', 0.03); } if (Rv.t > 4.5) { K3.scene.remove(Rv.m); K3S.rover = null; } }
  // 168) deprem tatbikatı: çök, kapan, tutun (Ctrl)
  const Dr = K3S.drill; if (Dr) { Dr.t -= dt; K3.shake = Math.max(K3.shake || 0, 0.12); if (keys.has('ControlLeft') || keys.has('ControlRight')) Dr.ok = (Dr.ok || 0) + dt; if (Dr.t <= 0) { K3S.drill = null; if ((Dr.ok || 0) > 1.5) { k3sBadge('deprem', '🌍 Deprem Tatbikatı'); showMsg('✅ Harika! Çöktün, kapandın, tutundun. Gerçek depremde de böyle yap!'); } else showMsg('Tatbikatta Ctrl tuşunu basılı tutarak çömel (Çök-Kapan-Tutun). Tekrar dene!'); } }
  // 174) ilk sarkıt görünce bilgi
  if (!S.sarkitSaid && typeof K3E2 !== 'undefined' && K3E2.deco && K3E2.deco.sarkit && d > 9) { K3S.sT = (K3S.sT || 0) - dt; if (K3S.sT <= 0) { K3S.sT = 1; if (K3E2.deco.sarkit.some(q => Math.hypot(q.x - P.x, q.z - P.z, q.y - P.y) < 4)) { S.sarkitSaid = 1; showMsg('📚 Sarkıtlar, tavandan damlayan sudaki kireçle binlerce yılda oluşur. Yerden yükselene dikit denir!'); } } }
  // 165) numune sayısı rozeti
  if ((S.samples || []).length >= 10) k3sBadge('jeolog', '🧪 Genç Jeolog');
});
// 165) numune: her kaya / cevher türünden ilk örnek
if (typeof k3Break === 'function') { const old = k3Break; k3Break = function (ray) { const t = ray.type, i = k3Idx(ray.x, ray.y, ray.z); old(ray); if (K3.V[i] !== B_HAVA) return; const I = K3_INFO[t]; if (!I || !(I.t2 || I.gem || t === B_BUZ)) return; const S = game.k3, l = S.samples || (S.samples = []); if (!l.includes(I.ad)) { l.push(I.ad); K3.float.push({ text: `🧪 Yeni numune: ${I.ad}`, t: 1.6, col: '#b2dfdb' }); } }; }
K3H.render.push(G => {
  if (!K3S.ready) k3sInit(G);
  const pz = k3sPZ(), now = performance.now() / 1000;
  for (let i = 0; i < 9; i++) { const d = K3S.doors[i]; if (!d) continue; const ty = pz.s[i] ? K3S_Y - 1.2 : K3S_Y + 1; d.position.y += (ty - d.position.y) * 0.06; }
  if (K3S.stone) { const st = pz.st || k3sStoneHome(); K3S.stone.position.x += (st[0] + 0.5 - K3S.stone.position.x) * 0.2; K3S.stone.position.z += (st[1] + 0.5 - K3S.stone.position.z) * 0.2; K3S.stone.position.y = K3S_Y + 0.48; }
  if (K3S.cry) { const cols = ['#ffffff', '#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5']; K3S.cry.forEach((m, k) => { const c = cols[pz.cry[k]]; m.material.color.set(c); m.material.emissive.set(c); m.rotation.y = now + k; }); }
  if (K3S.statueTop) K3S.statueTop.visible = !!pz.s[5];
  if (K3S.domFall) { const D = K3S.domFall; D.t += 1 / 60; K3S.dom.forEach((m, k) => { if (k < D.stop && D.t > k * 0.12) m.rotation.z = Math.max(m.rotation.z - 0.15, -1.2); }); }
  else if (pz.dom) K3S.dom.forEach(m => { m.rotation.z = -1.2; });
  for (const o of game.k3.objs || []) { const m = K3.objMesh.get(o); if (!m) continue; if (o.k === 'havaist' && m.userData.spin) m.userData.spin.rotation.y += 0.08; if (o.k === 'sudeg' && m.userData.wheel) m.userData.wheel.rotation.x += 0.03; }
});
// 176) pusula: sağ altta, demirin yanında sapar
K3H.hud.push(() => {
  if (!k3pT().pusula || typeof K3B !== 'undefined' && K3B.menu) return;
  const P = K3.P, cx = VIEW_W - 64, cy = isPhone() ? 290 : VIEW_H - 120, r = 34; let dev = 0;
  K3S.irT = (K3S.irT || 0) - 1 / 60; if (K3S.irT <= 0) { K3S.irT = 0.5; K3S.iron = false; const x0 = Math.floor(P.x), y0 = Math.floor(P.y + 1), z0 = Math.floor(P.z); for (let y = y0 - 2; y <= y0 + 2 && !K3S.iron; y++) for (let z = z0 - 2; z <= z0 + 2 && !K3S.iron; z++) for (let x = x0 - 2; x <= x0 + 2; x++) { const t = k3Get(x, y, z); if (t === B_DEMIR || t === B_DEMIRBLOK) { K3S.iron = true; break; } } }
  if (K3S.iron) dev = Math.sin(performance.now() / 180) * 1.2;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.beginPath(); ctx.arc(cx, cy, r + 6, 0, 7); ctx.fill(); ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.stroke();
  const a = P.yaw + dev; ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = '#e53935'; ctx.beginPath(); ctx.moveTo(0, -r + 6); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.fill(); ctx.fillStyle = '#eceff1'; ctx.beginPath(); ctx.moveTo(0, r - 6); ctx.lineTo(6, 0); ctx.lineTo(-6, 0); ctx.fill(); ctx.restore();
  text('K', cx + Math.sin(a) * (r - 14), cy - Math.cos(a) * (r - 14) + 4, 'bold 10px system-ui, sans-serif', '#fff', 'center');
  if (K3S.iron) text('🧲 Demir pusulayı saptırıyor!', cx, cy - r - 14, 'bold 11px system-ui, sans-serif', '#ff8a80', 'center');
});

// ===== KİTAP: 🔬 Bilim (jeoloji, numune ve rapor, deprem, uydu, mağara oluşumu, yaş oyunu, rozetler) · 🧩 Bulmaca =====
const K3S_ROCKS = [['Toprak', 'Ayrışmış kaya + bitki kalıntısı. Bitkiler burada yetişir.'], ['Kil', 'Çok ince taneli toprak; ıslanınca yumuşar, çömlek yapılır.'], ['Kaya (granit)', 'Magmanın yerin altında yavaşça soğumasıyla oluşan magmatik kayaç.'], ['Kum Taşı', 'Kum tanelerinin sıkışıp yapışmasıyla oluşan tortul kayaç.'], ['Mermer', 'Kireçtaşının ısı ve basınçla değişmesiyle oluşan başkalaşım kayacı.'], ['Obsidyen', 'Lavın çok hızlı soğumasıyla oluşan doğal cam.'], ['Çakıl', 'Akarsuların yuvarlayıp aşındırdığı kaya parçaları.']];
const K3S_AGES = [['Kömür', '300 milyon yıl', ['3 bin yıl', '300 milyon yıl', '30 yıl']], ['Kehribar', '40 milyon yıl', ['40 milyon yıl', '400 yıl', '4 milyar yıl']], ['Dünya\'nın en yaşlı taşları', '4 milyar yıl', ['4 milyon yıl', '4 milyar yıl', '400 bin yıl']], ['Dinozor fosilleri', '66+ milyon yıl', ['6 bin yıl', '66+ milyon yıl', '600 yıl']], ['Obsidyen (Kapadokya)', '10 milyon yıl', ['10 milyon yıl', '100 yıl', '10 milyar yıl']]];
const K3S_BADGES = [['jeolog', '🧪 Genç Jeolog', '10 farklı numune'], ['paleo', '🦖 Paleontolog', 'dinozor iskeleti'], ['deprem', '🌍 Deprem Tatbikatı', 'çök-kapan-tutun'], ['meteo', '🌦 Meteorolog', 'hava istasyonu'], ['enerji', '⚡ Yenilenebilir Enerji', 'güneş + su değirmeni'], ['mikro', '🔬 Mikroskop Meraklısı', '3 taşı incele'], ['uydu', '🛰 Uydu Gözcüsü', 'uydu fotoğrafı'], ['zaman', '⏳ Zaman Yolcusu', 'yaş oyununda 3 doğru'], ['bulmaca', '🧩 Bulmaca Ustası', 'bulmaca mağarası']];
K3P.book.push(['bilim', '🔬 Bilim', (x, y) => {
  const tabs = [['jeo', 'Jeoloji'], ['num', 'Numune'], ['dep', 'Deprem'], ['uydu', 'Uydu'], ['mag', 'Mağara'], ['yas', 'Yaş oyunu'], ['roz', 'Rozetler']];
  tabs.forEach(([id, l], k) => uiButton(x + 24 + k * 84, y, 80, 24, l, () => { K3S.sciTab = id; }, { bg: K3S.sciTab === id ? '#00695c' : '#263238', font: 'bold 11px system-ui, sans-serif' }));
  const S = game.k3, yy = y + 40, T = K3S.sciTab;
  if (T === 'jeo') K3S_ROCKS.forEach(([n, d], k) => { text(n, x + 30, yy + 10 + k * 40, 'bold 14px system-ui, sans-serif', '#ffe082'); text(fitText(d, '13px system-ui, sans-serif', 560), x + 30, yy + 27 + k * 40, '13px system-ui, sans-serif', '#eceff1'); });
  if (T === 'num') { const l = S.samples || [], sent = S.sentS || 0; text(`🧪 Numune çantası: ${l.length} farklı örnek`, x + 30, yy + 12, 'bold 15px system-ui, sans-serif', '#ffe082'); text(fitText(l.join(' · ') || 'Henüz yok: farklı kayaçları kaz!', '13px system-ui, sans-serif', 580), x + 30, yy + 40, '13px system-ui, sans-serif', '#eceff1'); const nw = l.length - sent; uiButton(x + 30, yy + 70, 300, 36, nw > 0 ? `📨 Bilim merkezine rapor gönder (+${nw * 10} TL)` : '📨 Yeni numune yok', () => { if (nw <= 0) return; S.sentS = l.length; earn(nw * 10); try { gainXp(nw * 5); } catch (e) { /* XP yok */ } showMsg(`📨 Bilim merkezi raporunu aldı: "${nw} yeni numune için teşekkürler!" +${nw * 10} TL`); happySound(); }, { bg: nw > 0 ? '#00695c' : '#37474f', font: 'bold 13px system-ui, sans-serif' }); }
  if (T === 'dep') { ['Türkiye deprem kuşağındadır: yer kabuğundaki levhalar hareket eder.', 'İki levhanın sürtündüğü çizgiye FAY HATTI denir (Kuzey Anadolu Fayı gibi).', 'Deprem anında: ÇÖK — KAPAN — TUTUN! Sağlam bir masanın yanına çök.', 'Pencerelerden ve devrilebilecek eşyalardan uzak dur.', 'Deprem çantası hazırla: su, düdük, el feneri, ilk yardım.'].forEach((t, k) => text(t, x + 30, yy + 12 + k * 26, '13px system-ui, sans-serif', '#eceff1')); uiButton(x + 30, yy + 150, 260, 38, K3S.drill ? '⏳ Tatbikat sürüyor: Ctrl!' : '🔔 Tatbikat başlat (Ctrl: çök)', () => { if (!K3S.drill) { K3S.drill = { t: 5 }; K3.bigMap = false; K3E.panel = null; showMsg('🔔 DEPREM TATBİKATI! Ctrl ile çök, kapan, tutun!'); beep(120, 1, 'sawtooth', 0.03); } }, { bg: '#c62828', font: 'bold 13px system-ui, sans-serif' }); }
  if (T === 'uydu') { if (K3S.sat) ctx.drawImage(K3S.sat, x + 30, yy, 260, 260); else { ctx.fillStyle = '#111'; ctx.fillRect(x + 30, yy, 260, 260); text('Henüz fotoğraf yok', x + 160, yy + 135, '13px system-ui, sans-serif', '#90a4ae', 'center'); } uiButton(x + 310, yy, 200, 38, '🛰 Uydudan fotoğraf çek', () => { k3sSat(); k3sBadge('uydu', '🛰 Uydu Gözcüsü'); }, { bg: '#1565c0', font: 'bold 13px system-ui, sans-serif' }); text('Uydu maden sahasını yukarıdan çeker:', x + 310, yy + 70, '12px system-ui, sans-serif', '#cfd8dc'); text('köy, dağ, göl, dere ve madenin girişi.', x + 310, yy + 88, '12px system-ui, sans-serif', '#cfd8dc'); }
  if (T === 'mag') ['1) Yağmur suyu topraktan geçerken karbondioksitle hafif asitli olur.', '2) Bu su kireçtaşını binlerce yıl boyunca yavaşça eritir: boşluklar açılır.', '3) Boşluklar büyüyüp birleşince MAĞARA oluşur.', '4) Tavandan damlayan sudaki kireç birikir: SARKIT (aşağı doğru).', '5) Yere düşen damlalardan DİKİT büyür; ikisi birleşince SÜTUN olur.', '6) Damlataş (Alanya) ve Karain (Antalya) Türkiye\'nin ünlü mağaralarıdır.'].forEach((t, k) => text(t, x + 30, yy + 12 + k * 28, '13px system-ui, sans-serif', '#eceff1'));
  if (T === 'yas') { const Q2 = K3S.quiz || (K3S.quiz = { k: 0, ok: 0 }), q = K3S_AGES[Q2.k % K3S_AGES.length]; text(`⏳ ${q[0]} yaklaşık kaç yaşında?`, x + 30, yy + 14, 'bold 15px system-ui, sans-serif', '#ffe082'); q[2].forEach((o, k) => uiButton(x + 30, yy + 34 + k * 44, 300, 38, o, () => { if (o === q[1]) { Q2.ok++; showMsg(`✅ Doğru! ${q[0]}: ${q[1]}.`); happySound(); if (Q2.ok >= 3) k3sBadge('zaman', '⏳ Zaman Yolcusu'); } else showMsg(`❌ Değil: ${q[0]} yaklaşık ${q[1]}.`); Q2.k++; }, { bg: '#4e342e', font: 'bold 13px system-ui, sans-serif' })); text(`Doğru cevap: ${Q2.ok}`, x + 30, yy + 180, '13px system-ui, sans-serif', '#a5d6a7'); }
  if (T === 'roz') { const b = S.badges || []; K3S_BADGES.forEach(([id, n, how], k) => { const on = b.includes(id); text(`${on ? n : '🔒 ' + n.replace(/^\S+\s/, '')}`, x + 30 + (k % 2) * 300, yy + 14 + Math.floor(k / 2) * 44, 'bold 14px system-ui, sans-serif', on ? '#ffe082' : '#607d8b'); text(how, x + 30 + (k % 2) * 300, yy + 31 + Math.floor(k / 2) * 44, '12px system-ui, sans-serif', '#90a4ae'); }); }
}], ['bulmaca', '🧩 Bulmaca', (x, y) => {
  const pz = k3sPZ(); text(`🧩 Bulmaca Mağarası: ${pz.s.filter(Boolean).length}/10 oda`, x + 30, y + 12, 'bold 15px system-ui, sans-serif', '#ffe082');
  K3S_ROOMS.forEach((n, k) => text(`${pz.s[k] ? '✅' : '⬜'} ${k + 1}. ${n}`, x + 30 + (k % 2) * 300, y + 44 + Math.floor(k / 2) * 28, '14px system-ui, sans-serif', pz.s[k] ? '#a5d6a7' : '#eceff1'));
  text(pz.best ? `⏱ Rekor süre: ${Math.floor(pz.best / 60)} dk ${Math.round(pz.best % 60)} sn` : '⏱ Rekor: henüz yok', x + 30, y + 200, 'bold 14px system-ui, sans-serif', '#80deea');
  text('Giriş: eski madenin batısındaki yoldan merdivenle in (YER ARA → Bulmaca Mağarası).', x + 30, y + 230, '12px system-ui, sans-serif', '#90a4ae');
}]);
function k3sSat() { // 172) uydu: yukarıdan fotoğraf
  try {
    const G = K3, N = 256, rt = new THREE.WebGLRenderTarget(N, N); rt.texture.encoding = THREE.sRGBEncoding;
    const cam = new THREE.OrthographicCamera(-K3_SX / 2 - 4, K3_SX / 2 + 4, K3_SZ / 2 + 4, -K3_SZ / 2 - 4, 1, 300); cam.position.set(K3_SX / 2, K3_TOP + 120, K3_SZ / 2); cam.up.set(0, 0, -1); cam.lookAt(K3_SX / 2, K3_TOP, K3_SZ / 2);
    const fog = G.scene.fog, bg = G.scene.background.clone(), si = G.sun.intensity, hi = G.skyHemi.intensity; G.scene.fog = null; G.scene.background.set('#5d8a4a'); G.sun.intensity = 1; G.skyHemi.intensity = 0.6;
    G.R.setRenderTarget(rt); G.R.clear(); G.R.render(G.scene, cam); const px = new Uint8Array(N * N * 4); G.R.readRenderTargetPixels(rt, 0, 0, N, N, px); G.R.setRenderTarget(null);
    G.scene.fog = fog; G.scene.background.copy(bg); G.sun.intensity = si; G.skyHemi.intensity = hi; rt.dispose();
    const cv = document.createElement('canvas'); cv.width = cv.height = N; const g = cv.getContext('2d'), id = g.createImageData(N, N); for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const s = ((N - 1 - y) * N + x) * 4, d = (y * N + x) * 4; id.data[d] = px[s]; id.data[d + 1] = px[s + 1]; id.data[d + 2] = px[s + 2]; id.data[d + 3] = 255; } g.putImageData(id, 0, 0);
    K3S.sat = cv; showMsg('🛰 Uydu fotoğrafı geldi!'); beep(1200, 0.1, 'sine', 0.03, -400);
  } catch (e) { console.warn(e); showMsg('Uydu şu an fotoğraf çekemedi.'); }
}
