// =====================================================================================
// YERALTI 2 — 300 FİKİR: 4. PAKET (2. KISIM) — ULAŞIM, YÜZEY DÜNYASI, HAYVANLAR
// 101 vagon (vardı) · 102 ray makası · 103 kaydırak · 104 zip-line · 105 teleferik · 106 kuyu kova asansörü · 107 matkap aracı
// 108/114 bisiklet · 109 kano · 110 otomatik yük vagonu · 111 hızlı yolculuk · 112 kavşak isimleri · 113 at · 115 traktör
// 116 kar motoru · 117 balon · 118 paraşüt · 119 otobüs durağı · 120 vagon yarışı
// 121 köy (evler, çeşme, kuyu, cami, okul) · 122 muhtarın görevleri · 123 ağaç kesme / fidan · 124 rüzgâr değirmeni
// 125 inek ve tavuk · 126 arı kovanı · 127 meyve ağaçları · 128 sulama kanalı · 129 dağ ve zirve bayrağı · 130 dere ve köprü
// 131 gözlem kulesi · 132 köy pazarı · 133 korkuluk · 134 kuşlar · 135 kelebek ve çiçek tarlası · 136 ağustos böceği
// 137 donmuş göl · 138 bahar · 139 sonbahar yaprakları · 140 maden kapısı
// 141 maden köpeği · 142 kedi · 143 kanarya · 144 köstebek · 145 eşek · 146 mağara balıkları · 147 parlayan kelebekler
// 148 kaplumbağa · 149 isim · 150 bakım · 151 kıyafet · 152 takip/bekle (U) · 153 kayıp yavru kedi · 154 hayvan albümü
// 155 veteriner · 156 kuş evi · 157 kümes · 158 ahır · 159 hayvan yarışması · 160 hayvanla fotoğraf · 96 cevher kamyonu
// =====================================================================================
const K3Y = { ready: false, mobs: [], pets: [], trees: [], npcs: [], ladders: [], wells: [], fx: [], birdT: 0, juncT: 0, seeT: 0 };
const B_TUGLA = 43, B_KIREMIT = 44, B_SIVA = 45;
K3H.hud = K3H.hud || [];
K3_INFO[B_TUGLA] = { ad: 'Tuğla duvar', sert: 1.0 }; K3_INFO[B_KIREMIT] = { ad: 'Kiremit', sert: 0.8 }; K3_INFO[B_SIVA] = { ad: 'Sıvalı duvar', sert: 0.9 };
Object.assign(K3_PAINT, { tugla: ['tugla', null, 1], kiremit: ['kiremit', null, 1], siva: ['siva', '#f3eee6', 1.1] });
if (typeof k3MatKey === 'function') { const old = k3MatKey; k3MatKey = function (t, top) { return t === B_TUGLA ? 'tugla' : t === B_KIREMIT ? 'kiremit' : t === B_SIVA ? 'siva' : old(t, top); }; }
[['odun', 'Odun', 3, '#8d6e4f'], ['sut', 'Süt', 8, '#fafafa'], ['tavukYum', 'Tavuk Yumurtası', 5, '#fff3e0'], ['bal', 'Bal', 20, '#ffb300'], ['elma', 'Elma', 4, '#e53935'], ['kiraz', 'Kiraz', 5, '#c2185b'], ['ceviz', 'Ceviz', 6, '#795548'], ['fidan', 'Fidan', 2, '#7cb342']].forEach(a => k3pSellItem(...a));
function k3yM(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.75 }, o || {})); }
function k3yB(w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
function k3yStand(x, y, z) { const fx = Math.floor(x), fz = Math.floor(z); for (let yy = Math.floor(y) + 2; yy >= Math.floor(y) - 6; yy--) if (k3Solid(fx, yy - 1, fz) && !k3Solid(fx, yy, fz) && !k3Solid(fx, yy + 1, fz)) return yy; return null; }
function k3ySeen(k) { const S = game.k3, l = S.seenA || (S.seenA = []); if (!l.includes(k)) { l.push(k); const a = K3Y_ANIMALS.find(q => q[0] === k); if (a) K3.float.push({ text: `📖 Yeni hayvan: ${a[1]}`, t: 1.8, col: '#a5d6a7' }); } }
const K3Y_ANIMALS = [['koyun', '🐑 Koyun'], ['inek', '🐄 İnek'], ['tavuk', '🐔 Tavuk'], ['at', '🐴 At'], ['kaplumbaga', '🐢 Kaplumbağa'], ['kus', '🐦 Kuş'], ['kelebek', '🦋 Kelebek'], ['ari', '🐝 Arı'], ['balik', '🐟 Mağara balığı'], ['isikbocegi', '✨ Parlayan kelebek'], ['kopek', '🐕 Köpek'], ['kedi', '🐈 Kedi'], ['kanarya', '🐤 Kanarya'], ['kostebek', '🐹 Köstebek'], ['esek', '🐴 Eşek'], ['yavru', '🐱 Yavru kedi']];

// ===== MENÜ EŞYALARI: ulaşım, hayvan ve köy =====
const K3Y_PETS = { kopek: ['Köpek', 150, '🐕'], kedi: ['Kedi', 100, '🐈'], kostebek: ['Köstebek', 200, '🐹'], esek: ['Eşek', 250, '🐴'] };
[
  { id: 'bisiklet', ad: 'Bisiklet', ic: '🚲', tl: 180, tab: 'ulasim', buy: 1, equip: 1, info: 'E: bin · yerin üstünde de altında da gider.' },
  { id: 'kano', ad: 'Kano', ic: '🛶', tl: 120, tab: 'ulasim', buy: 1, equip: 1, info: 'Suya gir, E: bin (göl, dere, yeraltı nehri).' },
  { id: 'karmotor', ad: 'Kar motoru', ic: '🏂', tl: 400, tab: 'ulasim', buy: 1, equip: 1, info: 'Kışın yüzeyde E: bin, çok hızlı!' },
  { id: 'traktor', ad: 'Traktör', ic: '🚜', tl: 350, tab: 'ulasim', buy: 1, equip: 1, info: 'Yüzeyde E: bin · olgun ekinlerin üstünden geçince biçer.' },
  { id: 'matkaparac', ad: 'Matkap aracı', ic: '🚧', tl: 600, tab: 'ulasim', buy: 1, equip: 1, info: 'E: bin · W: kazarak ilerle · Boşluk/Shift: yukarı/aşağı kaz.' },
  { id: 'parasut', ad: 'Paraşüt', ic: '🪂', tl: 150, tab: 'ulasim', buy: 1, info: 'Yüksekten düşerken kendiliğinden açılır.' },
  { id: 'balon', ad: 'Sıcak hava balonu', ic: '🎈', tl: 250, tab: 'ulasim', obj: true, surf: true, h: 3 },
  { id: 'zip', ad: 'Zip-line direği (2 tane)', ic: '🧗', tl: 30, tab: 'ulasim', obj: true, h: 3 },
  { id: 'teleferik', ad: 'Teleferik istasyonu (2)', ic: '🚡', tl: 120, tab: 'ulasim', obj: true, h: 3, lv: 2 },
  { id: 'kaydirak', ad: 'Kaydırak', ic: '🎢', tl: 40, tab: 'ulasim', obj: true },
  { id: 'kuyu', ad: 'Kuyu (kova asansörü)', ic: '🛢', tl: 60, tab: 'ulasim', obj: true, surf: true },
  { id: 'durak', ad: 'Otobüs durağı (2+)', ic: '🚏', tl: 50, tab: 'ulasim', obj: true, h: 2 },
  { id: 'yukvagon', ad: 'Otomatik yük vagonu', ic: '🚃', tl: 90, tab: 'ulasim', obj: true },
  { id: 'makas', ad: 'Ray makası kolu', ic: '🔀', tl: 15, tab: 'ulasim', obj: true },
  { id: 'kamyon', ad: 'Cevher kamyonu', ic: '🚚', tl: 300, tab: 'ulasim', obj: true, surf: true },
  { id: 'kopru', ad: 'Köprü tahtası', ic: '🌉', tl: 1, tab: 'ulasim', b: B_PARKE },
  ...Object.entries(K3Y_PETS).map(([k, [ad, tl, ic]]) => ({ id: 'pet_' + k, ad: `${ad} sahiplen`, ic, tl, tab: 'ciftlik', act: () => k3yAdopt(k), sub: () => { const p = (game.k3.pets || []).find(q => q.k === k); return p ? `✔ ${p.name}` : `${tl} TL`; } })),
  { id: 'kafes', ad: 'Kanarya kafesi', ic: '🐤', tl: 60, tab: 'ciftlik', obj: true },
  { id: 'kumes', ad: 'Kümes (2 tavuk)', ic: '🐔', tl: 80, tab: 'ciftlik', obj: true, surf: true },
  { id: 'ahir', ad: 'At ahırı (at gelir)', ic: '🐴', tl: 200, tab: 'ciftlik', obj: true, surf: true, h: 2, lv: 2 },
  { id: 'kusevi', ad: 'Kuş evi', ic: '🏠', tl: 15, tab: 'ciftlik', obj: true },
  { id: 'mama', ad: 'Mama kabı', ic: '🥣', tl: 10, tab: 'ciftlik', obj: true },
  { id: 'kovan', ad: 'Arı kovanı', ic: '🐝', tl: 70, tab: 'ciftlik', obj: true, surf: true },
].forEach(k3pItem);
const K3Y_RIDE = { bisiklet: 'bike', kano: 'kano', karmotor: 'snow', traktor: 'tractor', matkaparac: 'drill' };

// ===== DÜNYA: köy, tarla ve kanal, dağ, dere, kule, nehir yolu =====
if (typeof k3Generate === 'function') { const old = k3Generate; k3Generate = function (seed) { old(seed); try { k3yGenerate(seed); } catch (e) { console.warn('köy kurulamadı', e); } }; }
function k3yGenerate() {
  const V = K3.V, TOP = K3_TOP, set = (x, y, z, t) => { if (x > 0 && z > 0 && x < K3_SX - 1 && z < K3_SZ - 1 && y > 0 && y < K3_SY - 1) V[k3Idx(x, y, z)] = t; };
  const box = (x0, y0, z0, x1, y1, z1, t) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, t); };
  K3Y.ladders = [];
  // 121) evler: tuğla duvar, kiremit çatı, cam pencere, parke taban
  const house = (x0, z0, wall) => { box(x0, TOP - 1, z0, x0 + 4, TOP - 1, z0 + 4, B_PARKE); box(x0, TOP, z0, x0 + 4, TOP + 2, z0 + 4, wall); box(x0 + 1, TOP, z0 + 1, x0 + 3, TOP + 2, z0 + 3, B_HAVA); box(x0 + 2, TOP, z0 + 4, x0 + 2, TOP + 1, z0 + 4, B_HAVA); set(x0, TOP + 1, z0 + 2, B_CAM); set(x0 + 4, TOP + 1, z0 + 2, B_CAM); box(x0 - 1, TOP + 3, z0 - 1, x0 + 5, TOP + 3, z0 + 5, B_KIREMIT); box(x0 + 1, TOP + 4, z0, x0 + 3, TOP + 4, z0 + 4, B_KIREMIT); box(x0 + 2, TOP + 5, z0, x0 + 2, TOP + 5, z0 + 4, B_KIREMIT); };
  house(66, 6, B_TUGLA); house(73, 6, B_SIVA); house(80, 6, B_TUGLA); house(87, 6, B_SIVA);
  // cami ve okul
  box(82, TOP - 1, 14, 88, TOP - 1, 20, B_SERAMIK); box(82, TOP, 14, 88, TOP + 3, 20, B_SIVA); box(83, TOP, 15, 87, TOP + 3, 19, B_HAVA); box(85, TOP, 20, 85, TOP + 1, 20, B_HAVA); box(82, TOP + 4, 14, 88, TOP + 4, 20, B_SIVA); for (const z of [16, 18]) { set(82, TOP + 2, z, B_CAM); set(88, TOP + 2, z, B_CAM); }
  box(66, TOP - 1, 14, 72, TOP - 1, 20, B_PARKE); box(66, TOP, 14, 72, TOP + 2, 20, B_SIVA); box(67, TOP, 15, 71, TOP + 2, 19, B_HAVA); box(69, TOP, 20, 69, TOP + 1, 20, B_HAVA); box(66, TOP + 2, 14, 72, TOP + 2, 20, B_BOYA_M); box(67, TOP + 2, 15, 71, TOP + 2, 19, B_HAVA); box(66, TOP + 3, 14, 72, TOP + 3, 20, B_KIREMIT); for (const x of [67, 71]) set(x, TOP + 1, 14, B_CAM);
  // 128) tarla ve sulama kanalı
  box(56, TOP - 1, 20, 64, TOP - 1, 28, B_TOPRAK); box(60, TOP - 1, 20, 60, TOP - 1, 28, B_SU); set(60, TOP - 2, 24, B_TOPRAK);
  K3Y.field = { x0: 56, x1: 64, z0: 20, z1: 28 };
  // 129) dağ: güneybatı köşesinde, tepesinde bayrak
  const mc = [15, 15]; for (let z = 1; z < 31; z++) for (let x = 1; x < 31; x++) { const r = Math.hypot(x - mc[0], z - mc[1]), h = Math.floor(14 - r * 0.95); for (let y = 0; y < h; y++) set(x, TOP + y, z, y === h - 1 ? (h > 10 ? B_TAS : B_CIMEN) : y > h - 4 && h > 10 ? B_TAS : B_TOPRAK); }
  K3Y.peak = { x: mc[0] + 0.5, y: TOP + 13, z: mc[1] + 0.5 };
  // 130) dere: gölden doğuya akar (köprü kurabilirsin)
  for (let x = 32; x <= 92; x++) for (const z of [66, 67]) { set(x, TOP - 1, z, B_SU); set(x, TOP - 2, z, B_SU); set(x, TOP - 3, z, B_TOPRAK); }
  K3Y.creek = { x0: 32, x1: 92, z0: 66, z1: 67 };
  // 131) gözlem kulesi
  box(62, TOP, 6, 64, TOP + 7, 8, B_PARKE); box(61, TOP + 8, 6, 65, TOP + 8, 10, B_PARKE);
  for (let x = 61; x <= 65; x++) for (let z = 6; z <= 10; z++) if ((x === 61 || x === 65 || z === 10 || z === 6) && !(x === 63 && z === 6)) set(x, TOP + 9, z, B_CAM);
  for (let y = TOP; y <= TOP + 9; y++) K3Y.ladders.push({ k: 'ladder', x: 63, y, z: 5, fx: 0, fz: -1 });
  K3Y.tower = { x: 63.5, y: TOP + 9, z: 8 };
  // 23) yeraltı nehrine yol: eski madenden batıya, sonra kuzeye (nehrin iki yanında yürüme yolu)
  if (typeof K3P !== 'undefined' && K3P.river) { const y0 = K3P.river.y0;
    for (let x = 5; x <= 90; x++) { set(x, y0, 39, B_TAS); set(x, y0, 43, B_TAS); for (const z of [39, 43]) { set(x, y0 + 1, z, B_HAVA); set(x, y0 + 2, z, B_HAVA); } }
    box(88, y0, 38, 90, y0, 44, B_TAS); box(88, y0 + 1, 38, 90, y0 + 2, 44, B_HAVA); // nehrin sonunda iskele
    box(6, y0, 45, 7, y0, 72, B_TAS); box(6, y0 + 1, 44, 7, y0 + 3, 72, B_HAVA);
    for (let i = 0; i <= 6; i++) { const z = 72 + i, f = y0 - i; box(6, f, z, 7, f, z, B_TAS); box(6, f + 1, z, 7, f + 3, z, B_HAVA); }
    const my = TOP - 34; box(6, my, 78, 28, my, 79, B_TAS); box(6, my + 1, 77, 28, my + 3, 79, B_HAVA); K3Y.riverSign = { x: 27, y: my + 1, z: 77.3 }; }
}

// ===== İLK KAREDE: köyün süsleri, insanlar, ağaçlar, hayvanlar =====
function k3yInit(G) {
  K3Y.ready = true; const S = G.scene, TOP = K3_TOP, M = k3yM;
  const npc = (x, z, col, name, role, a) => { const g = k3pAvatar(); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'ef6c00') { m.material = m.material.clone(); m.material.color.set(col); } if (m.isMesh && m.material.color && m.material.color.getHexString() === 'fdd835') m.visible = false; }); g.position.set(x, TOP, z); g.rotation.y = a || 0; S.add(g); K3Y.npcs.push({ x, z, y: TOP, m: g, name, role }); };
  npc(75.5, 11.7, '#5d4037', 'Muhtar', 'muhtar'); npc(89.5, 11.7, '#eceff1', 'Veteriner', 'vet');
  // tabelalar
  k3e2Sign(G, 74.6, TOP, 12.2, '🏛 MUHTARLIK'); k3e2Sign(G, 88.6, TOP, 12.2, '🩺 VETERİNER'); k3e2Sign(G, 68, TOP, 21.6, '🏫 OKUL'); k3e2Sign(G, 72.5, TOP, 27.5, '🏆 HAYVAN YARIŞMASI'); k3e2Sign(G, 63, TOP, 4.4, '🔭 GÖZLEM KULESİ');
  if (K3Y.riverSign) k3e2Sign(G, K3Y.riverSign.x, K3Y.riverSign.y, K3Y.riverSign.z, '🌊 YERALTI NEHRİ ←');
  // cami: kubbe ve minare
  const dome = new THREE.Mesh(new THREE.SphereGeometry(2.7, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), M('#cfd8dc', { roughness: 0.5 })); dome.position.set(85.5, TOP + 5, 17.5); S.add(dome);
  const min = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.55, 12, 12), M('#f5f5f5')); min.position.set(89.9, TOP + 6, 13.6); S.add(min); const cone = new THREE.Mesh(new THREE.ConeGeometry(0.6, 1.8, 12), M('#90a4ae')); cone.position.set(89.9, TOP + 12.9, 13.6); S.add(cone); const bal = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.2, 12), M('#eceff1')); bal.position.set(89.9, TOP + 9, 13.6); S.add(bal);
  // okul bayrağı
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 6, 8), M('#b0bec5', { metalness: 0.6 })); pole.position.set(64.5, TOP + 3, 17); S.add(pole); const cv = document.createElement('canvas'); cv.width = 300; cv.height = 200; const g = cv.getContext('2d'); g.fillStyle = '#e30a17'; g.fillRect(0, 0, 300, 200); g.fillStyle = '#fff'; g.beginPath(); g.arc(112, 100, 50, 0, 7); g.fill(); g.fillStyle = '#e30a17'; g.beginPath(); g.arc(125, 100, 40, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 9 : 22, a = -Math.PI / 2 + i * Math.PI / 5; g.lineTo(175 + Math.cos(a) * r, 100 + Math.sin(a) * r); } g.fill(); const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; const f = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.2), new THREE.MeshStandardMaterial({ map: t, side: THREE.DoubleSide })); f.position.set(65.4, TOP + 5.3, 17); f.rotation.y = Math.PI / 2; S.add(f); K3Y.flags = [f]; }
  // 129) zirvede bayrak
  { const P2 = K3Y.peak, pole = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 3, 8), M('#eceff1')); pole.position.set(P2.x, P2.y + 1.5, P2.z); S.add(pole); const f = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), K3Y.flags[0].material); f.position.set(P2.x + 0.62, P2.y + 2.5, P2.z); S.add(f); K3Y.flags.push(f); }
  // çeşme, köy kuyusu, pazar, değirmen, kovan, korkuluk
  { const marble = M('#eceff1', { roughness: 0.4 }), g = new THREE.Group(); g.add(k3yB(1.4, 1.3, 0.5, marble, 0, 0.65, 0), k3yB(1.2, 0.3, 0.7, marble, 0, 0.15, 0.5), k3yB(0.06, 0.06, 0.25, M('#b0bec5', { metalness: 0.8 }), 0, 0.85, 0.35)); const w = k3yB(1.0, 0.05, 0.5, M('#4fc3f7', { emissive: '#0277bd', emissiveIntensity: 0.3 }), 0, 0.3, 0.5); g.add(w); g.position.set(77.5, TOP, 12.5); S.add(g); K3Y.fountain = { x: 77.5, z: 13, y: TOP }; }
  { const g = new THREE.Group(), st = M('#9e9e9e'); g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.8, 0.85, 0.8, 16, 1, true), st).translateY(0.4)); g.children[0].material.side = THREE.DoubleSide; for (const s of [-1, 1]) g.add(k3yB(0.1, 1.8, 0.1, M('#5d4037'), s * 0.75, 0.9, 0)); g.add(k3yB(1.7, 0.1, 0.1, M('#5d4037'), 0, 1.75, 0), new THREE.Mesh(new THREE.ConeGeometry(1.1, 0.6, 4), M('#8d6e63')).translateY(2.1)); g.position.set(77.5, TOP, 22.5); S.add(g); K3Y.villageWell = { x: 77.5, z: 22.5, y: TOP }; }
  { const g = new THREE.Group(), wd = M('#8d6e4f'); g.add(k3yB(2.6, 0.9, 1, wd, 0, 0.45, 0), k3yB(2.9, 0.1, 1.4, M('#2e7d32'), 0, 2.3, 0)); for (const dx of [-1.25, 1.25]) g.add(k3yB(0.1, 2.3, 0.1, wd, dx, 1.15, 0.45)); const fr = ['#e53935', '#fdd835', '#43a047', '#fb8c00', '#fafafa']; for (let i = 0; i < 10; i++) g.add(k3yB(0.18, 0.18, 0.18, M(fr[i % 5]), -1.1 + i * 0.24, 1.0, (i % 2) * 0.2 - 0.1)); g.position.set(70.5, TOP, 25); S.add(g); K3Y.market = { x: 70.5, z: 25.8, y: TOP }; }
  { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.4, 6, 10), M('#eceff1')).translateY(3), new THREE.Mesh(new THREE.ConeGeometry(1.3, 1.4, 10), M('#8d6e63')).translateY(6.7)); const bl = new THREE.Group(); for (let i = 0; i < 4; i++) { const b = k3yB(0.35, 3.2, 0.05, M('#d7ccc8'), 0, 1.6, 0); const arm = new THREE.Group(); arm.add(b); arm.rotation.z = i * Math.PI / 2; bl.add(arm); } bl.position.set(0, 5.4, 1.15); g.add(bl); g.userData.blades = bl; g.position.set(91, TOP, 27); S.add(g); K3Y.mill = { x: 91, z: 27.8, y: TOP, m: g }; }
  { const g = new THREE.Group(); g.add(k3yB(0.7, 0.8, 0.6, M('#ffca28'), 0, 0.5, 0), k3yB(0.8, 0.08, 0.7, M('#8d6e4f'), 0, 0.95, 0), k3yB(0.5, 0.1, 0.5, M('#8d6e4f'), 0, 0.05, 0)); g.position.set(66.5, TOP, 27.5); S.add(g); K3Y.hive = { x: 66.5, z: 27.5, y: TOP }; }
  { const g = new THREE.Group(); g.add(k3yB(0.08, 1.9, 0.08, M('#6d4c41'), 0, 0.95, 0), k3yB(1.3, 0.08, 0.08, M('#6d4c41'), 0, 1.4, 0), k3yB(0.5, 0.6, 0.3, M('#c62828'), 0, 1.35, 0), new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), M('#ffe0b2')).translateY(1.85)); const hat = new THREE.Mesh(new THREE.ConeGeometry(0.35, 0.3, 10), M('#fdd835')); hat.position.y = 2.1; g.add(hat); g.userData.hat = hat; g.position.set(57.5, TOP, 24.5); S.add(g); K3Y.scare = g; }
  // 140) maden girişine büyük kapı ve tabela
  { const E = K3.entry, st = M('#8d8d8d'), wd = M('#5a3a20'), x = E.x - 1.3; for (const z of [E.z - 0.9, E.z + 2.9]) { S.add(k3yB(0.6, 4.6, 0.6, st, x, TOP + 2.3, z)); } S.add(k3yB(0.7, 0.6, 4.6, wd, x, TOP + 4.7, E.z + 1)); const sg = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.1), new THREE.MeshStandardMaterial({ map: k3SignTex(['YERALTI 2', 'MADEN · iyi kazılar!'], '#3e2723', '#ffd54f'), roughness: 0.8 })); sg.position.set(x - 0.36, TOP + 5.6, E.z + 1); sg.rotation.y = -Math.PI / 2; S.add(sg); }
  // 123, 127) ağaçlar (bazıları meyve ağacı) — kesilince fidan dikilir
  const spots = [[60, 12, 'elma'], [58, 16, 'kiraz'], [62, 31, 'ceviz'], [68, 33, 'elma'], [79, 30, 'kiraz'], [85, 31, 'agac'], [91, 20, 'agac'], [54, 9, 'agac'], [36, 30, 'agac'], [34, 40, 'elma'], [30, 52, 'agac'], [56, 58, 'kiraz'], [70, 56, 'agac'], [82, 60, 'ceviz'], [40, 88, 'agac'], [60, 86, 'elma']];
  K3Y.trees = spots.map(([x, z, k], i) => ({ id: i, x: x + 0.5, z: z + 0.5, k, y: TOP })).filter(t => k3Get(Math.floor(t.x), TOP - 1, Math.floor(t.z)) === B_CIMEN && k3Get(Math.floor(t.x), TOP, Math.floor(t.z)) === B_HAVA);
  for (const t of K3Y.trees) k3yTreeModel(t);
  // 135) çiçek tarlası
  { const n = 140, fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.055, 6, 4), new THREE.MeshStandardMaterial({ color: '#fff' }), n), mt = new THREE.Matrix4(), col = new THREE.Color(); let c = 0; for (let i = 0; i < n; i++) { const x = 50 + Math.random() * 10, z = 28 + Math.random() * 9; if (k3Get(Math.floor(x), TOP - 1, Math.floor(z)) !== B_CIMEN) continue; mt.makeTranslation(x, TOP + 0.15 + Math.random() * 0.15, z); fl.setMatrixAt(c, mt); fl.setColorAt(c, col.set(['#f06292', '#fff176', '#ba68c8', '#ff8a65', '#ffffff'][i % 5])); c++; } fl.count = c; S.add(fl); }
  // 134) kuş sürüsü, 135) kelebekler, 147) parlayan kelebekler, 146) mağara balıkları
  const quad = (c, s, glow) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.5), new THREE.MeshBasicMaterial({ color: c, side: THREE.DoubleSide, transparent: !!glow, opacity: glow ? 0.9 : 1, blending: glow ? THREE.AdditiveBlending : THREE.NormalBlending, depthWrite: !glow })); S.add(m); return m; };
  K3Y.birds = []; for (let i = 0; i < 12; i++) K3Y.birds.push({ m: quad('#263238', 0.6), i, f: i < 6 ? 0 : 1 });
  K3Y.flies = []; for (let i = 0; i < 10; i++) K3Y.flies.push({ m: quad(['#ffeb3b', '#ff80ab', '#80d8ff', '#ffffff', '#ffab40'][i % 5], 0.25), cx: 55, cz: 32, y: TOP + 0.8, r: 3 + Math.random() * 4, ph: Math.random() * 7, k: 'kelebek' });
  const glowAt = []; if (typeof K3E2 !== 'undefined') { const mush = K3E2.places.find(p => p.name === 'Mantar Mağarası'); if (mush) glowAt.push(mush.c); } if (typeof K3P !== 'undefined' && K3P.garden) glowAt.push([K3P.garden.c[0], K3P.garden.c[1] + 1, K3P.garden.c[2]]);
  for (const c of glowAt) for (let i = 0; i < 8; i++) K3Y.flies.push({ m: quad(i % 2 ? '#b3e5fc' : '#ccff90', 0.18, true), cx: c[0] + 0.5, cz: c[2] + 0.5, y: c[1], r: 1.5 + Math.random() * 3.5, ph: Math.random() * 7, k: 'isikbocegi' });
  K3Y.fish = []; const fishAt = []; const lake = K3E2.places.find(p => p.name === 'Adalı Yeraltı Gölü'), cis = K3E2.places.find(p => p.name === 'Yeraltı Sarnıcı'); if (lake) fishAt.push([lake.box[0] + 8, lake.box[1] + 1.4, lake.box[2] + 8, 5]); if (cis) fishAt.push([cis.box[0] + 7, cis.box[1] + 0.5, cis.box[2] + 7, 5]);
  for (const [x, y, z, r] of fishAt) for (let i = 0; i < 6; i++) { const g = new THREE.Group(), w = M('#f5f5f5', { emissive: '#90a4ae', emissiveIntensity: 0.3 }); const b = new THREE.Mesh(new THREE.SphereGeometry(0.12, 8, 6), w); b.scale.set(1.8, 0.8, 0.7); g.add(b); const tl = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.16, 4), w); tl.rotation.z = Math.PI / 2; tl.position.x = -0.26; g.add(tl); S.add(g); K3Y.fish.push({ m: g, cx: x, cy: y, cz: z, r: 1.5 + Math.random() * (r - 1.5), ph: Math.random() * 7, sp: 0.4 + Math.random() * 0.4 }); }
  // 131) kulenin merdivenleri (kayda yazılmaz)
  for (const l of K3Y.ladders) S.add(k3ObjModel(l));
  // köy hayvanları: inekler, tavuklar, kaplumbağa
  const wild = [['inek', 59, 34, 2], ['inek', 63, 36, 2], ['tavuk', 76, 27, 1], ['tavuk', 74, 29, 1], ['tavuk', 78, 28, 1], ['kaplumbaga', 30, 62, 0.25]];
  for (const [k, x, z, sp] of wild) k3yMob(k, x + 0.5, z + 0.5, { sp, hx: x + 0.5, hz: z + 0.5, hr: k === 'kaplumbaga' ? 5 : 7 });
  for (const o of game.k3.objs || []) k3yObjSpawn(o);
  k3yPetsSync();
}
function k3yTreeModel(t) {
  if (t.m) K3.scene.remove(t.m);
  const S = game.k3, st = (S.trees || {})[t.id] || {}, g = new THREE.Group(), M = k3yM;
  if (st.cut && (st.g || 0) < 120) { g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.32, 0.35, 10), M('#6d4c35')).translateY(0.17)); if (st.planted) { const s = Math.max(0.25, (st.g || 0) / 120); const sap = new THREE.Group(); sap.add(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1, 6), M('#6d4c35')).translateY(0.5), new THREE.Mesh(new THREE.IcosahedronGeometry(0.4, 0), M('#7cb342', { flatShading: true })).translateY(1.1)); sap.scale.setScalar(s * 1.5); g.add(sap); } }
  else {
    const leafCol = (typeof K3P !== 'undefined' && K3P.leafMat) ? K3P.leafMat : M('#3f8f35', { flatShading: true });
    g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.28, 2.6, 8), M('#6d4c35')).translateY(1.3));
    for (let k = 0; k < 3; k++) { const c = new THREE.Mesh(new THREE.IcosahedronGeometry(1.1 - k * 0.2, 1), leafCol); c.position.set((k - 1) * 0.35, 2.7 + k * 0.55, (k % 2) * 0.3); g.add(c); }
    if (t.k !== 'agac' && !(st.pick > 0)) { const fc = { elma: '#e53935', kiraz: '#ad1457', ceviz: '#795548' }[t.k]; for (let i = 0; i < 9; i++) { const f = new THREE.Mesh(new THREE.SphereGeometry(t.k === 'kiraz' ? 0.07 : 0.11, 8, 6), M(fc)); const a = i * 2.4; f.position.set(Math.cos(a) * 0.9, 2.4 + (i % 3) * 0.45, Math.sin(a) * 0.9); g.add(f); } }
  }
  g.position.set(t.x, t.y, t.z); K3.scene.add(g); t.m = g;
}
function k3yMob(k, x, z, o) {
  const g = new THREE.Group(), M = k3yM, B = k3yB;
  if (k === 'inek') { g.add(B(0.7, 0.6, 1.3, M('#fafafa'), 0, 0.9, 0), B(0.35, 0.32, 0.4, M('#fafafa'), 0, 1.1, -0.8), B(0.3, 0.2, 0.05, M('#f8bbd0'), 0, 1.0, -1.01), B(0.3, 0.3, 0.3, M('#212121'), 0.2, 1.0, 0.2), B(0.2, 0.2, 0.4, M('#212121'), -0.25, 1.1, -0.1)); for (const [a, b] of [[-0.25, -0.45], [0.25, -0.45], [-0.25, 0.45], [0.25, 0.45]]) g.add(B(0.14, 0.6, 0.14, M('#eeeeee'), a, 0.3, b)); for (const s of [-1, 1]) g.add(B(0.05, 0.12, 0.05, M('#d7ccc8'), s * 0.13, 1.32, -0.85)); }
  else if (k === 'tavuk') { g.add(B(0.28, 0.25, 0.34, M('#fafafa'), 0, 0.3, 0), B(0.16, 0.18, 0.16, M('#fafafa'), 0, 0.5, -0.17), B(0.06, 0.05, 0.08, M('#ffa000'), 0, 0.5, -0.28), B(0.05, 0.08, 0.08, M('#e53935'), 0, 0.62, -0.17)); for (const s of [-1, 1]) g.add(B(0.03, 0.18, 0.03, M('#ffa000'), s * 0.07, 0.09, 0)); }
  else if (k === 'kaplumbaga') { const sh = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#558b2f', { flatShading: true })); sh.scale.y = 0.6; sh.position.y = 0.08; g.add(sh, B(0.12, 0.1, 0.16, M('#9ccc65'), 0, 0.12, -0.35)); }
  else if (k === 'at') { const br = M('#8d6e63'); g.add(B(0.6, 0.6, 1.4, br, 0, 1.15, 0), B(0.3, 0.7, 0.3, br, 0, 1.6, -0.75), B(0.28, 0.28, 0.5, br, 0, 1.85, -1.0), B(0.08, 0.5, 0.5, M('#3e2723'), 0, 1.7, -0.55)); for (const [a, b] of [[-0.2, -0.5], [0.2, -0.5], [-0.2, 0.5], [0.2, 0.5]]) g.add(B(0.14, 0.85, 0.14, br, a, 0.42, b)); }
  K3.scene.add(g); const m = Object.assign({ k, x, z, y: K3_TOP, dir: Math.random() * 6, t: 0, walk: false, m: g, sp: 1, hx: x, hz: z, hr: 6, cd: 0 }, o || {}); K3Y.mobs.push(m); return m;
}
function k3yObjSpawn(o) { // kümes tavukları, ahırdaki at
  if (o.k === 'kumes') for (let i = 0; i < 2; i++) k3yMob('tavuk', o.x + 0.5 + (i ? 1.2 : -1.2), o.z + 1.5, { sp: 1, hx: o.x + 0.5, hz: o.z + 0.5, hr: 4, own: o });
  if (o.k === 'ahir') k3yMob('at', o.x + 1.6, o.z + 0.5, { sp: 0.6, hx: o.x + 1.5, hz: o.z + 0.5, hr: 3, own: o });
}
function k3yMobsRemove(o) { K3Y.mobs = K3Y.mobs.filter(m => { if (m.own === o) { K3.scene.remove(m.m); return false; } return true; }); }

// ===== EVCİL HAYVANLAR (141-152) =====
function k3yAdopt(k) {
  const S = game.k3, pets = S.pets || (S.pets = []); if (pets.some(p => p.k === k)) { showMsg(`${K3Y_PETS[k][2]} ${pets.find(p => p.k === k).name} zaten seninle! (M → KİTAP → Hayvanlar)`); return; }
  const [ad, tl, ic] = K3Y_PETS[k]; if (game.money < tl) { showMsg(`Paran yetmiyor (${tl} TL).`); return; }
  const name = (typeof k3bAsk === 'function' ? k3bAsk(`${ad} için bir isim yaz:`, { kopek: 'Karabaş', kedi: 'Tekir', kostebek: 'Kazkaz', esek: 'Zeytin' }[k]) : null) || { kopek: 'Karabaş', kedi: 'Tekir', kostebek: 'Kazkaz', esek: 'Zeytin' }[k];
  game.money -= tl; pets.push({ k, name, happy: 90, food: 90, hat: false, scarf: false, follow: k !== 'kedi' }); k3ySeen(k); K3B.menu = false; k3yPetsSync();
  showMsg({ kopek: `🐕 ${name} artık senin! Yakında cevher kokusu alırsa havlar.`, kedi: `🐈 ${name} artık senin! Üssünde seni bekleyecek.`, kostebek: `🐹 ${name} artık senin! Seninle birlikte toprağı kazar.`, esek: `🐴 ${name} artık senin! Yanında E: yükleri yüzeye taşır (satar).` }[k]); happySound();
}
function k3yPetModel(p) {
  const g = new THREE.Group(), M = k3yM, B = k3yB;
  if (p.k === 'kopek') { const c = M('#8d6e4f'); g.add(B(0.3, 0.3, 0.6, c, 0, 0.4, 0), B(0.26, 0.26, 0.3, c, 0, 0.6, -0.38), B(0.1, 0.08, 0.12, M('#212121'), 0, 0.57, -0.56), B(0.06, 0.06, 0.3, c, 0, 0.55, 0.38)); for (const s of [-1, 1]) g.add(B(0.07, 0.14, 0.05, M('#5d4037'), s * 0.11, 0.78, -0.36)); for (const [a, b] of [[-0.1, -0.2], [0.1, -0.2], [-0.1, 0.2], [0.1, 0.2]]) g.add(B(0.08, 0.28, 0.08, c, a, 0.14, b)); }
  else if (p.k === 'kedi') { const c = M('#ff9800'); g.add(B(0.22, 0.22, 0.45, c, 0, 0.3, 0), B(0.22, 0.2, 0.2, c, 0, 0.45, -0.28), B(0.04, 0.04, 0.4, c, 0, 0.5, 0.35).rotateX(-0.6)); for (const s of [-1, 1]) g.add(new THREE.Mesh(new THREE.ConeGeometry(0.04, 0.09, 4), c).translateX(s * 0.07).translateY(0.6).translateZ(-0.28)); for (const [a, b] of [[-0.07, -0.15], [0.07, -0.15], [-0.07, 0.15], [0.07, 0.15]]) g.add(B(0.06, 0.2, 0.06, c, a, 0.1, b)); }
  else if (p.k === 'kostebek') { const c = M('#4e342e'); const b = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), c); b.scale.set(1, 0.7, 1.4); b.position.y = 0.16; g.add(b, B(0.06, 0.06, 0.06, M('#f48fb1'), 0, 0.17, -0.3)); for (const s of [-1, 1]) g.add(B(0.1, 0.03, 0.08, M('#f8bbd0'), s * 0.14, 0.05, -0.18)); }
  else if (p.k === 'esek') { const c = M('#9e9e9e'); g.add(B(0.45, 0.45, 0.9, c, 0, 0.75, 0), B(0.22, 0.45, 0.22, c, 0, 1.05, -0.48), B(0.22, 0.22, 0.38, c, 0, 1.25, -0.65)); for (const s of [-1, 1]) g.add(B(0.06, 0.35, 0.06, c, s * 0.07, 1.5, -0.55)); for (const [a, b] of [[-0.14, -0.32], [0.14, -0.32], [-0.14, 0.32], [0.14, 0.32]]) g.add(B(0.1, 0.55, 0.1, c, a, 0.27, b)); g.add(B(0.6, 0.25, 0.4, M('#795548'), 0, 1.05, 0.1)); }
  const top = { kopek: 0.75, kedi: 0.58, kostebek: 0.3, esek: 1.45 }[p.k] || 0.6, headZ = { kopek: -0.38, kedi: -0.28, kostebek: -0.15, esek: -0.65 }[p.k] || -0.3;
  if (p.hat) { const h = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M('#fdd835', { metalness: 0.2 })); h.position.set(0, top, headZ); g.add(h); } // 151) kask
  if (p.scarf) g.add(B(0.3, 0.07, 0.22, M('#e53935'), 0, top - 0.2, headZ + 0.12)); // 151) eşarp
  return g;
}
function k3yPetsSync() { // modelleri kayıtla eşle
  for (const p of K3Y.pets) K3.scene.remove(p.m);
  const P = K3.P, home = k3yHome();
  K3Y.pets = (game.k3.pets || []).map((d, i) => { const m = k3yPetModel(d); K3.scene.add(m); const w = d.k === 'kedi' ? home : { x: P.x + 1 + i * 0.5, y: P.y, z: P.z + 1 }; return { d, m, x: w.x, y: w.y, z: w.z, t: 0, cd: 0 }; });
}
function k3yHome() { const o = (game.k3.objs || []).find(q => q.b && ['masa', 'sandalye', 'yatak', 'dolap'].includes(q.k)) || (game.k3.objs || []).find(q => q.k === 'bed'); return o ? { x: o.x + 1.5, y: o.y, z: o.z + 0.5 } : { x: K3.room.x + 1, y: K3.room.y, z: K3.room.z - 1 }; }

// ===== ARAÇLAR (sağ tık / E ile bin) =====
if (typeof k3xMountMove === 'function') {
  const old = k3xMountMove;
  k3xMountMove = function (dt, k, fw, st, run) {
    const M = K3X.mount; if (!M || !K3Y_MOVE[M.type]) return old(dt, k, fw, st, run);
    M.t += dt; K3Y_MOVE[M.type](M, dt, k, fw, st, run); return true;
  };
}
function k3yWalk(dt, fw, st, sp) { const P = K3.P, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw); k3Move((-sy * fw + cy * st) * sp * dt, (-cy * fw - sy * st) * sp * dt, dt); }
const K3Y_MOVE = {
  raft(M, dt, k, fw, st) { const P = K3.P, R = K3P.river; P.x += (3 + fw * 2.5) * dt; const nz = P.z + st * 2 * dt; if (nz > R.z0 + 0.35 && nz < R.z1 + 0.65) P.z = nz; P.y = K3P.raft.y; P.vy = 0; if (P.x > R.x1 - 1.5) { M.end = true; k3xDismount(); } },
  kano(M, dt, k, fw, st) { const P = K3.P, sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), sp = 5; let dx = (-sy * fw + cy * st) * sp * dt, dz = (-cy * fw - sy * st) * sp * dt; const R = K3P.river; if (R && P.x > R.x0 && P.x < R.x1 && P.z > R.z0 && P.z < R.z1 + 1 && Math.abs(M.yw - 1 - R.y0) < 1) dx += 1.5 * dt; const ok = (x, z) => k3Get(Math.floor(x), M.yw - 1, Math.floor(z)) === B_SU && !k3Solid(Math.floor(x), M.yw, Math.floor(z)); if (ok(P.x + dx * 3, P.z)) P.x += dx; if (ok(P.x, P.z + dz * 3)) P.z += dz; P.y = M.yw - 0.3; P.vy = 0; },
  bike(M, dt, k, fw, st, run) { k3yWalk(dt, fw, st * 0.6, run ? 10 : 8); },
  horse(M, dt, k, fw, st, run) { k3yWalk(dt, fw, st * 0.6, run ? 12 : 8.5); if (K3_TOP - K3.P.y > 2.5) { showMsg('🐴 At yeraltına inmez, indin.'); k3xDismount(); } },
  snow(M, dt, k, fw, st) { k3yWalk(dt, fw, st * 0.5, 13); if (!isWinter()) { showMsg('Kar eridi, kar motorundan indin.'); k3xDismount(); } },
  tractor(M, dt, k, fw, st) { k3yWalk(dt, fw, st * 0.5, 5.5); const P = K3.P; for (const o of [...(game.k3.objs || [])]) if (o.k === 'crop' && Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z) < 1.3 && Math.floor((o.g || 0) / CROP_STAGE_TIME) >= 3) { const w = 1 + Math.floor(Math.random() * 3); game.inv.wheat = (game.inv.wheat || 0) + w; game.inv.seed = (game.inv.seed || 0) + 1; K3.float.push({ text: `🚜 +${w} Buğday`, t: 1.4, col: '#fbc02d' }); k3RemoveObj(o); } },
  drill(M, dt, k, fw, st) {
    const P = K3.P; M.cd = (M.cd || 0) - dt;
    if (M.cd <= 0 && (fw > 0 || k.has('Space') || k.has('ShiftLeft') || k.has('ShiftRight'))) { M.cd = 0.28; const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw), x = Math.floor(P.x + fx * 0.9), z = Math.floor(P.z + fz * 0.9), y = Math.floor(P.y + 0.1); const cells = []; if (fw > 0) cells.push([x, y, z], [x, y + 1, z]); if (k.has('Space')) cells.push([Math.floor(P.x), y + 2, Math.floor(P.z)]); if (k.has('ShiftLeft') || k.has('ShiftRight')) cells.push([Math.floor(P.x), y - 1, Math.floor(P.z)]); let n = 0; for (const [a, b, c] of cells) if (k3pCanBreak(a, b, c)) { k3Break({ x: a, y: b, z: c, type: k3Get(a, b, c), o: [P.x, P.y + 1, P.z], dir: [fx, 0, fz], t: 1, face: [0, 0, 0] }); n++; } if (n) beep(120, 0.15, 'sawtooth', 0.035); if (k.has('Space') && n) P.vy = 6; }
    k3yWalk(dt, Math.max(0, fw), 0, 2.5);
  },
  balloon(M, dt, k, fw, st) { const P = K3.P, up = k.has('Space'), dn = k.has('ShiftLeft') || k.has('ShiftRight'), vy = up ? 2.5 : dn ? -2.5 : -0.25, ny = Math.min(K3_TOP + 45, P.y + vy * dt); if (!k3Collide(P.x, ny, P.z)) P.y = ny; const sy = Math.sin(P.yaw), cy = Math.cos(P.yaw), sp = 2.6, dx = (-sy * fw + cy * st) * sp * dt + 0.25 * dt, dz = (-cy * fw - sy * st) * sp * dt; if (!k3Collide(P.x + dx, P.y, P.z) && P.x + dx > 1 && P.x + dx < K3_SX - 1) P.x += dx; if (!k3Collide(P.x, P.y, P.z + dz) && P.z + dz > 1 && P.z + dz < K3_SZ - 1) P.z += dz; P.vy = 0; M.ground = k3Collide(P.x, P.y - 0.06, P.z); },
  line(M, dt) { const P = K3.P; M.p = Math.min(1, M.p + dt * M.sp / M.len); P.x = M.a.x + (M.b.x - M.a.x) * M.p; P.z = M.a.z + (M.b.z - M.a.z) * M.p; P.y = M.a.y + (M.b.y - M.a.y) * M.p - M.hang; P.vy = 0; if (M.p >= 1) { M.end = true; k3xDismount(); } },
  slide(M, dt) { const P = K3.P; k3Move(-Math.sin(M.dir) * 9 * dt, -Math.cos(M.dir) * 9 * dt, dt); P.vy = Math.max(P.vy, -11); if (M.t > 2.2) k3xDismount(); },
  bucket(M, dt, k) { const P = K3.P, o = M.o, up = k.has('Space'), dn = k.has('ShiftLeft') || k.has('ShiftRight'); if (up) M.dir = 1; if (dn) M.dir = -1; const ny = P.y + M.dir * 3 * dt; P.x = o.x + 0.5; P.z = o.z + 0.5; P.vy = 0; if (M.dir < 0 && k3Solid(Math.floor(P.x), Math.floor(ny - 0.02), Math.floor(P.z))) { M.dir = 0; if (!M.said) { M.said = true; showMsg('🛢 Kuyunun dibine indin! E: in · Boşluk: yukarı çık'); } } else if (M.dir > 0 && ny >= o.y + 0.2) { P.y = o.y + 0.2; M.dir = 0; } else P.y = ny; },
};
const K3Y_MOUNT_TXT = { raft: '🛶 SAL · W: hızlan · A/D: yön · E: in', kano: '🛶 KANO · WASD: kürek çek · E: in', bike: '🚲 BİSİKLET · Shift: hızlı · E: in', horse: '🐴 AT · Shift: dörtnala · Boşluk: zıpla · E: in', snow: '🏂 KAR MOTORU · W: git · E: in', tractor: '🚜 TRAKTÖR · olgun ekinlerin üstünden geç · E: in', drill: '🚧 MATKAP ARACI · W: kazarak ilerle · Boşluk/Shift: yukarı/aşağı · E: in', balloon: '🎈 BALON · Boşluk: yüksel · Shift: alçal · WASD · yere inince E', line: '🧗 KAYIYORSUN...', slide: '🎢 VIIIIII!', bucket: '🛢 KOVA ASANSÖRÜ · Boşluk: yukarı · Shift: aşağı · E: in' };
if (typeof k3xDismount === 'function') {
  const old = k3xDismount;
  k3xDismount = function () {
    const M = K3X.mount, P = K3.P; if (!M || !K3Y_MOVE[M.type]) return old();
    if (M.type === 'balloon' && !M.ground) { if ((k3pT().parasut || 0) > 0) { K3Y.chute = true; showMsg('🪂 Paraşütle atladın! Balon yere süzülecek.'); } else { showMsg('🎈 Önce yere in (Shift). Paraşütün olsaydı atlayabilirdin!'); return; } }
    if (M.type === 'balloon') { const o = M.o, y = k3yStand(P.x, P.y, P.z); Object.assign(o, { x: Math.floor(P.x), z: Math.floor(P.z), y: y !== null ? y : Math.floor(P.y) }); k3bRefresh(o); }
    if (M.type === 'raft') { K3P.raft.x = K3P.raft.home[0]; K3P.raft.z = K3P.raft.home[2]; if (M.end) { Object.assign(P, { x: K3P.river.x1 - 0.5, y: K3P.river.y0 + 1, z: 41.5 }); showMsg('🛶 Nehrin sonuna geldin! Sal akıntıyla iskelesine geri döndü. (Yanlardaki yoldan yürüyebilirsin)'); } else { P.z = 39.5; P.y = K3P.river.y0 + 1; } }
    if (M.type === 'kano') { const y = k3yStand(P.x, P.y + 1, P.z); if (y !== null && y > P.y) P.y = y; }
    if (M.type === 'line' && M.end) { const o = M.to; P.x = o.x + 1.5; P.z = o.z + 0.5; P.y = o.y; if (k3Collide(P.x, P.y, P.z)) { P.x = o.x + 0.5; P.z = o.z + 1.5; } showMsg(M.tele ? '🚡 Teleferikle vardın!' : '🧗 Zip-line bitti, harikaydı!'); }
    if (M.type === 'bucket') { const o = M.o; if (P.y >= o.y) { P.x = o.x + 1.6; P.z = o.z + 0.5; P.y = o.y; } }
    if (M.type === 'horse') { K3Y.horseOut = false; if (M.mob) { M.mob.hx = M.mob.x; M.mob.hz = M.mob.z; M.mob.y = P.y; M.mob.m.visible = true; } }
    K3X.mount = null; K3X.handId = null; P.vy = 0; if (M.type !== 'line' && M.type !== 'raft') showMsg('İndin.');
  };
}
function k3yRide(type, extra, msg) { k3xMount(type, extra); if (msg) showMsg(msg); }

// ===== E (sağ tık): binme, köy, hayvanlar, nesneler =====
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const P = K3.P, ctrl = keys.has('ControlLeft') || keys.has('ControlRight'), shift = keys.has('ShiftLeft') || keys.has('ShiftRight');
    if (typeof K3X !== 'undefined' && K3X.mount) return old(slot, ray, ob);
    // kuyu dibinde: yukarı çık
    const well = (game.k3.objs || []).find(o => o.k === 'kuyu' && Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z) < 1.6 && P.y < o.y - 1);
    if (well) { k3yRide('bucket', { o: well, dir: 1 }); return true; }
    // evcil hayvan
    const pet = K3Y.pets.find(p => Math.hypot(p.x - P.x, p.z - P.z) < 1.8 && Math.abs(p.y - P.y) < 2);
    if (pet && !ob) { const d = pet.d;
      if (ctrl) { const n = k3bAsk(`${d.name} için yeni isim:`, d.name); if (n) { d.name = n; showMsg(`İsmi artık ${n}!`); } return true; }
      if (d.k === 'esek' && !shift) { if ((K3Y.donkeyT || 0) > 0) { showMsg(`🐴 ${d.name} dinleniyor (${Math.ceil(K3Y.donkeyT)} sn).`); return true; } if (!invCount()) { showMsg(`🐴 ${d.name}: taşıyacak maden yok.`); return true; } sellAll(); K3Y.donkeyT = 120; showMsg(`🐴 ${d.name} yükleri yüzeydeki tüccara taşıdı ve sattı!`); return true; }
      d.happy = Math.min(100, d.happy + 20); for (let i = 0; i < 6; i++) K3.parts.push({ x: pet.x, y: pet.y + 0.8, z: pet.z, vx: (Math.random() - 0.5), vy: 1.5 + Math.random(), vz: (Math.random() - 0.5), t: 0.9, col: '#ff4081' });
      showMsg(`💕 ${d.name}'i sevdin! Mutluluk %${Math.round(d.happy)}${d.k === 'esek' ? ' (E: yük taşı · Shift+E: sev)' : ''}`); beep(880, 0.08, 'sine', 0.03, 200); return true; }
    // köydekiler
    const near = (o, r) => o && Math.hypot(o.x - P.x, o.z - P.z) < r && Math.abs((o.y || K3_TOP) - P.y) < 2.5;
    const npc = K3Y.npcs.find(n => near(n, 2.2));
    if (npc && !ob) { if (npc.role === 'muhtar') k3pPanel(k3yQuestPanel); else k3yVet(); return true; }
    if (near(K3Y.market, 2.4) && !ob) { k3pPanel(k3yMarketPanel); return true; }
    if (near(K3Y.fountain, 1.8) && !ob) { game.hp = Math.min(maxHp(), game.hp + 10); showMsg('💧 Çeşmeden buz gibi su içtin (+10 can).'); beep(900, 0.08, 'sine', 0.03, -300); return true; }
    if (near(K3Y.villageWell, 1.8) && !ob) { if (typeof K3Q !== 'undefined' && K3Q.wellBroken && K3Q.wellBroken()) { K3Q.wellMsg(); return true; } game.hp = Math.min(maxHp(), game.hp + 5); showMsg('🛢 Kuyudan serin su çektin (+5 can).'); return true; }
    if (near(K3Y.mill, 2.6) && !ob) { if ((game.inv.wheat || 0) < 2) { showMsg('🌾 Değirmen: 2 Buğday → un → 1 Ekmek. Buğdayın yetmiyor.'); return true; } game.inv.wheat -= 2; game.inv.bread = (game.inv.bread || 0) + 1; K3.float.push({ text: '+1 Ekmek', t: 1.5, col: '#c68b4e' }); showMsg('🌾 Değirmende un öğüttün, ekmek yaptın!'); return true; }
    if (near(K3Y.hive, 1.8) && !ob) { k3yHoney('koy'); return true; }
    if (near({ x: 72.5, z: 27.5 }, 2) && !ob) { k3yContest(); return true; }
    const tree = K3Y.trees.find(t => near(t, 1.8)); if (tree && !ob && k3yTreeUse(tree)) return true;
    const mob = K3Y.mobs.find(m => near(m, 1.8)); if (mob && !ob && k3yMobUse(mob)) return true;
    const kit = K3Y.lost && near(K3Y.lost, 2); if (kit && !ob) { k3yLostFound(); return true; }
    // seçili araç: bin
    const ride = K3B.tool && K3Y_RIDE[K3B.tool];
    if (ride && !ob) {
      const surf = K3_TOP - P.y <= 1.2;
      if (ride === 'kano') { let yw = null; for (let y = Math.floor(P.y + 0.6); y >= Math.floor(P.y) - 2; y--) if (k3Get(Math.floor(P.x), y, Math.floor(P.z)) === B_SU) { yw = y + 1; break; } if (yw === null) { showMsg('🛶 Kano için suya gir (göl, dere ya da yeraltı nehri).'); return true; } k3yRide('kano', { yw }); return true; }
      if ((ride === 'snow' || ride === 'tractor') && !surf) { showMsg('Bu araç yüzeyde kullanılır.'); return true; }
      if (ride === 'snow' && !isWinter()) { showMsg('🏂 Kar motoru kışın kullanılır (kar yok).'); return true; }
      k3yRide(ride); showMsg(K3Y_MOUNT_TXT[ride]); return true;
    }
    return old(slot, ray, ob);
  };
}
function k3yMobUse(m) {
  const P = K3.P; k3ySeen(m.k);
  if (m.k === 'inek') { if (m.cd > 0) { showMsg(`🐄 İnek dinleniyor (${Math.ceil(m.cd)} sn).`); return true; } m.cd = 60; k3pAdd('sut', 1); showMsg('🐄 İneği sağdın: 1 Süt! (köy pazarında satılır)'); beep(300, 0.2, 'sine', 0.03, -60); return true; }
  if (m.k === 'tavuk') { if (m.own) { const o = m.own; o.eggs = o.eggs || 0; if (o.eggs > 0) { k3pAdd('tavukYum', o.eggs); showMsg(`🥚 Kümesten ${o.eggs} yumurta topladın!`); o.eggs = 0; } else showMsg('🐔 Gıt gıdak! Tavuklar yumurtlayınca kümeste E ile topla.'); return true; } if (m.cd > 0) { showMsg('🐔 Tavuk henüz yumurtlamadı.'); return true; } m.cd = 90; k3pAdd('tavukYum', 1); showMsg('🥚 Tavuk bir yumurta bıraktı!'); return true; }
  if (m.k === 'kaplumbaga') { showMsg('🐢 Kaplumbağayı sevdin. Kaplumbağalar 100 yıldan fazla yaşayabilir!'); return true; }
  if (m.k === 'at') { if (K3_TOP - P.y > 1.5) return false; Object.assign(P, { x: m.x, z: m.z }); K3Y.horseOut = true; k3yRide('horse', { mob: m }); showMsg(K3Y_MOUNT_TXT.horse); return true; }
  return false;
}
function k3yTreeUse(t) {
  const S = game.k3, st = (S.trees || (S.trees = {}))[t.id] || (S.trees[t.id] = {});
  if (st.cut) { if (st.planted) { showMsg(`🌱 Fidan büyüyor (%${Math.min(100, Math.round((st.g || 0) / 120 * 100))}).`); return true; } if ((game.inv.fidan || 0) > 0) { game.inv.fidan--; st.planted = true; st.g = 0; k3yTreeModel(t); showMsg('🌱 Fidan diktin! 2 dakikada büyür.'); happySound(); } else showMsg('🌳 Kesilmiş ağaç kütüğü. Fidan dikmek için Fidan lazım (ağaç kesince çıkar).'); return true; }
  if (t.k === 'agac') { showMsg('🌳 Ağaç. Baltayı (2) seçip sol tıkla kes, yerine fidan dik.'); return true; }
  if ((st.pick || 0) > 0) { showMsg('🍎 Meyveler yeniden olgunlaşıyor...'); return true; }
  const key = t.k; st.pick = 120; k3yTreeModel(t);
  if (game.hp < maxHp()) { game.hp = Math.min(maxHp(), game.hp + 15); showMsg(`😋 ${ITEM_NAMES[key]} yedin! (+15 can) Kalanları çantana koydun.`); } else showMsg(`🧺 ${ITEM_NAMES[key]} topladın!`);
  k3pAdd(key, 3); return true;
}
function k3yHoney() { if ((K3Y.honeyT || 0) > 0) { showMsg(`🐝 Arılar bal yapıyor (${Math.ceil(K3Y.honeyT)} sn).`); return; } K3Y.honeyT = 90; k3pAdd('bal', 1); k3ySeen('ari'); showMsg('🍯 Kovandan bal aldın! Arılar çiçeklerden bal yapar.'); happySound(); }
function k3yVet() { const pets = K3Y.pets; if (!pets.length) { showMsg('🩺 Veteriner: "Bir hayvanın olunca getir, onu muayene ederim!"'); return; } if (game.money < 10) { showMsg('🩺 Muayene 10 TL.'); return; } game.money -= 10; for (const p of pets) { p.d.happy = 100; p.d.food = 100; } showMsg(`🩺 Veteriner hayvanlarına baktı: hepsi sağlıklı ve mutlu! (10 TL)`); happySound(); }
function k3yContest() { // 159) hayvan yarışması
  const day = new Date().toISOString().slice(0, 10), S = game.k3, pets = K3Y.pets.map(p => p.d);
  if (!pets.length) { showMsg('🏆 Hayvan yarışması: katılmak için bir hayvan sahiplen (B → Hayvan ve köy).'); return; }
  if (S.contestDay === day) { showMsg('🏆 Bugünün yarışması bitti, yarın yine gel!'); return; }
  const best = pets.map(p => ({ p, s: Math.round(p.happy * 0.5 + p.food * 0.3 + (p.hat ? 10 : 0) + (p.scarf ? 10 : 0)) })).sort((a, b) => b.s - a.s)[0];
  S.contestDay = day; if (best.s >= 80) { earn(80); showMsg(`🏆 ${best.p.name} birinci oldu (${best.s} puan)! Ödül: 80 TL.`); happySound(); } else showMsg(`🏅 ${best.p.name} katıldı: ${best.s} puan. Daha mutlu ve şık olursa birinci olur!`);
}
function k3yLostFound() { const S = game.k3; S.lostDone = new Date().toISOString().slice(0, 10); K3.scene.remove(K3Y.lost.m); K3Y.lost = null; if (K3.dest && K3.dest.lost) K3.dest = null; earn(50); try { gainXp(30); } catch (e) { /* XP yok */ } k3ySeen('yavru'); showMsg('🐱 Kayıp yavru kediyi buldun! Köydeki sahibine götürdün: +50 TL, +30 XP'); happySound(); }

// ===== KÖY PAZARI (132) ve MUHTAR (122) =====
function k3yMarketPanel() {
  const { x, y, w } = k3pBox('🧺 KÖY PAZARI', 330), inv = game.inv, goods = ['sut', 'tavukYum', 'bal', 'elma', 'kiraz', 'ceviz', 'odun'];
  const have = goods.filter(k => (inv[k] || 0) > 0), total = have.reduce((s, k) => s + inv[k] * orePrice(T['K3P_' + k.toUpperCase()]), 0);
  text(have.length ? `Satılık: ${have.map(k => `${inv[k]} ${ITEM_NAMES[k]}`).join(', ')}` : 'Satacak köy ürünün yok (süt, yumurta, bal, meyve, odun).', x + 20, y + 64, '13px system-ui, sans-serif', '#d7ccc8');
  uiButton(x + 20, y + 78, w - 40, 44, `🧺 Köy ürünlerini sat: +${total} TL`, () => { if (!total) { showMsg('Satacak ürün yok.'); return; } for (const k of have) inv[k] = 0; earn(total); showMsg(`🧺 Pazarda sattın: +${total} TL`); happySound(); }, { bg: '#5d4037', border: '#ffd54f', font: 'bold 14px system-ui, sans-serif' });
  const trade = (i, label, can, fn) => uiButton(x + 20, y + 134 + i * 50, w - 40, 42, label, () => { if (!can) { showMsg('Cevherin yetmiyor.'); return; } fn(); happySound(); }, { bg: can ? '#4e342e' : '#3e2723', border: can ? '#a5d6a7' : '#6d4c41', font: 'bold 13px system-ui, sans-serif' });
  trade(0, `🍞 2 Demir → 1 Ekmek (demir: ${inv.iron || 0})`, (inv.iron || 0) >= 2, () => { inv.iron -= 2; inv.bread = (inv.bread || 0) + 1; });
  trade(1, `🍞 1 Altın → 3 Ekmek (altın: ${inv.gold || 0})`, (inv.gold || 0) >= 1, () => { inv.gold -= 1; inv.bread = (inv.bread || 0) + 3; });
  trade(2, `🌱 1 Zümrüt → 3 Fidan + 3 Tohum (zümrüt: ${inv.emerald || 0})`, (inv.emerald || 0) >= 1, () => { inv.emerald -= 1; k3pAdd('fidan', 3); inv.seed = (inv.seed || 0) + 3; });
}
const K3Y_QUESTS = [ // muhtarın görevleri (sırayla)
  { t: '5 Demir getir: köyün çitini onaracağız.', need: { iron: 5 }, tl: 60 },
  { t: '3 Ekmek getir: okulda kermes var!', need: { bread: 3 }, tl: 50 },
  { t: '2 Süt ve 2 Yumurta getir: pazar için.', need: { sut: 2, tavukYum: 2 }, tl: 45 },
  { t: '5 Odun getir: kış için yakacak.', need: { odun: 5 }, tl: 40 },
  { t: '2 Altın getir: caminin kubbesini yaldızlayacağız.', need: { gold: 2 }, tl: 80 },
  { t: '1 Bal getir: hasta komşumuza.', need: { bal: 1 }, tl: 35 },
  { t: '3 Mermer getir: çeşmeyi yenileyeceğiz.', need: { mermer: 3 }, tl: 70 },
  { t: '1 Bor getir: okulun fen dersi için.', need: { bor: 1 }, tl: 90 },
];
function k3yQuestPanel() {
  const { x, y, w } = k3pBox('🏛 MUHTAR', 260), S = game.k3, i = (S.mq || 0) % K3Y_QUESTS.length, q = K3Y_QUESTS[i], inv = game.inv;
  const can = Object.entries(q.need).every(([k, n]) => (inv[k] || 0) >= n);
  text('Muhtar: "Hoş geldin evladım! Köyümüze yardım eder misin?"', x + 20, y + 62, '14px system-ui, sans-serif', '#ffe0b2');
  text(`📜 Görev ${(S.mqDone || 0) + 1}: ${q.t}`, x + 20, y + 96, 'bold 14px system-ui, sans-serif', '#fff');
  text(`Sende: ${Object.entries(q.need).map(([k, n]) => `${k3ItemName(k)} ${inv[k] || 0}/${n}`).join(' · ')}  ·  Ödül: ${q.tl} TL + 20 XP`, x + 20, y + 122, '13px system-ui, sans-serif', can ? '#a5d6a7' : '#d7ccc8');
  uiButton(x + 20, y + 146, w - 40, 46, can ? '✅ Getirdim, teslim et!' : 'Henüz toplamadım', () => { if (!can) { showMsg('Görevin malzemelerini topla, sonra gel.'); return; } for (const [k, n] of Object.entries(q.need)) inv[k] -= n; earn(q.tl); try { gainXp(20); } catch (e) { /* XP yok */ } S.mq = i + 1; S.mqDone = (S.mqDone || 0) + 1; showMsg(`🏛 Muhtar: "Allah razı olsun!" +${q.tl} TL`); happySound(); }, { bg: can ? '#2e7d32' : '#3e2723', font: 'bold 15px system-ui, sans-serif' });
  text(`Biten görev: ${S.mqDone || 0}`, x + 20, y + 230, '12px system-ui, sans-serif', '#a1887f');
}

// ===== NESNELER: modeller ve kullanma =====
Object.assign(K3B.models, {
  balon: (o, g) => { const M = k3yM; const env = new THREE.Mesh(new THREE.SphereGeometry(1.6, 18, 14), M('#e53935', { roughness: 0.6 })); env.scale.y = 1.2; env.position.y = 4.2; g.add(env); const band = new THREE.Mesh(new THREE.TorusGeometry(1.62, 0.12, 6, 24), M('#fdd835')); band.rotation.x = Math.PI / 2; band.position.y = 4.2; g.add(band); g.add(k3yB(0.9, 0.6, 0.9, M('#8d6e4f'), 0, 0.3, 0)); for (const [a, b] of [[-0.4, -0.4], [0.4, -0.4], [-0.4, 0.4], [0.4, 0.4]]) g.add(k3yB(0.03, 2.4, 0.03, M('#5d4037'), a, 1.8, b)); g.userData.env = env; return g; },
  zip: (o, g) => { g.add(k3yB(0.2, 3, 0.2, k3yM('#6d4c41'), 0, 1.5, 0), k3yB(0.8, 0.12, 0.12, k3yM('#6d4c41'), 0, 2.9, 0)); return g; },
  teleferik: (o, g) => { g.add(k3yB(1, 0.2, 1, k3yM('#455a64'), 0, 0.1, 0), k3yB(0.25, 3, 0.25, k3yM('#607d8b', { metalness: 0.5 }), 0, 1.5, 0), new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.15, 14), k3yM('#ffca28', { metalness: 0.6 })).translateY(3)); return g; },
  kaydirak: (o, g) => { const M = k3yM, ramp = k3yB(0.9, 0.08, 2.4, M('#29b6f6', { roughness: 0.3 }), 0, 0.75, -0.6); ramp.rotation.x = -0.55; g.add(ramp, k3yB(0.9, 0.08, 0.6, M('#29b6f6'), 0, 1.4, 0.55)); for (const s of [-0.48, 0.48]) g.add(k3yB(0.06, 1.4, 0.06, M('#ffca28'), s, 0.7, 0.75)); g.rotation.y = o.a || 0; return g; },
  kuyu: (o, g) => { const st = k3yM('#9e9e9e'), ring = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.66, 0.8, 14, 1, true), st); ring.material.side = THREE.DoubleSide; ring.position.y = 0.4; g.add(ring); for (const s of [-1, 1]) g.add(k3yB(0.08, 1.6, 0.08, k3yM('#5d4037'), s * 0.6, 0.8, 0)); g.add(k3yB(1.3, 0.08, 0.08, k3yM('#5d4037'), 0, 1.55, 0), new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.2, 10), k3yM('#8d6e4f')).translateY(1.1)); return g; },
  durak: (o, g) => { const M = k3yM; g.add(k3yB(0.08, 2.2, 0.08, M('#90a4ae'), -0.6, 1.1, 0), k3yB(0.08, 2.2, 0.08, M('#90a4ae'), 0.6, 1.1, 0), k3yB(1.5, 0.08, 0.8, M('#1565c0'), 0, 2.2, 0), k3yB(1.2, 0.08, 0.35, M('#8d6e4f'), 0, 0.5, 0.1)); const s = new THREE.Mesh(new THREE.PlaneGeometry(1, 0.4), new THREE.MeshStandardMaterial({ map: k3SignTex(['🚏 DURAK'], '#1565c0', '#ffffff'), side: THREE.DoubleSide })); s.position.y = 1.9; g.add(s); g.rotation.y = o.a || 0; return g; },
  yukvagon: (o, g) => { const M = k3yM('#795548'); g.add(k3yB(0.8, 0.45, 0.6, M, 0, 0.4, 0)); for (const [a, b] of [[-0.3, -0.25], [0.3, -0.25], [-0.3, 0.25], [0.3, 0.25]]) g.add(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.05, 10), k3yM('#424242')).rotateX(Math.PI / 2).translateX(a).translateY(0.12).translateZ(b)); const ore = k3yB(0.6, 0.15, 0.45, k3yM('#ffd54f', { metalness: 0.4 }), 0, 0.65, 0); ore.visible = !!o.load; g.add(ore); g.userData.ore = ore; return g; },
  makas: (o, g) => { g.add(k3yB(0.3, 0.12, 0.3, k3yM('#455a64'), 0, 0.06, 0)); const lev = k3yB(0.05, 0.7, 0.05, k3yM(o.on ? '#43a047' : '#e53935'), 0, 0.4, 0); lev.rotation.z = o.on ? 0.5 : -0.5; g.add(lev); return g; },
  kamyon: (o, g) => { const M = k3yM; g.add(k3yB(1.2, 1.2, 1.4, M('#1e88e5', { metalness: 0.4 }), 0, 1.0, -1.4), k3yB(1.3, 1.1, 2.6, M('#ffb300'), 0, 1.0, 0.6), k3yB(1, 0.4, 0.05, M('#b3e5fc', { metalness: 0.6 }), 0, 1.3, -2.11)); for (const [a, b] of [[-0.65, -1.4], [0.65, -1.4], [-0.65, 1.2], [0.65, 1.2]]) { const w = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.25, 14), M('#212121')); w.rotation.z = Math.PI / 2; w.position.set(a, 0.35, b); g.add(w); } g.rotation.y = o.a || 0; return g; },
  kafes: (o, g) => { const M = k3yM; g.add(k3yB(0.5, 0.05, 0.5, M('#ffca28', { metalness: 0.6 }), 0, 0.05, 0)); for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; g.add(k3yB(0.015, 0.6, 0.015, M('#ffca28', { metalness: 0.6 }), Math.cos(a) * 0.23, 0.35, Math.sin(a) * 0.23)); } g.add(new THREE.Mesh(new THREE.SphereGeometry(0.25, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), M('#ffca28', { metalness: 0.6, wireframe: true })).translateY(0.65)); const b = new THREE.Group(); b.add(k3yB(0.12, 0.1, 0.16, M('#ffeb3b'), 0, 0, 0), k3yB(0.06, 0.03, 0.04, M('#ff9800'), 0, 0, -0.1)); b.position.y = 0.3; g.add(b); g.userData.bird = b; return g; },
  kumes: (o, g) => { const M = k3yM; g.add(k3yB(1.2, 0.9, 1, M('#a1887f'), 0, 0.45, 0), k3yB(1.4, 0.1, 1.2, M('#6d4c41'), 0, 0.95, 0), k3yB(0.3, 0.35, 0.02, M('#3e2723'), 0, 0.3, 0.51)); return g; },
  ahir: (o, g) => { const M = k3yM; g.add(k3yB(0.15, 1.8, 0.15, M('#6d4c41'), -1, 0.9, -0.8), k3yB(0.15, 1.8, 0.15, M('#6d4c41'), -1, 0.9, 0.8), k3yB(0.15, 1.8, 0.15, M('#6d4c41'), 1, 0.9, -0.8), k3yB(0.15, 1.8, 0.15, M('#6d4c41'), 1, 0.9, 0.8), k3yB(2.4, 0.12, 2, M('#c62828'), 0, 1.9, 0), k3yB(0.8, 0.4, 0.4, M('#fbc02d'), -0.5, 0.2, -0.5)); return g; },
  kusevi: (o, g) => { const M = k3yM; g.add(k3yB(0.06, 1.4, 0.06, M('#6d4c41'), 0, 0.7, 0), k3yB(0.4, 0.35, 0.4, M('#ff8a65'), 0, 1.55, 0), new THREE.Mesh(new THREE.ConeGeometry(0.34, 0.25, 4), M('#5d4037')).rotateY(Math.PI / 4).translateY(1.85), k3yB(0.1, 0.1, 0.02, M('#212121'), 0, 1.58, 0.21)); const b = k3yB(0.1, 0.08, 0.14, M('#42a5f5'), 0.12, 1.77, 0.1); g.add(b); g.userData.bird = b; return g; },
  mama: (o, g) => { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.15, 0.12, 14), k3yM('#e53935')); b.position.y = 0.06; g.add(b); const f = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.17, 0.02, 14), k3yM('#8d6e4f')); f.position.y = 0.12; f.visible = !!o.full; g.add(f); return g; },
  kovan: (o, g) => { g.add(k3yB(0.7, 0.8, 0.6, k3yM('#ffca28'), 0, 0.5, 0), k3yB(0.8, 0.08, 0.7, k3yM('#8d6e4f'), 0, 0.95, 0)); return g; },
});
Object.assign(K3B.acts, {
  balon: o => { const P = K3.P; Object.assign(P, { x: o.x + 0.5, y: o.y + 0.2, z: o.z + 0.5 }); k3yRide('balloon', { o }); showMsg(K3Y_MOUNT_TXT.balloon); },
  zip: o => k3yLine(o, false), teleferik: o => k3yLine(o, true),
  kaydirak: o => { const P = K3.P; Object.assign(P, { x: o.x + 0.5, z: o.z + 0.5, y: o.y + 1.2 }); k3yRide('slide', { dir: (o.a || 0) + Math.PI }); beep(700, 0.6, 'sine', 0.04, -500); },
  kuyu: o => { const P = K3.P; Object.assign(P, { x: o.x + 0.5, z: o.z + 0.5, y: o.y + 0.2 }); k3yRide('bucket', { o, dir: -1 }); showMsg(K3Y_MOUNT_TXT.bucket); },
  durak: o => { const list = game.k3.objs.filter(q => q.k === 'durak'); if (list.length < 2) { showMsg('🚏 Otobüs için en az 2 durak kur.'); return; } const nx = list[(list.indexOf(o) + 1) % list.length]; K3Y.bus = 0.6; setTimeout(() => { Object.assign(K3.P, { x: nx.x + 0.5, y: nx.y, z: nx.z + 1.5, vy: 0 }); if (k3Collide(K3.P.x, K3.P.y, K3.P.z)) K3.P.z = nx.z + 0.5; showMsg(`🚌 Otobüs seni ${list.indexOf(nx) + 1}. durağa getirdi (${Math.max(0, K3_TOP - nx.y)} m).`); }, 350); beep(330, 0.3, 'square', 0.03, -60); },
  yukvagon: o => { if (o.load) { showMsg('🚃 Vagon şu an yük taşıyor...'); return; } if (!invCount()) { showMsg('🚃 Vagona koyacak maden yok.'); return; } if (!k3yRailLine(o)) { showMsg('🚃 Yük vagonunu bir rayın yanına koy (rayda gidip gelir).'); return; } o.load = 18; k3bRefresh(o); showMsg('🚃 Madenleri vagona koydun! Vagon tüccara götürüyor (18 sn).'); },
  makas: o => { o.on = !o.on; k3bRefresh(o); showMsg(o.on ? '🔀 Makas açık: vagon burada yana döner.' : '🔀 Makas kapalı: vagon düz gider.'); beep(400, 0.06, 'square', 0.04); },
  kamyon: o => { if (o.trip) { showMsg('🚚 Kamyon yolda...'); return; } if (!invCount()) { showMsg('🚚 Kamyona yükleyecek maden yok.'); return; } o.val = invValue(); o.trip = 20; K3Y.truckSell = o; showMsg('🚚 Madenler kamyona yüklendi! Fabrikaya gidiyor (20 sn, +%15 kazanç).'); beep(150, 0.5, 'sawtooth', 0.04, 60); },
  kafes: () => { k3ySeen('kanarya'); showMsg('🐤 Kanarya şarkı söylüyor! Eskiden madenciler kanaryayla madene inerdi: kanarya havayı kontrol ederdi.'); k3ySing(); },
  kumes: o => { o.eggs = o.eggs || 0; if (o.eggs > 0) { k3pAdd('tavukYum', o.eggs); showMsg(`🥚 Kümesten ${o.eggs} yumurta topladın!`); o.eggs = 0; } else showMsg('🐔 Kümeste henüz yumurta yok.'); },
  ahir: o => { const m = K3Y.mobs.find(q => q.own === o); if (!m) { showMsg('🐴 At otlanıyor.'); return; } if (K3_TOP - K3.P.y > 1.5) { showMsg('🐴 At yüzeyde.'); return; } k3yMobUse(m); },
  kusevi: () => { k3ySeen('kus'); showMsg('🐦 Kuş evine bir kuş yuva yaptı! Cik cik!'); k3ySing(); },
  mama: o => { if (o.full) { showMsg('🥣 Mama kabı dolu. Hayvanların yanından geçince yer.'); return; } if (game.money < 5) { showMsg('Mama 5 TL.'); return; } game.money -= 5; o.full = 1; k3bRefresh(o); showMsg('🥣 Mama kabını doldurdun (5 TL).'); },
  kovan: () => k3yHoney(),
});
K3B.onPlace.zip = K3B.onPlace.teleferik = () => true;
K3B.onPlace.kuyu = (o, c) => { let n = 0; for (let y = c.y - 1; y >= Math.max(4, c.y - 20); y--) { const t = k3Get(c.x, y, c.z); if (t === B_ANAKAYA) break; if (t !== B_HAVA) { K3.V[k3Idx(c.x, y, c.z)] = B_HAVA; k3MarkDug(k3Idx(c.x, y, c.z)); game.k3.placed = (game.k3.placed || []).filter(p => p[0] !== k3Idx(c.x, y, c.z)); k3Dirty(c.x, y, c.z); n++; } } k3BuildDirty(6); showMsg(`🛢 Kuyu kazıldı (${n} m)! İçine E ile kovaya bin.`); };
K3B.onPlace.kumes = K3B.onPlace.ahir = o => { setTimeout(() => k3yObjSpawn(o), 0); };
function k3ySing() { [784, 988, 880, 1175, 988].forEach((f, i) => setTimeout(() => beep(f, 0.12, 'sine', 0.03, 60), i * 140)); }
function k3yLine(o, tele) {
  const P = K3.P, list = game.k3.objs.filter(q => q.k === o.k && q !== o).map(q => [q, Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z)]).filter(a => a[1] < 70).sort((a, b) => a[1] - b[1]);
  if (!list.length) { showMsg(tele ? '🚡 Teleferik için 70 m içinde ikinci bir istasyon kur.' : '🧗 Zip-line için 70 m içinde ikinci bir direk kur.'); return; }
  const to = list[0][0], a = { x: o.x + 0.5, y: o.y + 2.9, z: o.z + 0.5 }, b = { x: to.x + 0.5, y: to.y + 2.9, z: to.z + 0.5 };
  k3yRide('line', { a, b, to, p: 0, len: Math.max(1, Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z)), sp: tele ? 4 : 10, hang: tele ? 2.3 : 1.9, tele }); beep(tele ? 300 : 900, 0.5, 'sine', 0.03, tele ? 50 : -400);
  showMsg(tele ? '🚡 Teleferiğe bindin, manzaranın tadını çıkar!' : '🧗 Zip-line ile kayıyorsun!');
}
function k3yRailLine(o) { // vagonun yanındaki ray hattı (aynı eksende uç uca)
  const r0 = (game.k3.objs || []).find(q => q.k === 'rail' && Math.abs(q.x - o.x) + Math.abs(q.z - o.z) === 1 && Math.abs(q.y - o.y) <= 1); if (!r0) return null;
  const ax = r0.ax === 'x', at = (i) => (game.k3.objs || []).find(q => q.k === 'rail' && q.y === r0.y && (ax ? q.x === r0.x + i && q.z === r0.z : q.z === r0.z + i && q.x === r0.x));
  let a = 0, b = 0; while (a > -60 && at(a - 1)) a--; while (b < 60 && at(b + 1)) b++;
  return { r0, ax, a, b };
}
// 102) ray makası ve 120) vagon yarışı: esya.js'in vagonuna eklenir
if (typeof k3xMountMove === 'function') {
  const old = k3xMountMove;
  k3xMountMove = function (dt, k, fw, st, run) {
    const M = K3X.mount;
    if (M && M.type === 'cart') {
      const P = K3.P, cx = Math.floor(P.x), cz = Math.floor(P.z), key = `${cx},${cz}`;
      if (M.t === 0) { M.race = 0; } M.race = (M.race || 0) + dt;
      if (M.turned !== key && Math.abs(P.x - cx - 0.5) < 0.2 && Math.abs(P.z - cz - 0.5) < 0.2) {
        const lever = (game.k3.objs || []).find(o => o.k === 'makas' && o.on && Math.abs(o.x - cx) + Math.abs(o.z - cz) === 1 && Math.abs(o.y - Math.floor(P.y + 0.1)) <= 1);
        if (lever) { const side = M.dx ? [[0, 1], [0, -1]] : [[1, 0], [-1, 0]], rail = (dx, dz) => (game.k3.objs || []).some(o => o.k === 'rail' && o.x === cx + dx && o.z === cz + dz && Math.abs(o.y - Math.floor(P.y + 0.1)) <= 1); const s = side.find(([a, b]) => rail(a, b)); if (s) { M.dx = s[0]; M.dz = s[1]; P.x = cx + 0.5; P.z = cz + 0.5; M.turned = key; beep(500, 0.05, 'square', 0.03); } }
      }
    }
    return old(dt, k, fw, st, run);
  };
  const oldD = k3xDismount;
  k3xDismount = function () { const M = K3X.mount; const race = M && M.type === 'cart' ? M.race : 0; oldD(); if (race > 3) { const S = game.k3, best = S.cartBest; if (!best || race < best) S.cartBest = race; setTimeout(() => showMsg(`🏁 Vagon turu: ${race.toFixed(1)} sn${!best || race < best ? ' — YENİ REKOR!' : ` (rekor ${best.toFixed(1)} sn)`}`), 400); } };
}
// 118) paraşüt: yüksekten düşerken açılır
K3H.update.push(dt => {
  const P = K3.P, M = typeof K3X !== 'undefined' && K3X.mount;
  if (!M && (k3pT().parasut || 0) > 0 && !P.ground && P.vy < -10 && !K3.swim) { if (!K3Y.chute) { K3Y.chute = true; showMsg('🪂 Paraşüt açıldı!'); beep(300, 0.3, 'triangle', 0.04, 200); } }
  if (K3Y.chute) { if (P.ground || K3.swim || M) K3Y.chute = false; else P.vy = Math.max(P.vy, -2.6); }
});

// ===== HER KARE: hayvanlar, evcil hayvanlar, köy, ağaç kesme, kavşaklar, kamyon, kayıp kedi =====
K3H.update.push(dt => {
  if (!K3Y.ready) return;
  const P = K3.P, S = game.k3, M = typeof K3X !== 'undefined' && K3X.mount, surf = K3_TOP - P.y < 3;
  // köy hayvanları dolaşır
  for (const m of K3Y.mobs) {
    m.cd = Math.max(0, m.cd - dt);
    if (M && M.type === 'horse' && M.mob === m) { m.x = P.x; m.z = P.z; m.y = P.y; m.m.visible = !!K3P.third; m.m.position.set(m.x, m.y, m.z); m.m.rotation.y = P.yaw + Math.PI; continue; } m.m.visible = true;
    if (Math.hypot(m.x - P.x, m.z - P.z) > 50) continue;
    m.t -= dt; if (m.t <= 0) { m.t = 2 + Math.random() * 4; m.dir += (Math.random() - 0.5) * 2.5; m.walk = Math.random() < 0.6; }
    if (m.walk) { const nx = m.x + Math.sin(m.dir) * m.sp * dt, nz = m.z + Math.cos(m.dir) * m.sp * dt, y = k3yStand(nx, m.y, nz); if (y !== null && Math.abs(y - m.y) <= 1 && Math.hypot(nx - m.hx, nz - m.hz) < m.hr && k3Get(Math.floor(nx), y - 1, Math.floor(nz)) !== B_SU) { m.x = nx; m.z = nz; m.y = y; } else m.dir += Math.PI * 0.7; }
    m.m.position.set(m.x, m.y + (m.k === 'tavuk' && m.walk ? Math.abs(Math.sin(performance.now() / 120)) * 0.05 : 0), m.z); m.m.rotation.y = m.dir + Math.PI;
    if (m.own && m.k === 'tavuk') { m.own.egT = (m.own.egT || 0) + dt / 2; if (m.own.egT > 60) { m.own.egT = 0; m.own.eggs = Math.min(6, (m.own.eggs || 0) + 1); } }
  }
  // evcil hayvanlar: takip eder ya da bekler (U), kedi üste bekler
  K3Y.pets.forEach((p, i) => {
    const d = p.d; d.food = Math.max(0, d.food - dt * 0.02); d.happy = Math.max(0, d.happy - dt * (d.food < 30 ? 0.05 : 0.015));
    const bowl = (S.objs || []).find(o => o.k === 'mama' && o.full && Math.hypot(o.x + 0.5 - p.x, o.z + 0.5 - p.z) < 1.6); if (bowl && d.food < 95) { d.food = 100; bowl.full = 0; k3bRefresh(bowl); K3.float.push({ text: `🥣 ${d.name} mamasını yedi`, t: 1.6, col: '#ffcc80' }); }
    let tx, tz, ty;
    if (d.k === 'kedi' && !d.follow) { const h = k3yHome(); tx = h.x; tz = h.z; ty = h.y; }
    else if (!d.follow) { tx = p.x; tz = p.z; ty = p.y; }
    else { const a = P.yaw + Math.PI + (i - 1) * 0.7; tx = P.x - Math.sin(a) * -1.8; tz = P.z - Math.cos(a) * -1.8; ty = P.y; }
    if (Math.hypot(tx - p.x, tz - p.z) > 24 || Math.abs(ty - p.y) > 8) { p.x = tx; p.z = tz; p.y = ty; }
    const dd = Math.hypot(tx - p.x, tz - p.z), sp = d.k === 'kostebek' ? 3 : 4.5;
    if (dd > 0.4) { const nx = p.x + (tx - p.x) / dd * Math.min(dd, sp * dt), nz = p.z + (tz - p.z) / dd * Math.min(dd, sp * dt), y = k3yStand(nx, p.y, nz); if (y !== null && Math.abs(y - p.y) <= 1.5) { p.x = nx; p.z = nz; p.y = y; } else if (dd > 4) { p.x = nx; p.z = nz; p.y = ty; } }
    p.m.position.set(p.x, p.y + (dd > 0.4 ? Math.abs(Math.sin(performance.now() / 100 + i)) * 0.06 : 0), p.z); p.m.rotation.y = Math.atan2(P.x - p.x, P.z - p.z) + Math.PI;
    p.cd = Math.max(0, p.cd - dt);
    // 141) köpek: yakındaki cevheri koklar
    if (d.k === 'kopek' && p.cd <= 0 && K3_TOP - P.y > 3) { p.cd = 3; let f = false; const x0 = Math.floor(p.x), y0 = Math.floor(p.y), z0 = Math.floor(p.z); for (let y = y0 - 4; y <= y0 + 4 && !f; y++) for (let z = z0 - 4; z <= z0 + 4 && !f; z++) for (let x = x0 - 4; x <= x0 + 4; x++) { const t = k3Get(x, y, z); if (K3_INFO[t] && K3_INFO[t].gem) { f = true; break; } } if (f && (K3Y.barkT || 0) <= 0) { K3Y.barkT = 12; beep(220, 0.1, 'square', 0.04, -40); setTimeout(() => beep(220, 0.1, 'square', 0.04, -40), 180); showMsg(`🐕 ${d.name} havlıyor: yakında cevher kokusu var!`); } }
    // 144) köstebek: yanındaki toprağı kazar
    if (d.k === 'kostebek' && p.cd <= 0 && K3_TOP - P.y > 2 && d.follow) { p.cd = 9; for (let k = 0; k < 12; k++) { const x = Math.floor(p.x + (Math.random() - 0.5) * 4), y = Math.floor(p.y + Math.random() * 2), z = Math.floor(p.z + (Math.random() - 0.5) * 4), t = k3Get(x, y, z); if ((t === B_TOPRAK || t === B_KIL || t === B_CAKIL) && !k3Edge(x, z)) { k3Break({ x, y, z, type: t, o: [p.x, p.y, p.z], dir: [0, -1, 0], t: 1, face: [0, 1, 0] }); K3.float.push({ text: `🐹 ${d.name} kazdı!`, t: 1.2, col: '#bcaaa4' }); break; } } }
    // 142) kedi: eve gelince karşılar
    if (d.k === 'kedi' && dd < 3 && Math.hypot(P.x - p.x, P.z - p.z) < 3 && !p.greeted) { p.greeted = true; beep(700, 0.25, 'sine', 0.03, -200); showMsg(`🐈 ${d.name}: "Miyav!" Seni bekliyordu.`); }
    if (Math.hypot(P.x - p.x, P.z - p.z) > 10) p.greeted = false;
  });
  K3Y.barkT = (K3Y.barkT || 0) - dt; K3Y.donkeyT = Math.max(0, (K3Y.donkeyT || 0) - dt); K3Y.honeyT = Math.max(0, (K3Y.honeyT || 0) - dt);
  // 123) ağaç kesme: baltayla sol tık
  const tool = HOTBAR[hotbarSel] ? HOTBAR[hotbarSel].id : '', hold = K3.digHeld || (mouse.down && !overlay);
  if (hold && tool === 'axe' && !M && surf) { const fx = -Math.sin(P.yaw), fz = -Math.cos(P.yaw); const t = K3Y.trees.find(q => { const st = (S.trees || {})[q.id] || {}; if (st.cut) return false; const dx = q.x - P.x, dz = q.z - P.z, dist = Math.hypot(dx, dz); return dist < 2.6 && (dx * fx + dz * fz) / (dist || 1) > 0.7; });
    if (t) { K3Y.chop = K3Y.chop && K3Y.chop.t === t ? K3Y.chop : { t, p: 0, tick: 0 }; K3Y.chop.p += dt * 0.6; K3Y.chop.tick -= dt; if (K3Y.chop.tick <= 0) { K3Y.chop.tick = 0.3; beep(160, 0.06, 'square', 0.04); P.swing += 1; for (let i = 0; i < 4; i++) K3.parts.push({ x: t.x, y: P.y + 1, z: t.z, vx: (Math.random() - 0.5) * 2, vy: Math.random() * 2, vz: (Math.random() - 0.5) * 2, t: 0.5, col: '#a1887f' }); }
      if (K3Y.chop.p >= 1) { const st = (S.trees || (S.trees = {}))[t.id] || (S.trees[t.id] = {}); st.cut = true; st.planted = false; st.g = 0; k3yTreeModel(t); k3pAdd('odun', 4); k3pAdd('fidan', 1); showMsg('🪓 Ağacı kestin: 4 Odun + 1 Fidan. Kütüğe E: fidan dik!'); K3Y.chop = null; beep(90, 0.4, 'triangle', 0.05, -30); } } }
  else K3Y.chop = null;
  // fidanlar büyür, meyveler yeniden olur
  for (const t of K3Y.trees) { const st = (S.trees || {})[t.id]; if (!st) continue; if (st.cut && st.planted) { const b = Math.floor((st.g || 0) / 30); st.g = (st.g || 0) + dt; if (st.g >= 120) { st.cut = false; st.planted = false; st.g = 0; k3yTreeModel(t); } else if (Math.floor(st.g / 30) !== b) k3yTreeModel(t); } if (st.pick > 0) { st.pick -= dt; if (st.pick <= 0) { st.pick = 0; k3yTreeModel(t); } } }
  // 128) kanalın yanındaki ekinler hızlı büyür
  const F = K3Y.field; if (F) for (const o of S.objs || []) if (o.k === 'crop' && o.x >= F.x0 && o.x <= F.x1 && o.z >= F.z0 && o.z <= F.z1 && Math.abs(o.x - 60) <= 3) o.g = (o.g || 0) + dt * 0.5;
  // 129) zirve, 131) kule
  if (K3Y.peak && !S.peak && Math.hypot(P.x - K3Y.peak.x, P.z - K3Y.peak.z) < 2.5 && P.y >= K3Y.peak.y - 0.5) { S.peak = 1; earn(40); try { gainXp(30); } catch (e) { /* XP yok */ } showMsg('🚩 ZİRVEYE ÇIKTIN! Dağın tepesine bayrağını diktin: +40 TL, +30 XP'); happySound(); }
  if (K3Y.tower && !S.tower && P.y >= K3Y.tower.y - 0.3 && Math.hypot(P.x - K3Y.tower.x, P.z - K3Y.tower.z) < 3) { S.tower = 1; showMsg('🔭 Gözlem kulesindesin! Köyü, dağı ve madeni buradan görebilirsin (dürbün: sağ tık).'); happySound(); }
  // 110) yük vagonu, 96) kamyon
  for (const o of S.objs || []) {
    if (o.k === 'yukvagon' && o.load > 0) { o.load -= dt; if (o.load <= 0) { o.load = 0; sellAll(); showMsg('🚃 Yük vagonu madenlerini tüccara ulaştırdı!'); k3bRefresh(o); } }
    if (o.k === 'kamyon' && o.trip > 0) { o.trip -= dt; if (o.trip <= 0) { o.trip = 0; const before = game.money; sellAll(); const bonus = Math.round((game.money - before) * 0.15); if (bonus > 0) earn(bonus); showMsg(`🚚 Kamyon döndü: madenler fabrikaya satıldı, +%15 bonus (+${bonus} TL)!`); happySound(); } }
  }
  // 153) kayıp yavru kedi (günde bir)
  const day = new Date().toISOString().slice(0, 10);
  if (!K3Y.lost && S.lostDone !== day && K3_TOP - P.y > 4 && !K3Y.lostTried) { K3Y.lostTried = true; for (let i = 0; i < 300; i++) { const x = 3 + Math.floor(Math.random() * (K3_SX - 6)), z = 3 + Math.floor(Math.random() * (K3_SZ - 6)), y = K3_TOP - 15 - Math.floor(Math.random() * 25); if (k3Get(x, y, z) === B_HAVA && k3Get(x, y + 1, z) === B_HAVA && k3Solid(x, y - 1, z)) { const m = k3yPetModel({ k: 'kedi' }); m.scale.setScalar(0.6); m.position.set(x + 0.5, y, z + 0.5); K3.scene.add(m); K3Y.lost = { x: x + 0.5, y, z: z + 0.5, m }; showMsg('📢 Köyden bir yavru kedi madende kayboldu! YER ARA (M) → "Kayıp yavru kedi"'); break; } } }
  if (K3Y.lost) { K3Y.lost.m.rotation.y += dt; if (Math.random() < 0.004 && Math.hypot(P.x - K3Y.lost.x, P.z - K3Y.lost.z) < 15) beep(900, 0.2, 'sine', 0.02, -300); }
  // 154) hayvanları görünce albüme
  K3Y.seeT -= dt; if (K3Y.seeT <= 0) { K3Y.seeT = 0.5; for (const m of K3Y.mobs) if (Math.hypot(m.x - P.x, m.z - P.z, m.y - P.y) < 8) k3ySeen(m.k); if (typeof K3X !== 'undefined') for (const s of K3X.sheep) if (Math.hypot(s.x - P.x, s.z - P.z) < 8) k3ySeen('koyun'); for (const f of K3Y.flies) if (Math.hypot(f.cx - P.x, f.y - P.y, f.cz - P.z) < 7) k3ySeen(f.k); for (const f of K3Y.fish) if (Math.hypot(f.cx - P.x, f.cy - P.y, f.cz - P.z) < 7) { k3ySeen('balik'); if (!S.fishSaid) { S.fishSaid = 1; showMsg('🐟 Mağara balıkları! Karanlıkta yaşadıkları için gözleri yok, bembeyazlar.'); } } }
  // 112) tünel kavşaklarına isim
  K3Y.juncT -= dt; if (K3Y.juncT <= 0 && K3_TOP - P.y > 4 && !M) { K3Y.juncT = 0.6; k3yJunction(); }
  // 143) kanarya şarkısı, 156) kuş evi
  K3Y.singT = (K3Y.singT || 5) - dt; if (K3Y.singT <= 0) { K3Y.singT = 7; if (k3pNear('kafes', 6)) k3ySing(); }
  // 136) yazın ağustos böceği
  let sid = 'summer'; try { sid = season().id; } catch (e) { /* yaz */ } let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  if (sid === 'summer' && surf && nf < 0.4) { K3Y.cicT = (K3Y.cicT || 2) - dt; if (K3Y.cicT <= 0) { K3Y.cicT = 1 + Math.random() * 2.5; for (let i = 0; i < 4; i++) setTimeout(() => beep(4300, 0.025, 'square', 0.004), i * 45); } }
  // 137) kışın göl ve dere donar
  const winter = sid === 'winter'; if (K3Y.frozen !== winter) { K3Y.frozen = winter; k3yFreeze(winter); }
  // U: hayvanlar
  if (K3Y.busT > 0) K3Y.busT -= dt;
});
K3P.shout.push(() => { const pets = K3Y.pets; if (!pets.length) return; const follow = !pets.some(p => p.d.follow && p.d.k !== 'kedi'); for (const p of pets) p.d.follow = p.d.k === 'kedi' ? false : follow; showMsg(follow ? `🐾 "Gelin!" — ${pets.filter(p => p.d.follow).map(p => p.d.name).join(', ')} peşinden geliyor.` : '🐾 "Bekleyin!" — hayvanların burada bekliyor.'); }); // 152)
function k3yFreeze(on) { // göl ve derenin üstü buz olur (kayda yazılmaz)
  const cells = [], pd = K3.pond, C = K3Y.creek;
  if (pd) for (let z = pd.z - 8; z <= pd.z + 8; z++) for (let x = pd.x - 11; x <= pd.x + 11; x++) cells.push([x, K3_TOP - 2, z]);
  if (C) for (let x = C.x0; x <= C.x1; x++) for (let z = C.z0; z <= C.z1; z++) cells.push([x, K3_TOP - 1, z]);
  for (const [x, y, z] of cells) { const i = k3Idx(x, y, z), t = K3.V[i]; if (on && t === B_SU && k3Get(x, y + 1, z) === B_HAVA) { K3.V[i] = B_BUZ; (K3Y.ice || (K3Y.ice = [])).push(i); k3Dirty(x, y, z); } }
  if (!on && K3Y.ice) { for (const i of K3Y.ice) if (K3.V[i] === B_BUZ) { K3.V[i] = B_SU; const x = i % K3_SX, r = Math.floor(i / K3_SX); k3Dirty(x, Math.floor(r / K3_SZ), r % K3_SZ); } K3Y.ice = []; }
  if (on) setTimeout(() => { if (K3_TOP - K3.P.y < 3) showMsg('❄ Kış geldi: göl ve dere dondu! Buzda kayabilirsin.'); }, 500);
}
const K3Y_JNAMES = ['Lale', 'Gül', 'Papatya', 'Menekşe', 'Nergis', 'Sümbül', 'Karanfil', 'Çınar', 'Meşe', 'Zeytin', 'Ihlamur', 'Fıstık', 'Kardelen', 'Begonya', 'Manolya', 'Defne', 'Ardıç', 'Söğüt', 'Kavak', 'Akasya'];
function k3yJunction() {
  const P = K3.P, x = Math.floor(P.x), y = Math.floor(P.y + 0.1), z = Math.floor(P.z), S = game.k3, J = S.junc || (S.junc = []);
  const open = (a, b) => k3Get(a, y, b) === B_HAVA && k3Get(a, y + 1, b) === B_HAVA;
  let dirs = 0; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (open(x + dx * 2, z + dz * 2) && open(x + dx, z + dz)) dirs++;
  if (dirs < 3) return; let air = 0; for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) if (open(x + a, z + b)) air++;
  if (air > 15 || J.some(j => Math.hypot(j.x - P.x, j.y - P.y, j.z - P.z) < 9) || J.length >= K3Y_JNAMES.length) return;
  const n = { x: x + 0.5, y, z: z + 0.5, name: `${K3Y_JNAMES[J.length]} Kavşağı` }; J.push(n); k3yJSign(n); showMsg(`📍 Yeni kavşak: ${n.name}! (tabelasını astın)`); beep(880, 0.08, 'triangle', 0.04);
}
function k3yJSign(n) { if (typeof k3e2Sign !== 'function') return; let sx = n.x, sz = n.z; for (const [dx, dz] of [[1, 1], [-1, 1], [1, -1], [-1, -1]]) if (k3Solid(Math.floor(n.x + dx), n.y, Math.floor(n.z + dz))) { sx = n.x + dx * 0.55; sz = n.z + dz * 0.55; break; } k3e2Sign(K3, sx, n.y, sz, `📍 ${n.name.toUpperCase()}`); }
if (typeof k3Places === 'function') { const old = k3Places; k3Places = function () { const l = old(); if (K3Y.lost) l.push({ name: '🐱 Kayıp yavru kedi', x: K3Y.lost.x, y: K3Y.lost.y, z: K3Y.lost.z, lost: true }); l.push({ name: '🏘 Köy (muhtar)', x: 75.5, y: K3_TOP, z: 13 }); for (const j of (game.k3.junc || []).slice(-2)) l.push({ name: `📍 ${j.name}`, x: j.x, y: j.y, z: j.z }); return l; }; }
// kule merdiveni de merdiven sayılır
if (typeof k3OnLadder === 'function') { const old = k3OnLadder; k3OnLadder = function () { if (old()) return true; const P = K3.P, x = Math.floor(P.x), z = Math.floor(P.z), y0 = Math.floor(P.y + 0.05), y1 = Math.floor(P.y + 1); return K3Y.ladders.some(o => o.x === x && o.z === z && (o.y === y0 || o.y === y1)); }; }
// kuyunun ağzına düşülmez, köy ağaçlarının gövdesi ve hayvanlar
if (typeof k3Collide === 'function') { const old = k3Collide; k3Collide = function (x, y, z) { if (old(x, y, z)) return true; if (y < K3_TOP + 0.5 && y > K3_TOP - 1.5) { for (const o of game.k3.objs || []) if (o.k === 'kuyu' && Math.hypot(x - o.x - 0.5, z - o.z - 0.5) < 0.8 && y >= o.y - 0.5 && !(K3X.mount && K3X.mount.type === 'bucket')) return true; for (const t of K3Y.trees) { const st = (game.k3.trees || {})[t.id]; if (!(st && st.cut) && Math.hypot(x - t.x, z - t.z) < 0.5) return true; } } return false; }; }
// 160) hayvanla fotoğraf
if (typeof snapPhoto === 'function') { const old = snapPhoto; snapPhoto = function (title) { try { if (typeof K3 !== 'undefined' && K3.on && K3.P) { const P = K3.P, pet = K3Y.pets.find(p => Math.hypot(p.x - P.x, p.z - P.z) < 5), mob = K3Y.mobs.find(m => Math.hypot(m.x - P.x, m.z - P.z) < 5); const who = pet ? pet.d.name : mob ? (K3Y_ANIMALS.find(a => a[0] === mob.k) || ['', 'hayvan'])[1].replace(/^\S+\s/, '') : null; if (who) { title = `${who} ile fotoğraf`; const S = game.k3, l = S.photoA || (S.photoA = []); if (!l.includes(who)) { l.push(who); setTimeout(() => { showMsg(`📸 ${who} ile ilk fotoğrafın! +10 XP`); try { gainXp(10); } catch (e) { /* XP yok */ } }, 300); } } } } catch (e) { /* normal fotoğraf */ } return old(title); }; }
// 111) hızlı yolculuk: haritadan seçilen yere ışınlan (5 TL)
if (typeof k3BigMap === 'function') { const old = k3BigMap; k3BigMap = function () { old(); if (K3E.panel) return; uiButton(VIEW_W - 150, 62, 130, 30, K3Y.fast ? '⚡ IŞINLAN: AÇIK' : '⚡ Hızlı yolculuk', () => { K3Y.fast = !K3Y.fast; showMsg(K3Y.fast ? '⚡ Hızlı yolculuk açık: listeden bir yer seç, 5 TL ile oraya ışınlan.' : 'Hızlı yolculuk kapalı.'); }, { bg: K3Y.fast ? '#6a1b9a' : '#263238', border: '#ce93d8', font: 'bold 12px system-ui, sans-serif' }); }; }
K3H.update.push(() => { if (K3Y.fast && K3.dest && !K3.bigMap) { const D = K3.dest; K3Y.fast = false; if (game.money < 5) { showMsg('⚡ Işınlanmak 5 TL.'); return; } game.money -= 5; Object.assign(K3.P, { x: D.x, y: D.y + 0.05, z: D.z, vy: 0 }); if (k3Collide(K3.P.x, K3.P.y, K3.P.z)) { const y = k3yStand(D.x, D.y + 2, D.z); if (y !== null) K3.P.y = y; } K3.dest = null; showMsg(`⚡ ${D.name.replace(/^\S+\s/, '')}: ışınlandın! (5 TL)`); beep(1200, 0.25, 'sine', 0.05, -700); } });

// ===== ÇİZİM: kuşlar, kelebekler, balıklar, değirmen, bayrak, balon, zip-line ipleri, sonbahar yaprakları =====
K3H.render.push(G => {
  if (!K3Y.ready) k3yInit(G);
  const P = K3.P, now = performance.now() / 1000, depth = K3_TOP - P.y, M = typeof K3X !== 'undefined' && K3X.mount;
  let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  K3Y.birds.forEach((b, i) => { const f = b.f, a = now * 0.12 + f * 3 + (i % 6) * 0.06, r = 40 + f * 15; b.m.position.set(K3_SX / 2 + Math.cos(a) * r + (i % 6) * 0.8, K3_TOP + 26 + f * 6 + Math.sin(i) * 1.5, K3_SZ / 2 + Math.sin(a) * r + (i % 3) * 1.2); b.m.rotation.set(0, -a, Math.sin(now * 8 + i) * 0.6); b.m.visible = depth < 6 && nf < 0.6; });
  for (const f of K3Y.flies) { const a = now * (f.k === 'kelebek' ? 0.6 : 0.4) + f.ph; f.m.position.set(f.cx + Math.cos(a) * f.r, f.y + Math.sin(a * 2.3) * 0.4, f.cz + Math.sin(a * 1.3) * f.r); f.m.rotation.set(0, a, Math.sin(now * 14 + f.ph) * 0.9); f.m.visible = f.k === 'kelebek' ? depth < 6 && nf < 0.5 : Math.abs(f.y - P.y) < 14; }
  for (const f of K3Y.fish) { const a = now * f.sp + f.ph; f.m.position.set(f.cx + Math.cos(a) * f.r, f.cy + Math.sin(a * 3) * 0.1, f.cz + Math.sin(a) * f.r); f.m.rotation.y = -a; }
  if (K3Y.mill) K3Y.mill.m.userData.blades.rotation.z += 0.012;
  for (const fl of K3Y.flags || []) fl.rotation.x = Math.sin(now * 3) * 0.08;
  if (K3Y.scare) K3Y.scare.userData.hat.rotation.z = Math.sin(now * 1.5) * 0.15;
  // balon sepeti seninle
  if (M && M.type === 'balloon') { const m = K3.objMesh.get(M.o); if (m) m.position.set(P.x, P.y - 0.15, P.z); }
  // zip-line ve teleferik ipleri (her direkten en yakın eşine)
  K3Y.lineT = (K3Y.lineT || 0) - 1 / 60; if (K3Y.lineT <= 0) { K3Y.lineT = 1; if (K3Y.lines) for (const l of K3Y.lines) G.scene.remove(l); K3Y.lines = []; for (const kk of ['zip', 'teleferik']) { const list = (game.k3.objs || []).filter(o => o.k === kk); for (const o of list) { const to = list.filter(q => q !== o).map(q => [q, Math.hypot(q.x - o.x, q.y - o.y, q.z - o.z)]).filter(a => a[1] < 70).sort((a, b) => a[1] - b[1])[0]; if (!to) continue; const g = new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(o.x + 0.5, o.y + 2.9, o.z + 0.5), new THREE.Vector3(to[0].x + 0.5, to[0].y + 2.9, to[0].z + 0.5)]); const l = new THREE.Line(g, new THREE.LineBasicMaterial({ color: kk === 'zip' ? '#3e2723' : '#263238' })); G.scene.add(l); K3Y.lines.push(l); } } }
  // teleferik kabini
  if (M && M.type === 'line' && M.tele) { if (!K3Y.cabin) { K3Y.cabin = new THREE.Group(); K3Y.cabin.add(k3yB(1.4, 1.6, 1.4, k3yM('#e53935', { transparent: true, opacity: 0.85 }), 0, 0.8, 0), k3yB(0.06, 0.8, 0.06, k3yM('#455a64'), 0, 2, 0)); G.scene.add(K3Y.cabin); } K3Y.cabin.visible = true; K3Y.cabin.position.set(P.x, P.y - 0.1, P.z); } else if (K3Y.cabin) K3Y.cabin.visible = false;
  // paraşüt
  if (K3Y.chute) { if (!K3Y.chuteM) { K3Y.chuteM = new THREE.Mesh(new THREE.SphereGeometry(1.6, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), k3yM('#ff7043', { side: THREE.DoubleSide })); K3Y.chuteM.scale.y = 0.5; G.scene.add(K3Y.chuteM); } K3Y.chuteM.visible = true; K3Y.chuteM.position.set(P.x, P.y + 4, P.z); } else if (K3Y.chuteM) K3Y.chuteM.visible = false;
  // nesnelerin canlı kısımları: kanarya zıplar, kuş evindeki kuş, balon sallanır
  for (const o of game.k3.objs || []) { const m = K3.objMesh.get(o); if (!m) continue; if ((o.k === 'kafes' || o.k === 'kusevi') && m.userData.bird) { m.userData.bird.position.y = (o.k === 'kafes' ? 0.3 : 1.77) + Math.abs(Math.sin(now * 4 + o.x)) * 0.05; m.userData.bird.visible = o.k === 'kafes' || nf < 0.5; } if (o.k === 'balon' && m.userData.env && !(M && M.o === o)) m.userData.env.position.y = 4.2 + Math.sin(now) * 0.1; if (o.k === 'kamyon') m.visible = !(o.trip > 0); if (o.k === 'yukvagon') k3yCartAnim(o, m, now); }
  // 139) sonbaharda dökülen yapraklar, 138) baharda uçuşan çiçekler
  let sid = 'summer'; try { sid = season().id; } catch (e) { /* yaz */ }
  if ((sid === 'autumn' || sid === 'spring') && depth < 4 && Math.random() < 0.3) { const t = K3Y.trees[Math.floor(Math.random() * K3Y.trees.length)]; if (t && Math.hypot(t.x - P.x, t.z - P.z) < 25) K3.parts.push({ x: t.x + (Math.random() - 0.5) * 2, y: K3_TOP + 3, z: t.z + (Math.random() - 0.5) * 2, vx: 0.6, vy: 0.5, vz: (Math.random() - 0.5) * 0.5, t: 1.6, col: sid === 'autumn' ? ['#e65100', '#ffb300', '#bf360c'][Math.floor(Math.random() * 3)] : '#f8bbd0' }); }
  // otobüs: kararma
  if (K3Y.bus > 0) K3Y.bus -= 1 / 60;
});
function k3yCartAnim(o, m, now) { // 110) yük vagonu rayda gidip gelir
  if (!o.line || (o.lineT = (o.lineT || 0) - 1 / 60) <= 0) { o.lineT = 2; Object.defineProperty(o, 'line', { value: k3yRailLine(o), writable: true, configurable: true, enumerable: false }); }
  const L = o.line; if (!L) { m.position.set(o.x + 0.5, o.y, o.z + 0.5); return; }
  const len = L.b - L.a; if (len < 1) { m.position.set(L.r0.x + 0.5, L.r0.y, L.r0.z + 0.5); return; }
  const ph = (now * 2.5 / len) % 2, u = ph < 1 ? ph : 2 - ph, i = L.a + u * len;
  m.position.set(L.ax ? L.r0.x + i + 0.5 : L.r0.x + 0.5, L.r0.y, L.ax ? L.r0.z + 0.5 : L.r0.z + i + 0.5); m.rotation.y = L.ax ? 0 : Math.PI / 2;
  if (m.userData.ore) m.userData.ore.visible = o.load > 0;
}
// ===== EKRAN: araç yazısı, kavşak adı, otobüs kararması =====
K3H.hud.push(() => {
  const M = typeof K3X !== 'undefined' && K3X.mount, P = K3.P;
  if (M && K3Y_MOUNT_TXT[M.type]) { const t = K3Y_MOUNT_TXT[M.type]; ctx.font = 'bold 14px system-ui, sans-serif'; const w = ctx.measureText(t).width + 24; ctx.fillStyle = 'rgba(0,0,0,0.75)'; roundRect(VIEW_W / 2 - w / 2, VIEW_H - 196, w, 28, 14); ctx.fill(); text(t, VIEW_W / 2, VIEW_H - 177, 'bold 14px system-ui, sans-serif', '#ffe082', 'center'); }
  const j = (game.k3.junc || []).find(q => Math.hypot(q.x - P.x, q.y - P.y, q.z - P.z) < 3.5); if (j) { const t = `📍 ${j.name}`; ctx.font = 'bold 13px system-ui, sans-serif'; const w = ctx.measureText(t).width + 20; ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(VIEW_W - 14 - w, 222, w, 24, 12); ctx.fill(); text(t, VIEW_W - 24, 239, 'bold 13px system-ui, sans-serif', '#b3e5fc', 'right'); }
  if (K3Y.bus > 0) { ctx.fillStyle = `rgba(0,0,0,${Math.min(1, K3Y.bus * 2)})`; ctx.fillRect(0, 0, VIEW_W, VIEW_H); text('🚌 ...', VIEW_W / 2, VIEW_H / 2, 'bold 28px system-ui, sans-serif', '#fff', 'center'); }
});
// ===== KİTAP: 🐾 Hayvanlar (150, 151, 154) =====
if (typeof K3P !== 'undefined') K3P.book.push(['hayvan', '🐾 Hayvanlar', (x, y) => {
  const S = game.k3, pets = S.pets || [];
  text('Evcil hayvanların', x + 30, y + 14, 'bold 15px system-ui, sans-serif', '#ffe082');
  if (!pets.length) text('Henüz yok: B → 🐾 Hayvan ve köy → sahiplen.', x + 30, y + 40, '13px system-ui, sans-serif', '#b0bec5');
  pets.forEach((p, i) => { const yy = y + 30 + i * 40, bar = (bx, v, c) => { ctx.fillStyle = '#37474f'; ctx.fillRect(bx, yy + 6, 80, 8); ctx.fillStyle = c; ctx.fillRect(bx, yy + 6, 80 * v / 100, 8); };
    text(`${K3Y_PETS[p.k][2]} ${p.name}`, x + 30, yy + 15, 'bold 14px system-ui, sans-serif', '#fff'); text('😊', x + 170, yy + 15, '13px system-ui, sans-serif', '#fff'); bar(x + 190, p.happy, '#ff4081'); text('🍖', x + 280, yy + 15, '13px system-ui, sans-serif', '#fff'); bar(x + 300, p.food, '#ffb300');
    uiButton(x + 395, yy, 100, 26, p.hat ? '⛑ Kask ✔' : '⛑ Kask 10 TL', () => { if (!p.hat) { if (game.money < 10) { showMsg('10 TL lazım.'); return; } game.money -= 10; } p.hat = !p.hat; k3yPetsSync(); }, { bg: '#37474f', font: 'bold 11px system-ui, sans-serif' });
    uiButton(x + 500, yy, 106, 26, p.scarf ? '🧣 Eşarp ✔' : '🧣 Eşarp 10 TL', () => { if (!p.scarf) { if (game.money < 10) { showMsg('10 TL lazım.'); return; } game.money -= 10; } p.scarf = !p.scarf; k3yPetsSync(); }, { bg: '#37474f', font: 'bold 11px system-ui, sans-serif' }); });
  const seen = S.seenA || [], yy = y + 46 + Math.max(1, pets.length) * 40;
  text(`📖 Hayvan albümü: ${seen.length}/${K3Y_ANIMALS.length}`, x + 30, yy, 'bold 15px system-ui, sans-serif', '#ffe082');
  K3Y_ANIMALS.forEach(([k, n], i) => text(fitText(seen.includes(k) ? n : '❔ ???', '13px system-ui, sans-serif', 140), x + 30 + (i % 4) * 150, yy + 26 + Math.floor(i / 4) * 22, '13px system-ui, sans-serif', seen.includes(k) ? '#fff' : '#607d8b'));
  text('U: hayvanlarını çağır / beklet · Yanında E: sev · Ctrl+E: isim değiştir', x + 30, y + 330, '12px system-ui, sans-serif', '#90a4ae');
}]);

if (typeof k3RemoveObj === 'function') { const old = k3RemoveObj; k3RemoveObj = function (o) { old(o); if (o && (o.k === 'kumes' || o.k === 'ahir')) k3yMobsRemove(o); }; }
