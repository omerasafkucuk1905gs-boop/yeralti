// =====================================================================================
// YERALTI 2 — 3B DERİN MADEN (birinci şahıs)
// Eski yandan görünen 2B dünyanın yerine: yerin altında, tünellerin içinde, elinde kürekle kazarsın.
// Toprak ve kaya gerçek fotoğraf dokulu, duvarlar doğal (pürüzlü), fener ışığı sıcak; cevherler karanlıkta parlar,
// mağaralarda hazine sandıkları bulunur. Para, can, menü, şehir, telefon... hepsi oyunun kendisiyle ortak.
// WebGL açılamazsa eski 2B dünya kullanılır (oyun bozulmaz).
// =====================================================================================
const K3 = { ok: null, on: false };
const K3_SX = 40, K3_SZ = 40, K3_SY = 90, K3_TOP = 86; // dünya boyu (m); K3_TOP: maden girişinin seviyesi (derinlik 0)
const K3_CS = 8; // parça (chunk) boyu
// blok türleri
const B_HAVA = 0, B_TOPRAK = 1, B_KIL = 2, B_TAS = 3, B_KOMUR = 4, B_DEMIR = 5, B_ALTIN = 6, B_ZUMRUT = 7, B_ELMAS = 8, B_ANAKAYA = 9;
const K3_INFO = {
  [B_TOPRAK]: { ad: 'Toprak', sert: 0.35 },
  [B_KIL]: { ad: 'Kil', sert: 0.5 },
  [B_TAS]: { ad: 'Kaya', sert: 1.1 },
  [B_KOMUR]: { ad: 'Kömür', sert: 1.0, para: 20, renk: '#3a3a3a', parla: null },
  [B_DEMIR]: { ad: 'Demir', sert: 1.3, para: 60, renk: '#e0b597', parla: '#7a4b2a' },
  [B_ALTIN]: { ad: 'Altın', sert: 1.4, para: 180, renk: '#ffcc33', parla: '#b8860b' },
  [B_ZUMRUT]: { ad: 'Zümrüt', sert: 1.6, para: 400, renk: '#2ee87a', parla: '#0f8a3f' },
  [B_ELMAS]: { ad: 'Elmas', sert: 1.9, para: 900, renk: '#8ff3ff', parla: '#1f9fc0' },
  [B_ANAKAYA]: { ad: 'Ana kaya (kırılmaz)', sert: Infinity },
};

function k3Active() { // 3B maden şu an oyunun dünyası mı?
  if (K3.ok === false || !world) return false;
  if (overlay === 'city3d' || (typeof CITY_OVERLAYS !== 'undefined' && CITY_OVERLAYS.has(overlay)) || overlay === 'match') return false;
  if ((typeof metroRide !== 'undefined' && metroRide) || (typeof fastRide !== 'undefined' && fastRide)) return false;
  if (phoneUI && phoneUI.back === 'city3d' && overlay === 'phone') return false;
  if (K3.ok === null) k3Init();
  return K3.ok === true;
}

// ---------- gürültü (doğal mağaralar ve damarlar) ----------
function k3Hash(x, y, z, s) { let h = (x * 374761393 + y * 668265263 + z * 2147483647 + s * 144665) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function k3Noise(x, y, z, s) {
  const xi = Math.floor(x), yi = Math.floor(y), zi = Math.floor(z), xf = x - xi, yf = y - yi, zf = z - zi;
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf), w = zf * zf * (3 - 2 * zf);
  const L = (a, b, t) => a + (b - a) * t, H = (i, j, k) => k3Hash(xi + i, yi + j, zi + k, s);
  return L(L(L(H(0, 0, 0), H(1, 0, 0), u), L(H(0, 1, 0), H(1, 1, 0), u), v), L(L(H(0, 0, 1), H(1, 0, 1), u), L(H(0, 1, 1), H(1, 1, 1), u), v), w);
}
const k3Idx = (x, y, z) => (y * K3_SZ + z) * K3_SX + x;
function k3Get(x, y, z) { if (x < 0 || y < 0 || z < 0 || x >= K3_SX || y >= K3_SY || z >= K3_SZ) return B_ANAKAYA; return K3.V[k3Idx(x, y, z)]; }
const k3Solid = (x, y, z) => k3Get(x, y, z) !== B_HAVA;

// ---------- dünya üretimi ----------
function k3Generate(seed) {
  const V = new Uint8Array(K3_SX * K3_SY * K3_SZ); K3.V = V;
  for (let y = 0; y < K3_SY; y++) for (let z = 0; z < K3_SZ; z++) for (let x = 0; x < K3_SX; x++) {
    const d = K3_TOP - y; let t;
    if (x === 0 || z === 0 || y === 0 || x === K3_SX - 1 || z === K3_SZ - 1 || y === K3_SY - 1) t = B_ANAKAYA;
    else {
      const n = k3Noise(x * 0.13, y * 0.13, z * 0.13, seed);
      t = d < 10 + n * 8 ? (k3Noise(x * 0.2, y * 0.2, z * 0.2, seed + 7) > 0.66 ? B_KIL : B_TOPRAK) : (d < 24 + n * 10 && k3Noise(x * 0.17, y * 0.25, z * 0.17, seed + 3) > 0.6 ? B_TOPRAK : B_TAS);
      if (d > 5) { // doğal mağaralar: iki gürültünün birleşimi, derinlere indikçe büyür
        const c = k3Noise(x * 0.085, y * 0.12, z * 0.085, seed + 11) * 0.75 + k3Noise(x * 0.21, y * 0.21, z * 0.21, seed + 13) * 0.25;
        if (c > 0.68 - Math.min(0.05, d / 1600)) t = B_HAVA;
      }
    }
    V[k3Idx(x, y, z)] = t;
  }
  // cevher damarları: derinlere indikçe değerlisi çıkar
  const veins = [[B_KOMUR, 3, 0.0045, 3, 6], [B_DEMIR, 12, 0.0032, 2, 5], [B_ALTIN, 26, 0.0022, 2, 4], [B_ZUMRUT, 42, 0.0014, 1, 3], [B_ELMAS, 58, 0.001, 1, 3]];
  let s = seed * 9301 + 49297;
  const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (const [b, minD, rate, mn, mx] of veins) {
    const count = Math.round(K3_SX * K3_SZ * (K3_TOP - minD) * rate);
    for (let i = 0; i < count; i++) {
      let x = 1 + Math.floor(R() * (K3_SX - 2)), y = 1 + Math.floor(R() * (K3_TOP - minD - 1)), z = 1 + Math.floor(R() * (K3_SZ - 2));
      const n = mn + Math.floor(R() * (mx - mn + 1));
      for (let k = 0; k < n; k++) {
        const t = k3Get(x, y, z); if (t === B_TAS || t === B_TOPRAK || t === B_KIL) V[k3Idx(x, y, z)] = b;
        x = Math.min(K3_SX - 2, Math.max(1, x + Math.round(R() * 2 - 1))); y = Math.min(K3_TOP - 2, Math.max(1, y + Math.round(R() * 2 - 1))); z = Math.min(K3_SZ - 2, Math.max(1, z + Math.round(R() * 2 - 1)));
      }
    }
  }
  // başlangıç odası (maden girişi): 5x3x5, ahşap destekli
  const cx = K3_SX >> 1, cz = K3_SZ >> 1;
  for (let y = K3_TOP - 3; y < K3_TOP; y++) for (let z = cz - 2; z <= cz + 2; z++) for (let x = cx - 2; x <= cx + 2; x++) V[k3Idx(x, y, z)] = B_HAVA;
  for (let z = cz - 2; z <= cz + 2; z++) for (let x = cx - 2; x <= cx + 2; x++) if (k3Get(x, K3_TOP - 4, z) === B_HAVA) V[k3Idx(x, K3_TOP - 4, z)] = B_TOPRAK; // odanın tabanı sağlam
  K3.start = { x: cx + 0.5, y: K3_TOP - 3, z: cz + 0.5 };
  // hazine sandıkları: mağaraların tabanında
  K3.chests = [];
  for (let tries = 0; tries < 6000 && K3.chests.length < 16; tries++) {
    const x = 2 + Math.floor(R() * (K3_SX - 4)), y = 2 + Math.floor(R() * (K3_TOP - 10)), z = 2 + Math.floor(R() * (K3_SZ - 4));
    if (k3Get(x, y, z) !== B_HAVA || k3Get(x, y + 1, z) !== B_HAVA || !k3Solid(x, y - 1, z)) continue;
    if (K3.chests.some(c => Math.abs(c.x - x) + Math.abs(c.y - y) + Math.abs(c.z - z) < 8)) continue;
    const d = K3_TOP - y; K3.chests.push({ x, y, z, d, val: Math.round((250 + R() * 400) * (1 + d / 20) / 10) * 10, open: false, rot: Math.floor(R() * 4) * Math.PI / 2 });
  }
  // ilk sandık: başlangıç odasının köşesinde (oyuncu sandık mantığını hemen görsün)
  K3.chests.push({ x: cx + 1, y: K3_TOP - 3, z: cz - 2, d: 3, val: 150, open: false, rot: Math.PI / 4, first: true });
}

// ---------- dokular (gerçek fotoğraf varsa onunla) ----------
function k3PaintTex(cv, type, emissive) {
  const g = cv.getContext('2d'), S = cv.width;
  const base = { [B_TOPRAK]: ['toprak', '#7a4e32', 1.7], [B_KIL]: ['toprak', '#93543a', 1.5], [B_TAS]: ['kaya', '#8a8580', 1.2], [B_ANAKAYA]: ['derin', '#34302d', 1.2] };
  const ore = K3_INFO[type] && K3_INFO[type].para;
  const [pk, tint, con] = base[ore ? B_TAS : type] || base[B_TAS];
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (emissive) { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); }
  else if (typeof PHOTO_GL !== 'undefined' && PHOTO_GL[pk] && typeof photoTex === 'function') { const pc = photoTex(pk, tint, con); for (let y = 0; y < S; y += 256) for (let x = 0; x < S; x += 256) g.drawImage(pc, x, y, 256, 256); } // gerçek fotoğraf (sadece WebGL'e verilebiliyorsa)
  else { // fotoğraf yoksa: elde çizilmiş doğal doku
    g.fillStyle = tint; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) { const r = 1 + Math.random() * 5; g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + Math.random() * 0.08})`; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, r, 0, 7); g.fill(); }
    for (let i = 0; i < 40; i++) { g.strokeStyle = 'rgba(0,0,0,0.18)'; g.lineWidth = 1 + Math.random(); g.beginPath(); let x = Math.random() * S, y = Math.random() * S; g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (Math.random() - 0.5) * 40; y += (Math.random() - 0.5) * 40; g.lineTo(x, y); } g.stroke(); }
  }
  if (!ore) return;
  const I = K3_INFO[type];
  let s = type * 777; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) { // taşın içinde parlayan cevher kristalleri
    const x = R() * S, y = R() * S, r = 6 + R() * 12;
    for (let k = 0; k < 4; k++) {
      const a = R() * 6.28, px = x + Math.cos(a) * r * 0.7, py = y + Math.sin(a) * r * 0.7, rr = r * (0.35 + R() * 0.4);
      g.beginPath(); for (let j = 0; j < 6; j++) { const b = a + j * Math.PI / 3 + R() * 0.3, q = rr * (0.7 + R() * 0.5); j ? g.lineTo(px + Math.cos(b) * q, py + Math.sin(b) * q) : g.moveTo(px + Math.cos(b) * q, py + Math.sin(b) * q); } g.closePath();
      if (emissive) { g.fillStyle = I.parla || '#000'; g.fill(); }
      else { g.fillStyle = I.renk; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(px - rr * 0.25, py - rr * 0.25, rr * 0.25, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5; g.stroke(); }
    }
  }
}
function k3MakeMaterials() {
  K3.mats = {}; K3.texList = [];
  for (const t of [B_TOPRAK, B_KIL, B_TAS, B_KOMUR, B_DEMIR, B_ALTIN, B_ZUMRUT, B_ELMAS, B_ANAKAYA]) {
    const mk = em => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; k3PaintTex(cv, t, em); const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; K3.texList.push([tx, cv, t, em]); return tx; };
    const I = K3_INFO[t], glow = I.parla;
    K3.mats[t] = new THREE.MeshStandardMaterial({ map: mk(false), vertexColors: true, roughness: I.para ? 0.55 : 0.97, metalness: t === B_DEMIR || t === B_ALTIN ? 0.25 : 0, emissive: glow ? '#ffffff' : '#000000', emissiveMap: glow ? mk(true) : null, emissiveIntensity: glow ? 0.55 : 0 });
  }
  if (typeof onPhotosReady === 'function') onPhotosReady(() => { for (const [tx, cv, t, em] of K3.texList) { k3PaintTex(cv, t, em); tx.needsUpdate = true; } }); // fotoğraflar sonradan gelirse dokular yenilenir
}

// ---------- örgü (mesh): sadece havaya bakan yüzler, doğal pürüzlü duvarlar, köşelerde gölge ----------
function k3Jit(x, y, z) { // köşe noktasının doğal kayması (aynı köşeyi paylaşan yüzler birlikte kayar: çatlak olmaz)
  if (x <= 0 || z <= 0 || x >= K3_SX || z >= K3_SZ) return [0, 0, 0];
  const a = 0.26; return [(k3Hash(x, y, z, 1) - 0.5) * a * 2, (k3Hash(x, y, z, 2) - 0.5) * a * 1.4, (k3Hash(x, y, z, 3) - 0.5) * a * 2];
}
const K3_FACES = [ // normal, köşeler (birim küp), iki teğet
  { n: [1, 0, 0], c: [[1, 0, 1], [1, 0, 0], [1, 1, 0], [1, 1, 1]] },
  { n: [-1, 0, 0], c: [[0, 0, 0], [0, 0, 1], [0, 1, 1], [0, 1, 0]] },
  { n: [0, 1, 0], c: [[0, 1, 1], [1, 1, 1], [1, 1, 0], [0, 1, 0]] },
  { n: [0, -1, 0], c: [[0, 0, 0], [1, 0, 0], [1, 0, 1], [0, 0, 1]] },
  { n: [0, 0, 1], c: [[0, 0, 1], [1, 0, 1], [1, 1, 1], [0, 1, 1]] },
  { n: [0, 0, -1], c: [[1, 0, 0], [0, 0, 0], [0, 1, 0], [1, 1, 0]] },
];
const K3_AO = [0.32, 0.55, 0.78, 1];
function k3BuildChunk(cx, cy, cz) {
  const key = `${cx},${cy},${cz}`, old = K3.chunks.get(key);
  if (old) { K3.scene.remove(old); old.geometry.dispose(); K3.chunks.delete(key); }
  const per = {}; // malzemeye göre
  const x0 = cx * K3_CS, y0 = cy * K3_CS, z0 = cz * K3_CS;
  for (let y = y0; y < Math.min(K3_SY, y0 + K3_CS); y++) for (let z = z0; z < Math.min(K3_SZ, z0 + K3_CS); z++) for (let x = x0; x < Math.min(K3_SX, x0 + K3_CS); x++) {
    const t = K3.V[k3Idx(x, y, z)]; if (t === B_HAVA) continue;
    for (const F of K3_FACES) {
      const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
      if (nx < 0 || ny < 0 || nz < 0 || nx >= K3_SX || ny >= K3_SY || nz >= K3_SZ || K3.V[k3Idx(nx, ny, nz)] !== B_HAVA) continue;
      const A = per[t] || (per[t] = { p: [], c: [], u: [], n: [] });
      const P = [], AO = [];
      for (const c of F.c) {
        const vx = x + c[0], vy = y + c[1], vz = z + c[2], j = k3Jit(vx, vy, vz);
        P.push([vx + j[0], vy + j[1], vz + j[2]]);
        // köşe gölgesi: köşeye komşu üç bloğa bak
        const axes = F.n[0] ? [1, 2] : F.n[1] ? [0, 2] : [0, 1]; // yüzün iki yan ekseni
        const t1 = [0, 0, 0], t2 = [0, 0, 0]; t1[axes[0]] = c[axes[0]] * 2 - 1; t2[axes[1]] = c[axes[1]] * 2 - 1;
        const s1 = k3Solid(nx + t1[0], ny + t1[1], nz + t1[2]) ? 1 : 0, s2 = k3Solid(nx + t2[0], ny + t2[1], nz + t2[2]) ? 1 : 0, cr = k3Solid(nx + t1[0] + t2[0], ny + t1[1] + t2[1], nz + t1[2] + t2[2]) ? 1 : 0;
        AO.push(K3_AO[s1 && s2 ? 0 : 3 - (s1 + s2 + cr)]);
      }
      const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...N) || 1; N = N.map(v => v / l);
      if (N[0] * F.n[0] + N[1] * F.n[1] + N[2] * F.n[2] < 0) N = N.map(v => -v);
      const uv = p => F.n[0] ? [p[2] / 3, p[1] / 3] : F.n[1] ? [p[0] / 3, p[2] / 3] : [p[0] / 3, p[1] / 3]; // doku dünyaya göre: bloklar arasında kesintisiz
      const sh = F.n[1] > 0 ? 1 : F.n[1] < 0 ? 0.7 : 0.86; // tavan biraz koyu
      const tri = AO[0] + AO[2] < AO[1] + AO[3] ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3]; // köşe gölgesi düzgün dağılsın
      for (const i of tri) { A.p.push(...P[i]); const k = AO[i] * sh; A.c.push(k, k, k); A.u.push(...uv(P[i])); A.n.push(...N); }
    }
  }
  const types = Object.keys(per); if (!types.length) return;
  const g = new THREE.BufferGeometry(), pos = [], col = [], uvs = [], nor = [], mats = [];
  types.forEach((t, gi) => { const A = per[t], start = pos.length / 3; pos.push(...A.p); col.push(...A.c); uvs.push(...A.u); nor.push(...A.n); g.addGroup(start, A.p.length / 3, gi); mats.push(K3.mats[t]); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mats); m.matrixAutoUpdate = false; K3.scene.add(m); K3.chunks.set(key, m);
}
function k3Dirty(x, y, z) { // bu bloğun parçası (ve sınırdaysa komşusu) yeniden yapılır
  const add = (a, b, c) => { if (a >= 0 && b >= 0 && c >= 0 && a * K3_CS < K3_SX && b * K3_CS < K3_SY && c * K3_CS < K3_SZ) K3.dirty.add(`${a},${b},${c}`); };
  const cx = Math.floor(x / K3_CS), cy = Math.floor(y / K3_CS), cz = Math.floor(z / K3_CS);
  add(cx, cy, cz);
  if (x % K3_CS === 0) add(cx - 1, cy, cz); if (x % K3_CS === K3_CS - 1) add(cx + 1, cy, cz);
  if (y % K3_CS === 0) add(cx, cy - 1, cz); if (y % K3_CS === K3_CS - 1) add(cx, cy + 1, cz);
  if (z % K3_CS === 0) add(cx, cy, cz - 1); if (z % K3_CS === K3_CS - 1) add(cx, cy, cz + 1);
}
function k3BuildDirty(max) { // en yakındakiler önce
  if (!K3.dirty.size) return;
  const P = K3.P, list = [...K3.dirty].map(k => { const [a, b, c] = k.split(',').map(Number); return [k, a, b, c, Math.hypot((a + 0.5) * K3_CS - P.x, (b + 0.5) * K3_CS - P.y, (c + 0.5) * K3_CS - P.z)]; }).sort((u, v) => u[4] - v[4]);
  for (let i = 0; i < Math.min(max, list.length); i++) { K3.dirty.delete(list[i][0]); k3BuildChunk(list[i][1], list[i][2], list[i][3]); }
}

// ---------- modeller: kürek, sandık, lamba, destek kirişleri ----------
function k3Shovel() {
  const grp = new THREE.Group();
  const wood = new THREE.MeshStandardMaterial({ color: '#8a5a2e', roughness: 0.75 }), metal = new THREE.MeshStandardMaterial({ color: '#a7b0b8', metalness: 0.85, roughness: 0.32 }), grip = new THREE.MeshStandardMaterial({ color: '#c62828', roughness: 0.6 });
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.034, 1.05, 10), wood); handle.position.y = 0.52; grp.add(handle);
  const tgrip = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.16, 10), grip); tgrip.position.y = 0.06; grp.add(tgrip);
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.04, 0.14, 10), metal); collar.position.y = 1.08; grp.add(collar);
  const sh = new THREE.Shape(); sh.moveTo(-0.15, 0); sh.lineTo(0.15, 0); sh.quadraticCurveTo(0.17, 0.2, 0.09, 0.33); sh.lineTo(0, 0.42); sh.lineTo(-0.09, 0.33); sh.quadraticCurveTo(-0.17, 0.2, -0.15, 0);
  const blade = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 0.012, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1 }), metal); blade.position.set(0, 1.12, 0); blade.rotation.x = -0.18; grp.add(blade);
  return grp;
}
function k3ChestModel() {
  const grp = new THREE.Group(), wood = new THREE.MeshStandardMaterial({ color: '#6e3f1f', roughness: 0.75 }), band = new THREE.MeshStandardMaterial({ color: '#8d969e', metalness: 0.8, roughness: 0.35 }), gold = new THREE.MeshStandardMaterial({ color: '#f2c14e', metalness: 0.9, roughness: 0.25, emissive: '#5a3c00', emissiveIntensity: 0.4 });
  const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.5, 0.6), wood); body.position.y = 0.25; grp.add(body);
  for (const x of [-0.36, 0, 0.36]) { const b = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.52, 0.62), band); b.position.set(x, 0.25, 0); grp.add(b); }
  const lid = new THREE.Group(); lid.position.set(0, 0.5, -0.3); grp.add(lid);
  const lg = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16, 1, false, 0, Math.PI); lg.rotateZ(Math.PI / 2); // yarım silindir: kubbe yukarı bakar
  const lm = new THREE.Mesh(lg, wood); lm.position.z = 0.3; lm.scale.set(1, 0.55, 1); lid.add(lm);
  for (const x of [-0.36, 0, 0.36]) { const bg = new THREE.CylinderGeometry(0.31, 0.31, 0.07, 16, 1, false, 0, Math.PI); bg.rotateZ(Math.PI / 2); const b = new THREE.Mesh(bg, band); b.position.set(x, 0, 0.3); b.scale.set(1, 0.56, 1); lid.add(b); }
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.05), gold); lock.position.set(0, 0.46, 0.32); grp.add(lock);
  const coins = new THREE.Mesh(new THREE.CylinderGeometry(0.38, 0.38, 0.06, 16), gold); coins.position.y = 0.47; coins.visible = false; grp.add(coins);
  grp.userData = { lid, body, coins };
  grp.traverse(o => { if (o.isMesh) o.userData.chest = grp; });
  return grp;
}
function k3LampModel() {
  const grp = new THREE.Group(), cage = new THREE.MeshStandardMaterial({ color: '#2b2b2b', metalness: 0.7, roughness: 0.4 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 2.2 })); bulb.scale.y = 1.35; grp.add(bulb);
  for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 4), cage); const a = i / 6 * Math.PI * 2; w.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); grp.add(w); }
  for (const y of [-0.1, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.01, 4, 16), cage); r.rotation.x = Math.PI / 2; r.position.y = y; grp.add(r); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.06, 10), cage); cap.position.y = 0.2; grp.add(cap);
  const L = new THREE.PointLight('#ffc976', 0.75, 12, 1.6); grp.add(L); grp.userData.light = L;
  return grp;
}
function k3Beams() { // başlangıç odasında ahşap maden destekleri
  const wood = new THREE.MeshStandardMaterial({ color: '#5a3a20', roughness: 0.9 }), S = K3.start, grp = new THREE.Group();
  for (const dz of [-2.35, 0, 2.35]) {
    for (const dx of [-2.35, 2.35]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3, 0.22), wood); p.position.set(S.x + dx, S.y + 1.5, S.z + dz); grp.add(p); }
    const t = new THREE.Mesh(new THREE.BoxGeometry(5, 0.24, 0.26), wood); t.position.set(S.x, S.y + 2.85, S.z + dz); grp.add(t);
  }
  K3.scene.add(grp);
}

// ---------- başlat ----------
function k3Init() {
  try {
    const cv = document.createElement('canvas');
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.9; R.autoClear = false;
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone() ? 1 : 1.5));
    Object.assign(cv.style, { position: 'fixed', left: '0px', top: '0px', pointerEvents: 'none', zIndex: '0', display: 'none' });
    document.body.appendChild(cv);
    canvas.style.position = 'relative'; canvas.style.zIndex = '1'; // yazılar ve düğmeler 3B görüntünün üstünde
    const scene = new THREE.Scene(), fogCol = new THREE.Color('#140c07');
    scene.background = fogCol; scene.fog = new THREE.Fog(fogCol, 2.5, 22);
    const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.05, 60);
    scene.add(new THREE.HemisphereLight('#ffd7a3', '#24160c', 0.16));
    const head = new THREE.PointLight('#ffb866', 0.85, 15, 1.6); scene.add(head); // kafa lambası (fener)
    Object.assign(K3, { cv, R, scene, cam, head, chunks: new Map(), dirty: new Set(), lamps: [], float: [], parts: [], dig: null });
    // elde kürek: ayrı sahnede çizilir (duvara girmez)
    K3.hand = new THREE.Scene(); K3.hand.add(new THREE.HemisphereLight('#ffe2b8', '#3a2414', 0.9)); const hl = new THREE.PointLight('#ffc27a', 1.4, 6); hl.position.set(0.3, 0.4, 0.3); K3.hand.add(hl);
    K3.handCam = new THREE.PerspectiveCamera(60, 16 / 9, 0.01, 10); K3.shovel = k3Shovel(); K3.hand.add(K3.shovel);
    // hedef bloğun çerçevesi
    K3.sel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.55 })); K3.sel.visible = false; scene.add(K3.sel);
    // kırılan bloktan sıçrayan parçalar
    K3.pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshStandardMaterial({ roughness: 0.9, emissive: '#2a1a10', emissiveIntensity: 0.6 }), 120); K3.pm.count = 0; K3.pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(K3.pm);
    K3.pm.setColorAt(0, new THREE.Color('#fff'));
    k3MakeMaterials();
    k3LoadWorld();
    k3Input();
    K3.ok = true;
  } catch (e) { console.warn('3B maden açılamadı, 2B dünya kullanılıyor', e); K3.ok = false; }
}
function k3LoadWorld() {
  const S = game.k3 || (game.k3 = { seed: 1 + Math.floor(Math.random() * 99999), dug: [], opened: [], lamps: [], best: 0, ores: {} });
  if (!S.ores) S.ores = {};
  k3Generate(S.seed);
  for (const i of S.dug) if (i >= 0 && i < K3.V.length && K3.V[i] !== B_ANAKAYA) K3.V[i] = B_HAVA;
  for (const c of K3.chests) if (S.opened.includes(`${c.x},${c.y},${c.z}`)) c.open = true;
  // sahne nesneleri
  for (const c of K3.chests) { const m = k3ChestModel(); m.position.set(c.x + 0.5, c.y + 0.02, c.z + 0.5); m.rotation.y = c.rot; c.m = m; if (c.open) { m.userData.lid.rotation.x = -1.9; m.userData.coins.visible = false; } K3.scene.add(m); }
  k3Beams();
  const st = K3.start;
  K3.P = { x: st.x, y: st.y, z: st.z, vy: 0, yaw: Math.PI * 0.75, pitch: -0.15, ground: false, energy: 100, bob: 0, swing: 0, lastY: st.y };
  if (S.pos && S.pos.length === 4 && !k3Collide(S.pos[0], S.pos[1], S.pos[2])) Object.assign(K3.P, { x: S.pos[0], y: S.pos[1], z: S.pos[2], yaw: S.pos[3] });
  if (!S.lamps.length) S.lamps.push([st.x - 1.9, st.y + 2.4, st.z + 1.9]); // girişteki ilk lamba
  for (const l of S.lamps) k3AddLamp(l[0], l[1], l[2], true);
  for (let cy = 0; cy * K3_CS < K3_SY; cy++) for (let cz = 0; cz * K3_CS < K3_SZ; cz++) for (let cx = 0; cx * K3_CS < K3_SX; cx++) K3.dirty.add(`${cx},${cy},${cz}`);
  k3BuildDirty(40); // önce yakındakiler, gerisi her karede biraz
  K3.saveT = 0;
}
function k3AddLamp(x, y, z, silent) {
  const m = k3LampModel(); m.position.set(x, y, z); K3.scene.add(m); K3.lamps.push(m);
  if (K3.lamps.length > (isPhone() ? 4 : 7)) { const o = K3.lamps.shift(); K3.scene.remove(o); if (!silent) game.k3.lamps.shift(); } // en fazla 10 lamba yanar
  if (!silent) { game.k3.lamps.push([x, y, z]); beep(660, 0.06, 'triangle', 0.05); }
}

// ---------- girdi: fare (kilitli bakış), telefon (joystick + düğmeler) ----------
function k3Input() {
  const cvs = canvas;
  const locked = () => document.pointerLockElement === cvs;
  addEventListener('mousemove', e => {
    if (!locked() || !K3.on) return;
    K3.P.yaw -= e.movementX * 0.0024; K3.P.pitch = Math.max(-1.45, Math.min(1.45, K3.P.pitch - e.movementY * 0.0024));
  });
  // kilitliyken tıklama ekrandaki düğmelere gitmez: sadece kazar
  addEventListener('pointerdown', e => {
    if (!K3.on || e.pointerType === 'touch') return;
    if (locked()) { e.stopImmediatePropagation(); e.preventDefault(); if (e.button === 0) K3.digHeld = true; if (e.button === 2) K3.useHeld = true; }
  }, true);
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') { K3.digHeld = false; K3.useHeld = false; } }, true);
  cvs.addEventListener('pointerdown', e => { // bir düğmeye basılmadıysa fareyi oyuna kilitle (bilgisayarda)
    if (!K3.on || e.pointerType === 'touch' || overlay || state !== 'playing' || locked()) return;
    if (mouse.down) { mouse.down = false; try { cvs.requestPointerLock(); } catch (err) { /* desteklenmiyor */ } }
  });
  // telefon
  K3.touch = new Map(); K3.joy = { x: 0, y: 0 };
  const T = e => { const p = toCanvas(e); return p; };
  const hitBtn = (x, y) => buttons.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  addEventListener('pointerdown', e => {
    if (!K3.on || e.pointerType !== 'touch' || overlay || state !== 'playing' || e.target !== cvs) return;
    const p = T(e); if (hitBtn(p.x, p.y)) return; // ekrandaki menü / telefon düğmeleri oyuna gitsin
    e.stopImmediatePropagation(); e.preventDefault(); try { ensureAudio(); } catch (err) { /* ses yok */ }
    const pad = k3Pads();
    let role = 'look';
    if (Math.hypot(p.x - pad.joy.x, p.y - pad.joy.y) < pad.joy.r * 1.5) role = 'joy';
    else if (Math.hypot(p.x - pad.dig.x, p.y - pad.dig.y) < pad.dig.r) { role = 'dig'; K3.digHeld = true; }
    else if (Math.hypot(p.x - pad.jump.x, p.y - pad.jump.y) < pad.jump.r) { role = 'jump'; K3.jumpTap = true; }
    else if (Math.hypot(p.x - pad.lamp.x, p.y - pad.lamp.y) < pad.lamp.r) { role = 'lamp'; K3.lampTap = true; }
    else if (Math.hypot(p.x - pad.use.x, p.y - pad.use.y) < pad.use.r) { role = 'use'; K3.useTap = true; }
    K3.touch.set(e.pointerId, { role, x: p.x, y: p.y, x0: p.x, y0: p.y });
  }, true);
  addEventListener('pointermove', e => {
    const t = K3.touch.get(e.pointerId); if (!t) return;
    const p = T(e), pad = k3Pads();
    if (t.role === 'joy') { const dx = p.x - pad.joy.x, dy = p.y - pad.joy.y, l = Math.hypot(dx, dy), m = Math.min(1, l / pad.joy.r); K3.joy = { x: l ? dx / l * m : 0, y: l ? dy / l * m : 0 }; }
    else if (t.role === 'look' || t.role === 'dig') { K3.P.yaw -= (p.x - t.x) * 0.006; K3.P.pitch = Math.max(-1.45, Math.min(1.45, K3.P.pitch - (p.y - t.y) * 0.006)); }
    t.x = p.x; t.y = p.y;
  }, true);
  const end = e => { const t = K3.touch.get(e.pointerId); if (!t) return; K3.touch.delete(e.pointerId); if (t.role === 'joy') K3.joy = { x: 0, y: 0 }; if (t.role === 'dig') K3.digHeld = false; };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
}
function k3Pads() { return { joy: { x: 130, y: VIEW_H - 125, r: 70 }, dig: { x: VIEW_W - 105, y: VIEW_H - 120, r: 56 }, jump: { x: VIEW_W - 215, y: VIEW_H - 70, r: 38 }, lamp: { x: VIEW_W - 60, y: VIEW_H - 250, r: 32 }, use: { x: VIEW_W - 200, y: VIEW_H - 175, r: 32 } }; }

// ---------- fizik ----------
const K3_RAD = 0.3, K3_H = 1.7, K3_EYE = 1.58;
function k3Collide(x, y, z) {
  for (let yy = Math.floor(y); yy <= Math.floor(y + K3_H - 0.01); yy++) for (let zz = Math.floor(z - K3_RAD); zz <= Math.floor(z + K3_RAD); zz++) for (let xx = Math.floor(x - K3_RAD); xx <= Math.floor(x + K3_RAD); xx++) if (k3Solid(xx, yy, zz)) return true;
  return false;
}
function k3Move(dx, dz, dt) {
  const P = K3.P;
  for (const [ax, v] of [['x', dx], ['z', dz]]) {
    if (!v) continue;
    const nx = ax === 'x' ? P.x + v : P.x, nz = ax === 'z' ? P.z + v : P.z;
    if (!k3Collide(nx, P.y, nz)) { P.x = nx; P.z = nz; }
    else if (P.ground && !k3Collide(nx, P.y + 1.02, nz) && !k3Collide(P.x, P.y + 1.02, P.z)) { P.x = nx; P.z = nz; P.y += 1.02; P.stepT = 0.12; } // tek basamağa kendiliğinden çık
  }
  P.vy -= 24 * dt; if (P.vy < -30) P.vy = -30;
  const ny = P.y + P.vy * dt;
  if (!k3Collide(P.x, ny, P.z)) { P.y = ny; P.ground = false; }
  else {
    if (P.vy < 0) { // yere düştü
      if (P.vy < -13) { const dmg = Math.round((-P.vy - 13) * 4); game.hp = Math.max(0, game.hp - dmg); K3.hurt = 0.6; beep(140, 0.12, 'sawtooth', 0.06, -60); }
      const top = Math.floor(ny) + 1; // ayağın girdiği bloğun üstü
      if (top - P.y <= 0.6 && !k3Collide(P.x, top, P.z)) P.y = top;
      P.ground = true;
    }
    P.vy = 0;
  }
}
// bakılan blok (adım adım ışın: DDA)
function k3Ray(max = 4.2) {
  const P = K3.P, ox = P.x, oy = P.y + K3_EYE, oz = P.z;
  const dx = -Math.sin(P.yaw) * Math.cos(P.pitch), dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
  const tdx = Math.abs(1 / dx), tdy = Math.abs(1 / dy), tdz = Math.abs(1 / dz);
  let tx = (sx > 0 ? x + 1 - ox : ox - x) * tdx, ty = (sy > 0 ? y + 1 - oy : oy - y) * tdy, tz = (sz > 0 ? z + 1 - oz : oz - z) * tdz;
  let face = null, t = 0;
  while (t <= max) {
    if (k3Solid(x, y, z)) return { x, y, z, t, face, type: k3Get(x, y, z), dir: [dx, dy, dz], o: [ox, oy, oz] };
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; face = [-sx, 0, 0]; } else if (ty < tz) { y += sy; t = ty; ty += tdy; face = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; face = [0, 0, -sz]; }
  }
  return { miss: true, dir: [dx, dy, dz], o: [ox, oy, oz] };
}
function k3ChestHit(ray) { // bakılan sandık
  let best = null;
  for (const c of K3.chests) {
    if (c.open) continue;
    const cx = c.x + 0.5, cy = c.y + 0.3, cz = c.z + 0.5, [ox, oy, oz] = ray.o, [dx, dy, dz] = ray.dir;
    const t = (cx - ox) * dx + (cy - oy) * dy + (cz - oz) * dz; if (t < 0 || t > 3.6) continue;
    const px = ox + dx * t - cx, py = oy + dy * t - cy, pz = oz + dz * t - cz;
    if (px * px + py * py + pz * pz < 0.36 && (!ray.miss ? t < ray.t + 0.3 : true) && (!best || t < best.t)) best = { c, t };
  }
  return best;
}

// ---------- güncelleme ----------
function k3Update(dt) {
  K3.on = true;
  const P = K3.P;
  // oyunun ortak tuşları
  if (pressed.has('Escape') || pressed.has('KeyP')) { if (document.pointerLockElement) document.exitPointerLock(); state = 'paused'; k3Save(); save(); return; }
  if (pressed.has('Tab')) { toggleHud(); if (document.pointerLockElement) document.exitPointerLock(); }
  const open = fn => { if (document.pointerLockElement) document.exitPointerLock(); fn(); };
  if (pressed.has('KeyK')) return open(() => toggleOverlay('market'));
  if (pressed.has('KeyC')) return open(() => toggleOverlay('bag'));
  if (pressed.has('Keyİ')) return open(openPhone);
  if (pressed.has('KeyM')) return open(() => toggleOverlay('map'));
  if (pressed.has('KeyJ')) return open(() => toggleOverlay('achievements'));
  if (pressed.has('KeyÖ')) toggleMusic();
  if (pressed.has('KeyR')) return open(() => toggleOverlay('album'));
  // yürü
  const k = keys, run = k.has('ShiftLeft') || k.has('ShiftRight');
  let fw = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0), st = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  if (K3.joy.x || K3.joy.y) { fw = -K3.joy.y; st = K3.joy.x; }
  const len = Math.hypot(fw, st); if (len > 1) { fw /= len; st /= len; }
  const sp = (run ? 6.2 : 4.1) * dt, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  const mx = (-sy * fw + cy * st) * sp, mz = (-cy * fw - sy * st) * sp;
  if ((k.has('Space') || K3.jumpTap) && P.ground) { P.vy = 7.6; P.ground = false; }
  K3.jumpTap = false;
  k3Move(mx, mz, dt);
  if (P.y < -3) k3Respawn('Ana kayanın altına düştün!');
  P.bob += len && P.ground ? dt * (run ? 12 : 8.5) : 0;
  // kaz / sandık aç / lamba as
  const ray = k3Ray(), ch = k3ChestHit(ray);
  K3.target = ray.miss ? null : ray; K3.chestT = ch;
  const digging = (K3.digHeld || (mouse.down && !overlay)) && P.energy > 0;
  if (ch && (K3.digHeld || mouse.down || pressed.has('KeyE') || K3.useTap)) { k3OpenChest(ch.c); K3.digHeld = false; mouse.down = false; }
  else if (digging && !ray.miss) {
    const key = `${ray.x},${ray.y},${ray.z}`, I = K3_INFO[ray.type] || { sert: 1 };
    if (!K3.dig || K3.dig.key !== key) K3.dig = { key, p: 0, tick: 0 };
    let power = 1; try { power = 0.8 + (curPick().power || 1) * 0.35; } catch (e) { /* varsayılan */ }
    K3.dig.p += dt * power / I.sert * (P.energy > 5 ? 1 : 0.4);
    K3.dig.tick -= dt; if (K3.dig.tick <= 0) { K3.dig.tick = 0.22; beep(ray.type === B_TOPRAK || ray.type === B_KIL ? 110 + Math.random() * 30 : 260 + Math.random() * 80, 0.045, ray.type === B_TOPRAK ? 'triangle' : 'square', 0.035); k3Burst(ray, 3); }
    P.energy = Math.max(0, P.energy - dt * 6);
    if (K3.dig.p >= 1) k3Break(ray);
  } else { K3.dig = null; P.energy = Math.min(100, P.energy + dt * 12); }
  P.swing = digging && !ray.miss ? P.swing + dt * 9 : Math.max(0, P.swing - dt * 4) % (Math.PI * 2);
  if ((pressed.has('KeyL') || K3.lampTap) && !ray.miss && ray.face) { const f = ray.face; k3AddLamp(ray.x + 0.5 + f[0] * 0.75, ray.y + 0.5 + f[1] * 0.75 + (f[1] ? 0 : 0.3), ray.z + 0.5 + f[2] * 0.75); }
  else if (pressed.has('KeyL') || K3.lampTap) showMsg('💡 Lambayı asmak için bir duvara bak.');
  K3.lampTap = false; K3.useTap = false;
  // can
  if (game.hp <= 0) k3Respawn('Bayıldın! Madenin girişinde uyandın.');
  else if (typeof maxHp === 'function') game.hp = Math.min(maxHp(), game.hp + dt * 1.5);
  // derinlik rekoru
  const depth = Math.max(0, Math.round(K3_TOP - P.y));
  if (depth > (game.k3.best || 0)) { if (Math.floor(depth / 10) > Math.floor((game.k3.best || 0) / 10) && depth >= 10) showMsg(`⬇ Yeni derinlik rekoru: ${depth} m!`); game.k3.best = depth; }
  if (game.maxDepth !== undefined && depth > game.maxDepth) game.maxDepth = depth;
  // parçacıklar, yazılar
  for (const p of K3.parts) { p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.t -= dt; }
  K3.parts = K3.parts.filter(p => p.t > 0);
  for (const f of K3.float) f.t -= dt; K3.float = K3.float.filter(f => f.t > 0);
  if (K3.hurt > 0) K3.hurt -= dt;
  // açılan sandıkların kapağı
  for (const c of K3.chests) if (c.anim !== undefined && c.anim < 1) { c.anim = Math.min(1, c.anim + dt * 2.2); c.m.userData.lid.rotation.x = -1.9 * c.anim; c.m.userData.coins.visible = c.anim < 1 || true; }
  // oyunun genel saati, faturalar, fiyatlar (yeraltındayken de işlesin)
  for (const fn of ['updateBills', 'updateTown', 'updateDay', 'updatePrices', 'updateFloat']) { try { if (typeof window[fn] === 'function') window[fn](dt); } catch (e) { /* bu sistem madende çalışmıyor */ } }
  K3.saveT += dt; if (K3.saveT > 20) { K3.saveT = 0; k3Save(); save(); }
  k3BuildDirty(3);
}
function k3Burst(ray, n, color) {
  const I = K3_INFO[ray.type] || {}, col = color || (ray.type === B_TOPRAK ? '#b07a52' : ray.type === B_KIL ? '#c07650' : I.renk && Math.random() < 0.5 ? I.renk : '#b8b2aa'); // açık tonlar: karanlıkta siyah görünmesin
  const hx = ray.o[0] + ray.dir[0] * ray.t, hy = ray.o[1] + ray.dir[1] * ray.t, hz = ray.o[2] + ray.dir[2] * ray.t;
  for (let i = 0; i < n; i++) K3.parts.push({ x: hx, y: hy, z: hz, vx: (Math.random() - 0.5) * 3 - ray.dir[0] * 1.5, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 3 - ray.dir[2] * 1.5, t: 0.6 + Math.random() * 0.5, col });
}
function k3Break(ray) {
  const i = k3Idx(ray.x, ray.y, ray.z), t = ray.type, I = K3_INFO[t];
  if (!I || I.sert === Infinity) { showMsg('Ana kaya kırılmaz.'); K3.dig = null; return; }
  K3.V[i] = B_HAVA; game.k3.dug.push(i); K3.dig = null;
  k3Dirty(ray.x, ray.y, ray.z); k3BuildDirty(4);
  k3Burst(ray, 14);
  if (I.para) {
    const depth = Math.max(0, K3_TOP - ray.y), val = Math.round(I.para * (1 + depth / 60));
    game.money += val; game.k3.ores[I.ad] = (game.k3.ores[I.ad] || 0) + 1;
    K3.float.push({ text: `+${val.toLocaleString('tr-TR')} TL · ${I.ad}`, t: 1.6, col: I.renk });
    beep(880, 0.07, 'triangle', 0.05); setTimeout(() => beep(1320, 0.1, 'triangle', 0.05), 70);
    if (t === B_ELMAS) { happySound(); showMsg(`💎 ELMAS buldun! ${depth} metrede.`); }
  } else beep(170, 0.06, 'triangle', 0.04, -50);
}
function k3OpenChest(c) {
  c.open = true; c.anim = 0; game.k3.opened.push(`${c.x},${c.y},${c.z}`);
  game.money += c.val; K3.float.push({ text: `💰 Sandık: +${c.val.toLocaleString('tr-TR')} TL`, t: 2.4, col: '#ffd54f' });
  happySound(); showMsg(c.first ? '🎁 İlk sandığını açtın! Derinlere indikçe sandıklar daha değerli.' : `🎁 Hazine sandığı! ${c.d} metre derinlikte.`);
  for (let i = 0; i < 24; i++) K3.parts.push({ x: c.x + 0.5, y: c.y + 0.6, z: c.z + 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, vz: (Math.random() - 0.5) * 3, t: 1 + Math.random() * 0.6, col: '#ffcc33' });
  k3Save(); save();
}
function k3Respawn(msg) {
  const st = K3.start; Object.assign(K3.P, { x: st.x, y: st.y, z: st.z, vy: 0 });
  if (typeof maxHp === 'function') game.hp = maxHp(); K3.P.energy = 100; showMsg(msg); beep(220, 0.2, 'sine', 0.05, -80);
}
function k3Save() { const P = K3.P; if (game.k3 && P) game.k3.pos = [P.x, P.y, P.z, P.yaw]; }

// ---------- çizim ----------
function k3Render() {
  const G = K3, P = G.P, gc = canvas, rc = gc.getBoundingClientRect();
  if (G.cv.style.display === 'none') G.cv.style.display = 'block';
  gc.style.background = 'transparent';
  if (rc.width !== G.w || rc.height !== G.h) { G.w = rc.width; G.h = rc.height; G.R.setSize(rc.width, rc.height, false); Object.assign(G.cv.style, { width: rc.width + 'px', height: rc.height + 'px' }); G.cam.aspect = G.handCam.aspect = rc.width / rc.height; G.cam.updateProjectionMatrix(); G.handCam.updateProjectionMatrix(); }
  G.cv.style.left = rc.left + 'px'; G.cv.style.top = rc.top + 'px';
  G.last = performance.now(); G.on = true;
  if (!G.watch) { G.watch = true; const w = () => { if (performance.now() - G.last > 150 && G.cv.style.display !== 'none') { G.cv.style.display = 'none'; G.on = false; if (document.pointerLockElement) document.exitPointerLock(); } requestAnimationFrame(w); }; requestAnimationFrame(w); } // maden çizilmiyorsa gizle
  // kamera
  const bob = Math.sin(P.bob) * 0.045, eyeY = P.y + K3_EYE + bob;
  G.cam.position.set(P.x, eyeY, P.z); G.cam.rotation.order = 'YXZ'; G.cam.rotation.set(P.pitch, P.yaw, 0);
  G.head.position.set(P.x - Math.sin(P.yaw) * 0.4, eyeY + 0.25, P.z - Math.cos(P.yaw) * 0.4);
  G.head.intensity = 0.85 + Math.sin(performance.now() / 90) * 0.025; // fener hafifçe titrer
  // hedef çerçevesi
  const T = G.target;
  if (T && !G.chestT) { G.sel.visible = true; G.sel.position.set(T.x + 0.5, T.y + 0.5, T.z + 0.5); const p = G.dig && G.dig.key === `${T.x},${T.y},${T.z}` ? G.dig.p : 0; G.sel.material.color.setRGB(1, 0.95 - p * 0.6, 0.8 - p * 0.7); G.sel.material.opacity = 0.35 + p * 0.5; }
  else G.sel.visible = false;
  // parçacıklar
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), col = new THREE.Color();
  G.pm.count = Math.min(G.parts.length, 120);
  for (let i = 0; i < G.pm.count; i++) { const p = G.parts[i]; m.compose(v.set(p.x, p.y, p.z), q, s.setScalar(Math.min(1, p.t * 2))); G.pm.setMatrixAt(i, m); G.pm.setColorAt(i, col.set(p.col)); }
  G.pm.instanceMatrix.needsUpdate = true; if (G.pm.instanceColor) G.pm.instanceColor.needsUpdate = true;
  // kürek: sağ altta, kazarken savrulur, yürürken sallanır
  const sw = Math.sin(P.swing) * 0.5;
  G.shovel.position.set(0.55 + Math.cos(P.bob) * 0.015, -0.95 + Math.abs(Math.sin(P.bob)) * 0.02 + sw * 0.1, -0.9 - sw * 0.15);
  G.shovel.rotation.set(-0.72 + sw * 0.6, -0.55, 0.42);
  G.R.clear(); G.R.render(G.scene, G.cam); G.R.clearDepth(); G.R.render(G.hand, G.handCam);
}
function k3Hud() {
  const P = K3.P, depth = Math.max(0, Math.round(K3_TOP - P.y)), phone = isPhone(), locked = document.pointerLockElement === canvas;
  if (K3.hurt > 0) { const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.3, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.8); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${K3.hurt * 0.7})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  // can ve enerji
  const bar = (y, v, c1, ic) => { ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(14, y, 190, 20, 10); ctx.fill(); ctx.fillStyle = c1; roundRect(36, y + 5, 160 * Math.max(0, Math.min(1, v)), 10, 5); ctx.fill(); text(ic, 18, y + 15, '13px system-ui, sans-serif', '#fff'); };
  const mh = typeof maxHp === 'function' ? maxHp() : 100;
  bar(14, game.hp / mh, '#e53935', '❤'); bar(40, P.energy / 100, '#29b6f6', '⚡');
  // para ve derinlik
  const ms = `💰 ${Math.floor(game.money).toLocaleString('tr-TR')} TL`;
  ctx.font = 'bold 15px system-ui, sans-serif'; const mw = ctx.measureText(ms).width + 24;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(VIEW_W / 2 - mw - 6, 12, mw, 30, 15); ctx.fill(); text(ms, VIEW_W / 2 - mw / 2 - 6, 32, 'bold 15px system-ui, sans-serif', '#ffe082', 'center');
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(VIEW_W / 2 + 6, 12, 92, 30, 15); ctx.fill(); text(`⬇ ${depth} m`, VIEW_W / 2 + 52, 32, 'bold 15px system-ui, sans-serif', '#fff', 'center');
  // nişangâh
  ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(VIEW_W / 2 - 7, VIEW_H / 2); ctx.lineTo(VIEW_W / 2 + 7, VIEW_H / 2); ctx.moveTo(VIEW_W / 2, VIEW_H / 2 - 7); ctx.lineTo(VIEW_W / 2, VIEW_H / 2 + 7); ctx.stroke();
  // ne'ye bakıyorsun
  const T = K3.target, C = K3.chestT;
  const label = C ? `🎁 Hazine sandığı · ${phone ? 'KAZ' : 'tıkla / E'} ile aç` : T ? `${K3_INFO[T.type] ? K3_INFO[T.type].ad : ''}${K3_INFO[T.type] && K3_INFO[T.type].para ? ' 💰' : ''}` : '';
  if (label) text(label, VIEW_W / 2, VIEW_H / 2 + 34, 'bold 14px system-ui, sans-serif', C ? '#ffd54f' : '#fff', 'center');
  if (K3.dig && K3.dig.p > 0) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(VIEW_W / 2 - 40, VIEW_H / 2 + 44, 80, 6); ctx.fillStyle = '#ffd54f'; ctx.fillRect(VIEW_W / 2 - 40, VIEW_H / 2 + 44, 80 * Math.min(1, K3.dig.p), 6); }
  // kazanılan para yazıları
  K3.float.forEach((f, i) => { ctx.globalAlpha = Math.min(1, f.t * 1.5); text(f.text, VIEW_W / 2, VIEW_H / 2 - 40 - i * 22 - (1.6 - f.t) * 18, 'bold 18px system-ui, sans-serif', f.col, 'center'); ctx.globalAlpha = 1; });
  // sağ üst: menü ve telefon (oyunun kendi menüsü)
  uiButton(VIEW_W - 130, 10, 120, 34, hudOpen ? '✕ MENÜYÜ KAPAT' : '☰ MENÜ (Tab)', () => { toggleHud(); if (document.pointerLockElement) document.exitPointerLock(); }, { bg: hudOpen ? '#37474f' : 'rgba(0,0,0,0.6)', border: '#ffd54f', font: 'bold 12px system-ui, sans-serif' });
  if (!hudOpen) {
    uiButton(VIEW_W - 130, 50, 120, 30, '📱 TELEFON', openPhone, { bg: 'rgba(0,0,0,0.6)', border: '#ce93d8', font: 'bold 12px system-ui, sans-serif' });
    uiButton(VIEW_W - 130, 86, 120, 30, '🏙 ŞEHRE GİT', () => { try { enterCity(); } catch (e) { showMsg('Şehir şu an açılamadı.'); } }, { bg: 'rgba(0,0,0,0.6)', border: '#81c784', font: 'bold 12px system-ui, sans-serif' });
  } else { try { drawHudMenu(game.billDue > 0); } catch (e) { /* menü çizilemedi */ } }
  // ipucu / telefon tuşları
  if (phone) {
    const pad = k3Pads(), circ = (p, label, a) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke(); text(label, p.x, p.y + 7, `bold ${Math.round(p.r * 0.55)}px system-ui, sans-serif`, '#fff', 'center'); };
    circ(pad.joy, '', 0.3); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(pad.joy.x + K3.joy.x * pad.joy.r, pad.joy.y + K3.joy.y * pad.joy.r, 28, 0, 7); ctx.fill();
    circ(pad.dig, '⛏', K3.digHeld ? 0.6 : 0.38); circ(pad.jump, '⤒', 0.38); circ(pad.lamp, '💡', 0.38); circ(pad.use, 'E', 0.38);
  } else if (!locked && !overlay) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(VIEW_W / 2 - 230, VIEW_H - 64, 460, 46, 10); ctx.fill();
    text('🖱 Oynamak için ekrana tıkla', VIEW_W / 2, VIEW_H - 44, 'bold 15px system-ui, sans-serif', '#ffe082', 'center');
    text('WASD yürü · Fare bak · Sol tık kaz · Boşluk zıpla · L lamba as · E sandık · ESC menü', VIEW_W / 2, VIEW_H - 26, '12px system-ui, sans-serif', '#fff', 'center');
  }
}
