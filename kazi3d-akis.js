// =====================================================================================
// YERALTI 2 — SU VE LAV AKIŞI · OYUNCU KARAKTERİ (drone'dan bakınca kendini görürsün)
// Su ve lav yanındaki boşluğa akar: önce aşağı, sonra yanlara (su 4, lav 2 blok). Su lavla buluşunca lav taşlaşır.
// Akan bloklar kayda yazılır (game.k3.placed + game.k3.flv); dünyayı yormasın diye toplam akış sınırlı.
// =====================================================================================
const K3F = { q: new Set(), t: 0, ready: false, warn: 0 };
const K3F_MAX = { [B_SU]: 4, [B_LAV]: 2 }, K3F_CAP = 1600; // yanlara en çok kaç blok akar · toplam akan blok sınırı
K3H.hud = K3H.hud || [];

// ===== AKIŞ =====
function k3fLv(i) { const f = game.k3.flv; return f && f[i] !== undefined ? f[i] : 0; } // 0: kaynak (dünyanın kendi suyu)
function k3fWake(x, y, z) { // bu hücrenin çevresindeki sıvılar bir daha baksın
  for (const [dx, dy, dz] of [[0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, 0, 0]]) {
    const a = x + dx, b = y + dy, c = z + dz; if (a < 1 || c < 1 || a >= K3_SX - 1 || c >= K3_SZ - 1 || b < 1 || b >= K3_SY - 1) continue;
    const t = K3.V[k3Idx(a, b, c)]; if (t === B_SU || t === B_LAV) K3F.q.add(k3Idx(a, b, c));
  }
}
function k3fFree(x, y, z) { // akabilir mi: boş, sınır değil, içinde eşya yok
  if (x < 1 || z < 1 || x >= K3_SX - 1 || z >= K3_SZ - 1 || y < 1 || y >= K3_SY - 1) return false;
  return K3.V[k3Idx(x, y, z)] === B_HAVA && !k3ObjAt(x, y, z);
}
function k3fPut(x, y, z, t, lv) {
  const S = game.k3; if (!S.flv) S.flv = {};
  if (Object.keys(S.flv).length >= K3F_CAP) return false;
  const i = k3Idx(x, y, z);
  // su + lav: lav soğuyup taşa döner (kaynak lav obsidyene)
  for (const [dx, dy, dz] of [[1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1], [0, 1, 0], [0, -1, 0]]) {
    const a = x + dx, b = y + dy, c = z + dz, n = k3Get(a, b, c);
    if (t === B_SU && n === B_LAV) { const j = k3Idx(a, b, c); k3fSet(j, a, b, c, k3fLv(j) === 0 ? B_OBSIDYEN : B_TAS); k3fHiss(a, b, c); }
    if (t === B_LAV && n === B_SU) { k3fSet(i, x, y, z, B_TAS); k3fHiss(x, y, z); return true; }
  }
  k3fSet(i, x, y, z, t); S.flv[i] = lv; K3F.q.add(i);
  return true;
}
function k3fSet(i, x, y, z, t) { // hızlı koyma (her blokta parça yeniden kurulmaz: karede bir kez kurulur)
  const S = game.k3; K3.V[i] = t; S.placed = S.placed || [];
  if (t === B_OBSIDYEN || t === B_TAS) { S.placed = S.placed.filter(p => p[0] !== i); if (S.flv) delete S.flv[i]; }
  S.placed.push([i, t]); k3Dirty(x, y, z); K3F.built = true;
}
function k3fHiss(x, y, z) {
  for (let k = 0; k < 10; k++) K3.parts.push({ x: x + Math.random(), y: y + 1, z: z + Math.random(), vx: (Math.random() - 0.5), vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5), t: 0.8, col: '#cfd8dc' });
  if (Math.hypot(x - K3.P.x, y - K3.P.y, z - K3.P.z) < 12) beep(1200, 0.25, 'sawtooth', 0.02, -900);
}
function k3fStep(budget) {
  const list = [...K3F.q].slice(0, budget); for (const i of list) K3F.q.delete(i);
  let near = false;
  for (const i of list) {
    const t = K3.V[i]; if (t !== B_SU && t !== B_LAV) continue;
    const x = i % K3_SX, r = Math.floor(i / K3_SX), z = r % K3_SZ, y = Math.floor(r / K3_SZ), lv = k3fLv(i);
    let moved = false;
    if (k3fFree(x, y - 1, z)) moved = k3fPut(x, y - 1, z, t, lv); // önce aşağı (şelale gibi)
    else if (lv < K3F_MAX[t]) { // sonra yanlara, gittikçe azalarak
      const below = k3Get(x, y - 1, z); if (below === B_HAVA) continue;
      for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (k3fFree(x + dx, y, z + dz)) moved = k3fPut(x + dx, y, z + dz, t, lv + 1) || moved;
    }
    if (moved && Math.hypot(x - K3.P.x, y - K3.P.y, z - K3.P.z) < 10) near = t;
  }
  if (K3F.built) { K3F.built = false; k3BuildDirty(3); }
  if (near) { if (near === B_SU) beep(500 + Math.random() * 300, 0.05, 'sine', 0.012, -200); else if (K3F.warn <= 0) { K3F.warn = 8; showMsg('🔥 Lav akıyor! Uzak dur — üstüne su dökersen taşa döner.'); } }
}
function k3fScan() { // dünya açılınca: boşluğun yanındaki tüm sıvılar bir kez bakar (yeni mağaraya taşan su / lav)
  const V = K3.V;
  for (let y = 1; y < K3_SY - 1; y++) for (let z = 1; z < K3_SZ - 1; z++) for (let x = 1; x < K3_SX - 1; x++) {
    const i = k3Idx(x, y, z), t = V[i]; if (t !== B_SU && t !== B_LAV) continue;
    if (V[i - K3_SX * K3_SZ] === B_HAVA || V[i + 1] === B_HAVA || V[i - 1] === B_HAVA || V[i + K3_SX] === B_HAVA || V[i - K3_SX] === B_HAVA) K3F.q.add(i);
  }
}
// bir blok boşaldıysa yanındaki sıvı akmaya başlar
if (typeof k3Break === 'function') { const old = k3Break; k3Break = function (ray) { old(ray); if (K3.V[k3Idx(ray.x, ray.y, ray.z)] === B_HAVA) k3fWake(ray.x, ray.y, ray.z); }; }
if (typeof k3SetBlock === 'function') { const old = k3SetBlock; k3SetBlock = function (c, t) { old(c, t); if (t === B_HAVA || t === B_SU || t === B_LAV) k3fWake(c.x, c.y, c.z); if (t === B_SU || t === B_LAV) K3F.q.add(k3Idx(c.x, c.y, c.z)); }; }
if (typeof k3Explode === 'function') { const old = k3Explode; k3Explode = function (x, y, z) { old(x, y, z); for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) for (let c = -3; c <= 3; c++) if (Math.abs(a) + Math.abs(b) + Math.abs(c) <= 5) k3fWake(x + a, y + b, z + c); }; }
K3H.update.push(dt => {
  if (!K3F.ready) { K3F.ready = true; k3fScan(); }
  K3F.warn -= dt; K3F.t -= dt; K3F.lt = (K3F.lt || 0) - dt;
  if (K3F.t <= 0 && K3F.q.size) { K3F.t = 0.18; // su hızlı akar
    const lavaTurn = K3F.lt <= 0; if (lavaTurn) K3F.lt = 0.7; // lav yavaş
    if (!lavaTurn) { const keep = [...K3F.q].filter(i => K3.V[i] === B_LAV); for (const i of keep) K3F.q.delete(i); k3fStep(48); for (const i of keep) K3F.q.add(i); } else k3fStep(48);
  }
});

// ===== OYUNCU KARAKTERİ: drone'dan (ve 3. şahıs kameradan) bakınca kendini görürsün =====
function k3pAvatar() {
  const g = new THREE.Group(), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {})), B = (w, h, d, m, x, y, z) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; };
  const skin = M('#f1c27d'), suit = M('#ef6c00'), jeans = M('#1e3a5f'), boot = M('#3e2723'), helm = M('#fdd835', { metalness: 0.2, roughness: 0.4 }), stripe = M('#e0e0e0', { emissive: '#9e9e9e', emissiveIntensity: 0.4 });
  const leg = s => { const p = new THREE.Group(); p.position.set(s * 0.11, 0.78, 0); p.add(B(0.19, 0.66, 0.21, jeans, 0, -0.36, 0), B(0.21, 0.13, 0.28, boot, 0, -0.72, -0.03)); return p; };
  const legL = leg(-1), legR = leg(1); g.add(legL, legR);
  g.add(B(0.46, 0.6, 0.27, suit, 0, 1.08, 0), B(0.47, 0.05, 0.28, stripe, 0, 1.0, 0), B(0.47, 0.05, 0.28, stripe, 0, 1.2, 0)); // tulum ve reflektör şeritleri
  const arm = s => { const a = new THREE.Group(); a.position.set(s * 0.31, 1.34, 0); a.add(B(0.15, 0.56, 0.17, suit, 0, -0.26, 0), B(0.13, 0.12, 0.14, skin, 0, -0.58, 0)); return a; };
  const armL = arm(-1), armR = arm(1); g.add(armL, armR);
  const head = new THREE.Group(); head.position.y = 1.55; g.add(head);
  head.add(B(0.34, 0.34, 0.32, skin, 0, 0.15, 0));
  for (const s of [-1, 1]) head.add(B(0.06, 0.06, 0.02, M('#3e2723'), s * 0.08, 0.19, -0.165));
  head.add(B(0.12, 0.03, 0.02, M('#c62828'), 0, 0.07, -0.165)); // gülümseme
  const hat = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), helm); hat.position.y = 0.28; hat.scale.set(1, 0.85, 1.05); head.add(hat);
  head.add(B(0.48, 0.03, 0.5, helm, 0, 0.29, -0.02)); // kask siperi
  const lamp = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.05, 10), M('#fffde7', { emissive: '#fff59d', emissiveIntensity: 2 })); lamp.rotation.x = Math.PI / 2; lamp.position.set(0, 0.36, -0.22); head.add(lamp);
  g.userData = { legL, legR, armL, armR, head };
  return g;
}
K3H.render.push(G => {
  const P = K3.P, M = typeof K3X !== 'undefined' && K3X.mount, see = (M && M.type === 'drone') || (typeof K3P !== 'undefined' && K3P.third);
  if (!K3F.av) { K3F.av = k3pAvatar(); K3F.av.visible = false; G.scene.add(K3F.av); }
  const A = K3F.av; A.visible = !!see; if (!see) return;
  A.position.set(P.x, P.y, P.z); A.rotation.y = P.yaw;
  const U = A.userData, mv = (keys.has('KeyW') || keys.has('KeyS') || keys.has('KeyA') || keys.has('KeyD')) && !(M && M.type === 'drone'), t = performance.now() / 140, sw = mv ? Math.sin(t) * 0.6 : 0;
  U.legL.rotation.x = sw; U.legR.rotation.x = -sw; U.armL.rotation.x = -sw * 0.8; U.armR.rotation.x = sw * 0.8;
  if (M && M.type === 'drone') { U.armR.rotation.x = -1.2 + Math.sin(t * 0.5) * 0.1; U.head.rotation.x = -0.35; } // kumandayı tutup drone'a bakar
  else U.head.rotation.x = -P.pitch * 0.5;
  if (typeof K3P !== 'undefined' && K3P.emote && K3P.emote.t > 0) { const e = K3P.emote.k; if (e === 'wave') U.armR.rotation.set(0, 0, 2.6 + Math.sin(performance.now() / 90) * 0.4); if (e === 'clap') { const c = Math.abs(Math.sin(performance.now() / 80)); U.armL.rotation.set(-1.3, 0, -0.5 + c * 0.4); U.armR.rotation.set(-1.3, 0, 0.5 - c * 0.4); } } else { U.armR.rotation.z = 0; U.armL.rotation.z = 0; }
});
K3H.hud.push(() => {
  const M = typeof K3X !== 'undefined' && K3X.mount;
  if (M && M.type === 'drone' && (M.t || 0) < 6) text('🛸 Geri dön: kendini görürsün! (fareyle etrafına bak)', VIEW_W / 2, VIEW_H / 2 + 60, 'bold 14px system-ui, sans-serif', '#b3e5fc', 'center');
});
