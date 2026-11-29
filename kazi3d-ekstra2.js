// =====================================================================================
// YERALTI 2 — 300 FİKİR: 2. PAKET — MAĞARALAR, YERALTI YERLERİ, CEVHER VE HAZİNE
// 21 sarkıt-dikit · 24 parlayan mantar mağarası · 25 kristal salonu · 27 lav gölü · 28 terk edilmiş maden
// 30 sütunlu sarnıç · 32 gizli oda · 37 derinliğe göre mağara türleri · 38 keşfedilen yerler · 39 keşif yüzdesi
// 40 tabelalar · 81 Türkiye'ye özel cevherler · 82 altın damarları · 83 geod · 85 meteor taşı
// 88 sandık türleri (tahta, demir, altın) · 89 sandık açılınca ışık ve parıltı
// =====================================================================================
const K3E2 = { places: [], deco: {}, notes: [], lights: [], checkT: 0, flashes: [] };

// ===== TÜRKİYE'YE ÖZEL CEVHERLER (81), GEOD (83), METEOR (85), GİZLİ DUVAR (32) =====
const B_BOR = 23, B_KROM = 24, B_MERMER = 25, B_LULE = 26, B_OLTU = 27, B_GEOD = 28, B_METEOR = 29, B_GIZLI = 30;
const K3E2_ORES = [ // [blok, ad, envanter anahtarı, fiyat (TL), kristal rengi, parlama, derinlik aralığı, damar sayısı (her 1000 m²), ilk bulunca bilgi]
  [B_MERMER, 'Mermer', 'mermer', 4, '#f5f5f5', '#9e9e9e', 6, 30, 7, 'Marmara Adası mermeriyle ünlüdür; "Marmara" adı mermerden gelir.'],
  [B_LULE, 'Lületaşı', 'luletasi', 12, '#fff3e0', '#bcaaa4', 14, 36, 3, 'Lületaşı Eskişehir\'de çıkar. Yumuşaktır, oymacılıkta kullanılır.'],
  [B_KROM, 'Krom', 'krom', 8, '#90a4ae', '#455a64', 18, 50, 4, 'Krom, paslanmaz çeliği parlak ve sağlam yapar. Türkiye önemli krom üreticilerindendir.'],
  [B_BOR, 'Bor', 'bor', 15, '#e8f5e9', '#66bb6a', 24, 56, 3, 'Türkiye, dünyadaki bor rezervlerinin yaklaşık %73\'üne sahip! Bor; cam, deterjan ve roket yakıtında kullanılır.'],
  [B_OLTU, 'Oltu Taşı', 'oltu', 18, '#212121', '#424242', 34, 62, 2, 'Oltu taşı Erzurum\'un Oltu ilçesinde çıkan siyah, parlak bir taştır; takı yapılır.'],
  [B_METEOR, 'Meteor Taşı', 'meteor', 60, '#ffab40', '#ff6d00', 60, 74, 0, 'Meteor taşı uzaydan düşmüş bir taştır! Çok nadir bulunur.'],
];
for (const [b, ad, key, price, gem, glow] of K3E2_ORES) {
  K3_INFO[b] = { ad, sert: b === B_MERMER ? 1.2 : b === B_METEOR ? 2.2 : 1.5, t2: 'K3E2_' + key.toUpperCase(), gem, glow };
  const t = 200 + b; T['K3E2_' + key.toUpperCase()] = t; // oyunun envanteri için yeni cevher türü
  ORES[t] = { key, name: ad, price, color: gem === '#212121' ? '#616161' : gem };
  ORE_BY_KEY[key] = ORES[t]; ITEM_NAMES[key] = ad;
  if (!ORE_LIST.includes(t)) ORE_LIST.push(t); // tüccara satılır
  if (!INV_ORDER.includes(key)) INV_ORDER.push(key); // çantada görünür
}
K3_INFO[B_GEOD] = { ad: 'Geod', sert: 1.4, t2: 'AMETHYST', gem: '#b388ff', glow: '#6a1b9a' }; // içi kristal dolu taş
K3_INFO[B_GIZLI] = { ad: 'Garip renkli duvar', sert: 1.0, t2: 'STONE' }; // parlamaz: taştan biraz farklı renkte düz blok
K3_PAINT.gizli = ['kaya', '#a8927c', 1.25];
if (typeof k3MatKey === 'function') { const old = k3MatKey; k3MatKey = function (t, top) { return t === B_GIZLI ? 'gizli' : old(t, top); }; }
function k3e2InvInit() { if (game && game.inv) for (const r of K3E2_ORES) if (typeof game.inv[r[2]] !== 'number') game.inv[r[2]] = 0; }
if (typeof invCount === 'function') { const old = invCount; invCount = function () { k3e2InvInit(); return old() + K3E2_ORES.reduce((s, r) => s + (game.inv[r[2]] || 0), 0); }; } // satışta sayılsın
if (typeof k3Give === 'function') { const old = k3Give; k3Give = function (t2name) { k3e2InvInit(); return old(t2name); }; }

// ===== DÜNYA ÜRETİMİNE EKLER: yerler, damarlar (aynı tohumla hep aynı yerde) =====
if (typeof k3Generate === 'function') {
  const old = k3Generate;
  k3Generate = function (seed) { old(seed); try { k3e2Generate(seed); } catch (e) { console.warn('yeni yerler kurulamadı', e); } };
}
function k3e2Generate(seed) {
  const V = K3.V; let s = (seed * 7919 + 13) % 233280; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const ok = (x, y, z) => x > 1 && z > 1 && x < K3_SX - 2 && z < K3_SZ - 2 && y > 4 && y < K3_TOP - 2;
  const set = (x, y, z, t) => { if (ok(x, y, z)) V[k3Idx(x, y, z)] = t; };
  const ell = (cx, cy, cz, rx, ry, rz, fn) => { for (let y = Math.floor(cy - ry); y <= cy + ry; y++) for (let z = Math.floor(cz - rz); z <= cz + rz; z++) for (let x = Math.floor(cx - rx); x <= cx + rx; x++) { const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2; if (e <= 1) fn(x, y, z, e); } };
  K3E2.places = [];
  // 30) sütunlu sarnıç (20 m derinde): su tabanı, kum taşı sütunlar
  { const x0 = 13, z0 = 18, y0 = K3_TOP - 21; for (let y = y0 - 1; y <= y0 + 6; y++) for (let z = z0 - 1; z <= z0 + 14; z++) for (let x = x0 - 1; x <= x0 + 14; x++) { const wall = x < x0 || x > x0 + 13 || z < z0 || z > z0 + 13 || y < y0 || y > y0 + 5; set(x, y, z, wall ? B_TAS : y === y0 ? B_SU : ((x - x0) % 4 === 1 && (z - z0) % 4 === 1 ? B_KUMTASI : B_HAVA)); }
    K3E2.places.push({ name: 'Yeraltı Sarnıcı', icon: '🏛', box: [x0, y0, z0, x0 + 13, y0 + 5, z0 + 13], dest: { x: x0 + 7, y: y0 + 1, z: z0 + 7 } }); }
  // 28) terk edilmiş eski maden (32 m derinde): uzun tünel
  { const y0 = K3_TOP - 33, z0 = 78; for (let x = 28; x <= 82; x++) for (let z = z0 - 1; z <= z0 + 1; z++) { set(x, y0 - 1, z, B_TAS); for (let y = y0; y <= y0 + 2; y++) set(x, y, z, B_HAVA); }
    K3E2.places.push({ name: 'Terk Edilmiş Maden', icon: '⛏', box: [28, y0, z0 - 1, 82, y0 + 2, z0 + 1], dest: { x: 55, y: y0, z: z0 + 0.5 }, mine: { y0, z0 } }); }
  // 24) parlayan mantar mağarası (40 m)
  { const c = [30, K3_TOP - 41, 60]; ell(c[0], c[1], c[2], 6, 3.5, 6, (x, y, z) => set(x, y, z, B_HAVA)); K3E2.places.push({ name: 'Mantar Mağarası', icon: '🍄', box: [c[0] - 6, c[1] - 3, c[2] - 6, c[0] + 6, c[1] + 3, c[2] + 6], dest: { x: c[0], y: c[1] - 2, z: c[2] }, glow: '#40c4ff', c }); }
  // 25) kristal salonu (52 m)
  { const c = [74, K3_TOP - 53, 70]; ell(c[0], c[1], c[2], 7, 4.5, 7, (x, y, z) => set(x, y, z, B_HAVA)); K3E2.places.push({ name: 'Kristal Salonu', icon: '💎', box: [c[0] - 7, c[1] - 4, c[2] - 7, c[0] + 7, c[1] + 4, c[2] + 7], dest: { x: c[0], y: c[1] - 3, z: c[2] }, glow: '#e040fb', c }); }
  // 27) lav gölü (en dipte, 68 m): üstü boş, altı lav
  { const c = [62, 12, 22]; ell(c[0], c[1] + 2, c[2], 8, 4, 7, (x, y, z) => set(x, y, z, B_HAVA)); ell(c[0], c[1] - 1, c[2], 7, 2, 6, (x, y, z) => { if (y <= c[1]) set(x, y, z, B_LAV); });
    K3E2.places.push({ name: 'Lav Gölü', icon: '🌋', box: [c[0] - 8, c[1] - 2, c[2] - 7, c[0] + 8, c[1] + 6, c[2] + 7], dest: { x: c[0] - 8, y: c[1] + 1, z: c[2] }, glow: '#ff6d00', c, lava: true }); }
  // 32) gizli oda: garip renkli duvarla çevrili, içinde altın sandık
  { const cand = [[84, K3_TOP - 44, 86], [11, K3_TOP - 40, 86], [86, K3_TOP - 38, 12]], [gx, gy, gz] = cand[seed % cand.length];
    for (let y = gy - 1; y <= gy + 3; y++) for (let z = gz - 2; z <= gz + 3; z++) for (let x = gx - 2; x <= gx + 3; x++) { const wall = x === gx - 2 || x === gx + 3 || z === gz - 2 || z === gz + 3 || y === gy - 1 || y === gy + 3; set(x, y, z, wall ? B_GIZLI : B_HAVA); }
    K3E2.places.push({ name: 'Gizli Oda', icon: '🗝', box: [gx - 1, gy, gz - 1, gx + 2, gy + 2, gz + 2], dest: { x: gx + 0.5, y: gy, z: gz + 0.5 }, secret: true });
    if (!K3.chests.some(c => c.x === gx && c.y === gy && c.z === gz)) K3.chests.push({ x: gx, y: gy, z: gz, d: K3_TOP - gy, open: false, rot: 0, kind: 'altin', secret: true }); }
  // 82) altın damarları: duvar boyunca uzanan uzun damarlar
  for (let i = 0; i < 8; i++) { const ax = R() < 0.5, len = 8 + Math.floor(R() * 8); let x = 4 + Math.floor(R() * (K3_SX - 8)), y = K3_TOP - 16 - Math.floor(R() * 26), z = 4 + Math.floor(R() * (K3_SZ - 8)); for (let k = 0; k < len; k++) { const t = ok(x, y, z) ? V[k3Idx(x, y, z)] : -1; if (t === B_TAS || t === B_TOPRAK) V[k3Idx(x, y, z)] = B_ALTIN; if (ax) x++; else z++; if (R() < 0.25) y += R() < 0.5 ? 1 : -1; } }
  // 81, 85) Türk cevherleri ve meteor taşı damarları
  for (const [b, , , , , , dMin, dMax, per] of K3E2_ORES) {
    const n = b === B_METEOR ? 3 : Math.round(K3_SX * K3_SZ / 1000 * per);
    for (let i = 0; i < n; i++) { let x = 2 + Math.floor(R() * (K3_SX - 4)), y = K3_TOP - dMin - Math.floor(R() * (dMax - dMin)), z = 2 + Math.floor(R() * (K3_SZ - 4)); const sz = b === B_METEOR ? 1 : 2 + Math.floor(R() * 3); for (let k = 0; k < sz; k++) { if (ok(x, y, z) && V[k3Idx(x, y, z)] === B_TAS) V[k3Idx(x, y, z)] = b; x += Math.round(R() * 2 - 1); y += Math.round(R() * 2 - 1); z += Math.round(R() * 2 - 1); } }
  }
  // 83) geodlar
  for (let i = 0; i < 18; i++) { const x = 2 + Math.floor(R() * (K3_SX - 4)), y = K3_TOP - 30 - Math.floor(R() * 35), z = 2 + Math.floor(R() * (K3_SZ - 4)); if (ok(x, y, z) && V[k3Idx(x, y, z)] === B_TAS) V[k3Idx(x, y, z)] = B_GEOD; }
  // sandıklar katı bloğun içinde kalmasın; 88) derinliğe göre sandık türü
  K3.chests = K3.chests.filter(c => k3Get(c.x, c.y, c.z) === B_HAVA);
  // altın sandık nadir: sadece en derindeki 3 sandık (+ gizli odadaki); 35 m'den aşağısı demir, gerisi tahta
  const deep = K3.chests.filter(c => !c.kind && !c.first).sort((a, b) => b.d - a.d);
  deep.forEach((c, i) => { c.kind = i < 3 ? 'altin' : c.d > 35 ? 'demir' : 'tahta'; });
  for (const c of K3.chests) if (!c.kind) c.kind = 'tahta';
}

// ===== İLK KAREDE: süsler (sarkıt, dikit, kristal, mantar), tabelalar, eski madenin eşyaları, ışıklar =====
function k3e2Init(G) {
  K3E2.ready = true;
  K3E2.flashL = new THREE.PointLight('#ffd54f', 0, 8, 1.5); K3E2.flashL.position.set(0, -50, 0); G.scene.add(K3E2.flashL); // sandık parıltısı: baştan bir kez, sönük
  const mk = (geo, mat, n) => { const m = new THREE.InstancedMesh(geo, mat, n); m.count = 0; G.scene.add(m); return m; };
  const stone = new THREE.MeshStandardMaterial({ color: '#9e958c', roughness: 0.9 });
  K3E2.meshes = {
    sarkit: mk(new THREE.ConeGeometry(0.16, 0.9, 6).rotateX(Math.PI).translate(0, -0.45, 0), stone, 700), // tavandan aşağı sarkar: tabanı tavanda, ucu aşağıda
    dikit: mk(new THREE.ConeGeometry(0.2, 0.8, 6).translate(0, 0.4, 0), stone, 500),
    kristal: mk(new THREE.OctahedronGeometry(0.22).scale(0.7, 2.2, 0.7).translate(0, 0.35, 0), new THREE.MeshStandardMaterial({ color: '#ea80fc', emissive: '#aa00ff', emissiveIntensity: 1.1, roughness: 0.15, metalness: 0.2, transparent: true, opacity: 0.9 }), 400),
    mantarSap: mk(new THREE.CylinderGeometry(0.05, 0.07, 0.35, 6).translate(0, 0.17, 0), new THREE.MeshStandardMaterial({ color: '#e0f7fa', emissive: '#80deea', emissiveIntensity: 0.4 }), 260),
    mantarSapka: mk(new THREE.SphereGeometry(0.2, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2).translate(0, 0.33, 0), new THREE.MeshStandardMaterial({ color: '#40c4ff', emissive: '#00b0ff', emissiveIntensity: 1.3 }), 260),
  };
  K3E2.meshes.sarkit.geometry.computeBoundingSphere();
  k3e2Decorate();
  // yerlerin ışıkları (kristal, mantar, lav) ve tabelalar
  for (const p of K3E2.places) {
    if (p.glow) { const L = new THREE.PointLight(p.glow, 1.1, 18, 1.6); L.position.set(p.c[0] + 0.5, p.c[1] + 1, p.c[2] + 0.5); G.scene.add(L); }
    if (!p.secret) k3e2Sign(G, p.dest.x, p.dest.y, p.dest.z + (p.mine ? 1.1 : 0), `${p.icon} ${p.name.toUpperCase()}`);
  }
  const r = K3.room; k3e2Sign(G, r.x - 2.2, r.y, r.z + 1.8, '⬆ ÇIKIŞ: merdiven'); // 40) maden odasında yön tabelası
  // 28) eski madenin destekleri, rayları, vagonu ve notları
  const M = K3E2.places.find(p => p.mine);
  if (M) {
    const { y0, z0 } = M.mine, wood = new THREE.MeshStandardMaterial({ color: '#4e3420', roughness: 0.95 }), iron = new THREE.MeshStandardMaterial({ color: '#6d6d6d', metalness: 0.6, roughness: 0.5 }), grp = new THREE.Group();
    for (let x = 30; x <= 80; x += 5) { for (const dz of [-1.35, 1.35]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.2, 3, 0.2), wood); p.position.set(x, y0 + 1.5, z0 + 0.5 + dz); grp.add(p); } const t = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.22, 3), wood); t.position.set(x, y0 + 2.85, z0 + 0.5); grp.add(t); }
    for (let x = 29; x <= 70; x += 1) { if (x % 13 === 5) continue; for (const dz of [-0.35, 0.35]) { const r2 = new THREE.Mesh(new THREE.BoxGeometry(1, 0.06, 0.06), iron); r2.position.set(x + 0.5, y0 + 0.05, z0 + 0.5 + dz); grp.add(r2); } const sl = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.05, 1), wood); sl.position.set(x + 0.5, y0 + 0.03, z0 + 0.5); grp.add(sl); } // kırık raylar
    const cart = new THREE.Group(), cm = new THREE.MeshStandardMaterial({ color: '#5d4037', roughness: 0.8 }); cart.add(new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.7, 0.9), cm)); for (const [a, b] of [[-0.45, -0.45], [0.45, -0.45], [-0.45, 0.45], [0.45, 0.45]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 0.06, 10), iron); w.rotation.x = Math.PI / 2; w.position.set(a, -0.35, b); cart.add(w); } cart.position.set(66.5, y0 + 0.55, z0 + 0.5); cart.rotation.y = 0.15; grp.add(cart);
    G.scene.add(grp);
    K3E2.notes = [
      { x: 33, z: z0 + 0.5, y: y0, text: '📜 Eski not: "Bu madeni 1923\'te açtık. Derinlerde parlayan bir kristal salonu olduğu söylenir..."' },
      { x: 55, z: z0 + 0.5, y: y0, text: '📜 Eski not: "Raylar doğuda bitiyor, vagonu burada bıraktık. Lav gölü en dipte; sakın yaklaşma, çok sıcak!"' },
      { x: 78, z: z0 + 0.5, y: y0, text: '📜 Eski not: "Garip renkli bir duvar gördüm. Arkasında bir oda olabilir mi? Haritanın köşelerine bak..."' },
    ];
    for (const n of K3E2.notes) { const paper = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.02, 0.35), new THREE.MeshStandardMaterial({ color: '#f5e6c8', emissive: '#3e2f1a', emissiveIntensity: 0.3 })), box = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.5, 0.6), wood); box.position.set(n.x, n.y + 0.25, n.z + 0.9); paper.position.set(n.x, n.y + 0.51, n.z + 0.9); paper.rotation.y = 0.3; G.scene.add(box, paper); }
  }
  // 88) sandık türleri: demir ve altın sandık renkleri
  for (const c of K3.chests) if (c.m && c.kind && c.kind !== 'tahta') c.m.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === '6e3f1f') { o.material = o.material.clone(); o.material.color.set(c.kind === 'altin' ? '#c9a227' : '#78858f'); o.material.metalness = 0.6; o.material.roughness = 0.35; } });
}
function k3e2Sign(G, x, y, z, txt) { // iki yüzlü tabela (direk üstünde)
  const t = k3SignTex([txt], '#3e2723', '#ffe082'), m = new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide, roughness: 0.8 });
  const b = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.68), m); b.position.set(x, y + 1.9, z); G.scene.add(b);
  const p = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.6, 0.08), new THREE.MeshStandardMaterial({ color: '#4e3420' })); p.position.set(x, y + 0.8, z); G.scene.add(p);
  K3E2.signs = K3E2.signs || []; K3E2.signs.push(b);
}
function k3e2Decorate() { // mağaralara süs dağıt (kazılmış yerlere ve kapalı alanlara konmaz)
  const D = K3E2.deco = { sarkit: [], dikit: [], kristal: [], mantar: [] };
  let s = (game.k3.seed * 31 + 7) % 233280; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const inPlace = (x, y, z, name) => { const p = K3E2.places.find(q => q.name === name); if (!p) return false; const [x0, y0, z0, x1, y1, z1] = p.box; return x >= x0 && x <= x1 && y >= y0 && y <= y1 && z >= z0 && z <= z1; };
  for (let i = 0; i < 26000; i++) {
    const x = 2 + Math.floor(R() * (K3_SX - 4)), y = 6 + Math.floor(R() * (K3_TOP - 16)), z = 2 + Math.floor(R() * (K3_SZ - 4)), d = K3_TOP - y;
    if (k3Get(x, y, z) !== B_HAVA || d < 9) continue;
    const up = k3Get(x, y + 1, z), dn = k3Get(x, y - 1, z), solidUp = up !== B_HAVA && up !== B_SU && up !== B_LAV, solidDn = dn !== B_HAVA && dn !== B_SU && dn !== B_LAV;
    const crystalZone = d > 45 || inPlace(x, y, z, 'Kristal Salonu'), mushZone = (d > 32 && d < 50) || inPlace(x, y, z, 'Mantar Mağarası');
    const r = R(), sc = 0.6 + R() * 0.9, rot = R() * 6.28;
    if (solidUp && D.sarkit.length < 700 && r < 0.5) D.sarkit.push({ x, y, z, sx: x, sy: y + 1, sz: z, sc, rot });
    else if (solidDn && crystalZone && D.kristal.length < 400 && r < (inPlace(x, y, z, 'Kristal Salonu') ? 0.95 : 0.25)) D.kristal.push({ x, y, z, sx: x, sy: y - 1, sz: z, sc, rot });
    else if (solidDn && mushZone && D.mantar.length < 260 && r < (inPlace(x, y, z, 'Mantar Mağarası') ? 0.95 : 0.2)) D.mantar.push({ x, y, z, sx: x, sy: y - 1, sz: z, sc, rot });
    else if (solidDn && D.dikit.length < 500 && r < 0.55) D.dikit.push({ x, y, z, sx: x, sy: y - 1, sz: z, sc, rot });
  }
  k3e2Rebuild();
}
function k3e2Rebuild() {
  const D = K3E2.deco, M = K3E2.meshes, m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s = new THREE.Vector3();
  const fill = (mesh, list, yOff) => { list.forEach((d, i) => { e.set(0, d.rot, 0); q.setFromEuler(e); m.compose(v.set(d.x + 0.5 + Math.cos(d.rot) * 0.2, d.y + yOff, d.z + 0.5 + Math.sin(d.rot) * 0.2), q, s.set(d.sc, d.sc, d.sc)); mesh.setMatrixAt(i, m); }); mesh.count = list.length; mesh.instanceMatrix.needsUpdate = true; };
  fill(M.sarkit, D.sarkit, 1); fill(M.dikit, D.dikit, 0); fill(M.kristal, D.kristal, 0); fill(M.mantarSap, D.mantar, 0); fill(M.mantarSapka, D.mantar, 0);
}
function k3e2Unsupported() { // dayandığı blok kazılan süsler kalkar
  const D = K3E2.deco; let ch = false;
  for (const k in D) { const n = D[k].length; D[k] = D[k].filter(d => { const t = k3Get(d.sx, d.sy, d.sz), own = k3Get(d.x, d.y, d.z); return t !== B_HAVA && t !== B_SU && own === B_HAVA; }); if (D[k].length !== n) ch = true; }
  if (ch) k3e2Rebuild();
}

// ===== KAZI: geod (83), ilk bulunca bilgi (81), süslerin düşmesi =====
if (typeof k3Break === 'function') {
  const old = k3Break;
  k3Break = function (ray) {
    const t = ray.type, i = k3Idx(ray.x, ray.y, ray.z); old(ray);
    if (K3.V[i] !== B_HAVA) return;
    if (t === B_GEOD) { for (let k = 0; k < 3; k++) k3Give('AMETHYST'); showMsg('💜 Geodu kırdın! İçinden kristaller çıktı.'); for (let k = 0; k < 20; k++) K3.parts.push({ x: ray.x + 0.5, y: ray.y + 0.5, z: ray.z + 0.5, vx: (Math.random() - 0.5) * 4, vy: Math.random() * 4, vz: (Math.random() - 0.5) * 4, t: 1, col: '#e040fb' }); }
    const ore = K3E2_ORES.find(r => r[0] === t);
    if (ore) { const seen = game.k3.seenOres || (game.k3.seenOres = []); if (!seen.includes(ore[2])) { seen.push(ore[2]); setTimeout(() => showMsg(`🇹🇷 İlk ${ore[1]}! ${ore[9]}`), 300); happySound(); } }
    if (t === B_GIZLI) { const p = K3E2.places.find(q => q.secret); if (p && !(game.k3.found || []).includes(p.name)) showMsg('🗝 Bu duvarın arkasında bir oda var gibi...'); }
    if (K3E2.ready) k3e2Unsupported();
  };
}
if (typeof k3Explode === 'function') { const old = k3Explode; k3Explode = function (x, y, z) { old(x, y, z); if (K3E2.ready) k3e2Unsupported(); }; }

// ===== SANDIKLAR: türüne göre ödül (88), açılınca ışık ve parıltı (89) =====
if (typeof k3OpenChest === 'function') {
  const old = k3OpenChest;
  k3OpenChest = function (c) {
    old(c);
    if (c.kind === 'demir') k3WithInvDiff(() => { game.inv.gold += 2; game.inv.emerald += 2; });
    if (c.kind === 'altin') k3WithInvDiff(() => { lootChest(0, 0); game.inv.diamond += 2; game.inv.gold += 4; });
    if (c.kind && c.kind !== 'tahta') showMsg(c.kind === 'altin' ? '🏆 ALTIN SANDIK! İçinden elmas ve altın çıktı.' : '🔩 Demir sandık: içinden altın ve zümrüt çıktı.');
    const L = K3E2.flashL; if (L) { L.color.set(c.kind === 'altin' ? '#ffd54f' : '#fff3c4'); L.position.set(c.x + 0.5, c.y + 1, c.z + 0.5); K3E2.flashT = 1.6; } // tek ışık taşınır (ışık sayısı değişmez)
    for (let k = 0; k < 40; k++) K3.parts.push({ x: c.x + 0.5, y: c.y + 0.7, z: c.z + 0.5, vx: (Math.random() - 0.5) * 2.5, vy: 1.5 + Math.random() * 3.5, vz: (Math.random() - 0.5) * 2.5, t: 1.2 + Math.random() * 0.8, col: Math.random() < 0.5 ? '#fff59d' : '#ffd54f' });
  };
}

// ===== HER KARE: süsleri kur, keşif (38, 39), lav (27), notlar (28) =====
K3H.render.push(G => { if (!K3E2.ready) k3e2Init(G); });
K3H.update.push(dt => {
  const P = K3.P, S = game.k3; if (!S.found) S.found = []; if (!S.sect) S.sect = [];
  if (K3E2.flashL) { K3E2.flashT = Math.max(0, (K3E2.flashT || 0) - dt); K3E2.flashL.intensity = K3E2.flashT * 1.4; } // sandık parıltısı söner
  // 27) lav: içine girilmez, yanına gelince uyarı
  const feet = k3Get(Math.floor(P.x), Math.floor(P.y + 0.1), Math.floor(P.z));
  if (feet === B_LAV) { game.hp = Math.max(0, game.hp - 45 * dt); K3.hurt = 0.7; P.vy = 7; if (message.t <= 0) showMsg('🔥 Lav! Çok sıcak, hemen çık!'); }
  K3E2.checkT -= dt; if (K3E2.checkT > 0) return; K3E2.checkT = 0.4;
  const lava = K3E2.places.find(p => p.lava); K3E2.hot = lava && Math.hypot(P.x - lava.c[0], P.y - lava.c[1], P.z - lava.c[2]) < 11;
  // 38) yer keşfi
  for (const p of K3E2.places) { if (S.found.includes(p.name)) continue; const [x0, y0, z0, x1, y1, z1] = p.box; if (P.x >= x0 && P.x <= x1 + 1 && P.y >= y0 - 1 && P.y <= y1 + 1 && P.z >= z0 && P.z <= z1 + 1) { S.found.push(p.name); showMsg(`📍 Keşfettin: ${p.icon} ${p.name}! (+20 XP)`); try { gainXp(20); } catch (e) { /* XP yok */ } happySound(); } }
  // 39) keşif yüzdesi: dünya 4x4 bölge x 4 derinlik katmanı
  const d = K3_TOP - P.y; if (d > 3) { const id = Math.floor(P.x / (K3_SX / 4)) + Math.floor(P.z / (K3_SZ / 4)) * 4 + Math.min(3, Math.floor(d / 20)) * 16; if (!S.sect.includes(id)) S.sect.push(id); }
  // 28) eski notlar: yanına gelince okunur
  K3E2.note = K3E2.notes.find(n => Math.hypot(P.x - n.x, P.z - n.z - 0.9) < 2.2 && Math.abs(P.y - n.y) < 2) || null;
});
K3H.hud.push(() => {
  if (K3E2.note) { const t = K3E2.note.text; ctx.font = '14px system-ui, sans-serif'; const w = Math.min(VIEW_W - 60, ctx.measureText(t).width + 30); ctx.fillStyle = 'rgba(62,39,35,0.92)'; roundRect(VIEW_W / 2 - w / 2, VIEW_H / 2 + 70, w, 34, 10); ctx.fill(); text(fitText(t, '14px system-ui, sans-serif', w - 20), VIEW_W / 2, VIEW_H / 2 + 92, '14px system-ui, sans-serif', '#ffe0b2', 'center'); }
  if (K3E2.hot) text('🔥 Çok sıcak! Lav gölü yakında — dikkatli ol', VIEW_W / 2, VIEW_H / 2 + 130, 'bold 14px system-ui, sans-serif', '#ff9e80', 'center');
});
// YER ARA listesine keşfedilen yerler; istatistiğe keşif
if (typeof k3Places === 'function') { const old = k3Places; k3Places = function () { return old().concat(K3E2.places.filter(p => (game.k3.found || []).includes(p.name)).map(p => ({ name: `${p.icon} ${p.name}`, x: p.dest.x, y: p.dest.y, z: p.dest.z }))); }; }
if (typeof k3eStatsPanel === 'function') {
  const old = k3eStatsPanel;
  k3eStatsPanel = function () {
    old();
    const x = (VIEW_W - 640) / 2, y = 70, S = game.k3, f = S.found || [];
    text(`📍 Keşif: %${Math.round((S.sect || []).length / 64 * 100)} · Bulunan yerler: ${f.length}/${K3E2.places.length}`, x + 30, y + 362, 'bold 15px system-ui, sans-serif', '#80deea');
    text(fitText(K3E2.places.map(p => f.includes(p.name) ? `${p.icon} ${p.name}` : '❔ ???').join('  ·  '), '13px system-ui, sans-serif', 580), x + 30, y + 390, '13px system-ui, sans-serif', '#cfd8dc');
  };
}
