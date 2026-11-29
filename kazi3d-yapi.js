// =====================================================================================
// YERALTI 2 — 300 FİKİR: 3. PAKET — YERALTI ÜSSÜ VE İNŞAAT (B: yapı menüsü)
// 61 kapı · 62 cam / pencere · 63 döşeme (parke, halı, seramik) · 64 duvar boyası · 65 mobilya (masa, sandalye, dolap, kitaplık)
// 66 tabela (yazı yaz) · 68 atölye tezgâhı · 69 eritme fırını · 70 mutfak tezgâhı · 71 saksı · 72 asansör · 74 şifreli kasa
// 75 kupa vitrini · 76 soba · 77 lavabo · 78 üs seviyesi · 80 fotoğraf çerçevesi
// =====================================================================================
const K3B = { menu: false, sel: null, tab: 'us', models: {}, acts: {}, onPlace: {} }; // models/acts/onPlace: sonraki paketler kendi yapılarını buraya ekler
const K3B_TABS = [['us', '🏠 Üs'], ['isik', '💡 Işık ve süs'], ['alet', '🧰 Aletler'], ['ulasim', '🚇 Ulaşım'], ['ciftlik', '🐾 Hayvan ve köy'], ['bilim', '🔬 Bilim ve oyun']];
const B_PARKE = 32, B_HALI = 33, B_SERAMIK = 34, B_BOYA_K = 35, B_BOYA_M = 36, B_BOYA_Y = 37, B_BOYA_S = 38, B_BOYA_B = 39;
K3H.hud = K3H.hud || [];

// ===== YAPI BLOKLARI (62, 63, 64) =====
const K3B_BLOCKS = { [B_CAM]: ['Cam', 'cam'], [B_PARKE]: ['Parke', 'parke'], [B_HALI]: ['Halı', 'hali'], [B_SERAMIK]: ['Seramik', 'seramik'], [B_BOYA_K]: ['Kırmızı boyalı duvar', 'boyak'], [B_BOYA_M]: ['Mavi boyalı duvar', 'boyam'], [B_BOYA_Y]: ['Yeşil boyalı duvar', 'boyay'], [B_BOYA_S]: ['Sarı boyalı duvar', 'boyas'], [B_BOYA_B]: ['Beyaz boyalı duvar', 'boyab'] };
for (const b in K3B_BLOCKS) K3_INFO[b] = { ad: K3B_BLOCKS[b][0], sert: 0.5 }; // kazılınca eşya vermez (yapı malzemesi)
Object.assign(K3_PAINT, { cam: ['beton', '#cfe9f5', 1], parke: ['tahta', null, 1], hali: ['siva', '#a11d1d', 1.1], seramik: ['beton', '#eef4f7', 1], boyak: ['siva', '#d84343', 1.2], boyam: ['siva', '#3f6fcf', 1.2], boyay: ['siva', '#4f9a4a', 1.2], boyas: ['siva', '#e8c33a', 1.2], boyab: ['siva', '#f4f1ea', 1.2] });
if (typeof k3MatKey === 'function') { const old = k3MatKey; k3MatKey = function (t, top) { return K3B_BLOCKS[t] ? K3B_BLOCKS[t][1] : old(t, top); }; }
if (typeof k3PaintTex === 'function') { // seramikte derz çizgileri, camda çerçeve
  const old = k3PaintTex;
  k3PaintTex = function (cv, key, em) {
    old(cv, key, em); if (em) return; const g = cv.getContext('2d'), S = cv.width;
    if (key === 'seramik') { g.strokeStyle = 'rgba(120,140,150,0.6)'; g.lineWidth = 4; for (let i = 0; i <= S; i += S / 6) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); } }
    if (key === 'cam') { g.fillStyle = 'rgba(255,255,255,0.35)'; g.fillRect(0, 0, S, S); g.strokeStyle = '#90a4ae'; g.lineWidth = 10; for (let i = 0; i <= S; i += S / 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.moveTo(0, i); g.lineTo(S, i); g.stroke(); } }
  };
}

// ===== YAPI MENÜSÜ: ne kurulabilir, kaç TL, hangi üs seviyesinde =====
const K3B_ITEMS = [
  { id: 'cam', ad: 'Cam / pencere', ic: '🔲', tl: 3, b: B_CAM }, { id: 'parke', ad: 'Parke', ic: '🟫', tl: 2, b: B_PARKE }, { id: 'hali', ad: 'Halı', ic: '🟥', tl: 2, b: B_HALI }, { id: 'seramik', ad: 'Seramik', ic: '⬜', tl: 3, b: B_SERAMIK },
  { id: 'boyak', ad: 'Boya: kırmızı', ic: '🖌', tl: 1, paint: B_BOYA_K, col: '#d84343' }, { id: 'boyam', ad: 'Boya: mavi', ic: '🖌', tl: 1, paint: B_BOYA_M, col: '#3f6fcf' }, { id: 'boyay', ad: 'Boya: yeşil', ic: '🖌', tl: 1, paint: B_BOYA_Y, col: '#4f9a4a' }, { id: 'boyas', ad: 'Boya: sarı', ic: '🖌', tl: 1, paint: B_BOYA_S, col: '#e8c33a' }, { id: 'boyab', ad: 'Boya: beyaz', ic: '🖌', tl: 1, paint: B_BOYA_B, col: '#f4f1ea' },
  { id: 'kapi', ad: 'Kapı', ic: '🚪', tl: 15, obj: true, h: 2 }, { id: 'masa', ad: 'Masa', ic: '🪑', tl: 20, obj: true }, { id: 'sandalye', ad: 'Sandalye', ic: '🪑', tl: 10, obj: true }, { id: 'dolap', ad: 'Dolap (eşya koy)', ic: '🗄', tl: 30, obj: true, h: 2 }, { id: 'kitaplik', ad: 'Kitaplık', ic: '📚', tl: 25, obj: true, h: 2 },
  { id: 'tabela', ad: 'Tabela (yazı yaz)', ic: '📋', tl: 5, obj: true }, { id: 'atolye', ad: 'Atölye tezgâhı', ic: '🔨', tl: 80, obj: true }, { id: 'mutfak', ad: 'Mutfak tezgâhı', ic: '🍞', tl: 60, obj: true }, { id: 'saksi', ad: 'Saksı', ic: '🌱', tl: 8, obj: true }, { id: 'soba', ad: 'Soba', ic: '🔥', tl: 50, obj: true }, { id: 'lavabo', ad: 'Musluk ve lavabo', ic: '🚰', tl: 40, obj: true },
  { id: 'firin', ad: 'Eritme fırını', ic: '🏭', tl: 120, obj: true, lv: 2 }, { id: 'asansor', ad: 'Asansör (2 tane kur)', ic: '🔼', tl: 150, obj: true, lv: 2 }, { id: 'cerceve', ad: 'Fotoğraf çerçevesi', ic: '🖼', tl: 15, obj: true, lv: 2, wall: true },
  { id: 'kasa', ad: 'Şifreli kasa', ic: '🔐', tl: 200, obj: true, lv: 3 }, { id: 'vitrin', ad: 'Kupa vitrini', ic: '🏆', tl: 100, obj: true, lv: 3, h: 2 },
];
const K3B_BY = Object.fromEntries(K3B_ITEMS.map(i => [i.id, i]));
function k3bScore() { const S = game.k3; return (S.objs || []).filter(o => o.b).length * 2 + (S.placed || []).filter(p => K3B_BLOCKS[p[1]]).length * 0.25; } // 78) üs puanı
function k3bLevel() { return Math.min(5, 1 + Math.floor(k3bScore() / 12)); }

// ===== MODELLER =====
function k3bM(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {})); }
function k3bBox(w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
function k3bModel(o) {
  const g = new THREE.Group(), wood = k3bM('#8d6e4f'), dark = k3bM('#5d4037'), metal = k3bM('#90a4ae', { metalness: 0.6, roughness: 0.35 }), add = (...m) => m.forEach(x => g.add(x));
  switch (o.k) {
    case 'kapi': { const d = new THREE.Group(); d.add(k3bBox(0.94, 1.96, 0.1, wood, 0.47, 0.98, 0), k3bBox(0.08, 0.08, 0.14, metal, 0.82, 1.0, 0)); for (const y of [0.5, 1.4]) d.add(k3bBox(0.8, 0.5, 0.12, dark, 0.47, y, 0)); d.position.x = -0.47; d.rotation.y = o.open ? -Math.PI / 2 : 0; g.add(d); g.userData.leaf = d; g.rotation.y = o.ax === 'x' ? Math.PI / 2 : 0; break; }
    case 'masa': add(k3bBox(1, 0.08, 0.7, wood, 0, 0.78, 0)); for (const [x, z] of [[-0.42, -0.28], [0.42, -0.28], [-0.42, 0.28], [0.42, 0.28]]) add(k3bBox(0.07, 0.76, 0.07, dark, x, 0.38, z)); break;
    case 'sandalye': add(k3bBox(0.5, 0.06, 0.5, wood, 0, 0.46, 0), k3bBox(0.5, 0.55, 0.06, wood, 0, 0.75, -0.22)); for (const [x, z] of [[-0.21, -0.21], [0.21, -0.21], [-0.21, 0.21], [0.21, 0.21]]) add(k3bBox(0.05, 0.45, 0.05, dark, x, 0.22, z)); g.rotation.y = o.a || 0; break;
    case 'dolap': add(k3bBox(0.9, 1.9, 0.55, wood, 0, 0.95, 0), k3bBox(0.02, 1.8, 0.02, dark, 0, 0.95, 0.28), k3bBox(0.06, 0.12, 0.04, metal, -0.08, 1.0, 0.29), k3bBox(0.06, 0.12, 0.04, metal, 0.08, 1.0, 0.29)); g.rotation.y = o.a || 0; break;
    case 'kitaplik': { add(k3bBox(0.95, 1.9, 0.35, dark, 0, 0.95, 0)); const cols = ['#c62828', '#1565c0', '#2e7d32', '#f9a825', '#6a1b9a', '#ef6c00']; for (let s = 0; s < 4; s++) for (let i = 0; i < 7; i++) add(k3bBox(0.1, 0.32, 0.25, k3bM(cols[(i + s) % 6]), -0.36 + i * 0.12, 0.25 + s * 0.45, 0.04)); g.rotation.y = o.a || 0; break; }
    case 'tabela': { const t = k3SignTex([o.text || 'Yazı yaz (E)'], '#3e2723', '#ffe082'), m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide }); const b = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.45), m); b.position.y = 1.25; add(b, k3bBox(0.07, 1.1, 0.07, dark, 0, 0.55, 0)); g.rotation.y = o.a || 0; break; }
    case 'atolye': add(k3bBox(1, 0.12, 0.7, wood, 0, 0.82, 0), k3bBox(0.9, 0.7, 0.6, dark, 0, 0.38, 0), k3bBox(0.4, 0.08, 0.08, metal, -0.2, 0.92, 0.1), k3bBox(0.08, 0.2, 0.08, metal, 0.25, 0.98, -0.1)); break;
    case 'mutfak': add(k3bBox(1, 0.85, 0.65, k3bM('#eceff1'), 0, 0.43, 0), k3bBox(1.02, 0.06, 0.68, k3bM('#78909c'), 0, 0.88, 0), k3bBox(0.3, 0.12, 0.3, k3bM('#c68b4e'), 0.2, 0.97, 0)); break;
    case 'saksi': { add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.2, 0.4, 12), k3bM('#bf5a2e')).translateY(0.2), new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 0.04, 12), k3bM('#4e342e')).translateY(0.39)); if (o.g !== undefined) { const st = Math.min(3, Math.floor(o.g / CROP_STAGE_TIME)), p = new THREE.Group(); for (let i = 0; i < 4; i++) { const s = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.6, 4), k3bM(st >= 3 ? '#fbc02d' : '#7cb342')); s.position.set((i % 2 - 0.5) * 0.12, 0.7, (Math.floor(i / 2) - 0.5) * 0.12); p.add(s); } p.scale.y = 0.3 + st * 0.25; g.add(p); g.userData.plant = p; } break; }
    case 'soba': { add(k3bBox(0.6, 0.7, 0.6, k3bM('#37474f', { metalness: 0.5 }), 0, 0.35, 0), new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 1.4, 8), k3bM('#455a64')).translateY(1.4)); const f = k3bBox(0.3, 0.2, 0.02, k3bM('#ff6d00', { emissive: '#ff3d00', emissiveIntensity: 1.6 }), 0, 0.3, 0.31); add(f); break; }
    case 'lavabo': add(k3bBox(0.7, 0.8, 0.5, k3bM('#eceff1'), 0, 0.4, 0), k3bBox(0.5, 0.05, 0.35, k3bM('#b3e5fc'), 0, 0.81, 0), new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.3, 8), metal).translateY(0.95).translateZ(-0.15)); break;
    case 'firin': add(k3bBox(0.95, 1.1, 0.9, k3bM('#6d4c41'), 0, 0.55, 0), k3bBox(0.45, 0.35, 0.02, k3bM('#ff9100', { emissive: '#ff6d00', emissiveIntensity: 1.8 }), 0, 0.45, 0.46), new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.14, 1, 8), k3bM('#4e342e')).translateY(1.6)); break;
    case 'asansor': { add(k3bBox(1, 0.1, 1, metal, 0, 0.05, 0), k3bBox(0.08, 2.3, 0.08, metal, -0.46, 1.15, -0.46), k3bBox(0.08, 2.3, 0.08, metal, 0.46, 1.15, -0.46), k3bBox(0.08, 2.3, 0.08, metal, -0.46, 1.15, 0.46), k3bBox(0.08, 2.3, 0.08, metal, 0.46, 1.15, 0.46), k3bBox(0.2, 0.3, 0.05, k3bM('#ffd54f', { emissive: '#ffb300', emissiveIntensity: 0.8 }), 0.3, 1.2, -0.46)); break; }
    case 'kasa': add(k3bBox(0.8, 0.9, 0.7, k3bM('#455a64', { metalness: 0.7, roughness: 0.3 }), 0, 0.45, 0), new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.05, 16), k3bM('#cfd8dc', { metalness: 0.9 })).rotateX(Math.PI / 2).translateY(0.5).translateZ(0.36)); break;
    case 'vitrin': { add(k3bBox(0.9, 0.5, 0.6, dark, 0, 0.25, 0), k3bBox(0.85, 1, 0.55, k3bM('#e3f2fd', { transparent: true, opacity: 0.3 }), 0, 1.0, 0)); const S = (game.k3.stats || { ores: {} }).ores, best = (typeof K3E_RARE !== 'undefined' ? K3E_RARE : []).filter(n => S[n]).slice(-3); const cols = { 'Meteor Taşı': '#ffab40', Elmas: '#8ff3ff', Obsidyen: '#4a148c', Geod: '#b388ff', 'Kızıltaş': '#ff4a3d', 'Oltu Taşı': '#212121', Ametist: '#c08cff', Lapis: '#3f6fe0', Bor: '#e8f5e9', 'Altın': '#ffcc33', Krom: '#90a4ae', 'Zümrüt': '#2ee87a', 'Lületaşı': '#fff3e0', Demir: '#e0b597', Mermer: '#f5f5f5' }; const gems = new THREE.Group(); best.forEach((n, i) => { const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.11), k3bM(cols[n] || '#fff', { emissive: cols[n] || '#fff', emissiveIntensity: 0.4, metalness: 0.3, roughness: 0.2 })); m.position.set(-0.25 + i * 0.25, 0.85, 0); gems.add(m); }); add(gems); g.userData.gems = gems; break; }
    case 'cerceve': { const al = typeof album !== 'undefined' ? album : [], ph = al.find(a => `${a.title}|${a.date}` === o.photo) || null; const frame = k3bBox(1.1, 0.8, 0.06, k3bM('#c9a227', { metalness: 0.5 }), 0, 0, 0); g.add(frame); const pm = new THREE.MeshBasicMaterial({ color: '#cfd8dc' }); if (ph && ph.img) { const im = new Image(); im.onload = () => { const t = new THREE.Texture(im); t.needsUpdate = true; t.encoding = THREE.sRGBEncoding; pm.map = t; pm.color.set('#ffffff'); pm.needsUpdate = true; }; im.src = ph.img; } const p = new THREE.Mesh(new THREE.PlaneGeometry(0.98, 0.68), pm); p.position.z = 0.035; g.add(p); g.position.y = 1.5; g.rotation.y = o.a || 0; break; }
    default: { if (!K3B.models[o.k]) return null; const m = K3B.models[o.k](o, g); if (m && m !== g) return m; break; }
  }
  return g;
}
if (typeof k3xObjModel === 'function') {
  const old = k3xObjModel;
  k3xObjModel = function (o) {
    if (!K3B_BY[o.k]) return old(o);
    const m = k3bModel(o); if (!m) return null;
    const wall = !!K3B_BY[o.k].wall, off = wall ? 0.44 : 0; m.position.set(o.x + 0.5 - (o.fx || 0) * off, o.y + (wall ? 0.5 : 0), o.z + 0.5 - (o.fz || 0) * off); // çerçeve duvara asılır
    return m;
  };
}
function k3bRefresh(o) { const m = K3.objMesh.get(o); if (m) K3.scene.remove(m); const n = k3ObjModel(o); K3.scene.add(n); K3.objMesh.set(o, n); }

// ===== KAPI ÇARPIŞMASI (61): kapalı kapıdan geçilmez =====
if (typeof k3Collide === 'function') {
  const old = k3Collide;
  k3Collide = function (x, y, z) {
    if (old(x, y, z)) return true;
    for (const o of game.k3.objs || []) { if (o.k !== 'kapi' || o.open) continue; if (x + K3_RAD > o.x && x - K3_RAD < o.x + 1 && z + K3_RAD > o.z && z - K3_RAD < o.z + 1 && y + K3_H > o.y && y < o.y + 2) return true; }
    return false;
  };
}

// ===== KOYMA, BOYAMA, KULLANMA (sağ tık / E) =====
const K3B_FACTS = ['📚 Sarkıtlar her yıl sadece birkaç milimetre uzar; büyükleri binlerce yılda oluşur.', '📚 Dünyanın en derin madeni yaklaşık 4 km derinliktedir!', '📚 Elmas, karbonun çok yüksek basınç altında sıkışmasıyla oluşur.', '📚 Kapadokya\'daki Derinkuyu yeraltı şehri 8 katlıdır ve binlerce kişiyi barındırabilirdi.', '📚 Yerin altına indikçe sıcaklık artar: her 100 metrede yaklaşık 3 derece.', '📚 Damlataş Mağarası (Alanya) havasıyla bilinir; içinde sarkıt ve dikitler vardır.', '📚 Mermer, kireçtaşının ısı ve basınçla değişmesiyle oluşur.'];
function k3bPay(it) { if (game.money < it.tl) { showMsg(`Paran yetmiyor (${it.tl} TL gerekiyor).`); return false; } game.money -= it.tl; return true; }
function k3bAsk(q, def) { try { const r = window.prompt(q, def || ''); return r === null ? null : String(r).slice(0, 24); } catch (e) { return null; } }
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const P = K3.P, shift = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (typeof K3X !== 'undefined' && K3X.mount) return old(slot, ray, ob);
    // yapı eşyasıyla etkileşim
    if (ob && K3B_BY[ob.k]) {
      if (shift) { const it = K3B_BY[ob.k]; if (ob.k === 'dolap' || ob.k === 'kasa') { const ch = game.chests[ob.key] || {}; if (Object.values(ch).some(v => v > 0)) { showMsg('İçi dolu, önce boşalt.'); return true; } delete game.chests[ob.key]; } k3RemoveObj(ob); game.money += Math.floor(it.tl / 2); showMsg(`${it.ad} söküldü (+${Math.floor(it.tl / 2)} TL geri).`); beep(300, 0.08, 'triangle', 0.04); return true; }
      return k3bInteract(ob), true;
    }
    // yapı modu: seçili yapı koyulur / boyanır
    const it = K3B.sel && K3B_BY[K3B.sel];
    if (it) {
      if (k3bLevel() < (it.lv || 1)) { showMsg(`${it.ad} için üs seviyesi ${it.lv} gerekiyor (şu an ${k3bLevel()}). Daha çok yapı kur!`); return true; }
      if (it.paint) { if (ray.miss || ray.type === B_ANAKAYA || ray.type === B_SU || ray.type === B_LAV || k3Edge(ray.x, ray.z)) { showMsg('Boyamak için bir duvara bak.'); return true; } if (!k3bPay(it)) return true; k3SetBlock({ x: ray.x, y: ray.y, z: ray.z }, it.paint); beep(500, 0.05, 'triangle', 0.03); return true; }
      const c = k3Cell(ray);
      if (!c) { showMsg('Koymak için yakındaki bir bloğa bak.'); return true; }
      if (k3BodyIn(c)) { showMsg('Buraya koyamazsın, sen duruyorsun.'); return true; }
      if (k3ObjAt(c.x, c.y, c.z)) { showMsg('Orada zaten bir şey var.'); return true; }
      if (it.b) { if (!k3bPay(it)) return true; k3SetBlock(c, it.b); beep(260, 0.05, 'square', 0.03); return true; }
      if (it.surf && c.y < K3_TOP - 1) { showMsg(`${it.ad} yer üstüne kurulur. Yüzeye çık.`); return true; }
      if (it.under && c.y > K3_TOP - 3) { showMsg(`${it.ad} yeraltında kurulur.`); return true; }
      if (it.wall && c.f[1] !== 0) { showMsg(`${it.ad}: bir duvara as (duvara bak).`); return true; }
      if (!it.wall && c.f[1] !== 1) { showMsg('Yere koy (yere bak).'); return true; }
      for (let i = 1; i < (it.h || 1); i++) if (k3Get(c.x, c.y + i, c.z) !== B_HAVA) { showMsg(`Üstünde ${it.h} blok boş yer lazım.`); return true; }
      if (!k3bPay(it)) return true;
      const yaw = Math.round(P.yaw / (Math.PI / 2)) * (Math.PI / 2) + Math.PI, o = { k: it.id, x: c.x, y: c.y, z: c.z, b: 1, a: yaw, fx: c.f[0], fz: c.f[2] };
      if (it.id === 'kapi') o.ax = Math.abs(Math.sin(P.yaw)) > Math.abs(Math.cos(P.yaw)) ? 'x' : 'z';
      if (it.id === 'dolap' || it.id === 'kasa') { o.key = `k3${it.id}_${c.x}_${c.y}_${c.z}`; game.chests[o.key] = {}; }
      if (it.id === 'cerceve') { const al = typeof album !== 'undefined' ? album : []; if (al[0]) o.photo = `${al[0].title}|${al[0].date}`; o.a = Math.atan2(c.f[0], c.f[2]); }
      if (it.id === 'tabela') { const t = k3bAsk('Tabelaya ne yazılsın?', 'Üssüm'); o.text = t || 'Üssüm'; }
      if (K3B.onPlace[it.id] && K3B.onPlace[it.id](o, c) === false) { game.money += it.tl; return true; } // kurulamadı: parası geri
      k3AddObj(o); showMsg(`${it.ic} ${it.ad} kuruldu. (Shift + E: sök)`); beep(420, 0.06, 'square', 0.03);
      if (k3bLevel() > (K3B.lastLv || 1)) { showMsg(`🏠 Üs seviyesi ${k3bLevel()}! Yeni yapılar açıldı.`); happySound(); } K3B.lastLv = k3bLevel();
      return true;
    }
    return old(slot, ray, ob);
  };
}
function k3bInteract(o) {
  const P = K3.P;
  switch (o.k) {
    case 'kapi': { if (o.open && Math.abs(P.x - o.x - 0.5) < 0.8 && Math.abs(P.z - o.z - 0.5) < 0.8) { showMsg('Kapının içindesin, önce çık.'); return; } o.open = !o.open; k3bRefresh(o); beep(o.open ? 380 : 260, 0.08, 'triangle', 0.04); return; }
    case 'dolap': case 'kasa': {
      if (o.k === 'kasa') { if (!o.code) { const c = k3bAsk('Kasa için 4 haneli bir şifre belirle:'); if (!c || !/^\d{4}$/.test(c)) { showMsg('Şifre 4 rakam olmalı.'); return; } o.code = c; showMsg('🔐 Şifre kaydedildi. Unutma!'); return; } const c = k3bAsk('Kasanın şifresi:'); if (c !== o.code) { showMsg('❌ Yanlış şifre!'); if (typeof sadSound === 'function') sadSound(); return; } }
      if (!game.chests[o.key]) game.chests[o.key] = {}; openChest = o.key; overlay = 'chest'; if (document.pointerLockElement) document.exitPointerLock(); return;
    }
    case 'kitaplik': showMsg(K3B_FACTS[Math.floor(Math.random() * K3B_FACTS.length)]); return;
    case 'tabela': { const t = k3bAsk('Tabelaya ne yazılsın?', o.text); if (t) { o.text = t; k3bRefresh(o); } return; }
    case 'atolye': toggleOverlay('craft'); if (document.pointerLockElement) document.exitPointerLock(); return; // Birleştirici
    case 'firin': if ((game.inv.iron || 0) < 4) { showMsg('🏭 Fırın: 4 Demir → 1 Demir Blok. Demirin yetmiyor.'); return; } game.inv.iron -= 4; game.inv.ironBlock = (game.inv.ironBlock || 0) + 1; K3.float.push({ text: '+1 Demir Blok', t: 1.6, col: '#cfd8dc' }); showMsg('🏭 Demiri erittin: 1 Demir Blok yaptın.'); beep(200, 0.3, 'sawtooth', 0.04, 200); return;
    case 'mutfak': if ((game.inv.wheat || 0) < 3) { showMsg('🍞 Mutfak: 3 Buğday → 1 Ekmek. Buğdayın yetmiyor (tohum ek, hasat et).'); return; } game.inv.wheat -= 3; game.inv.bread = (game.inv.bread || 0) + 1; K3.float.push({ text: '+1 Ekmek', t: 1.6, col: '#c68b4e' }); showMsg('🍞 Ekmek pişirdin!'); happySound(); return;
    case 'saksi': {
      if (o.g === undefined) { if ((game.inv.seed || 0) <= 0) { showMsg('🌱 Saksıya ekmek için tohum lazım.'); return; } game.inv.seed--; o.g = 0; k3bRefresh(o); showMsg('🌱 Tohum ekildi! Yeraltında da büyür.'); return; }
      const st = Math.min(3, Math.floor(o.g / CROP_STAGE_TIME)); if (st < 3) { showMsg(`🌱 Büyüyor (${st + 1}/4).`); return; }
      const w = 1 + Math.floor(Math.random() * 3); game.inv.wheat = (game.inv.wheat || 0) + w; game.inv.seed = (game.inv.seed || 0) + 1; K3.float.push({ text: `+${w} Buğday · +1 Tohum`, t: 1.6, col: '#fbc02d' }); delete o.g; k3bRefresh(o); happySound(); return;
    }
    case 'asansor': { const list = game.k3.objs.filter(q => q.k === 'asansor' && q.x === o.x && q.z === o.z).sort((a, b) => a.y - b.y); if (list.length < 2) { showMsg('🔼 Asansör için aynı yerin altına ya da üstüne ikinci bir asansör kur.'); return; } const nx = list[(list.indexOf(o) + 1) % list.length]; Object.assign(P, { x: nx.x + 0.5, y: nx.y + 0.1, z: nx.z + 0.5, vy: 0 }); showMsg(`🔼 ${Math.max(0, K3_TOP - nx.y)} m katına geldin.`); beep(600, 0.25, 'sine', 0.04, nx.y > o.y ? 300 : -300); return; }
    case 'vitrin': { const S = (game.k3.stats || { ores: {} }).ores, best = K3E_RARE.filter(n => S[n]).slice(-3); showMsg(best.length ? `🏆 Vitrinde: ${best.join(', ')}` : '🏆 Vitrin boş: nadir cevherler bul!'); k3bRefresh(o); return; }
    case 'soba': showMsg('🔥 Sobanın yanında ısındın. Yakınında canın yavaşça dolar.'); return;
    case 'lavabo': game.hp = Math.min(typeof maxHp === 'function' ? maxHp() : 100, game.hp + 5); showMsg('🚰 Su içtin, ferahladın (+5 can).'); beep(900, 0.06, 'sine', 0.03, -300); return;
    case 'sandalye': K3.P.energy = 100; showMsg('🪑 Oturup dinlendin: enerjin doldu.'); return;
    case 'masa': showMsg('Masa. Üssünü güzelleştir!'); return;
    case 'cerceve': { const al = typeof album !== 'undefined' ? album : []; if (!al[0]) { showMsg('Albümde fotoğraf yok: F2 ile çek.'); return; } o.photo = `${al[0].title}|${al[0].date}`; k3bRefresh(o); showMsg('🖼 Çerçeveye son fotoğrafın kondu.'); return; }
    default: if (K3B.acts[o.k]) K3B.acts[o.k](o); else showMsg(`${(K3B_BY[o.k] || {}).ad || 'Yapı'}. (Shift + E: sök)`);
  }
}

// ===== HER KARE: B tuşu, saksı büyümesi, soba sıcaklığı =====
K3H.update.push(dt => {
  if (pressed.has('KeyB') && !(typeof K3X !== 'undefined' && K3X.mount)) { K3B.menu = true; if (document.pointerLockElement) document.exitPointerLock(); beep(700, 0.06, 'triangle', 0.04); }
  for (let n = 1; n <= 9; n++) if (typeof digitPressed === 'function' && digitPressed(n) && (K3B.sel || K3B.tool)) { K3B.sel = null; K3B.tool = null; showMsg('Yapı / alet modundan çıktın.'); }
  const P = K3.P; let warm = false;
  for (const o of game.k3.objs || []) {
    if (o.k === 'saksi' && o.g !== undefined) { const before = Math.min(3, Math.floor(o.g / CROP_STAGE_TIME)); o.g += dt; if (Math.min(3, Math.floor(o.g / CROP_STAGE_TIME)) !== before) k3bRefresh(o); }
    if (o.k === 'soba' && Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z) < 3 && Math.abs(o.y - P.y) < 2) warm = true;
    if (o.k === 'vitrin') { const m = K3.objMesh.get(o); if (m && m.userData.gems) m.userData.gems.rotation.y += dt; }
  }
  if (warm && typeof maxHp === 'function') game.hp = Math.min(maxHp(), game.hp + dt * 3);
});

// ===== EKRAN: YAPI düğmesi, yapı modu bilgisi, menü =====
K3H.hud.push(() => {
  const phone = isPhone(), w = phone ? 150 : 170, y = 68 + w + 8 + 32 + 8;
  K3B.hudY = y + 36; // altına durum yazıları (alet, fener pili...) gelir
  uiButton(14, y, w, 30, K3B.sel ? `🔨 ${K3B_BY[K3B.sel].ad}` : K3B.tool && K3B_BY[K3B.tool] ? `${K3B_BY[K3B.tool].ic} ${K3B_BY[K3B.tool].ad}` : '🔨 YAPI (B)', () => { K3B.menu = true; if (document.pointerLockElement) document.exitPointerLock(); }, { bg: K3B.sel ? '#5d4037' : 'rgba(0,0,0,0.65)', border: '#ffb74d', font: 'bold 12px system-ui, sans-serif' });
  if (K3B.sel) { const it = K3B_BY[K3B.sel], t = `🔨 YAPI: ${it.ic} ${it.ad} · ${it.tl} TL · sağ tık / E: ${it.paint ? 'boya' : 'koy'} · 1-9: çık`; ctx.font = 'bold 13px system-ui, sans-serif'; const tw = ctx.measureText(t).width + 24; ctx.fillStyle = 'rgba(93,64,55,0.9)'; roundRect(VIEW_W / 2 - tw / 2, VIEW_H - 196, tw, 26, 13); ctx.fill(); text(t, VIEW_W / 2, VIEW_H - 178, 'bold 13px system-ui, sans-serif', '#ffe0b2', 'center'); }
});
function k3bMenuDraw() {
  ctx.fillStyle = 'rgba(0,0,0,0.7)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  const x = 40, y = 40, W = VIEW_W - 80, lv = k3bLevel();
  ctx.fillStyle = '#2b1d16'; roundRect(x, y, W, VIEW_H - 80, 14); ctx.fill(); ctx.strokeStyle = '#ffb74d'; ctx.lineWidth = 2; ctx.stroke();
  text('🔨 YAPI MENÜSÜ', x + 22, y + 34, 'bold 20px system-ui, sans-serif', '#ffe0b2');
  text(`🏠 Üs seviyesi ${lv} / 5  ·  💰 ${Math.floor(game.money).toLocaleString('tr-TR')} TL  ·  Seç, sonra sağ tık / E ile koy. Shift + E: sök (yarı parası geri).`, x + 22, y + 58, '13px system-ui, sans-serif', '#d7ccc8');
  const tw = (W - 44 - (K3B_TABS.length - 1) * 6) / K3B_TABS.length; // sekmeler: üs, ışık, aletler, ulaşım, hayvan, bilim
  K3B_TABS.forEach(([id, l], i) => uiButton(x + 22 + i * (tw + 6), y + 70, tw, 30, l, () => { K3B.tab = id; }, { bg: K3B.tab === id ? '#8d6e63' : '#3e2723', border: K3B.tab === id ? '#ffd54f' : '#6d4c41', font: 'bold 12px system-ui, sans-serif' }));
  const cols = 5, cw = (W - 44 - (cols - 1) * 8) / cols, ch = 40, list = K3B_ITEMS.filter(it => (it.tab || 'us') === K3B.tab), T = game.k3t || {};
  list.forEach((it, i) => {
    const bx = x + 22 + (i % cols) * (cw + 8), by = y + 110 + Math.floor(i / cols) * (ch + 6), lock = lv < (it.lv || 1), on = K3B.sel === it.id || (it.buy && K3B.tool === it.id);
    const own = it.buy && T[it.id], price = it.buy && it.max ? (own >= it.max ? null : it.tl * ((own || 0) + 1)) : own ? null : it.tl;
    uiButton(bx, by, cw, ch, '', () => {
      if (lock) { showMsg(`${it.ad}: üs seviyesi ${it.lv} gerekiyor.`); return; }
      if (it.act) { it.act(); return; } // düğme: hemen çalışır (plan kaydet, kazı modu...)
      if (it.buy) { // alet / yükseltme: bir kez alınır (yükseltmenin seviyeleri var)
        if (price !== null && (!own || it.max)) { if (game.money < price) { showMsg(`Paran yetmiyor (${price} TL).`); return; } game.money -= price; game.k3t = Object.assign(game.k3t || {}, { [it.id]: (T[it.id] || 0) + 1 }); showMsg(`${it.ic} ${it.ad} ${it.max ? `seviye ${game.k3t[it.id]}` : 'senin'}! ${it.info || ''}`); happySound(); if (!it.equip) return; }
        if (it.equip) { K3B.tool = K3B.tool === it.id ? null : it.id; K3B.sel = null; K3B.menu = false; showMsg(K3B.tool ? `${it.ic} ${it.ad} elinde. ${it.info || ''} (1-9: bırak)` : `${it.ad} bırakıldı.`); }
        return;
      }
      K3B.sel = it.id; K3B.tool = null; K3B.menu = false; showMsg(`🔨 ${it.ad} seçildi: bakıp sağ tık / E. Çıkmak için 1-9.`);
    }, { bg: on ? '#795548' : lock ? '#3e2723' : '#4e342e', border: on ? '#ffd54f' : '#8d6e63' });
    if (it.col) { ctx.fillStyle = it.col; ctx.fillRect(bx + 8, by + 11, 18, 18); } else text(it.ic, bx + 16, by + 27, '18px system-ui, sans-serif', '#fff', 'center');
    text(fitText(it.ad, 'bold 12px system-ui, sans-serif', cw - 40), bx + 32, by + 17, 'bold 12px system-ui, sans-serif', lock ? '#8d6e63' : '#fff');
    const sub = lock ? `🔒 Seviye ${it.lv}` : it.act ? (it.sub ? it.sub() : 'tıkla') : it.buy ? (price === null ? (it.equip ? (on ? '✋ elinde' : '✔ sende · seç') : `✔ tam (${own})`) : `${price} TL${it.max ? ` · sv ${(own || 0) + 1}` : ''}`) : `${it.tl} TL`;
    text(fitText(sub, '11px system-ui, sans-serif', cw - 40), bx + 32, by + 32, '11px system-ui, sans-serif', lock ? '#a1887f' : '#ffcc80');
  });
  uiButton(x + W - 150, y + 14, 130, 32, '✕ KAPAT (B)', () => { K3B.menu = false; }, { bg: '#c62828', font: 'bold 13px system-ui, sans-serif' });
  if (K3B.sel) uiButton(x + W - 300, y + 14, 140, 32, 'Yapı modunu bırak', () => { K3B.sel = null; K3B.menu = false; }, { bg: '#455a64', font: 'bold 12px system-ui, sans-serif' });
}

// ===== İLK KAREDE: cam saydam olsun =====
K3H.render.push(() => { if (!K3B.ready && K3.mats && K3.mats.cam) { K3B.ready = true; Object.assign(K3.mats.cam, { transparent: true, opacity: 0.45, depthWrite: false }); K3.mats.cam.needsUpdate = true; K3B.lastLv = k3bLevel(); } });
