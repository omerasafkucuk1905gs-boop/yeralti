// =====================================================================================
// YERALTI 2 — 3B DÜNYA (birinci şahıs)
// Oyunun her şeyi aynı (envanter, eşyalar, satış, XP, kazma, menü, şehir, telefon); sadece dünya 3B:
// üstte gökyüzü ve çimen, altında toprak, kaya, çakıl ve cevherler, derinde mağaralar ve hazine sandıkları.
// Bir blok kırılınca oyunun kendi breakTile kodu çağrılır: eşyalar aynı envantere girer.
// WebGL açılamazsa eski 2B dünya kullanılır (oyun bozulmaz).
// =====================================================================================
const K3 = { ok: null, on: false };
const K3H = { render: [], update: [], hud: [] }; // eklentiler (kazi3d-esya.js, kazi3d-ekstra*.js) buraya bağlanır
function k3PanelOpen() { return !!(K3.bigMap || (typeof K3X !== 'undefined' && K3X.radar) || (typeof K3B !== 'undefined' && K3B.menu)); } // büyük harita, paneller ya da F-16 radarı açık mı
function k3MsgBottom() { // panel açıkken mesaj ekranın en altında (panelin altında) görünür
  if (!message || message.t <= 0 || !message.text) return;
  const f = 'bold 14px system-ui, sans-serif', t = fitText(message.text, f, VIEW_W - 80); ctx.font = f; const w = ctx.measureText(t).width + 30;
  ctx.globalAlpha = Math.min(1, message.t * 2); ctx.fillStyle = 'rgba(0,0,0,0.8)'; roundRect(VIEW_W / 2 - w / 2, VIEW_H - 40, w, 30, 10); ctx.fill(); text(t, VIEW_W / 2, VIEW_H - 20, f, '#fff', 'center'); ctx.globalAlpha = 1;
}
const K3_SX = 96, K3_SZ = 96, K3_SY = 100, K3_TOP = 80; // dünya boyu (m); K3_TOP: yüzey (çimenin üstü), derinlik 0
const K3_CS = 8; // parça (chunk) boyu
const K3_VER = 3; // dünya büyüdü (96 x 96): eski kayıt yeni dünyaya uymaz
// blok türleri
const B_HAVA = 0, B_TOPRAK = 1, B_KIL = 2, B_TAS = 3, B_CAKIL = 4, B_DEMIR = 5, B_ALTIN = 6, B_ZUMRUT = 7, B_ELMAS = 8, B_ANAKAYA = 9,
  B_CIMEN = 10, B_LAPIS = 11, B_AMETIST = 12, B_KIZILTAS = 13, B_OBSIDYEN = 14,
  B_ENDKARA = 15, B_KUMTASI = 16, B_SOVALYE = 17, B_DEMIRBLOK = 18, B_TNT = 19, // envanterden koyulan bloklar
  B_SU = 20, B_FOSIL = 21, B_LAV = 22, // göl suyu, taşın içindeki fosil (fırçayla kazılır), lav (derinde, içine girilmez)
  B_CAM = 31; // cam / pencere (katı ama ardı görünür; kazi3d-yapi.js)
// t2: oyunun (2B) blok türü — kırılınca aynı eşyayı versin diye. gem: cevher kristalinin rengi, glow: karanlıkta parlaması
const K3_INFO = {
  [B_CIMEN]: { ad: 'Çimen', sert: 0.4, t2: 'GRASS' },
  [B_TOPRAK]: { ad: 'Toprak', sert: 0.35, t2: 'DIRT' },
  [B_KIL]: { ad: 'Kil', sert: 0.5, t2: 'DIRT' },
  [B_TAS]: { ad: 'Kaya', sert: 1.1, t2: 'STONE' },
  [B_CAKIL]: { ad: 'Çakıl', sert: 0.45, t2: 'GRAVEL' },
  [B_DEMIR]: { ad: 'Demir', sert: 1.3, t2: 'IRON', gem: '#e0b597', glow: '#6b4226' },
  [B_ALTIN]: { ad: 'Altın', sert: 1.4, t2: 'GOLD', gem: '#ffcc33', glow: '#a87a00' },
  [B_ZUMRUT]: { ad: 'Zümrüt', sert: 1.5, t2: 'EMERALD', gem: '#2ee87a', glow: '#0f8a3f' },
  [B_LAPIS]: { ad: 'Lapis', sert: 1.5, t2: 'LAPIS', gem: '#3f6fe0', glow: '#1a3a9a' },
  [B_AMETIST]: { ad: 'Ametist', sert: 1.6, t2: 'AMETHYST', gem: '#c08cff', glow: '#6a2fb0' },
  [B_KIZILTAS]: { ad: 'Kızıltaş', sert: 1.7, t2: 'REDSTONE', gem: '#ff4a3d', glow: '#a01010' },
  [B_ELMAS]: { ad: 'Elmas', sert: 1.9, t2: 'DIAMOND', gem: '#8ff3ff', glow: '#1f9fc0' },
  [B_OBSIDYEN]: { ad: 'Obsidyen', sert: 3.2, t2: 'OBSIDIAN' },
  [B_ENDKARA]: { ad: 'Endin Karası', sert: 1.6, t2: 'ENDBLACK' },
  [B_KUMTASI]: { ad: 'Kum Taşı', sert: 0.8, t2: 'SANDSTONE' },
  [B_SOVALYE]: { ad: 'Şövalye Odunu', sert: 0.7, t2: 'KNIGHT_WOOD' },
  [B_DEMIRBLOK]: { ad: 'Demir Blok', sert: 1.8, t2: 'IRON_BLOCK' },
  [B_TNT]: { ad: 'TNT', sert: 0.3, t2: 'TNT' },
  [B_FOSIL]: { ad: 'Fosil (fırçayla kazılır)', sert: 1.0, t2: 'FOSSIL' },
  [B_ANAKAYA]: { ad: 'Ana kaya (kırılmaz)', sert: Infinity },
};

function k3Active() { // 3B dünya şu an oyunun dünyası mı?
  if (K3.ok === false || !world) return false;
  if (dim !== 'over') return false; // başka boyutlar (gezegenler, portallar, pusula) eski oyundaki gibi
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
function k3Get(x, y, z) { if (x < 0 || z < 0 || x >= K3_SX || z >= K3_SZ || y < 0) return B_ANAKAYA; if (y >= K3_SY) return B_HAVA; return K3.V[k3Idx(x, y, z)]; }
const k3Solid = (x, y, z) => { const t = k3Get(x, y, z); return t !== B_HAVA && t !== B_SU && t !== B_LAV; }; // su ve lav sıvı (lav yakar: kazi3d-ekstra2.js)
function k3InWater(dy = 0.3) { const P = K3.P; return k3Get(Math.floor(P.x), Math.floor(P.y + dy), Math.floor(P.z)) === B_SU; }
const k3Edge = (x, z) => x === 0 || z === 0 || x === K3_SX - 1 || z === K3_SZ - 1; // maden sahasının sınırı

// ---------- dünya üretimi ----------
function k3Generate(seed) {
  const V = new Uint8Array(K3_SX * K3_SY * K3_SZ); K3.V = V;
  for (let y = 0; y < K3_TOP; y++) for (let z = 0; z < K3_SZ; z++) for (let x = 0; x < K3_SX; x++) {
    const d = K3_TOP - 1 - y; let t;
    if (y === 0) t = B_ANAKAYA;
    else if (d === 0) t = B_CIMEN;
    else if (k3Edge(x, z)) t = B_ANAKAYA;
    else {
      const n = k3Noise(x * 0.13, y * 0.13, z * 0.13, seed);
      t = d < 6 + n * 6 ? (k3Noise(x * 0.2, y * 0.2, z * 0.2, seed + 7) > 0.68 ? B_KIL : B_TOPRAK) : (d < 22 + n * 10 && k3Noise(x * 0.17, y * 0.25, z * 0.17, seed + 3) > 0.62 ? B_TOPRAK : B_TAS);
      if (d > 3 && d < 45 && k3Noise(x * 0.23, y * 0.23, z * 0.23, seed + 5) > 0.8) t = B_CAKIL; // çakıl cepleri
      if (d > 7) { // doğal mağaralar
        const c = k3Noise(x * 0.085, y * 0.12, z * 0.085, seed + 11) * 0.75 + k3Noise(x * 0.21, y * 0.21, z * 0.21, seed + 13) * 0.25;
        if (c > 0.68 - Math.min(0.05, d / 1600)) t = B_HAVA;
      }
      if (d > K3_TOP - 4) t = B_ANAKAYA; // en dipte ana kaya
    }
    V[k3Idx(x, y, z)] = t;
  }
  let s = seed * 9301 + 49297;
  const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  // cevher damarları: derine indikçe değerlisi (oyundaki gibi)
  const veins = [[B_DEMIR, 4, 0.0042, 2, 5], [B_ZUMRUT, 10, 0.0026, 2, 4], [B_ALTIN, 16, 0.0022, 2, 4], [B_LAPIS, 28, 0.0015, 2, 4], [B_AMETIST, 34, 0.0013, 1, 3], [B_KIZILTAS, 42, 0.0013, 1, 3], [B_ELMAS, 50, 0.0009, 1, 3], [B_OBSIDYEN, 60, 0.0014, 2, 4]];
  for (const [b, minD, rate, mn, mx] of veins) {
    const count = Math.round(K3_SX * K3_SZ * (K3_TOP - minD) * rate);
    for (let i = 0; i < count; i++) {
      let x = 1 + Math.floor(R() * (K3_SX - 2)), y = 4 + Math.floor(R() * (K3_TOP - minD - 5)), z = 1 + Math.floor(R() * (K3_SZ - 2));
      const n = mn + Math.floor(R() * (mx - mn + 1));
      for (let k = 0; k < n; k++) {
        const t = k3Get(x, y, z); if (t === B_TAS || t === B_TOPRAK || t === B_KIL || t === B_CAKIL) V[k3Idx(x, y, z)] = b;
        x = Math.min(K3_SX - 2, Math.max(1, x + Math.round(R() * 2 - 1))); y = Math.min(K3_TOP - 3, Math.max(4, y + Math.round(R() * 2 - 1))); z = Math.min(K3_SZ - 2, Math.max(1, z + Math.round(R() * 2 - 1)));
      }
    }
  }
  // maden girişi: yüzeyden aşağı inen merdivenli tünel ve 12 m derinde ahşap destekli oda
  const cx = K3_SX >> 1, cz = K3_SZ >> 1, air = (x, y, z) => { if (!k3Edge(x, z) && y > 0) V[k3Idx(x, y, z)] = B_HAVA; }, solid = (x, y, z) => { if (V[k3Idx(x, y, z)] === B_HAVA) V[k3Idx(x, y, z)] = B_TOPRAK; };
  const STEPS = 12;
  for (let i = 0; i <= STEPS; i++) {
    const x = cx + 2 + i, floor = K3_TOP - 1 - i;
    for (const z of [cz, cz + 1]) { solid(x, floor, z); for (let y = floor + 1; y <= floor + 3 && y < K3_SY; y++) air(x, y, z); }
  }
  const rx = cx + 2 + STEPS + 3, ry = K3_TOP - 1 - STEPS; // oda: tabanı ry
  for (let z = cz - 2; z <= cz + 3; z++) for (let x = rx - 2; x <= rx + 3; x++) { solid(x, ry, z); for (let y = ry + 1; y <= ry + 3; y++) air(x, y, z); }
  // göl (olta, sörf, denizaltı için): yüzeyin bir köşesinde, 3 m derin
  const px = 22, pz = 70; K3.pond = { x: px, z: pz, rx: 10, rz: 7 };
  for (let z = pz - 8; z <= pz + 8; z++) for (let x = px - 11; x <= px + 11; x++) { const e = ((x - px) / 10) ** 2 + ((z - pz) / 7) ** 2; if (e > 1 || k3Edge(x, z)) continue; V[k3Idx(x, K3_TOP - 1, z)] = B_HAVA; for (let y = K3_TOP - 4; y <= K3_TOP - 2; y++) V[k3Idx(x, y, z)] = e < 0.75 || y < K3_TOP - 2 ? B_SU : B_TOPRAK; V[k3Idx(x, K3_TOP - 5, z)] = B_TOPRAK; }
  for (let i = 0; i < 70; i++) { const x = 1 + Math.floor(R() * (K3_SX - 2)), y = 10 + Math.floor(R() * 45), z = 1 + Math.floor(R() * (K3_SZ - 2)); if (V[k3Idx(x, y, z)] === B_TAS) V[k3Idx(x, y, z)] = B_FOSIL; } // fosiller
  K3.start = { x: cx - 1.5, y: K3_TOP, z: cz + 1.5, yaw: -Math.PI / 2 }; // yüzeyde, girişe bakarak (blok ortasında: aşağı bakınca tam altındaki kazılır)
  K3.room = { x: rx + 0.5, y: ry + 1, z: cz + 0.5 };
  K3.entry = { x: cx + 2, z: cz };
  // hazine sandıkları: mağaraların tabanında
  K3.chests = [];
  for (let tries = 0; tries < 16000 && K3.chests.length < 36; tries++) {
    const x = 2 + Math.floor(R() * (K3_SX - 4)), y = 4 + Math.floor(R() * (K3_TOP - 16)), z = 2 + Math.floor(R() * (K3_SZ - 4));
    if (k3Get(x, y, z) !== B_HAVA || k3Get(x, y + 1, z) !== B_HAVA || !k3Solid(x, y - 1, z)) continue;
    if (K3.chests.some(c => Math.abs(c.x - x) + Math.abs(c.y - y) + Math.abs(c.z - z) < 9)) continue;
    K3.chests.push({ x, y, z, d: K3_TOP - y, open: false, rot: Math.floor(R() * 4) * Math.PI / 2 });
  }
  K3.chests.push({ x: rx + 2, y: ry + 1, z: cz - 2, d: STEPS + 1, open: false, rot: Math.PI / 4, first: true }); // ilk sandık: odada
}

// ---------- dokular (gerçek fotoğraflardan) ----------
const K3_PAINT = { cim: ['cim', null, 1], toprak: ['toprak', '#7a4e32', 1.7], kil: ['toprak', '#93543a', 1.5], tas: ['kaya', '#8a8580', 1.2], cakil: ['cakil', null, 1], anakaya: ['derin', '#34302d', 1.2], obsidyen: ['derin', '#2a1c3e', 1.5],
  endkara: ['derin', '#1d1d24', 1.3], kumtasi: ['kum', '#e0c27a', 1.3], sovalye: ['tahta', null, 1], demirblok: ['beton', '#c3c7cc', 1.4], tnt: ['tahta', '#c62828', 1.1], fosil: ['kaya', '#8f8a84', 1.2] };
function k3MatKey(t, top) {
  if (t === B_CIMEN) return top ? 'cim' : 'toprak';
  if (t === B_SU) return 'su';
  if (t === B_LAV) return 'lav';
  if (K3_INFO[t] && K3_INFO[t].gem) return 'ore' + t;
  return { [B_TOPRAK]: 'toprak', [B_KIL]: 'kil', [B_TAS]: 'tas', [B_CAKIL]: 'cakil', [B_ANAKAYA]: 'anakaya', [B_OBSIDYEN]: 'obsidyen', [B_ENDKARA]: 'endkara', [B_KUMTASI]: 'kumtasi', [B_SOVALYE]: 'sovalye', [B_DEMIRBLOK]: 'demirblok', [B_TNT]: 'tnt', [B_FOSIL]: 'fosil' }[t] || 'tas';
}
function k3PaintTex(cv, key, emissive) {
  const g = cv.getContext('2d'), S = cv.width;
  const ore = key.startsWith('ore') ? +key.slice(3) : 0;
  let [pk, tint, con] = K3_PAINT[ore ? 'tas' : key] || K3_PAINT.tas;
  if (key === 'cim' && typeof isWinter === 'function' && isWinter()) pk = 'kar'; // kışın yüzey karlı
  g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  if (emissive) { g.fillStyle = '#000'; g.fillRect(0, 0, S, S); }
  else if (typeof PHOTO_GL !== 'undefined' && PHOTO_GL[pk] && typeof photoTex === 'function') { const pc = photoTex(pk, tint, con); for (let y = 0; y < S; y += 256) for (let x = 0; x < S; x += 256) g.drawImage(pc, x, y, 256, 256); } // gerçek fotoğraf
  else { // fotoğraf yoksa: elde çizilmiş doğal doku
    g.fillStyle = tint || (pk === 'cim' ? '#4f8a2c' : '#8f8a84'); g.fillRect(0, 0, S, S);
    for (let i = 0; i < 2600; i++) { const r = 1 + Math.random() * 5; g.fillStyle = `rgba(${Math.random() < 0.5 ? '0,0,0' : '255,255,255'},${0.04 + Math.random() * 0.08})`; g.beginPath(); g.arc(Math.random() * S, Math.random() * S, r, 0, 7); g.fill(); }
  }
  if (key === 'fosil' && !emissive) { g.fillStyle = '#efe6d6'; g.strokeStyle = 'rgba(60,40,20,0.5)'; g.lineWidth = 3; for (let i = 0; i < 8; i++) { const x = (i % 4) * 128 + 30, y = Math.floor(i / 4) * 256 + 90; g.fillRect(x, y, 70, 16); for (const [dx, dy] of [[0, 0], [0, 16], [70, 0], [70, 16]]) { g.beginPath(); g.arc(x + dx, y + dy, 11, 0, 7); g.fill(); g.stroke(); } } } // taşın içinde kemik
  if (key === 'tnt' && !emissive) { g.fillStyle = 'rgba(0,0,0,0.25)'; for (let x = 0; x < S; x += 128) g.fillRect(x, 0, 6, S); g.fillStyle = '#f5f5f5'; g.fillRect(0, S * 0.36, S, S * 0.28); g.fillStyle = '#111'; g.font = 'bold 110px system-ui, sans-serif'; g.textAlign = 'center'; g.fillText('TNT', S / 2, S * 0.59); } // TNT: kırmızı, ortada beyaz şerit
  if (key === 'obsidyen' && !emissive) { g.fillStyle = 'rgba(160,110,255,0.12)'; for (let i = 0; i < 30; i++) { g.beginPath(); g.moveTo(Math.random() * S, Math.random() * S); g.lineTo(Math.random() * S, Math.random() * S); g.lineTo(Math.random() * S, Math.random() * S); g.fill(); } }
  if (!ore) return;
  const I = K3_INFO[ore];
  let s = ore * 777; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 26; i++) { // taşın içinde parlayan cevher kristalleri
    const x = R() * S, y = R() * S, r = 6 + R() * 12;
    for (let k = 0; k < 4; k++) {
      const a = R() * 6.28, px = x + Math.cos(a) * r * 0.7, py = y + Math.sin(a) * r * 0.7, rr = r * (0.35 + R() * 0.4);
      g.beginPath(); for (let j = 0; j < 6; j++) { const b = a + j * Math.PI / 3 + R() * 0.3, q = rr * (0.7 + R() * 0.5); j ? g.lineTo(px + Math.cos(b) * q, py + Math.sin(b) * q) : g.moveTo(px + Math.cos(b) * q, py + Math.sin(b) * q); } g.closePath();
      if (emissive) { g.fillStyle = I.glow; g.fill(); }
      else { g.fillStyle = I.gem; g.fill(); g.fillStyle = 'rgba(255,255,255,0.45)'; g.beginPath(); g.arc(px - rr * 0.25, py - rr * 0.25, rr * 0.25, 0, 7); g.fill(); g.strokeStyle = 'rgba(0,0,0,0.35)'; g.lineWidth = 1.5; g.stroke(); }
    }
  }
}
function k3MakeMaterials() {
  K3.mats = {}; K3.texList = [];
  const keys = [...Object.keys(K3_PAINT), ...Object.keys(K3_INFO).filter(t => K3_INFO[t].gem).map(t => 'ore' + t)];
  for (const key of keys) {
    const mk = em => { const cv = document.createElement('canvas'); cv.width = cv.height = 512; k3PaintTex(cv, key, em); const tx = new THREE.CanvasTexture(cv); tx.wrapS = tx.wrapT = THREE.RepeatWrapping; tx.encoding = THREE.sRGBEncoding; tx.anisotropy = 8; K3.texList.push([tx, cv, key, em]); return tx; };
    const ore = key.startsWith('ore');
    K3.mats[key] = new THREE.MeshStandardMaterial({ map: mk(false), vertexColors: true, roughness: ore ? 0.55 : key === 'obsidyen' ? 0.25 : 0.97, metalness: key === 'obsidyen' ? 0.3 : 0, emissive: ore ? '#ffffff' : '#000000', emissiveMap: ore ? mk(true) : null, emissiveIntensity: ore ? 0.55 : 0 });
  }
  K3.mats.su = new THREE.MeshStandardMaterial({ color: '#06233b', transparent: true, opacity: 0.86, roughness: 0.55, metalness: 0, vertexColors: true, depthWrite: false }); // koyu: yüzeyin güçlü ışığında doğal göl mavisi görünür // göl suyu
  K3.mats.lav = new THREE.MeshStandardMaterial({ color: '#ff5a00', emissive: '#ff3d00', emissiveIntensity: 1.4, roughness: 0.6, vertexColors: true }); // kendi ışığıyla parlayan lav
  if (typeof onPhotosReady === 'function') onPhotosReady(() => { for (const [tx, cv, key, em] of K3.texList) { k3PaintTex(cv, key, em); tx.needsUpdate = true; } });
}

// ---------- örgü (mesh): sadece havaya bakan yüzler, doğal pürüzlü duvarlar, köşelerde gölge ----------
function k3Jit(x, y, z) { // köşe noktasının doğal kayması (aynı köşeyi paylaşan yüzler birlikte kayar: çatlak olmaz)
  if (x <= 0 || z <= 0 || x >= K3_SX || z >= K3_SZ || y >= K3_TOP) return [0, 0, 0]; // yüzey dümdüz kalsın (çimen)
  const a = 0.26; return [(k3Hash(x, y, z, 1) - 0.5) * a * 2, (k3Hash(x, y, z, 2) - 0.5) * a * 1.4, (k3Hash(x, y, z, 3) - 0.5) * a * 2];
}
const K3_FACES = [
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
  const per = {};
  const x0 = cx * K3_CS, y0 = cy * K3_CS, z0 = cz * K3_CS;
  for (let y = y0; y < Math.min(K3_SY, y0 + K3_CS); y++) for (let z = z0; z < Math.min(K3_SZ, z0 + K3_CS); z++) for (let x = x0; x < Math.min(K3_SX, x0 + K3_CS); x++) {
    const t = K3.V[k3Idx(x, y, z)]; if (t === B_HAVA) continue;
    for (const F of K3_FACES) {
      const nx = x + F.n[0], ny = y + F.n[1], nz = z + F.n[2];
      if (nx < 0 || ny < 0 || nz < 0 || nx >= K3_SX || nz >= K3_SZ) continue;
      const nb = ny < K3_SY ? K3.V[k3Idx(nx, ny, nz)] : B_HAVA;
      const liq = t === B_SU || t === B_LAV, see = nb === B_HAVA || nb === B_SU || nb === B_LAV || nb === B_CAM; // ardı görünen komşu
      if (liq ? nb !== B_HAVA : t === B_CAM ? (nb !== B_HAVA && nb !== B_SU && nb !== B_LAV) : !see) continue; // suyun / lavın / camın ardı görünür
      const mk = k3MatKey(t, F.n[1] > 0), A = per[mk] || (per[mk] = { p: [], c: [], u: [], n: [] });
      const P = [], AO = [], axes = F.n[0] ? [1, 2] : F.n[1] ? [0, 2] : [0, 1];
      for (const c of F.c) {
        const vx = x + c[0], vy = y + c[1], vz = z + c[2], j = liq ? [0, -0.15, 0] : k3Jit(vx, vy, vz);
        P.push([vx + j[0], vy + j[1], vz + j[2]]);
        const t1 = [0, 0, 0], t2 = [0, 0, 0]; t1[axes[0]] = c[axes[0]] * 2 - 1; t2[axes[1]] = c[axes[1]] * 2 - 1;
        const s1 = k3Solid(nx + t1[0], ny + t1[1], nz + t1[2]) ? 1 : 0, s2 = k3Solid(nx + t2[0], ny + t2[1], nz + t2[2]) ? 1 : 0, cr = k3Solid(nx + t1[0] + t2[0], ny + t1[1] + t2[1], nz + t1[2] + t2[2]) ? 1 : 0;
        AO.push(K3_AO[s1 && s2 ? 0 : 3 - (s1 + s2 + cr)]);
      }
      const e1 = [P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]], e2 = [P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]];
      let N = [e1[1] * e2[2] - e1[2] * e2[1], e1[2] * e2[0] - e1[0] * e2[2], e1[0] * e2[1] - e1[1] * e2[0]]; const l = Math.hypot(...N) || 1; N = N.map(v => v / l);
      if (N[0] * F.n[0] + N[1] * F.n[1] + N[2] * F.n[2] < 0) N = N.map(v => -v);
      const uv = p => F.n[0] ? [p[2] / 3, p[1] / 3] : F.n[1] ? [p[0] / 3, p[2] / 3] : [p[0] / 3, p[1] / 3]; // doku dünyaya göre: kesintisiz
      const sh = F.n[1] > 0 ? 1 : F.n[1] < 0 ? 0.7 : 0.86;
      const tri = AO[0] + AO[2] < AO[1] + AO[3] ? [1, 2, 3, 1, 3, 0] : [0, 1, 2, 0, 2, 3];
      const LU = t === B_TNT ? F.c.map(c => F.n[0] ? [c[2], c[1]] : F.n[1] ? [c[0], c[2]] : [c[0], c[1]]) : null; // TNT: doku bloğa göre (yazı ortada)
      for (const i of tri) { A.p.push(...P[i]); const k = AO[i] * sh; A.c.push(k, k, k); A.u.push(...(LU ? LU[i] : uv(P[i]))); A.n.push(...N); }
    }
  }
  const keys = Object.keys(per); if (!keys.length) return;
  const g = new THREE.BufferGeometry(), pos = [], col = [], uvs = [], nor = [], mats = [];
  keys.forEach((k, gi) => { const A = per[k], start = pos.length / 3; for (const v of A.p) pos.push(v); for (const v of A.c) col.push(v); for (const v of A.u) uvs.push(v); for (const v of A.n) nor.push(v); g.addGroup(start, A.p.length / 3, gi); mats.push(K3.mats[k]); });
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3));
  g.computeBoundingSphere();
  const m = new THREE.Mesh(g, mats); m.matrixAutoUpdate = false; K3.scene.add(m); K3.chunks.set(key, m);
}
function k3Dirty(x, y, z) {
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

// ---------- modeller ----------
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
  const lg = new THREE.CylinderGeometry(0.3, 0.3, 0.9, 16, 1, false, 0, Math.PI); lg.rotateZ(Math.PI / 2); // yarım silindir: kubbe yukarı
  const lm = new THREE.Mesh(lg, wood); lm.position.z = 0.3; lm.scale.set(1, 0.55, 1); lid.add(lm);
  for (const x of [-0.36, 0, 0.36]) { const bg = new THREE.CylinderGeometry(0.31, 0.31, 0.07, 16, 1, false, 0, Math.PI); bg.rotateZ(Math.PI / 2); const b = new THREE.Mesh(bg, band); b.position.set(x, 0, 0.3); b.scale.set(1, 0.56, 1); lid.add(b); }
  const lock = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 0.05), gold); lock.position.set(0, 0.46, 0.32); grp.add(lock);
  grp.userData = { lid };
  return grp;
}
function k3LampModel() {
  const grp = new THREE.Group(), cage = new THREE.MeshStandardMaterial({ color: '#2b2b2b', metalness: 0.7, roughness: 0.4 });
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 14, 10), new THREE.MeshStandardMaterial({ color: '#fff3c4', emissive: '#ffd27a', emissiveIntensity: 2.2 })); bulb.scale.y = 1.35; grp.add(bulb);
  for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 4), cage); const a = i / 6 * Math.PI * 2; w.position.set(Math.cos(a) * 0.14, 0, Math.sin(a) * 0.14); grp.add(w); }
  for (const y of [-0.1, 0.05]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.01, 4, 16), cage); r.rotation.x = Math.PI / 2; r.position.y = y; grp.add(r); }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.09, 0.06, 10), cage); cap.position.y = 0.2; grp.add(cap);
  const L = new THREE.PointLight('#ffc976', 0.75, 12, 1.6); grp.add(L);
  return grp;
}
function k3SignTex(lines, bg, fg) { // tabela yazısı
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 192; const g = cv.getContext('2d');
  g.fillStyle = bg; g.fillRect(0, 0, 512, 192); g.strokeStyle = 'rgba(0,0,0,0.5)'; g.lineWidth = 10; g.strokeRect(5, 5, 502, 182);
  g.fillStyle = fg; g.textAlign = 'center'; g.font = 'bold 64px system-ui, sans-serif'; g.fillText(lines[0], 256, lines[1] ? 90 : 118);
  if (lines[1]) { g.font = 'bold 36px system-ui, sans-serif'; g.fillText(lines[1], 256, 150); }
  const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; return t;
}
function k3Surface() { // yüzey: çevredeki çayır, çit, ağaçlar, maden girişi, MADEN ALIRIM tezgâhı
  const S = K3.scene, top = K3_TOP;
  const gcv = document.createElement('canvas'); gcv.width = gcv.height = 512; const gg = gcv.getContext('2d');
  const paintGrass = () => { if (typeof PHOTO_GL !== 'undefined' && PHOTO_GL.cim) gg.drawImage(PHOTO_GL.cim, 0, 0, 512, 512); else { gg.fillStyle = '#4f8a2c'; gg.fillRect(0, 0, 512, 512); for (let i = 0; i < 3000; i++) { gg.fillStyle = `rgba(${Math.random() < 0.5 ? '0,40,0' : '160,220,120'},0.12)`; gg.fillRect(Math.random() * 512, Math.random() * 512, 2, 4); } } };
  paintGrass();
  const gt = new THREE.CanvasTexture(gcv); gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.encoding = THREE.sRGBEncoding; gt.anisotropy = 8;
  if (typeof onPhotosReady === 'function') onPhotosReady(() => { paintGrass(); gt.needsUpdate = true; });
  const gm = new THREE.MeshStandardMaterial({ map: gt, roughness: 1 }), W = 600;
  for (const [x0, z0, x1, z1] of [[-W, -W, W, 0], [-W, K3_SZ, W, W], [-W, 0, 0, K3_SZ], [K3_SX, 0, W, K3_SZ]]) { // maden sahasının dışındaki çayır
    const geo = new THREE.PlaneGeometry(x1 - x0, z1 - z0); geo.rotateX(-Math.PI / 2);
    const uv = geo.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * (x1 - x0) / 3, uv.getY(i) * (z1 - z0) / 3);
    const m = new THREE.Mesh(geo, gm); m.position.set((x0 + x1) / 2, top - 0.001, (z0 + z1) / 2); S.add(m);
  }
  const wood = new THREE.MeshStandardMaterial({ color: '#7a5634', roughness: 0.9 }), dark = new THREE.MeshStandardMaterial({ color: '#5a3a20', roughness: 0.9 });
  const postG = new THREE.BoxGeometry(0.14, 1.2, 0.14), railX = new THREE.BoxGeometry(2, 0.08, 0.06), railZ = new THREE.BoxGeometry(0.06, 0.08, 2);
  for (let i = 0; i <= K3_SX; i += 2) for (const z of [0.1, K3_SZ - 0.1]) { const p = new THREE.Mesh(postG, wood); p.position.set(i, top + 0.6, z); S.add(p); if (i < K3_SX) for (const h of [0.45, 0.95]) { const r = new THREE.Mesh(railX, wood); r.position.set(i + 1, top + h, z); S.add(r); } }
  for (let i = 0; i <= K3_SZ; i += 2) for (const x of [0.1, K3_SX - 0.1]) { const p = new THREE.Mesh(postG, wood); p.position.set(x, top + 0.6, i); S.add(p); if (i < K3_SZ) for (const h of [0.45, 0.95]) { const r = new THREE.Mesh(railZ, wood); r.position.set(x, top + h, i + 1); S.add(r); } }
  const bark = new THREE.MeshStandardMaterial({ color: '#6d4c35', roughness: 0.95 }), leaf = new THREE.MeshStandardMaterial({ color: '#3f8f35', roughness: 0.85, flatShading: true });
  if (typeof PHOTO_GL !== 'undefined' && PHOTO_GL.kabuk) { const bt = new THREE.CanvasTexture(photoTex('kabuk', null)); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.encoding = THREE.sRGBEncoding; bark.map = bt; bark.color.set('#ffffff'); }
  let s = 4242; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 46; i++) { // ağaçlar (sahanın dışında)
    const a = R() * Math.PI * 2, d = 72 + R() * 90, x = K3_SX / 2 + Math.cos(a) * d, z = K3_SZ / 2 + Math.sin(a) * d, sc = 0.8 + R() * 0.7;
    const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.22 * sc, 0.32 * sc, 3.2 * sc, 8), bark); tr.position.set(x, top + 1.6 * sc, z); S.add(tr);
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry((1.5 + R()) * sc, 1), leaf); c.position.set(x + (R() - 0.5) * 1.4 * sc, top + (3.3 + k * 0.7) * sc, z + (R() - 0.5) * 1.4 * sc); S.add(c); }
  }
  const E = K3.entry; // maden girişi: ahşap çerçeve ve tabela
  for (const z of [E.z - 0.05, E.z + 2.05]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.25, 3.2, 0.25), dark); p.position.set(E.x + 0.2, top + 1.6, z); S.add(p); }
  const beam = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.3, 2.6), dark); beam.position.set(E.x + 0.2, top + 3.2, E.z + 1); S.add(beam);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.2, 0.82), new THREE.MeshStandardMaterial({ map: k3SignTex(['⛏ MADEN', 'derinlere in'], '#5d3a1a', '#ffe082'), roughness: 0.8 })); sign.position.set(E.x - 0.01, top + 3.75, E.z + 1); sign.rotation.y = -Math.PI / 2; S.add(sign);
  const M = K3.shop = { x: K3.start.x - 3.5, z: K3.start.z - 6 }; // MADEN ALIRIM tezgâhı
  const table = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1, 1.1), wood); table.position.set(M.x, top + 0.5, M.z); S.add(table);
  for (const dx of [-1.25, 1.25]) for (const dz of [-0.5, 0.5]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.6, 0.1), dark); p.position.set(M.x + dx, top + 1.3, M.z + dz); S.add(p); }
  const awn = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.12, 1.5), new THREE.MeshStandardMaterial({ color: '#c62828', roughness: 0.8 })); awn.position.set(M.x, top + 2.65, M.z); awn.rotation.x = 0.12; S.add(awn);
  const ms = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.9), new THREE.MeshStandardMaterial({ map: k3SignTex(['MADEN ALIRIM', 'E: madenlerini sat'], '#fff3d6', '#5d3a1a'), roughness: 0.8 })); ms.position.set(M.x, top + 3.2, M.z + 0.2); S.add(ms);
  const ms2 = ms.clone(); ms2.rotation.y = Math.PI; ms2.position.z = M.z - 0.2; S.add(ms2);
  for (let i = 0; i < 5; i++) { const o = new THREE.Mesh(new THREE.DodecahedronGeometry(0.11), new THREE.MeshStandardMaterial({ color: ['#f1c40f', '#2ecc71', '#5dade2', '#e53935', '#b07cff'][i], metalness: 0.4, roughness: 0.3 })); o.position.set(M.x - 0.8 + i * 0.4, top + 1.1, M.z); S.add(o); }
}
function k3Beams() { // madendeki odada ahşap destekler
  const wood = new THREE.MeshStandardMaterial({ color: '#5a3a20', roughness: 0.9 }), S = K3.room, grp = new THREE.Group();
  for (const dz of [-2.35, 0, 2.6]) {
    for (const dx of [-2.35, 2.85]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.22, 3, 0.22), wood); p.position.set(S.x + dx, S.y + 1.5, S.z + dz); grp.add(p); }
    const t = new THREE.Mesh(new THREE.BoxGeometry(5.5, 0.24, 0.26), wood); t.position.set(S.x + 0.25, S.y + 2.85, S.z + dz); grp.add(t);
  }
  K3.scene.add(grp);
}

// ---------- başlat ----------
function k3Init() {
  try {
    const cv = document.createElement('canvas');
    const R = new THREE.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: true }); // fotoğraf (F2) çekilebilsin
    R.outputEncoding = THREE.sRGBEncoding; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 0.9; R.autoClear = false;
    R.setPixelRatio(Math.min(window.devicePixelRatio || 1, isPhone() ? 1 : 1.5));
    Object.assign(cv.style, { position: 'fixed', left: '0px', top: '0px', pointerEvents: 'none', zIndex: '0', display: 'none' });
    document.body.appendChild(cv);
    canvas.style.position = 'relative'; canvas.style.zIndex = '1'; // yazılar ve düğmeler 3B görüntünün üstünde
    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#9fd0ff'); scene.fog = new THREE.Fog('#9fd0ff', 30, 160);
    const cam = new THREE.PerspectiveCamera(72, 16 / 9, 0.05, 700);
    const caveHemi = new THREE.HemisphereLight('#ffd7a3', '#24160c', 0.16); scene.add(caveHemi);
    const skyHemi = new THREE.HemisphereLight('#cfe6ff', '#5b4a2e', 0.55); scene.add(skyHemi);
    const sun = new THREE.DirectionalLight('#fff1d6', 1.0); sun.position.set(K3_SX / 2 + 60, K3_TOP + 120, K3_SZ / 2 + 40); sun.target.position.set(K3_SX / 2, K3_TOP, K3_SZ / 2); scene.add(sun); scene.add(sun.target);
    const sunDisc = new THREE.Mesh(new THREE.SphereGeometry(14, 16, 8), new THREE.MeshBasicMaterial({ color: '#fff6dc', fog: false })); sunDisc.position.set(K3_SX / 2 + 300, K3_TOP + 380, K3_SZ / 2 + 200); scene.add(sunDisc);
    const head = new THREE.PointLight('#ffb866', 0.85, 15, 1.6); scene.add(head); // kafa lambası (fener)
    Object.assign(K3, { cv, R, scene, cam, head, sun, skyHemi, caveHemi, sunDisc, chunks: new Map(), dirty: new Set(), lamps: [], float: [], parts: [], dig: null });
    K3.hand = new THREE.Scene(); K3.hand.add(new THREE.HemisphereLight('#ffe2b8', '#3a2414', 0.9)); const hl = new THREE.PointLight('#ffc27a', 1.4, 6); hl.position.set(0.3, 0.4, 0.3); K3.hand.add(hl);
    K3.handCam = new THREE.PerspectiveCamera(60, 16 / 9, 0.01, 10); K3.shovel = k3Shovel(); K3.hand.add(K3.shovel);
    K3.sel = new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.02, 1.02, 1.02)), new THREE.LineBasicMaterial({ color: '#fff2c8', transparent: true, opacity: 0.55 })); K3.sel.visible = false; scene.add(K3.sel);
    K3.pm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.09, 0.09, 0.09), new THREE.MeshStandardMaterial({ roughness: 0.9, emissive: '#2a1a10', emissiveIntensity: 0.6 }), 120); K3.pm.count = 0; K3.pm.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(K3.pm);
    K3.pm.setColorAt(0, new THREE.Color('#fff'));
    k3MakeMaterials();
    k3LoadWorld();
    k3Input();
    K3.ok = true;
  } catch (e) { console.warn('3B dünya açılamadı, 2B dünya kullanılıyor', e); K3.ok = false; }
}
// her sürümün dünya ölçüleri: dünya büyüse de eski kayıt yeni dünyaya taşınır (kazılanlar, lambalar, eşyalar, sandıklar korunur)
const K3_DIMS = { 2: { sx: 48, sz: 48, sy: 100, top: 80 }, 3: { sx: 96, sz: 96, sy: 100, top: 80 } };
function k3Dims() { return { sx: K3_SX, sz: K3_SZ, sy: K3_SY, top: K3_TOP }; }
function k3Migrate(S) {
  const from = S && (S.dims || K3_DIMS[S.v]); if (!from) return null; // tanınmayan çok eski kayıt
  const to = k3Dims();
  if (from.sx === to.sx && from.sz === to.sz && from.sy === to.sy && from.top === to.top) { S.v = K3_VER; S.dims = to; return S; }
  // eski saha yeni sahanın ortasına oturur: maden girişi ve merdiven aynı yere denk gelir
  const ox = (to.sx >> 1) - (from.sx >> 1), oz = (to.sz >> 1) - (from.sz >> 1), oy = to.top - from.top;
  const inside = (x, y, z) => x > 0 && z > 0 && x < to.sx - 1 && z < to.sz - 1 && y > 0 && y < to.sy;
  const remap = i => { const x = i % from.sx, r = Math.floor(i / from.sx), z = r % from.sz, y = Math.floor(r / from.sz), nx = x + ox, ny = y + oy, nz = z + oz; return inside(nx, ny, nz) ? (ny * to.sz + nz) * to.sx + nx : -1; };
  S.dug = [...new Set((S.dug || []).map(remap).filter(i => i >= 0))];
  S.placed = (S.placed || []).map(([i, t]) => [remap(i), t]).filter(p => p[0] >= 0);
  S.lamps = (S.lamps || []).map(([x, y, z]) => [x + ox, y + oy, z + oz]);
  S.opened = (S.opened || []).map(k => { const [x, y, z] = String(k).split(',').map(Number); return `${x + ox},${y + oy},${z + oz}`; });
  for (const o of S.objs || []) {
    o.x += ox; o.y += oy; o.z += oz;
    if (o.k === 'chest' && o.key) { const nk = `k3_${o.x}_${o.y}_${o.z}`; if (game.chests && game.chests[o.key]) { game.chests[nk] = game.chests[o.key]; delete game.chests[o.key]; } o.key = nk; } // sandığın içindekiler de taşınır
  }
  S.tp = null; // ışınlanma taşı, taşınmış nesneler içinden yeniden bulunur
  if (S.pos && S.pos.length === 4) { S.pos[0] += ox; S.pos[1] += oy; S.pos[2] += oz; }
  S.v = K3_VER; S.dims = to; return S;
}
function k3MarkDug(i) { // kazılan blok bir kez kaydedilir
  if (!K3.dugSet) K3.dugSet = new Set(game.k3.dug);
  if (K3.dugSet.has(i)) return; K3.dugSet.add(i); game.k3.dug.push(i);
}
function k3LoadWorld() {
  if (game.k3 && game.k3.v !== K3_VER) { const old = game.k3.v; if (!k3Migrate(game.k3)) game.k3 = null; else setTimeout(() => showMsg(`3B dünyan yeni sürüme taşındı (v${old} → v${K3_VER}): kazdıkların, eşyaların ve sandıkların korundu.`), 1500); }
  if (!game.k3) game.k3 = { v: K3_VER, dims: k3Dims(), seed: 1 + Math.floor(Math.random() * 99999), dug: [], opened: [], lamps: [], best: 0 };
  if (!game.k3.dims) game.k3.dims = k3Dims(); // bundan sonraki büyümelerde taşınabilsin
  const S = game.k3;
  S.dug = [...new Set(S.dug || [])]; K3.dugSet = new Set(S.dug); // aynı blok iki kez yazılmasın
  k3Generate(S.seed);
  for (const i of S.dug) if (i >= 0 && i < K3.V.length && K3.V[i] !== B_ANAKAYA) K3.V[i] = B_HAVA;
  for (const c of K3.chests) if (S.opened.includes(`${c.x},${c.y},${c.z}`)) c.open = true;
  for (const c of K3.chests) { const m = k3ChestModel(); m.position.set(c.x + 0.5, c.y + 0.02, c.z + 0.5); m.rotation.y = c.rot; c.m = m; if (c.open) m.userData.lid.rotation.x = -1.9; K3.scene.add(m); }
  k3Surface(); k3Beams();
  const st = K3.start;
  K3.P = { x: st.x, y: st.y, z: st.z, vy: 0, yaw: st.yaw, pitch: -0.1, ground: false, energy: 100, bob: 0, swing: 0 };
  if (S.pos && S.pos.length === 4 && !k3Collide(S.pos[0], S.pos[1], S.pos[2])) Object.assign(K3.P, { x: S.pos[0], y: S.pos[1], z: S.pos[2], yaw: S.pos[3] });
  if (!S.lamps.length) { const r = K3.room; S.lamps.push([r.x + 0.2, r.y + 2.4, r.z + 0.5], [K3.entry.x + 6.5, K3_TOP - 3.2, K3.entry.z + 1]); } // odada ve merdivende lamba
  for (const l of S.lamps) k3AddLamp(l[0], l[1], l[2], true);
  for (const [i, t] of S.placed || []) if (i >= 0 && i < K3.V.length) K3.V[i] = t; // envanterden koyulan bloklar
  k3LoadObjects(); // merdiven, kamp ateşi, çadır, ekin, ışınlanma taşı
  for (let cy = 0; cy * K3_CS < K3_SY; cy++) for (let cz = 0; cz * K3_CS < K3_SZ; cz++) for (let cx = 0; cx * K3_CS < K3_SX; cx++) K3.dirty.add(`${cx},${cy},${cz}`);
  const sy = Math.floor((K3_TOP - 1) / K3_CS); // önce yüzeyin tamamı (çimende delik görünmesin), sonra yakındakiler
  for (let cz = 0; cz * K3_CS < K3_SZ; cz++) for (let cx = 0; cx * K3_CS < K3_SX; cx++) { K3.dirty.delete(`${cx},${sy},${cz}`); k3BuildChunk(cx, sy, cz); }
  k3BuildDirty(50);
  K3.saveT = 0;
}
function k3AddLamp(x, y, z, silent) {
  const m = k3LampModel(); m.position.set(x, y, z); K3.scene.add(m); K3.lamps.push(m);
  if (K3.lamps.length > (isPhone() ? 4 : 7)) { const o = K3.lamps.shift(); K3.scene.remove(o); if (!silent) game.k3.lamps.shift(); }
  if (!silent) { game.k3.lamps.push([x, y, z]); beep(660, 0.06, 'triangle', 0.05); }
}

// ---------- girdi ----------
function k3Input() {
  const cvs = canvas, locked = () => document.pointerLockElement === cvs;
  addEventListener('mousemove', e => {
    if (!locked() || !K3.on) return;
    const o = game.k3opt || {}, s = 0.0024 * (o.sens || 1), inv = o.invert ? -1 : 1; // ayarlar: hassasiyet, ters fare
    K3.P.yaw -= e.movementX * s; K3.P.pitch = Math.max(-1.45, Math.min(1.45, K3.P.pitch - e.movementY * s * inv));
  });
  addEventListener('pointerdown', e => { // fare kilitliyken tıklama düğmelere gitmez: kazar
    if (!K3.on || e.pointerType === 'touch') return;
    if (locked()) { e.stopImmediatePropagation(); e.preventDefault(); if (e.button === 0) K3.digHeld = true; if (e.button === 2) K3.useTap = true; }
    else if (e.button === 2 && e.target === cvs && !overlay && state === 'playing') { e.stopImmediatePropagation(); e.preventDefault(); K3.useTap = true; } // sağ tık: eşyayı kullan (eski dünyaya gitmesin)
  }, true);
  addEventListener('pointerup', e => { if (e.pointerType !== 'touch') K3.digHeld = false; }, true);
  cvs.addEventListener('pointerdown', e => { // düğmeye basılmadıysa fareyi oyuna kilitle (bilgisayarda)
    if (!K3.on || e.pointerType === 'touch' || overlay || state !== 'playing' || locked()) return;
    if (mouse.down) { mouse.down = false; try { cvs.requestPointerLock(); } catch (err) { /* desteklenmiyor */ } }
  });
  K3.touch = new Map(); K3.joy = { x: 0, y: 0 };
  const hitBtn = (x, y) => buttons.some(b => x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h);
  addEventListener('pointerdown', e => {
    if (!K3.on || e.pointerType !== 'touch' || overlay || state !== 'playing' || e.target !== cvs) return;
    const p = toCanvas(e); if (hitBtn(p.x, p.y)) return; // menü, envanter, telefon düğmeleri oyuna gitsin
    e.stopImmediatePropagation(); e.preventDefault(); try { ensureAudio(); } catch (err) { /* ses yok */ }
    const pad = k3Pads(); let role = 'look';
    if (Math.hypot(p.x - pad.joy.x, p.y - pad.joy.y) < pad.joy.r * 1.5) role = 'joy';
    else if (Math.hypot(p.x - pad.dig.x, p.y - pad.dig.y) < pad.dig.r) { role = 'dig'; K3.digHeld = true; }
    else if (Math.hypot(p.x - pad.jump.x, p.y - pad.jump.y) < pad.jump.r) { role = 'jump'; K3.jumpTap = true; }
    else if (Math.hypot(p.x - pad.lamp.x, p.y - pad.lamp.y) < pad.lamp.r) { role = 'lamp'; K3.lampTap = true; }
    else if (Math.hypot(p.x - pad.use.x, p.y - pad.use.y) < pad.use.r) { role = 'use'; K3.useTap = true; }
    K3.touch.set(e.pointerId, { role, x: p.x, y: p.y });
  }, true);
  addEventListener('pointermove', e => {
    const t = K3.touch.get(e.pointerId); if (!t) return;
    const p = toCanvas(e), pad = k3Pads();
    if (t.role === 'joy') { const dx = p.x - pad.joy.x, dy = p.y - pad.joy.y, l = Math.hypot(dx, dy), m = Math.min(1, l / pad.joy.r); K3.joy = { x: l ? dx / l * m : 0, y: l ? dy / l * m : 0 }; }
    else if (t.role === 'look' || t.role === 'dig') { const o = game.k3opt || {}, s = 0.006 * (o.sens || 1), inv = o.invert ? -1 : 1; K3.P.yaw -= (p.x - t.x) * s; K3.P.pitch = Math.max(-1.45, Math.min(1.45, K3.P.pitch - (p.y - t.y) * s * inv)); }
    t.x = p.x; t.y = p.y;
  }, true);
  const end = e => { const t = K3.touch.get(e.pointerId); if (!t) return; K3.touch.delete(e.pointerId); if (t.role === 'joy') K3.joy = { x: 0, y: 0 }; if (t.role === 'dig') K3.digHeld = false; };
  addEventListener('pointerup', end, true); addEventListener('pointercancel', end, true);
}
function k3Pads() { const y = VIEW_H - 175; return { joy: { x: 120, y, r: 64 }, dig: { x: VIEW_W - 100, y, r: 54 }, jump: { x: VIEW_W - 205, y: y + 40, r: 36 }, lamp: { x: VIEW_W - 60, y: y - 120, r: 30 }, use: { x: VIEW_W - 190, y: y - 70, r: 30 } }; }

// ---------- fizik ----------
const K3_RAD = 0.3, K3_H = 1.7, K3_EYE = 1.58;
function k3Collide(x, y, z) {
  for (let yy = Math.floor(y); yy <= Math.floor(y + K3_H - 0.01); yy++) for (let zz = Math.floor(z - K3_RAD); zz <= Math.floor(z + K3_RAD); zz++) for (let xx = Math.floor(x - K3_RAD); xx <= Math.floor(x + K3_RAD); xx++) if (k3Solid(xx, yy, zz)) return true;
  return false;
}
function k3Move(dx, dz, dt, climb) {
  const P = K3.P;
  for (const [ax, v] of [['x', dx], ['z', dz]]) {
    if (!v) continue;
    const nx = ax === 'x' ? P.x + v : P.x, nz = ax === 'z' ? P.z + v : P.z;
    if (!k3Collide(nx, P.y, nz)) { P.x = nx; P.z = nz; }
    else if ((P.ground || climb !== undefined) && !k3Collide(nx, P.y + 1.02, nz) && !k3Collide(P.x, P.y + 1.02, P.z)) { P.x = nx; P.z = nz; P.y += 1.02; } // tek basamağa kendiliğinden çık
  }
  if (climb !== undefined) P.vy = climb; else if (K3.swim) { P.vy = Math.max(-2.5, P.vy - 6 * dt); } else if (game.elytraOn && !P.ground && P.vy < -3) { P.vy = Math.max(-3.2, P.vy - 6 * dt); const g = 7 * dt; if (!k3Collide(P.x - Math.sin(P.yaw) * g, P.y, P.z)) P.x -= Math.sin(P.yaw) * g; if (!k3Collide(P.x, P.y, P.z - Math.cos(P.yaw) * g)) P.z -= Math.cos(P.yaw) * g; } else { P.vy -= 24 * dt; if (P.vy < -30) P.vy = -30; }
  const ny = P.y + P.vy * dt;
  if (!k3Collide(P.x, ny, P.z)) { P.y = ny; P.ground = false; }
  else {
    if (P.vy < 0) {
      if (P.vy < -13) { const dmg = Math.round((-P.vy - 13) * 4); game.hp = Math.max(0, game.hp - dmg); K3.hurt = 0.6; beep(140, 0.12, 'sawtooth', 0.06, -60); }
      const top = Math.floor(ny) + 1;
      if (top - P.y <= 0.6 && !k3Collide(P.x, top, P.z)) P.y = top;
      P.ground = true;
    }
    P.vy = 0;
  }
}
function k3Ray(max = 4.2) { // bakılan blok (DDA)
  const P = K3.P, ox = P.x, oy = P.y + K3_EYE, oz = P.z;
  const dx = -Math.sin(P.yaw) * Math.cos(P.pitch), dy = Math.sin(P.pitch), dz = -Math.cos(P.yaw) * Math.cos(P.pitch);
  let x = Math.floor(ox), y = Math.floor(oy), z = Math.floor(oz);
  const sx = Math.sign(dx), sy = Math.sign(dy), sz = Math.sign(dz);
  const flat = v => Math.abs(v) < 1e-9; // bu eksende hiç ilerlemiyorsa o eksende adım atılmaz
  const tdx = flat(dx) ? Infinity : Math.abs(1 / dx), tdy = flat(dy) ? Infinity : Math.abs(1 / dy), tdz = flat(dz) ? Infinity : Math.abs(1 / dz);
  let tx = flat(dx) ? Infinity : (sx > 0 ? x + 1 - ox : ox - x) * tdx, ty = flat(dy) ? Infinity : (sy > 0 ? y + 1 - oy : oy - y) * tdy, tz = flat(dz) ? Infinity : (sz > 0 ? z + 1 - oz : oz - z) * tdz;
  let face = null, t = 0;
  while (t <= max) {
    if (x >= 0 && z >= 0 && x < K3_SX && z < K3_SZ && y >= 0 && y < K3_SY && k3Solid(x, y, z)) return { x, y, z, t, face, type: k3Get(x, y, z), dir: [dx, dy, dz], o: [ox, oy, oz] };
    if (tx < ty && tx < tz) { x += sx; t = tx; tx += tdx; face = [-sx, 0, 0]; } else if (ty < tz) { y += sy; t = ty; ty += tdy; face = [0, -sy, 0]; } else { z += sz; t = tz; tz += tdz; face = [0, 0, -sz]; }
  }
  return { miss: true, dir: [dx, dy, dz], o: [ox, oy, oz] };
}
function k3ChestHit(ray) {
  let best = null;
  for (const c of K3.chests) {
    if (c.open) continue;
    const cx = c.x + 0.5, cy = c.y + 0.3, cz = c.z + 0.5, [ox, oy, oz] = ray.o, [dx, dy, dz] = ray.dir;
    const t = (cx - ox) * dx + (cy - oy) * dy + (cz - oz) * dz; if (t < 0 || t > 3.6) continue;
    const px = ox + dx * t - cx, py = oy + dy * t - cy, pz = oz + dz * t - cz;
    if (px * px + py * py + pz * pz < 0.36 && (ray.miss || t < ray.t + 0.3) && (!best || t < best.t)) best = { c, t };
  }
  return best;
}

// ---------- oyunun envanteri: kırılan blok oyunun kendi kodundan geçer ----------
function k3ItemName(k) { if (ITEM_NAMES[k]) return ITEM_NAMES[k]; const o = Object.values(ORES).find(o => o.key === k); return o ? o.name : k; }
function k3ItemColor(k) { const o = Object.values(ORES).find(o => o.key === k); return o ? o.color : '#ffe082'; }
function k3WithInvDiff(fn) { // ne kazandığını ekranda göster (+1 Altın, +1 Tohum...)
  const before = Object.assign({}, game.inv);
  try { fn(); } catch (e) { console.warn(e); }
  for (const k in game.inv) { const d = (game.inv[k] || 0) - (before[k] || 0); if (d > 0 && typeof game.inv[k] === 'number') K3.float.push({ text: `+${d} ${k3ItemName(k)}`, t: 1.6, col: k3ItemColor(k) }); }
}
function k3Give(t2name) {
  const t2 = T[t2name]; if (t2 === undefined) return;
  k3WithInvDiff(() => {
    if (world && world[0] === T.AIR && dim === 'over') breakTile(0, 0, t2); // oyunun aynı kodu: eşya, XP, şans, ilk elmas fotoğrafı...
    else { const o = ORES[t2]; if (o) game.inv[o.key] = (game.inv[o.key] || 0) + 1; }
  });
}

// ---------- güncelleme ----------
function tool0() { return HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : 'pick'; }
function k3Update(dt) {
  K3.on = true;
  const P = K3.P;
  const k3x = typeof K3X !== 'undefined' ? K3X : null, mounted = !!(k3x && k3x.mount);
  if (k3x && k3x.radar) { if (pressed.has('Escape') || pressed.has('KeyR')) { k3x.radar = false; } return; } // F-16 radarı açıkken uçak bekler
  if (typeof K3B !== 'undefined' && K3B.menu) { if (pressed.has('Escape') || pressed.has('KeyB')) K3B.menu = false; return; } // yapı menüsü açıkken oyun bekler
  if ((pressed.has('Escape') && !K3.bigMap) || pressed.has('KeyP')) { if (document.pointerLockElement) document.exitPointerLock(); state = 'paused'; k3Save(); save(); return; }
  if (pressed.has('Tab')) { toggleHud(); if (document.pointerLockElement) document.exitPointerLock(); }
  const open = fn => { if (document.pointerLockElement) document.exitPointerLock(); fn(); };
  // oyunun ortak tuşları (eski dünyadaki gibi)
  if (pressed.has('KeyK')) return open(() => toggleOverlay('market'));
  if (pressed.has('KeyC')) return open(() => toggleOverlay('bag'));
  if (pressed.has('Keyİ')) return open(openPhone);
  if (pressed.has('KeyM')) { K3.bigMap = !K3.bigMap; K3.mapFind = false; message.t = 0; if (document.pointerLockElement) document.exitPointerLock(); beep(600, 0.05, 'triangle', 0.04); }
  if (K3.bigMap) { if (pressed.has('Escape')) K3.bigMap = false; return; } // büyük harita açıkken yürünmez
  if (K3.dest) { const D = K3.dest; if (Math.hypot(P.x - D.x, P.z - D.z) < 2.5 && Math.abs(P.y - D.y) < 2.5) { showMsg(`📍 ${D.name}: geldin!`); happySound(); K3.dest = null; } }
  if (pressed.has('KeyJ')) return open(() => toggleOverlay('achievements'));
  if (pressed.has('KeyX')) return open(() => toggleOverlay('skills'));
  if (pressed.has('KeyY')) return open(() => toggleOverlay('pets'));
  if (pressed.has('KeyR')) { if (mounted && k3x.mount.type === 'f16') k3xRadarToggle(); else return open(() => toggleOverlay('album')); } // F-16'da R: radar (eski oyundaki gibi), yoksa albüm
  if (pressed.has('KeyZ')) return open(() => toggleOverlay('wheel'));
  if (pressed.has('KeyI')) return open(() => toggleOverlay('league'));
  if (pressed.has('KeyÜ')) return open(() => openWorldMap());
  if (pressed.has('KeyO')) useOxygenTank(false);
  if (pressed.has('KeyÇ') && !(HOTBAR[hotbarSel] && HOTBAR[hotbarSel].id === 'robotArm')) return open(toggleNews); // Ç: gazete (robot kol seçiliyse blok kaldırır)
  if (pressed.has('KeyV') && !mounted) toggleElytra(); // elitra: düşerken süzülürsün
  if (pressed.has('KeyF') && !mounted) K3.attackTap = true; // F: vur
  if (pressed.has('KeyT')) return open(() => toggleOverlay('tablet'));
  if (pressed.has('KeyÖ')) toggleMusic();
  if (pressed.has('KeyG')) sellAll(); // her yerde sat (eskisi gibi)
  if (pressed.has('KeyH')) { try { drinkPotion(); } catch (e) { /* iksir yok */ } }
  if (pressed.has('KeyĞ')) { if (mounted) showMsg('Önce araçtan in (E).'); else k3Teleport(); } // ışınlanma taşına git
  if (pressed.has('KeyQ') && !mounted) { const i = HOTBAR.findIndex(h => h.id === 'ladder'); if (i >= 0) { hotbarSel = i; showMsg('Merdiven seçildi: duvara bakıp sağ tık / E.'); } }
  for (let n = 1; n <= HOTBAR_SIZE; n++) if (digitPressed(n)) hotbarSel = n - 1; // envanter: 1-9
  // yürü
  const k = keys, run = k.has('ShiftLeft') || k.has('ShiftRight');
  let fw = (k.has('KeyW') || k.has('ArrowUp') ? 1 : 0) - (k.has('KeyS') || k.has('ArrowDown') ? 1 : 0), st = (k.has('KeyD') || k.has('ArrowRight') ? 1 : 0) - (k.has('KeyA') || k.has('ArrowLeft') ? 1 : 0);
  if (K3.joy.x || K3.joy.y) { fw = -K3.joy.y; st = K3.joy.x; }
  const len = Math.hypot(fw, st); if (len > 1) { fw /= len; st /= len; }
  const sp = (run ? 6.2 : 4.1) * dt, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw);
  K3.swim = k3InWater(); // gölde yüz
  if ((k.has('Space') || K3.jumpTap) && (P.ground || K3.swim)) { P.vy = K3.swim ? 3.2 : 7.6; P.ground = false; }
  K3.jumpTap = false;
  if (typeof k3xMountMove === 'function' && k3xMountMove(dt, k, fw, st, run)) { /* araçla gidiliyor */ } else {
  let climb; if (k3OnLadder()) { const up = k.has('KeyW') || k.has('ArrowUp') || k.has('Space') || K3.joy.y < -0.3, dn = k.has('KeyS') || k.has('ArrowDown') || K3.joy.y > 0.3; climb = up ? 3.6 : dn ? -3.6 : 0; } // merdivende tırman
  const ws = K3.swim ? 0.6 : 1;
  k3Move((-sy * fw + cy * st) * sp * ws, (-cy * fw - sy * st) * sp * ws, dt, climb);
  }
  if (P.y < -3) k3Respawn('Ana kayanın altına düştün!');
  P.bob += len && P.ground ? dt * (run ? 12 : 8.5) : 0;
  const nearShop = K3.shop && Math.hypot(P.x - K3.shop.x, P.z - K3.shop.z) < 3.2 && Math.abs(P.y - K3_TOP) < 1.5; // tezgâhın yanında
  K3.nearShop = nearShop;
  // kaz / sandık aç / sat / lamba as
  const ray = k3Ray(), ch = k3ChestHit(ray);
  K3.target = ray.miss ? null : ray; K3.chestT = ch;
  const use = pressed.has('KeyE') || K3.useTap;
  if (K3.attackTap) { K3.attackTap = false; if (typeof k3xAttack === 'function' && !k3xAttack(tool0(), ray) && message.t <= 0) showMsg('Vuracak bir şey yok.'); } // F tuşu
  const tool = HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : 'pick', digTool = tool === 'pick' || tool === 'axe' || tool === 'brush';
  const wantDig = K3.digHeld || (mouse.down && !overlay);
  const digging = wantDig && digTool && P.energy > 0 && !ray.miss && !ch && k3CanDig(ray, tool);
  if (use && nearShop && !ch && !(typeof K3B !== 'undefined' && K3B.sel)) sellAll(); /* yapı modunda satış yok */
  else if (ch && (wantDig || use)) { k3OpenChest(ch.c); K3.digHeld = false; mouse.down = false; }
  else if (wantDig && typeof k3xAttack === 'function' && k3xAttack(tool, ray)) { K3.dig = null; } // yaratığa vur / ok at / lazer
  else if (use) k3UseItem(ray); // sağ tık / E: seçili eşyayı kullan ya da koy (eski oyundaki gibi)
  else if (wantDig && !digTool) { if (message.t <= 0) showMsg(`Elinde ${HOTBAR[hotbarSel].name} var. Kazmak için 1'e bas (Kazma). Bu eşyayı kullanmak: sağ tık / E.`); K3.digHeld = false; mouse.down = false; }
  else if (digging) {
    const key = `${ray.x},${ray.y},${ray.z}`, I = K3_INFO[ray.type] || { sert: 1 };
    if (!K3.dig || K3.dig.key !== key) K3.dig = { key, p: 0, tick: 0 };
    let power = 1; try { power = 0.8 + (curPick().power || 1) * 0.35; } catch (e) { /* varsayılan */ } if (tool === 'axe') power *= 0.6; // baltayla yavaş
    K3.dig.p += dt * power / I.sert * (P.energy > 5 ? 1 : 0.4);
    K3.dig.tick -= dt; if (K3.dig.tick <= 0) { K3.dig.tick = 0.22; const soft = ray.type === B_TOPRAK || ray.type === B_KIL || ray.type === B_CIMEN || ray.type === B_CAKIL; beep(soft ? 110 + Math.random() * 30 : 260 + Math.random() * 80, 0.045, soft ? 'triangle' : 'square', 0.035); k3Burst(ray, 3); }
    P.energy = Math.max(0, P.energy - dt * 6);
    if (K3.dig.p >= 1) k3Break(ray);
  } else { K3.dig = null; P.energy = Math.min(100, P.energy + dt * 12); }
  P.swing = digging && !ray.miss ? P.swing + dt * 9 : Math.max(0, P.swing - dt * 4) % (Math.PI * 2);
  if (mounted && (pressed.has('KeyL') || K3.lampTap)) { /* araçtayken lamba asılmaz */ }
  else if ((pressed.has('KeyL') || K3.lampTap) && !ray.miss && ray.face) { const f = ray.face; k3AddLamp(ray.x + 0.5 + f[0] * 0.75, ray.y + 0.5 + f[1] * 0.75 + (f[1] ? 0 : 0.3), ray.z + 0.5 + f[2] * 0.75); }
  else if (pressed.has('KeyL') || K3.lampTap) showMsg('💡 Lambayı asmak için bir duvara bak.');
  K3.lampTap = false; K3.useTap = false;
  // can: yüzeyde dolar (eskisi gibi), yeraltında yavaş
  const depth = Math.max(0, Math.round(K3_TOP - P.y));
  if (game.hp <= 0) k3Respawn('Bayıldın! Yüzeyde, madenin girişinde uyandın.');
  else if (typeof maxHp === 'function' && (depth > 0 || game.food > 0)) game.hp = Math.min(maxHp(), game.hp + dt * (depth <= 0 ? 8 : 1));
  if (depth > (game.k3.best || 0)) { if (Math.floor(depth / 10) > Math.floor((game.k3.best || 0) / 10) && depth >= 10) showMsg(`⬇ Yeni derinlik rekoru: ${depth} m!`); game.k3.best = depth; }
  if (typeof game.maxDepth === 'number' && depth > game.maxDepth) game.maxDepth = depth;
  for (const p of K3.parts) { p.vy -= 14 * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; p.t -= dt; }
  K3.parts = K3.parts.filter(p => p.t > 0);
  for (const f of K3.float) f.t -= dt; K3.float = K3.float.filter(f => f.t > 0);
  if (K3.hurt > 0) K3.hurt -= dt;
  k3ItemsTick(dt); // TNT, kamp ateşi, ekinler
  for (const c of K3.chests) if (c.anim !== undefined && c.anim < 1) { c.anim = Math.min(1, c.anim + dt * 2.2); c.m.userData.lid.rotation.x = -1.9 * c.anim; }
  // oyunun genel sistemleri (saat, faturalar, fiyatlar, yazılar...) işlemeye devam eder
  for (const fn of ['updateBills', 'updateTown', 'updateDay', 'updatePrices', 'updateFloat', 'updateSeason']) { try { if (typeof window[fn] === 'function') window[fn](dt); } catch (e) { /* bu sistem 3B dünyada çalışmıyor */ } }
  K3.saveT += dt; if (K3.saveT > 20) { K3.saveT = 0; k3Save(); save(); }
  for (const f of K3H.update) { try { f(dt); } catch (e) { console.warn(e); } }
  k3BuildDirty(5);
}
function k3Burst(ray, n, color) {
  const I = K3_INFO[ray.type] || {}, col = color || (ray.type === B_TOPRAK ? '#b07a52' : ray.type === B_KIL ? '#c07650' : ray.type === B_CIMEN ? (Math.random() < 0.5 ? '#6fbf3f' : '#b07a52') : I.gem && Math.random() < 0.5 ? I.gem : '#b8b2aa');
  const hx = ray.o[0] + ray.dir[0] * ray.t, hy = ray.o[1] + ray.dir[1] * ray.t, hz = ray.o[2] + ray.dir[2] * ray.t;
  for (let i = 0; i < n; i++) K3.parts.push({ x: hx, y: hy, z: hz, vx: (Math.random() - 0.5) * 3 - ray.dir[0] * 1.5, vy: Math.random() * 3, vz: (Math.random() - 0.5) * 3 - ray.dir[2] * 1.5, t: 0.6 + Math.random() * 0.5, col });
}
function k3Break(ray) {
  const i = k3Idx(ray.x, ray.y, ray.z), t = ray.type, I = K3_INFO[t];
  if (!I || I.sert === Infinity || k3Edge(ray.x, ray.z)) { showMsg(k3Edge(ray.x, ray.z) ? 'Maden sahasının sınırı: buradan öteye kazılmaz.' : 'Ana kaya kırılmaz.'); K3.dig = null; return; }
  K3.V[i] = B_HAVA; k3MarkDug(i); K3.dig = null; game.k3.placed = (game.k3.placed || []).filter(p => p[0] !== i);
  if (t === B_TNT) K3.tnts = K3.tnts.filter(q => !(q.x === ray.x && q.y === ray.y && q.z === ray.z)); // yanan TNT'yi sök
  k3Dirty(ray.x, ray.y, ray.z); k3BuildDirty(4);
  k3Burst(ray, 14);
  if (I.t2) k3Give(I.t2); // oyunun envanterine
}
function k3OpenChest(c) {
  c.open = true; c.anim = 0; game.k3.opened.push(`${c.x},${c.y},${c.z}`);
  k3WithInvDiff(() => lootChest(0, 0)); // oyunun kendi sandık ödülü
  if (c.first) showMsg('🎁 İlk sandığını açtın! Mağaralarda daha çok sandık var.');
  for (let i = 0; i < 24; i++) K3.parts.push({ x: c.x + 0.5, y: c.y + 0.6, z: c.z + 0.5, vx: (Math.random() - 0.5) * 3, vy: 2 + Math.random() * 3, vz: (Math.random() - 0.5) * 3, t: 1 + Math.random() * 0.6, col: '#ffcc33' });
  k3Save(); save();
}
function k3ToSurface() { const st = K3.start; Object.assign(K3.P, { x: st.x, y: st.y, z: st.z, vy: 0, yaw: st.yaw }); }
function k3Respawn(msg) {
  k3ToSurface(); if (typeof maxHp === 'function') game.hp = maxHp(); K3.P.energy = 100; showMsg(msg); beep(220, 0.2, 'sine', 0.05, -80);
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
  if (!G.watch) { G.watch = true; const w = () => { if (performance.now() - G.last > 150 && G.cv.style.display !== 'none') { G.cv.style.display = 'none'; G.on = false; if (document.pointerLockElement) document.exitPointerLock(); } requestAnimationFrame(w); }; requestAnimationFrame(w); }
  // gökyüzü ↔ yeraltı: derine indikçe gün ışığı söner, sis kararır; gece gökyüzü de kararır (oyunun saati)
  const depth = K3_TOP - P.y, sf = Math.max(0, Math.min(1, 1 - (depth - 1) / 6)); // 1: yüzeyde
  let nf = 0; try { nf = typeof nightFactor === 'function' ? nightFactor() : 0; } catch (e) { /* gündüz say */ }
  const sky = new THREE.Color('#9fd0ff').lerp(new THREE.Color('#0b1630'), nf * 0.9), cave = new THREE.Color('#140c07');
  const bg = cave.clone().lerp(sky, sf); G.scene.background.copy(bg); G.scene.fog.color.copy(bg);
  G.scene.fog.near = 2.5 + sf * 40; G.scene.fog.far = 22 + sf * 170;
  G.sun.intensity = sf * (1 - nf) * 1.0; G.skyHemi.intensity = sf * (0.55 - nf * 0.4); G.sunDisc.visible = sf > 0.05 && nf < 0.6;
  G.head.intensity = (0.85 + Math.sin(performance.now() / 90) * 0.025) * Math.max(1 - sf * (1 - nf), 0.15);
  const calm = game.k3opt && game.k3opt.bob === false; // ayar: kamera sallanması kapalı (mide bulantısı önleyici)
  const bob = calm ? 0 : Math.sin(P.bob) * 0.045, eyeY = P.y + K3_EYE + bob;
  const fov = K3.zoom ? 22 : 72; if (G.cam.fov !== fov) { G.cam.fov = fov; G.cam.updateProjectionMatrix(); }
  const sk = K3.shake > 0 && !calm ? K3.shake * 0.25 : 0;
  G.cam.position.set(P.x + (Math.random() - 0.5) * sk, eyeY + (Math.random() - 0.5) * sk, P.z + (Math.random() - 0.5) * sk); G.cam.rotation.order = 'YXZ'; G.cam.rotation.set(P.pitch, P.yaw, 0);
  G.head.position.set(P.x - Math.sin(P.yaw) * 0.4, eyeY + 0.25, P.z - Math.cos(P.yaw) * 0.4);
  const T = G.target;
  if (T && !G.chestT) { G.sel.visible = true; G.sel.position.set(T.x + 0.5, T.y + 0.5, T.z + 0.5); const p = G.dig && G.dig.key === `${T.x},${T.y},${T.z}` ? G.dig.p : 0; G.sel.material.color.setRGB(1, 0.95 - p * 0.6, 0.8 - p * 0.7); G.sel.material.opacity = 0.35 + p * 0.5; }
  else G.sel.visible = false;
  const m = new THREE.Matrix4(), q = new THREE.Quaternion(), s = new THREE.Vector3(1, 1, 1), v = new THREE.Vector3(), col = new THREE.Color();
  G.pm.count = Math.min(G.parts.length, 120);
  for (let i = 0; i < G.pm.count; i++) { const p = G.parts[i]; m.compose(v.set(p.x, p.y, p.z), q, s.setScalar(Math.min(1, p.t * 2))); G.pm.setMatrixAt(i, m); G.pm.setColorAt(i, col.set(p.col)); }
  G.pm.instanceMatrix.needsUpdate = true; if (G.pm.instanceColor) G.pm.instanceColor.needsUpdate = true;
  const sw = Math.sin(P.swing) * 0.5;
  const hb = calm ? 0 : P.bob; // sallanma kapalıysa elindeki de sallanmaz
  G.shovel.position.set(0.55 + Math.cos(hb) * 0.015, -0.95 + Math.abs(Math.sin(hb)) * 0.02 + sw * 0.1, -0.9 - sw * 0.15);
  G.shovel.rotation.set(-0.72 + sw * 0.6, -0.55, 0.42);
  for (const f of K3H.render) { try { f(G); } catch (e) { console.warn(e); } } // eklentiler: eldeki eşya, araçlar, yaratıklar
  G.R.clear(); G.R.render(G.scene, G.cam); G.R.clearDepth(); G.R.render(G.hand, G.handCam);
}
function k3Hud() {
  const P = K3.P, depth = Math.max(0, Math.round(K3_TOP - P.y)), phone = isPhone(), locked = document.pointerLockElement === canvas;
  if (K3.hurt > 0) { const g = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.3, VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.8); g.addColorStop(0, 'rgba(255,0,0,0)'); g.addColorStop(1, `rgba(200,0,0,${K3.hurt * 0.7})`); ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW_W, VIEW_H); }
  if (K3.flash > 0) { ctx.fillStyle = `rgba(255,240,200,${K3.flash * 2.4})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); } // patlama parlaması
  const bar = (y, v, c1, ic) => { ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(14, y, 190, 20, 10); ctx.fill(); ctx.fillStyle = c1; roundRect(36, y + 5, 160 * Math.max(0, Math.min(1, v)), 10, 5); ctx.fill(); text(ic, 18, y + 15, '13px system-ui, sans-serif', '#fff'); };
  const mh = typeof maxHp === 'function' ? maxHp() : 100;
  bar(14, game.hp / mh, '#e53935', '❤'); bar(40, P.energy / 100, '#29b6f6', '⚡');
  const ms = `💰 ${Math.floor(game.money).toLocaleString('tr-TR')} TL`;
  ctx.font = 'bold 15px system-ui, sans-serif'; const mw = ctx.measureText(ms).width + 24;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(VIEW_W / 2 - mw - 6, 12, mw, 30, 15); ctx.fill(); text(ms, VIEW_W / 2 - mw / 2 - 6, 32, 'bold 15px system-ui, sans-serif', '#ffe082', 'center');
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(VIEW_W / 2 + 6, 12, 104, 30, 15); ctx.fill(); text(depth ? `⬇ ${depth} m` : '☀ Yüzey', VIEW_W / 2 + 58, 32, 'bold 15px system-ui, sans-serif', '#fff', 'center');
  ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(VIEW_W / 2 - 7, VIEW_H / 2); ctx.lineTo(VIEW_W / 2 + 7, VIEW_H / 2); ctx.moveTo(VIEW_W / 2, VIEW_H / 2 - 7); ctx.lineTo(VIEW_W / 2, VIEW_H / 2 + 7); ctx.stroke();
  const T = K3.target, C = K3.chestT;
  const label = C ? `🎁 Hazine sandığı · ${phone ? 'KAZ' : 'tıkla / E'} ile aç` : K3.nearShop ? '💰 MADEN ALIRIM · E ile madenlerini sat' : T && K3_INFO[T.type] ? K3_INFO[T.type].ad + (K3_INFO[T.type].gem ? ' ✨' : '') : '';
  if (label) text(label, VIEW_W / 2, VIEW_H / 2 + 34, 'bold 14px system-ui, sans-serif', C || K3.nearShop ? '#ffd54f' : '#fff', 'center');
  if (K3.dig && K3.dig.p > 0) { ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillRect(VIEW_W / 2 - 40, VIEW_H / 2 + 44, 80, 6); ctx.fillStyle = '#ffd54f'; ctx.fillRect(VIEW_W / 2 - 40, VIEW_H / 2 + 44, 80 * Math.min(1, K3.dig.p), 6); }
  K3.float.forEach((f, i) => { ctx.globalAlpha = Math.min(1, f.t * 1.5); text(f.text, VIEW_W / 2, VIEW_H / 2 - 40 - i * 22 - (1.6 - f.t) * 18, 'bold 18px system-ui, sans-serif', f.col, 'center'); ctx.globalAlpha = 1; });
  uiButton(VIEW_W - 130, 10, 120, 34, hudOpen ? '✕ MENÜYÜ KAPAT' : '☰ MENÜ (Tab)', () => { toggleHud(); if (document.pointerLockElement) document.exitPointerLock(); }, { bg: hudOpen ? '#37474f' : 'rgba(0,0,0,0.6)', border: '#ffd54f', font: 'bold 12px system-ui, sans-serif' });
  if (!hudOpen) {
    let by = 50; const btn = (l, fn, border) => { uiButton(VIEW_W - 130, by, 120, 30, l, fn, { bg: 'rgba(0,0,0,0.6)', border, font: 'bold 12px system-ui, sans-serif' }); by += 36; };
    btn('📱 TELEFON', openPhone, '#ce93d8');
    btn('💰 SAT (G)', sellAll, '#ffd54f');
    if (depth > 2) btn('⬆ YÜZEYE ÇIK', () => { k3ToSurface(); beep(520, 0.1, 'triangle', 0.05); }, '#81d4fa');
    btn('🏙 ŞEHRE GİT', () => { try { enterCity(); } catch (e) { showMsg('Şehir şu an açılamadı.'); } }, '#81c784');
  } else { try { drawHudMenu(game.billDue > 0); } catch (e) { /* menü çizilemedi */ } }
  for (const f of (K3H.hud || [])) { try { f(); } catch (e) { console.warn(e); } } // eklentilerin ekran yazıları (araç, yağmur, olta...)
  try { drawHotbar(false); } catch (e) { /* envanter çizilemedi */ } // envanter (oyunun aynısı)
  if (typeof K3X !== 'undefined' && K3X.radar && typeof k3xRadarDraw === 'function') { k3xRadarDraw(); return; } // F-16 radarı tüm ekranı kaplar
  if (typeof K3B !== 'undefined' && K3B.menu && typeof k3bMenuDraw === 'function') { k3bMenuDraw(); return; } // yapı menüsü
  k3MiniMap(); k3DestHud();
  if (K3.bigMap) { k3BigMap(); return; }
  if (phone) {
    const pad = k3Pads(), circ = (p, l, a) => { ctx.fillStyle = `rgba(0,0,0,${a})`; ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill(); ctx.strokeStyle = 'rgba(255,255,255,0.5)'; ctx.lineWidth = 2; ctx.stroke(); text(l, p.x, p.y + 7, `bold ${Math.round(p.r * 0.55)}px system-ui, sans-serif`, '#fff', 'center'); };
    circ(pad.joy, '', 0.3); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.beginPath(); ctx.arc(pad.joy.x + K3.joy.x * pad.joy.r, pad.joy.y + K3.joy.y * pad.joy.r, 26, 0, 7); ctx.fill();
    circ(pad.dig, '⛏', K3.digHeld ? 0.6 : 0.38); circ(pad.jump, '⤒', 0.38); circ(pad.lamp, '💡', 0.38); circ(pad.use, 'E', 0.38);
  } else if (!locked && !overlay) {
    ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(VIEW_W / 2 - 260, VIEW_H - 118, 520, 46, 10); ctx.fill();
    text('🖱 Oynamak için ekrana tıkla', VIEW_W / 2, VIEW_H - 98, 'bold 15px system-ui, sans-serif', '#ffe082', 'center');
    text('WASD yürü · Fare bak · Sol tık kaz · Boşluk zıpla · Sağ tık/E eşyayı kullan · 1-9 envanter · M harita · L lamba · G sat · ESC', VIEW_W / 2, VIEW_H - 80, '12px system-ui, sans-serif', '#fff', 'center');
  }
}

// ---------- harita (şehirdeki gibi): mini harita, büyük harita, YER ARA ----------
function k3MapCanvas() { // bulunduğun katın kuşbakışı görüntüsü (1 piksel = 1 blok)
  const P = K3.P, ly = Math.floor(P.y + 0.1), surf = ly >= K3_TOP, now = performance.now();
  if (K3.mapCv && K3.mapLy === ly && now - K3.mapT < 400) return K3.mapCv;
  const cv = K3.mapCv || (K3.mapCv = document.createElement('canvas')); cv.width = K3_SX; cv.height = K3_SZ;
  const g = cv.getContext('2d'), id = g.createImageData(K3_SX, K3_SZ), d = id.data;
  for (let z = 0; z < K3_SZ; z++) for (let x = 0; x < K3_SX; x++) {
    let c;
    if (surf) { const t = k3Get(x, K3_TOP - 1, z); c = k3Edge(x, z) ? [122, 92, 62] : t === B_HAVA ? [58, 38, 24] : [78, 142, 62]; } // yüzey: çimen, kazılan çukurlar
    else {
      const a = k3Get(x, ly, z), b = k3Get(x, ly + 1, z);
      if (a === B_HAVA || b === B_HAVA) c = [214, 198, 170]; // tünel / mağara
      else c = a === B_ANAKAYA ? [38, 34, 32] : a === B_TOPRAK || a === B_KIL || a === B_CIMEN ? [104, 68, 44] : [88, 86, 84];
    }
    const i = (z * K3_SX + x) * 4; d[i] = c[0]; d[i + 1] = c[1]; d[i + 2] = c[2]; d[i + 3] = 255;
  }
  g.putImageData(id, 0, 0); K3.mapLy = ly; K3.mapT = now;
  return cv;
}
function k3DrawMap(x, y, w, h, cells, follow) {
  const P = K3.P, cv = k3MapCanvas(), s = w / cells, surf = Math.floor(P.y + 0.1) >= K3_TOP;
  const cx = follow ? P.x : K3_SX / 2, cz = follow ? P.z : K3_SZ / 2, ox = x + w / 2 - cx * s, oy = y + h / 2 - cz * s;
  const at = (wx, wz) => [ox + wx * s, oy + wz * s];
  ctx.save(); roundRect(x, y, w, h, 16); ctx.fillStyle = surf ? '#3e7a34' : '#1c120b'; ctx.fill(); ctx.clip();
  ctx.imageSmoothingEnabled = false; ctx.drawImage(cv, ox, oy, K3_SX * s, K3_SZ * s); ctx.imageSmoothingEnabled = true;
  const dot = (wx, wz, r, col, edge) => { const [px, py] = at(wx, wz); ctx.fillStyle = col; ctx.beginPath(); ctx.arc(px, py, r, 0, 7); ctx.fill(); if (edge) { ctx.strokeStyle = edge; ctx.lineWidth = 1.5; ctx.stroke(); } };
  const box = (wx, wz, ww, hh, col) => { const [px, py] = at(wx, wz); ctx.fillStyle = col; ctx.fillRect(px, py, ww * s, hh * s); };
  if (surf) { box(K3.entry.x, K3.entry.z, 1, 2, '#5d3a1a'); box(K3.shop.x - 1.3, K3.shop.z - 0.55, 2.6, 1.1, '#e53935'); } // maden girişi, MADEN ALIRIM
  for (const L of K3.lamps) if (Math.abs(L.position.y - P.y) < 4) dot(L.position.x, L.position.z, Math.max(2, s * 0.35), '#ffe082');
  for (const c of K3.chests) if (!c.open && Math.abs(c.y - P.y) < 3 && Math.hypot(c.x - P.x, c.z - P.z) < 14) dot(c.x + 0.5, c.z + 0.5, Math.max(2.5, s * 0.45), '#ffca28', '#5d3a1a'); // yakındaki sandıklar
  if (K3.dest) { const [px, py] = at(K3.dest.x, K3.dest.z); ctx.fillStyle = '#29b6f6'; ctx.beginPath(); ctx.arc(px, py - 7, 5, Math.PI, 0); ctx.lineTo(px, py); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.5; ctx.stroke(); }
  { const [px, py] = at(P.x, P.z), r = Math.max(7, Math.min(12, s * 1.6)); ctx.save(); ctx.translate(px, py); ctx.rotate(-P.yaw); // sen: baktığın yöne dönen ok
    ctx.fillStyle = '#e53935'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0, -r); ctx.lineTo(r * 0.7, r * 0.75); ctx.lineTo(0, r * 0.35); ctx.lineTo(-r * 0.7, r * 0.75); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore(); }
  ctx.restore();
  ctx.strokeStyle = '#ffd54f'; ctx.lineWidth = 3; roundRect(x, y, w, h, 16); ctx.stroke();
  text('K', x + w / 2, y + 16, 'bold 13px system-ui, sans-serif', '#fff', 'center');
  text(surf ? 'Yüzey' : `${Math.max(0, Math.round(K3_TOP - P.y))} m kat`, x + w - 10, y + h - 8, 'bold 11px system-ui, sans-serif', 'rgba(255,255,255,0.85)', 'right');
}
function k3MiniMap() {
  if (isPhone() && K3.bigMap) return;
  const x = 14, y = 68, w = isPhone() ? 150 : 170;
  k3DrawMap(x, y, w, w, K3_SX + 2, false); // harita sabit: bütün maden sahası, sadece senin okun hareket eder
  uiButton(x, y + w + 8, w / 2 - 3, 32, '🔍 YER ARA', () => { K3.bigMap = true; K3.mapFind = true; message.t = 0; if (document.pointerLockElement) document.exitPointerLock(); }, { bg: 'rgba(0,0,0,0.65)', border: '#4fc3f7', font: 'bold 12px system-ui, sans-serif' });
  uiButton(x + w / 2 + 3, y + w + 8, w / 2 - 3, 32, '⤢ BÜYÜK (M)', () => { K3.bigMap = true; K3.mapFind = false; message.t = 0; if (document.pointerLockElement) document.exitPointerLock(); }, { bg: 'rgba(0,0,0,0.65)', border: '#4fc3f7', font: 'bold 12px system-ui, sans-serif' });
}
function k3Places() { // YER ARA listesi
  const P = K3.P, r = K3.room, list = [
    { name: '⛏ Maden girişi', x: K3.entry.x - 1, y: K3_TOP, z: K3.entry.z + 1 },
    { name: '💰 MADEN ALIRIM tezgâhı', x: K3.shop.x, y: K3_TOP, z: K3.shop.z + 1.4 },
    { name: '🏠 Maden odası (12 m)', x: r.x, y: r.y, z: r.z },
  ];
  let best = null; for (const c of K3.chests) { if (c.open) continue; const d = Math.hypot(c.x - P.x, c.y - P.y, c.z - P.z); if (!best || d < best.d) best = { d, c }; }
  if (best) list.push({ name: `🎁 En yakın sandık (${best.c.d} m derinde)`, x: best.c.x + 0.5, y: best.c.y, z: best.c.z + 0.5 });
  if (K3.lamps.length) { const L = K3.lamps[K3.lamps.length - 1].position; list.push({ name: '💡 Son astığın lamba', x: L.x, y: Math.floor(L.y) - 1, z: L.z }); }
  return list;
}
function k3BigMap() {
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const S = Math.min(VIEW_H - 90, 420), x = 30, y = (VIEW_H - S) / 2;
  k3DrawMap(x, y, S, S, K3_SX + 4, false);
  const lx = x + S + 30, lw = VIEW_W - lx - 30;
  text(K3.mapFind ? '🔍 NEREYE GİTMEK İSTİYORSUN?' : 'MADEN SAHASI HARİTASI', lx, y + 22, 'bold 18px system-ui, sans-serif', '#ffe082');
  text('Seçtiğin yere ekranın üstündeki mavi ok götürür.', lx, y + 46, '13px system-ui, sans-serif', '#cfd8dc');
  k3Places().forEach((p, i) => uiButton(lx, y + 62 + i * 44, lw, 36, p.name, () => { K3.dest = p; K3.bigMap = false; showMsg(`📍 Hedef: ${p.name.replace(/^\S+\s/, '')}. Mavi oku takip et.`); beep(880, 0.06, 'triangle', 0.05); }, { bg: '#263238', border: '#4fc3f7', font: 'bold 14px system-ui, sans-serif' }));
  if (K3.dest) uiButton(lx, y + 62 + k3Places().length * 44, lw, 32, '✕ Hedefi kaldır', () => { K3.dest = null; }, { bg: '#4e342e', font: 'bold 13px system-ui, sans-serif' });
  const lg = [['#4e8e3e', 'Çimen (yüzey)'], ['#d6c6aa', 'Tünel / mağara'], ['#68442c', 'Toprak'], ['#585654', 'Kaya'], ['#ffca28', 'Sandık'], ['#ffe082', 'Lamba']];
  lg.forEach(([c, n], i) => { const yy = y + S - 18 - (lg.length - 1 - i) * 20; ctx.fillStyle = c; ctx.fillRect(lx, yy - 11, 14, 14); text(n, lx + 22, yy, '13px system-ui, sans-serif', '#fff'); });
  uiButton(VIEW_W - 150, 20, 130, 34, '✕ KAPAT (M)', () => { K3.bigMap = false; }, { bg: '#c62828', font: 'bold 13px system-ui, sans-serif' });
}
function k3DestHud() { // hedefe giden ok ve mesafe
  const D = K3.dest; if (!D) return;
  const P = K3.P, dx = D.x - P.x, dz = D.z - P.z, dist = Math.round(Math.hypot(dx, dz)), dy = Math.round(D.y - P.y);
  const f = [-Math.sin(P.yaw), -Math.cos(P.yaw)], r = [Math.cos(P.yaw), -Math.sin(P.yaw)], rel = Math.atan2(dx * r[0] + dz * r[1], dx * f[0] + dz * f[1]);
  const cx = VIEW_W / 2, cy = 78;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rel); ctx.fillStyle = '#29b6f6'; ctx.strokeStyle = '#fff'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.lineTo(12, 10); ctx.lineTo(0, 4); ctx.lineTo(-12, 10); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  const t = `${D.name.replace(/^\S+\s/, '')} · ${dist} m${Math.abs(dy) >= 2 ? (dy < 0 ? ` · ⬇ ${-dy} m aşağıda` : ` · ⬆ ${dy} m yukarıda`) : ''}`;
  ctx.font = 'bold 13px system-ui, sans-serif'; const w = ctx.measureText(t).width + 20;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; roundRect(cx - w / 2, cy + 18, w, 24, 12); ctx.fill(); text(t, cx, cy + 35, 'bold 13px system-ui, sans-serif', '#b3e5fc', 'center');
}
// ---------- ENVANTER EŞYALARI (eski oyundaki gibi: sol tık kazar, sağ tık / E seçili eşyayı kullanır ya da koyar) ----------
const K3_BLOCK_OF = { obsidian: B_OBSIDYEN, endBlack: B_ENDKARA, sandstone: B_KUMTASI, knightWood: B_SOVALYE, ironBlock: B_DEMIRBLOK };
function k3Cell(ray) { // bakılan yüzün önündeki boş hücre (eşya buraya koyulur)
  if (ray.miss || !ray.face) return null;
  const x = ray.x + ray.face[0], y = ray.y + ray.face[1], z = ray.z + ray.face[2];
  if (x < 1 || z < 1 || x >= K3_SX - 1 || z >= K3_SZ - 1 || y < 1 || y >= K3_SY - 1 || k3Get(x, y, z) !== B_HAVA) return null;
  return { x, y, z, f: ray.face };
}
function k3BodyIn(c) { const P = K3.P; return c.x + 1 > P.x - K3_RAD && c.x < P.x + K3_RAD && c.z + 1 > P.z - K3_RAD && c.z < P.z + K3_RAD && c.y + 1 > P.y && c.y < P.y + K3_H; }
function k3ObjAt(x, y, z) { return (game.k3.objs || []).find(o => o.x === x && o.y === y && o.z === z); }
function k3SetBlock(c, t) {
  const i = k3Idx(c.x, c.y, c.z), S = game.k3; K3.V[i] = t;
  S.placed = (S.placed || []).filter(p => p[0] !== i); if (t !== B_HAVA) S.placed.push([i, t]);
  k3Dirty(c.x, c.y, c.z); k3BuildDirty(4);
}
// --- nesneler: merdiven, kamp ateşi, çadır, ekin, ışınlanma taşı ---
function k3ObjModel(o) {
  const g = new THREE.Group(), M = (c, extra) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.8 }, extra || {}));
  if (o.k === 'ladder') {
    const wood = M('#9c6b3c'), side = o.fx !== 0; // duvara yaslı: yanları duvara paralel
    for (const s of [-0.32, 0.32]) { const r = new THREE.Mesh(new THREE.BoxGeometry(side ? 0.07 : 0.07, 1, side ? 0.07 : 0.07), wood); r.position.set(side ? 0 : s, 0.5, side ? s : 0); g.add(r); }
    for (let k = 0; k < 4; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry(side ? 0.05 : 0.66, 0.05, side ? 0.66 : 0.05), wood); r.position.set(0, 0.12 + k * 0.25, 0); g.add(r); }
    g.position.set(o.x + 0.5 - o.fx * 0.44, o.y, o.z + 0.5 - o.fz * 0.44);
  } else if (o.k === 'fire') {
    const log = M('#5d4037'); for (let k = 0; k < 3; k++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.7, 6), log); l.rotation.z = Math.PI / 2; l.rotation.y = k * Math.PI / 3; l.position.y = 0.07; g.add(l); }
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.6, 8), M('#ff9100', { emissive: '#ff6d00', emissiveIntensity: 2.2 })); fl.position.y = 0.38; g.add(fl); g.userData.flame = fl;
    const L = new THREE.PointLight('#ff9c40', 1.1, 11, 1.5); L.position.y = 0.6; g.add(L); g.userData.light = L;
    g.position.set(o.x + 0.5, o.y, o.z + 0.5);
  } else if (o.k === 'tent') {
    const sh = new THREE.Shape(); sh.moveTo(-0.7, 0); sh.lineTo(0.7, 0); sh.lineTo(0, 1.1); sh.closePath();
    const t = new THREE.Mesh(new THREE.ExtrudeGeometry(sh, { depth: 1.4, bevelEnabled: false }), M('#43a047', { side: THREE.DoubleSide })); t.position.z = -0.7; g.add(t);
    g.position.set(o.x + 0.5, o.y, o.z + 0.5);
  } else if (o.k === 'crop') {
    const st = new THREE.Group(); for (let k = 0; k < 5; k++) { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.8, 4), M('#7cb342')); b.position.set((k % 3 - 1) * 0.18, 0.4, (Math.floor(k / 3) - 0.5) * 0.2); b.rotation.z = (k - 2) * 0.12; st.add(b); }
    g.add(st); g.userData.stalks = st; g.position.set(o.x + 0.5, o.y, o.z + 0.5);
  } else if (o.k === 'tp') {
    const s = new THREE.Mesh(new THREE.OctahedronGeometry(0.3), M('#18ffff', { emissive: '#00bcd4', emissiveIntensity: 1.2, metalness: 0.3, roughness: 0.2 })); s.position.y = 0.5; g.add(s); g.userData.gem = s;
    const b = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.36, 0.15, 10), M('#78909c')); b.position.y = 0.08; g.add(b);
    g.position.set(o.x + 0.5, o.y, o.z + 0.5);
  } else if (typeof k3xObjModel === 'function') { const m = k3xObjModel(o); if (m) return m; }
  return g;
}
function k3AddObj(o, silent) {
  const m = k3ObjModel(o); K3.scene.add(m); K3.objMesh.set(o, m);
  if (!silent) game.k3.objs.push(o);
}
function k3RemoveObj(o) { const m = K3.objMesh.get(o); if (m) K3.scene.remove(m); K3.objMesh.delete(o); game.k3.objs = game.k3.objs.filter(x => x !== o); if (game.k3.tp === o) game.k3.tp = null; }
function k3LoadObjects() {
  K3.objMesh = new Map(); K3.tnts = [];
  if (!game.k3.objs) game.k3.objs = [];
  for (const o of game.k3.objs) k3AddObj(o, true);
  if (game.k3.tp && !game.k3.objs.includes(game.k3.tp)) game.k3.tp = game.k3.objs.find(o => o.k === 'tp') || null;
}
function k3ObjLook(ray) { // bakılan nesne: önce baktığın hücre (alçak nesneler de: yatak, ray, sandık), sonra ışının yakınındaki
  { const c = k3Cell(ray); if (c) { const o = k3ObjAt(c.x, c.y, c.z); if (o) return o; } }
  let best = null; const [ox, oy, oz] = ray.o, [dx, dy, dz] = ray.dir, max = ray.miss ? 4 : ray.t + 0.7;
  for (const o of game.k3.objs) {
    const cx = o.x + 0.5 - (o.fx || 0) * 0.44, cy = o.y + 0.45, cz = o.z + 0.5 - (o.fz || 0) * 0.44;
    const t = (cx - ox) * dx + (cy - oy) * dy + (cz - oz) * dz; if (t < 0 || t > max) continue;
    const px = ox + dx * t - cx, py = oy + dy * t - cy, pz = oz + dz * t - cz;
    if (px * px + py * py + pz * pz < 0.3 && (!best || t < best.t)) best = { o, t };
  }
  return best && best.o;
}
function k3OnLadder() {
  const P = K3.P, x = Math.floor(P.x), z = Math.floor(P.z), y0 = Math.floor(P.y + 0.05), y1 = Math.floor(P.y + 1);
  return (game.k3.objs || []).some(o => o.k === 'ladder' && o.x === x && o.z === z && (o.y === y0 || o.y === y1));
}
function k3CanDig(ray, tool) { // eski oyunun kazma kuralları
  const I = K3_INFO[ray.type]; if (!I || I.sert === Infinity) return true; // ana kaya: k3Break uyarır
  if (tool === 'brush') { if (message.t <= 0) showMsg('Fırça sadece fosilleri kazır. Kazmak için Kazma\'yı seç (1).'); return false; }
  const t2 = I.t2 ? T[I.t2] : undefined, need = t2 !== undefined && typeof minPickFor === 'function' ? minPickFor(t2) : undefined;
  if (need !== undefined && game.pick < need) { if (message.t <= 0) showMsg(`${I.ad} çok sert! Kırmak için en az ${PICKAXES[need].name} gerek.`); return false; }
  return true;
}
function k3UseItem(ray) {
  const P = K3.P, slot = HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : null, name = HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].name : '';
  const panel = fn => { if (document.pointerLockElement) document.exitPointerLock(); fn(); };
  // önce bakılan nesne: ekini biç, merdiveni / ateşi / çadırı / ışınlanma taşını geri al
  const ob = k3ObjLook(ray);
  if (typeof k3xUse === 'function' && k3xUse(slot, ray, ob)) return; // araçlar, olta, sandık, yatak, ray, robot, portal...
  if (ob && !(ob.k === 'ladder' && slot === 'ladder')) {
    if (ob.k === 'crop') {
      const stage = Math.min(3, Math.floor((ob.g || 0) / CROP_STAGE_TIME));
      if (stage < 3) { showMsg(`Buğday büyüyor (${stage + 1}/4). Yaklaşık ${Math.ceil(3 * CROP_STAGE_TIME - (ob.g || 0))} sn kaldı.`); return; }
      const w = 1 + Math.floor(Math.random() * 3), sd = 1 + Math.floor(Math.random() * 2);
      game.inv.wheat = (game.inv.wheat || 0) + w; game.inv.seed = (game.inv.seed || 0) + sd; game.stats.harvests = (game.stats.harvests || 0) + 1;
      K3.float.push({ text: `+${w} Buğday · +${sd} Tohum`, t: 1.6, col: '#fbc02d' }); happySound(); k3RemoveObj(ob); return;
    }
    const back = { ladder: () => { game.ladders++; return 'Merdiveni geri aldın.'; }, fire: () => { game.inv.campfire++; return 'Kamp ateşini söndürdün ve geri aldın.'; }, tent: () => { game.inv.tent++; return 'Çadırı topladın.'; }, tp: () => { game.inv.tpStone++; return 'Işınlanma taşını geri aldın.'; } }[ob.k];
    if (back) { showMsg(back()); k3RemoveObj(ob); beep(300, 0.08, 'triangle', 0.04); return; }
  }
  const c = k3Cell(ray), onTop = c && c.f[1] === 1, base = !ray.miss ? ray.type : null;
  const needCell = (msg, through) => { if (!c) { showMsg(msg || 'Koymak için yakındaki bir bloğa bak.'); return true; } if (!through && k3BodyIn(c)) { showMsg('Buraya koyamazsın, sen duruyorsun.'); return true; } if (k3ObjAt(c.x, c.y, c.z)) { showMsg('Orada zaten bir şey var.'); return true; } return false; };
  switch (slot) {
    case 'potion': return drinkPotion();
    case 'bhPotion': return drinkBhPotion();
    case 'food': return eatFood();
    case 'oxygen': return useOxygenTank(false);
    case 'dimCompass': return panel(openDimCompass);
    case 'weatherMachine': return panel(openWeatherControl);
    case 'drone': return panel(openDronePanel);
    case 'timeMachine': return panel(openPocketTimeMachine);
    case 'spyglass': K3.zoom = !K3.zoom; beep(K3.zoom ? 900 : 600, 0.05, 'triangle', 0.04); return;
    case 'firework':
      if ((game.inv.firework || 0) <= 0) { showMsg('Havai fişeğin yok. Birleştirici: 1 Elmas + 1 Zümrüt = 6 fişek.'); return; }
      game.inv.firework--; beep(300, 0.4, 'sawtooth', 0.05, 900);
      if (game.elytraOn) { K3.boost = 1.3; P.vy = 5; } else P.vy = 16; P.ground = false; // elitrayla baktığın yöne uçarsın
      for (let i = 0; i < 30; i++) K3.parts.push({ x: P.x, y: P.y + 0.2, z: P.z, vx: (Math.random() - 0.5) * 4, vy: -Math.random() * 3, vz: (Math.random() - 0.5) * 4, t: 0.8, col: ['#ff5252', '#ffd740', '#69f0ae', '#40c4ff'][i % 4] });
      return;
    case 'ladder':
      if (game.ladders <= 0) { showMsg('Merdivenin kalmadı! Tabletten ya da Markette al.'); return; }
      if (needCell('Merdiveni asmak için bir duvara bak.', true)) return; // merdivenin içinden geçilir: durduğun yere de asılır
      if (c.f[1] !== 0) { showMsg('Merdiveni yere değil, bir duvara as (duvara bak).'); return; }
      { let n = 0; // duvar boyunca yukarı doğru kendiliğinden uzar (yukarısı boşsa, merdiven bittiyse durur)
        for (let yy = c.y; yy < c.y + 12 && game.ladders > 0; yy++) {
          if (yy > c.y && (k3Get(c.x, yy, c.z) !== B_HAVA || !k3Solid(c.x - c.f[0], yy, c.z - c.f[2]) || k3ObjAt(c.x, yy, c.z))) break;
          k3AddObj({ k: 'ladder', x: c.x, y: yy, z: c.z, fx: c.f[0], fz: c.f[2] }); game.ladders--; n++;
        }
        beep(420, 0.05, 'square', 0.03); if (n > 1) showMsg(`${n} basamak merdiven kondu.`); }
      if (message.t <= 0) showMsg('Merdivene girip W ya da Boşluk ile tırman, S ile in.');
      return;
    case 'tnt':
      if ((game.inv.tnt || 0) <= 0) { showMsg('TNT\'n yok. Birleştirici: 3 Çakıl + 1 Demir = 2 TNT, ya da Market.'); return; }
      if (needCell()) return;
      k3SetBlock(c, B_TNT); game.inv.tnt--; K3.tnts.push({ x: c.x, y: c.y, z: c.z, t: TNT_FUSE, beepT: 0 });
      showMsg('TNT ateşlendi! Hemen uzaklaş!'); beep(400, 0.3, 'sawtooth', 0.04, -200); return;
    case 'campfire': case 'tent': {
      if ((game.inv[slot] || 0) <= 0) { showMsg(`${ITEM_NAMES[slot]} yok. Birleştirici'de yap.`); return; }
      if (needCell('Sağlam bir zeminin üstüne kur (yere bak).')) return;
      if (!onTop) { showMsg('Sağlam bir zeminin üstüne kur (yere bak).'); return; }
      k3AddObj({ k: slot === 'campfire' ? 'fire' : 'tent', x: c.x, y: c.y, z: c.z }); game.inv[slot]--;
      showMsg(slot === 'campfire' ? 'Kamp ateşi yandı! Yanında can dolar.' : 'Çadır kuruldu!'); beep(slot === 'campfire' ? 200 : 350, 0.2, 'triangle', 0.05, 200); return;
    }
    case 'seed':
      if ((game.inv.seed || 0) <= 0) { showMsg('Tohumun yok. Çimen kaz ya da Market\'ten al.'); return; }
      if (needCell('Tohumu toprağın ya da çimenin üstüne ek (yere bak).')) return;
      if (!onTop || (base !== B_CIMEN && base !== B_TOPRAK)) { showMsg('Tohumu toprağın ya da çimenin üstüne ek.'); return; }
      k3AddObj({ k: 'crop', x: c.x, y: c.y, z: c.z, g: 0 }); game.inv.seed--; beep(500, 0.06, 'triangle', 0.03); return;
    case 'tpStone':
      if ((game.inv.tpStone || 0) <= 0) { showMsg('Işınlanma taşın yok.'); return; }
      if (needCell('Işınlanma taşını yere koy (yere bak).')) return;
      if (!onTop) { showMsg('Işınlanma taşını yere koy (yere bak).'); return; }
      if (game.k3.tp) { game.inv.tpStone++; k3RemoveObj(game.k3.tp); } // tek taş: eskisi geri gelir
      { const o = { k: 'tp', x: c.x, y: c.y, z: c.z }; k3AddObj(o); game.k3.tp = o; }
      game.inv.tpStone--; showMsg('Işınlanma taşı kondu! Her yerden Ğ ile buraya ışınlanırsın.'); beep(900, 0.15, 'sine', 0.05, 300); return;
    case 'obsidian': case 'endBlack': case 'sandstone': case 'knightWood': case 'ironBlock':
      if ((game.inv[slot] || 0) <= 0) { showMsg(`${ITEM_NAMES[slot] || name} kalmadı.`); return; }
      if (needCell()) return;
      k3SetBlock(c, K3_BLOCK_OF[slot]); game.inv[slot]--; beep(260, 0.06, 'square', 0.04); return;
    case 'pick': case 'axe': case 'brush': showMsg('Kazmak için sol tıkla (telefonda ⛏). Sağ tık / E başka eşyaları kullanır.'); return;
    case 'bow': case 'blaster': case 'shield': showMsg('Madende vurulacak bir yaratık yok.'); return;
    case 'bed': showMsg('Uyumak için 3B şehirde evine git, yatağında UYU.'); return;
    case null: case 'empty': case undefined: showMsg('Bu kutu boş. Çanta (C) → ENVANTER ile eşya koy.'); return;
    default: showMsg(`${name} yeraltında kullanılmaz. Şehre ya da başka yere götür.`);
  }
}
function k3Explode(x, y, z) {
  const P = K3.P, R = 2.6;
  k3SetBlock({ x, y, z }, B_HAVA);
  for (let dx = -3; dx <= 3; dx++) for (let dy = -3; dy <= 3; dy++) for (let dz = -3; dz <= 3; dz++) {
    if (dx * dx + dy * dy + dz * dz > R * R) continue;
    const xx = x + dx, yy = y + dy, zz = z + dz; if (xx < 1 || zz < 1 || xx >= K3_SX - 1 || zz >= K3_SZ - 1 || yy < 1 || yy >= K3_SY) continue;
    const t = k3Get(xx, yy, zz); if (t === B_HAVA || t === B_ANAKAYA) continue;
    if (t === B_TNT) { const tn = K3.tnts.find(q => q.x === xx && q.y === yy && q.z === zz); if (tn) tn.t = Math.min(tn.t, 0.25); else K3.tnts.push({ x: xx, y: yy, z: zz, t: 0.25, beepT: 9 }); continue; } // zincirleme
    const i = k3Idx(xx, yy, zz); K3.V[i] = B_HAVA; k3MarkDug(i); game.k3.placed = (game.k3.placed || []).filter(p => p[0] !== i); k3Dirty(xx, yy, zz);
    const I = K3_INFO[t]; if (I && (I.gem || t === B_OBSIDYEN || t === B_CAKIL)) k3Give(I.t2); // cevherler envantere
  }
  for (const o of [...game.k3.objs]) if (Math.hypot(o.x - x, o.y - y, o.z - z) < R) k3RemoveObj(o);
  k3BuildDirty(8);
  for (let i = 0; i < 60; i++) K3.parts.push({ x: x + 0.5, y: y + 0.5, z: z + 0.5, vx: (Math.random() - 0.5) * 12, vy: Math.random() * 9, vz: (Math.random() - 0.5) * 12, t: 0.6 + Math.random() * 0.8, col: ['#ff6d00', '#ffd740', '#8d6e63', '#9e9e9e'][i % 4] });
  const d = Math.hypot(P.x - x - 0.5, P.y + 0.8 - y - 0.5, P.z - z - 0.5);
  if (d < 4.5) { game.hp = Math.max(0, game.hp - Math.round((4.5 - d) * 18)); K3.hurt = 0.8; P.vy = 6; }
  K3.shake = 0.5; K3.flash = 0.25;
  beep(70, 0.6, 'sawtooth', 0.12, -40); setTimeout(() => beep(50, 0.4, 'square', 0.08, -20), 60);
}
function k3ItemsTick(dt) {
  const P = K3.P;
  for (const tn of K3.tnts) { tn.t -= dt; tn.beepT -= dt; if (tn.beepT <= 0) { tn.beepT = 0.5; beep(900, 0.04, 'square', 0.03); } }
  const boom = K3.tnts.filter(tn => tn.t <= 0); K3.tnts = K3.tnts.filter(tn => tn.t > 0);
  for (const tn of boom) if (k3Get(tn.x, tn.y, tn.z) === B_TNT) k3Explode(tn.x, tn.y, tn.z); // kazılıp söküldüyse patlamaz
  let nearFire = false;
  for (const o of game.k3.objs) {
    const m = K3.objMesh.get(o); if (!m) continue;
    if (o.k === 'fire') { const f = m.userData.flame, s = 1 + Math.sin(performance.now() / 70 + o.x) * 0.15; f.scale.set(s, 1 + Math.sin(performance.now() / 50) * 0.2, s); m.userData.light.intensity = 1 + Math.random() * 0.25; if (Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z) < 3 && Math.abs(o.y - P.y) < 2) nearFire = true; }
    if (o.k === 'crop') { o.g = (o.g || 0) + dt; const st = Math.min(3, Math.floor(o.g / CROP_STAGE_TIME)), sc = 0.3 + st * 0.25; m.userData.stalks.scale.set(1, sc, 1); if (st === 3 && !o.ripe) { o.ripe = true; m.userData.stalks.children.forEach(b => b.material.color.set('#fbc02d')); } }
    if (o.k === 'tp') m.userData.gem.rotation.y += dt * 1.5;
  }
  if (nearFire && typeof maxHp === 'function') game.hp = Math.min(maxHp(), game.hp + dt * 4); // ateşin yanında can dolar
  if (K3.shake > 0) K3.shake -= dt; if (K3.flash > 0) K3.flash -= dt;
}
function k3Teleport() {
  const o = game.k3.tp; if (!o) { showMsg('Önce bir Işınlanma Taşı koy (envanterden seç, yere sağ tıkla).'); return; }
  Object.assign(K3.P, { x: o.x + 0.5, y: o.y, z: o.z + 1.5, vy: 0 }); if (k3Collide(K3.P.x, K3.P.y, K3.P.z)) { K3.P.z = o.z + 0.5; K3.P.x = o.x + 1.5; }
  showMsg('✨ Işınlandın!'); beep(1200, 0.2, 'sine', 0.05, -600);
}