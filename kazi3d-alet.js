// =====================================================================================
// YERALTI 2 — 300 FİKİR: 4. PAKET (1. KISIM) — KAZI ALETLERİ, MAĞARALAR, IŞIK, HAZİNE
// 2 düşen küp · 3 matkap · 4 balyoz · 5 kürek · 6 aşınma/tamir · 7 cevher dedektörü · 9 halat · 10 iskele · 11 kova
// 13 kazı modu (N) · 14 merdivenli tünel · 16 döndürme (Ctrl+E) · 17 usta kazma · 18 kazmanın rengi · 20 kazı rekoru
// 22 şelale · 23 yeraltı nehri ve sal · 26 buz mağarası · 29 Kapadokya yeraltı şehri · 31 yeraltı bahçesi · 33 yankı (U)
// 34 rüzgâr tüneli · 35 ip köprülü yarık · 36 göl, ada ve sandık
// 41 fener pili · 42 fener rengi · 43 gün ışığı huzmesi · 44 huzmede toz · 45 derinde sis · 46 ıslak duvar · 49 titreyen lamba
// 50 gün doğumu/batımı · 52 gökkuşağı · 53 kar · 54 mevsim renkleri · 55 sisli sabah · 56 uzakta şimşek · 58 lamba direği
// 59 neon şerit · 60 fosforlu ok · 67 sandık etiketi · 73 kapı zili ve misafir · 79 bina planı
// 84 kehribar · 86 antik sikke ve çömlek · 87 hazine haritası · 90 kuyumcu · 91 rafineri · 92 borsa · 93 günün cevheri
// 94 taş ansiklopedisi · 95 müze · 97 elmas kesme · 98 altın eritme · 99 efsane sandık
// =====================================================================================
const K3P = { lines: [], drops: [], beams: [], beamT: 0, detT: 0, poolT: 0, handM: {}, book: [], bookTab: 'tas', doors: [], third: false, emote: null, panel: null, shout: [] };
const B_ISKELE = 40, B_BUZ = 41, B_KEHRIBAR = 42;
K3H.hud = K3H.hud || [];
function k3pT() { return game.k3t || (game.k3t = {}); } // alınan aletler ve yükseltmeler
function k3pItem(it) { K3B_ITEMS.push(it); K3B_BY[it.id] = it; return it; }
function k3pNear(k, r) { const P = K3.P; return (game.k3.objs || []).find(o => o.k === k && Math.hypot(o.x + 0.5 - P.x, o.z + 0.5 - P.z) < r && Math.abs(o.y - P.y) < 3); }
function k3pPanel(fn) { K3B.panel = fn; K3B.menu = true; if (document.pointerLockElement) document.exitPointerLock(); } // tam ekran küçük pencere (oyun bekler)
function k3pBox(title, h) { const w = Math.min(560, VIEW_W - 60), x = (VIEW_W - w) / 2, y = Math.max(30, (VIEW_H - h) / 2); ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); ctx.fillStyle = '#2b1d16'; roundRect(x, y, w, h, 14); ctx.fill(); ctx.strokeStyle = '#ffb74d'; ctx.lineWidth = 2; ctx.stroke(); text(title, x + 20, y + 32, 'bold 18px system-ui, sans-serif', '#ffe0b2'); uiButton(x + w - 110, y + 10, 96, 30, '✕ KAPAT', () => { K3B.menu = false; }, { bg: '#c62828', font: 'bold 12px system-ui, sans-serif' }); return { x, y, w, h }; }
if (typeof k3bMenuDraw === 'function') { const old = k3bMenuDraw; k3bMenuDraw = function () { if (K3B.panel) K3B.panel(); else old(); }; }
K3H.update.push(() => { if (pressed.has('KeyB') || !K3B.menu) K3B.panel = null; }); /* menü kapanınca küçük pencere de kapanır */ // B: her zaman yapı menüsü

// ===== YENİ SATILABİLİR EŞYALAR (sikke, çömlek, yüzük, kolye, çelik, kesik elmas, süt, bal...) =====
const K3P_SELL = [];
function k3pSellItem(key, name, price, color) {
  if (K3P_SELL.includes(key)) return; const t = 400 + K3P_SELL.length; T['K3P_' + key.toUpperCase()] = t;
  ORES[t] = { key, name, price, color }; ORE_BY_KEY[key] = ORES[t]; ITEM_NAMES[key] = name;
  if (!ORE_LIST.includes(t)) ORE_LIST.push(t); if (!INV_ORDER.includes(key)) INV_ORDER.push(key); K3P_SELL.push(key);
}
function k3pInvInit() { if (game && game.inv) for (const k of K3P_SELL.concat(['amber'])) if (typeof game.inv[k] !== 'number') game.inv[k] = 0; }
if (typeof invCount === 'function') { const old = invCount; invCount = function () { k3pInvInit(); return old() + K3P_SELL.reduce((s, k) => s + (game.inv[k] || 0), 0) + (game.inv.amber || 0); }; }
if (typeof invValue === 'function') { const old = invValue; invValue = function () { k3pInvInit(); return old(); }; }
function k3pAdd(key, n, txt) { k3pInvInit(); game.inv[key] = (game.inv[key] || 0) + n; K3.float.push({ text: `+${n} ${txt || ITEM_NAMES[key] || key}`, t: 1.6, col: (ORE_BY_KEY[key] || {}).color || '#ffe082' }); }
[['sikke', 'Antik Sikke', 25, '#d4af37'], ['comlek', 'Çömlek Parçası', 15, '#bf6b3a'], ['yuzuk', 'Yüzük', 45, '#ffd54f'], ['kolye', 'Kolye', 120, '#e1bee7'], ['celik', 'Çelik', 40, '#b0bec5'], ['kromcelik', 'Krom Çeliği', 60, '#90a4ae'], ['kesikElmas', 'Kesilmiş Elmas', 80, '#b3f5ff'], ['fosil', 'Fosil', 12, '#efe6d6'], ['komur', 'Kömür', 3, '#424242']].forEach(a => k3pSellItem(...a));

// ===== YENİ BLOKLAR: iskele (10), buz (26), kehribar (84) =====
K3_INFO[B_ISKELE] = { ad: 'İskele (tek vuruşta kırılır)', sert: 0.06 };
K3_INFO[B_BUZ] = { ad: 'Buz (kaygan!)', sert: 0.6 };
K3_INFO[B_KEHRIBAR] = { ad: 'Kehribar', sert: 1.0, t2: 'AMBER', gem: '#ffb300', glow: '#a86a00' };
Object.assign(K3_PAINT, { iskele: ['tahta', '#d7b98a', 1], buz: ['kar', '#bfe9ff', 1.2] });
if (typeof k3MatKey === 'function') { const old = k3MatKey; k3MatKey = function (t, top) { return t === B_ISKELE ? 'iskele' : t === B_BUZ ? 'buz' : old(t, top); }; }
if (typeof k3PaintTex === 'function') { const old = k3PaintTex; k3PaintTex = function (cv, key, em) { old(cv, key, em); if (em || key !== 'iskele') return; const g = cv.getContext('2d'), S = cv.width; g.fillStyle = 'rgba(0,0,0,0.55)'; g.fillRect(0, 0, S, S); g.strokeStyle = '#c69c6d'; g.lineWidth = 34; g.strokeRect(17, 17, S - 34, S - 34); g.beginPath(); g.moveTo(17, 17); g.lineTo(S - 17, S - 17); g.stroke(); }; }
if (typeof K3E_RARE !== 'undefined' && !K3E_RARE.includes('Kehribar')) K3E_RARE.splice(K3E_RARE.indexOf('Altın') + 1, 0, 'Kehribar');

// ===== ALETLER VE YAPI MENÜSÜ EŞYALARI =====
const K3P_DIGMODES = ['Tek blok', '1x2 tünel', '3x3 oda', 'Merdivenli tünel'];
[
  { id: 'matkap', ad: 'Matkap', ic: '🔩', tl: 300, tab: 'alet', buy: 1, equip: 1, info: 'Basılı tut: çok hızlı kazar.' },
  { id: 'balyoz', ad: 'Balyoz', ic: '🔨', tl: 250, tab: 'alet', buy: 1, equip: 1, info: '3x3 kazar ama yavaştır, enerji yer.' },
  { id: 'kurek', ad: 'Kürek', ic: '🥄', tl: 80, tab: 'alet', buy: 1, info: 'Toprak, kil ve çakıl artık 2 kat hızlı kazılır.' },
  { id: 'dedektor', ad: 'Cevher dedektörü', ic: '📡', tl: 200, tab: 'alet', buy: 1, equip: 1, info: 'Yakında cevher varsa bip sesi hızlanır.' },
  { id: 'halat', ad: 'Halat', ic: '🧶', tl: 60, tab: 'alet', buy: 1, equip: 1, info: 'Kuyunun ağzında E: halatı bağla, yavaşça in (Boşluk: tırman).' },
  { id: 'kova', ad: 'Kova', ic: '🛢', tl: 40, tab: 'alet', buy: 1, equip: 1, info: 'Suya bak E: doldur · bir yere bak E: dök.' },
  { id: 'usta', ad: 'Usta kazma', ic: '⭐', tl: 150, tab: 'alet', buy: 1, max: 3, info: 'Hız, şans ve dayanıklılık arttı.' },
  { id: 'iskele', ad: 'İskele bloğu', ic: '🏗', tl: 1, tab: 'alet', b: B_ISKELE },
  { id: 'kazmod', ad: 'Kazı modu (N)', ic: '⛏', tl: 0, tab: 'alet', act: () => k3pDigMode(), sub: () => K3P_DIGMODES[game.k3.dmode || 0] },
  { id: 'tamir', ad: 'Kazmayı tamir et', ic: '🔧', tl: 15, tab: 'alet', act: () => k3pRepair(), sub: () => `%${Math.round(k3pDur())} · 15 TL` },
  { id: 'direk', ad: 'Lamba direği', ic: '🏮', tl: 12, tab: 'isik', obj: true, h: 3 },
  { id: 'neon', ad: 'Neon şerit (E: renk)', ic: '🌈', tl: 8, tab: 'isik', obj: true, wall: true },
  { id: 'fosfor', ad: 'Fosforlu ok (E: çevir)', ic: '➡', tl: 3, tab: 'isik', obj: true, wall: true },
  { id: 'sarj', ad: 'Fener şarj istasyonu', ic: '🔋', tl: 40, tab: 'isik', obj: true },
  { id: 'fbeyaz', ad: 'Fener: beyaz', ic: '⚪', tl: 0, tab: 'isik', act: () => k3pLampCol('beyaz'), sub: () => game.k3.lampCol === 'beyaz' ? '✔ seçili' : 'seç' },
  { id: 'fsari', ad: 'Fener: sarı', ic: '🟡', tl: 0, tab: 'isik', act: () => k3pLampCol('sari'), sub: () => (game.k3.lampCol || 'sari') === 'sari' ? '✔ seçili' : 'seç' },
  { id: 'fmavi', ad: 'Fener: mavi', ic: '🔵', tl: 0, tab: 'isik', act: () => k3pLampCol('mavi'), sub: () => game.k3.lampCol === 'mavi' ? '✔ seçili' : 'seç' },
  { id: 'zil', ad: 'Kapı zili', ic: '🔔', tl: 20, obj: true, wall: true },
  { id: 'plankaydet', ad: 'Planı kaydet (8 m)', ic: '📐', tl: 0, act: () => k3pPlanSave(), sub: () => game.k3.plan ? `${game.k3.plan.length} parça kayıtlı` : 'çevrendekileri kaydeder' },
  { id: 'plankur', ad: 'Planı burada kur', ic: '🏗', tl: 0, act: () => k3pPlanBuild(), sub: () => game.k3.plan ? `${k3pPlanCost()} TL` : 'önce kaydet' },
  { id: 'kuyumcu', ad: 'Kuyumcu tezgâhı', ic: '💍', tl: 90, obj: true, lv: 2 },
  { id: 'rafineri', ad: 'Cevher rafinerisi', ic: '⚙', tl: 150, obj: true, lv: 2 },
  { id: 'muze', ad: 'Müze vitrini', ic: '🏛', tl: 120, obj: true, lv: 2, h: 2 },
].forEach(k3pItem);
function k3pDigMode() { const S = game.k3; S.dmode = ((S.dmode || 0) + 1) % K3P_DIGMODES.length; showMsg(`⛏ Kazı modu: ${K3P_DIGMODES[S.dmode]}${S.dmode ? ' (daha yavaş kazar)' : ''} · N ile değiştir`); beep(600 + S.dmode * 100, 0.06, 'triangle', 0.04); }
function k3pDur() { const S = game.k3; if (typeof S.dur !== 'number') S.dur = 100; return S.dur; }
function k3pRepair() { // 6) demirci: atölye tezgâhının ya da tüccarın yanında
  if (k3pDur() >= 100) { showMsg('🔧 Kazman zaten sapasağlam.'); return; }
  if (!k3pNear('atolye', 6) && !K3.nearShop && !(K3_TOP - K3.P.y < 2)) { showMsg('🔧 Tamir için atölye tezgâhının yanına git ya da yüzeye çık (köy demircisi).'); return; }
  if (game.money < 15) { showMsg('Tamir 15 TL.'); return; } game.money -= 15; game.k3.dur = 100; showMsg('🔧 Kazman tamir edildi: %100!'); beep(900, 0.1, 'square', 0.04, 300);
}
function k3pLampCol(c) { game.k3.lampCol = c; showMsg(`🔦 Fener rengi: ${{ beyaz: 'beyaz', sari: 'sarı', mavi: 'mavi' }[c]}`); }

// ===== KAZI: hız, çoklu kazı, aşınma, düşen küp, sikke, rekor =====
const K3P_SOFT = new Set([B_TOPRAK, B_KIL, B_CAKIL, B_CIMEN]);
function k3pDigMul(t) {
  const T2 = k3pT(), mode = game.k3.dmode || 0;
  let m = (K3B.tool === 'matkap' ? 2.6 : 1) * (K3B.tool === 'balyoz' ? 0.5 : 1) * [1, 0.8, 0.4, 0.7][mode] * (1 + 0.2 * (T2.usta || 0));
  if (T2.kurek && K3P_SOFT.has(t)) m *= 2;
  if (k3pDur() <= 0) m *= 0.5;
  return m;
}
K3H.update.push(dt => {
  const D = K3.dig, T0 = K3.target;
  if (D && T0 && D.p > 0 && D.p < 1) { // kazılıyor: aletlere göre hızlan / yavaşla
    let pw = 1; try { pw = 0.8 + (curPick().power || 1) * 0.35; } catch (e) { /* varsayılan */ }
    const I = K3_INFO[T0.type] || { sert: 1 }; D.p = Math.max(0.001, D.p + dt * pw / I.sert * (k3pDigMul(T0.type) - 1));
    if (K3B.tool === 'matkap') { K3P.spin = (K3P.spin || 0) + dt * 40; if (Math.random() < 0.5) k3Burst(T0, 1); if ((K3P.whirT = (K3P.whirT || 0) - dt) <= 0) { K3P.whirT = 0.12; beep(180 + Math.random() * 40, 0.1, 'sawtooth', 0.015); } }
    if (K3B.tool === 'balyoz') K3.P.energy = Math.max(0, K3.P.energy - dt * 6);
  }
  if (pressed.has('KeyN')) k3pDigMode();
});
function k3pCanBreak(x, y, z) { const t = k3Get(x, y, z), I = K3_INFO[t]; if (t === B_HAVA || t === B_SU || t === B_LAV || !I || I.sert === Infinity || k3Edge(x, z)) return false; const t2 = I.t2 ? T[I.t2] : undefined; return !(t2 !== undefined && typeof minPickFor === 'function' && game.pick < (minPickFor(t2) || 0)); }
if (typeof k3Break === 'function') {
  const old = k3Break;
  k3Break = function (ray) {
    const i = k3Idx(ray.x, ray.y, ray.z), t = ray.type, I = K3_INFO[t] || {};
    old(ray); if (K3.V[i] !== B_HAVA) return;
    const S = game.k3, T2 = k3pT(), d = K3_TOP - ray.y;
    S.dur = Math.max(0, k3pDur() - 0.15 * (1 - 0.25 * (T2.usta || 0))); if (S.dur === 0 && !K3P.durWarn) { K3P.durWarn = true; showMsg('⛏ Kazman aşındı, yavaş kazıyor! B → Aletler → Tamir (atölyede ya da yüzeyde).'); }
    if (S.dur > 0) K3P.durWarn = false;
    // 20) kazı rekoru: günlük ve haftalık
    const R = S.rec || (S.rec = { day: '', d: 0, week: '', w: 0, bd: 0, bw: 0 }), now = new Date(), day = now.toISOString().slice(0, 10), wk = `${now.getFullYear()}-${Math.floor((now - new Date(now.getFullYear(), 0, 1)) / 6048e5)}`;
    if (R.day !== day) { R.day = day; R.d = 0; } if (R.week !== wk) { R.week = wk; R.w = 0; } R.d++; R.w++; R.bd = Math.max(R.bd, R.d); R.bw = Math.max(R.bw, R.w);
    if (R.d === R.bd && R.d % 100 === 0) showMsg(`🏅 Bugün ${R.d} blok kazdın: günlük rekor!`);
    // 17) usta kazma şansı: cevherden bir tane daha
    if (I.gem && I.t2 && Math.random() < 0.08 * (T2.usta || 0)) { k3Give(I.t2); K3.float.push({ text: '⭐ Usta şansı: +1', t: 1.6, col: '#ffd54f' }); }
    // 86) antik sikke ve çömlek (toprakta)
    if ((t === B_TOPRAK || t === B_KIL) && d > 2 && d < 26 && Math.random() < 0.015) { const s = Math.random() < 0.4; k3pAdd(s ? 'sikke' : 'comlek', 1); showMsg(s ? '💰 Antik bir sikke buldun! Müzeye verebilir ya da satabilirsin.' : '🏺 Eski bir çömlek parçası buldun! Binlerce yıl önce yapılmış olabilir.'); happySound(); }
    if (t === B_FOSIL) { k3pAdd('fosil', 1); if (!S.fosilSaid) { S.fosilSaid = 1; setTimeout(() => showMsg('🦴 Fosil çantana girdi! Müzeye ya da dinozor iskeletine (B → Bilim) verebilirsin.'), 600); } }
    // 84) kehribar ilk kez
    if (t === B_KEHRIBAR && !(S.seenOres || []).includes('amber')) { (S.seenOres || (S.seenOres = [])).push('amber'); setTimeout(() => showMsg('🍂 Kehribar! Milyonlarca yıllık ağaç reçinesi: içinde eski bir yaprak var!'), 300); happySound(); }
    // 2) kırılan blok küçük bir küp olarak düşer, sana uçar
    if (I.t2 && K3P.drops.length < 12) k3pDrop(ray.x + 0.5, ray.y + 0.5, ray.z + 0.5, I.gem || ({ [B_TOPRAK]: '#7a4e32', [B_KIL]: '#93543a', [B_CIMEN]: '#5f9a3a', [B_CAKIL]: '#9e9a94' }[t] || '#8a8580'));
    // 4, 13, 14) çoklu kazı: balyoz / 3x3 / 1x2 / merdivenli
    if (K3P.multi) return;
    const mode = game.k3.dmode || 0, cells = [];
    if (K3B.tool === 'balyoz' || mode === 2) { const ax = ray.face ? (ray.face[0] ? [1, 2] : ray.face[1] ? [0, 2] : [0, 1]) : [0, 1]; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { if (!a && !b) continue; const p = [ray.x, ray.y, ray.z]; p[ax[0]] += a; p[ax[1]] += b; cells.push(p); } }
    else if (mode === 1) { const feet = Math.floor(K3.P.y + 0.1); cells.push([ray.x, ray.y <= feet ? ray.y + 1 : ray.y - 1, ray.z]); }
    else if (mode === 3) cells.push([ray.x, ray.y + 1, ray.z], [ray.x, ray.y + 2, ray.z]);
    K3P.multi = true;
    try { for (const [x, y, z] of cells) if (k3pCanBreak(x, y, z)) k3Break({ x, y, z, type: k3Get(x, y, z), o: ray.o, dir: ray.dir, t: ray.t, face: ray.face }); } finally { K3P.multi = false; }
  };
}
function k3pDrop(x, y, z, col) {
  K3P.dropGeo = K3P.dropGeo || new THREE.BoxGeometry(0.2, 0.2, 0.2); K3P.dropMat = K3P.dropMat || {};
  const m = new THREE.Mesh(K3P.dropGeo, K3P.dropMat[col] || (K3P.dropMat[col] = new THREE.MeshStandardMaterial({ color: col, roughness: 0.6, emissive: col, emissiveIntensity: 0.15 })));
  m.position.set(x, y, z); K3.scene.add(m); K3P.drops.push({ m, vx: (Math.random() - 0.5) * 2, vy: 2.5, vz: (Math.random() - 0.5) * 2, t: 0 });
}

// ===== ALETLERLE E (sağ tık): halat, kova, döndürme (Ctrl+E), taş kapılar, sal =====
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const P = K3.P, ctrl = keys.has('ControlLeft') || keys.has('ControlRight');
    if (typeof K3X !== 'undefined' && K3X.mount) return old(slot, ray, ob);
    if (ctrl && ob && (K3B_BY[ob.k] || ob.k === 'rail')) { // 16) döndür
      if (ob.k === 'rail') ob.ax = ob.ax === 'x' ? 'z' : 'x'; else ob.a = (ob.a || 0) + Math.PI / 2;
      if (ob.k === 'kapi') ob.ax = ob.ax === 'x' ? 'z' : 'x';
      k3bRefresh(ob); beep(520, 0.05, 'triangle', 0.03); return true;
    }
    if (ctrl && ob && (ob.k === 'chest' || ob.k === 'dolap')) { const t = k3bAsk('Sandığa etiket yaz:', ob.label || ''); if (t !== null) { ob.label = t; showMsg(`🏷 Etiket: ${t || '(yok)'}`); } return true; } // 67) etiket
    // 29) Kapadokya taş kapıları
    const door = K3P.doors.find(d => Math.hypot(d.x + 0.5 - P.x, d.z + 0.5 - P.z) < 2.3 && Math.abs(d.y - P.y) < 2);
    if (door && !ob) { const S = game.k3; S.kd = S.kd || {}; S.kd[door.id] = !S.kd[door.id]; beep(90, 0.5, 'sawtooth', 0.04, 40); showMsg(S.kd[door.id] ? '🗿 Taş kapıyı yuvarlayıp açtın!' : '🗿 Taş kapıyı kapattın.'); return true; }
    // 23) sal: nehrin başında
    if (K3P.raft && !ob && Math.hypot(K3P.raft.x - P.x, K3P.raft.z - P.z) < 2.6 && Math.abs(K3P.raft.y - P.y) < 2.5) { Object.assign(P, { x: K3P.raft.x, y: K3P.raft.y, z: K3P.raft.z }); k3xMount('raft'); showMsg('🛶 Sala bindin! Akıntı seni götürür · W: hızlan · S: yavaşla · E: in'); return true; }
    if (K3B.tool === 'halat') { // 9) halat
      if (K3P.rope) { K3P.rope = null; showMsg('🧶 Halatı çözdün.'); } else { K3P.rope = { x: P.x, y: P.y + 1.2, z: P.z }; showMsg('🧶 Halat bağlandı: kuyuya yavaşça in, Boşluk: tırman, E: çöz.'); }
      beep(400, 0.06, 'triangle', 0.03); return true;
    }
    if (K3B.tool === 'kova') { // 11) kova: su taşı
      const S = game.k3;
      if (!S.kova) {
        const w = typeof k3xWaterAhead === 'function' ? k3xWaterAhead(5) : null;
        if (!w) { if (!ray.miss && ray.type === B_LAV) showMsg('🔥 Lav çok sıcak, kovayla alınmaz!'); else showMsg('🛢 Kovayı doldurmak için suya bak.'); return true; }
        const c = { x: Math.floor(w.x), y: Math.floor(w.y), z: Math.floor(w.z) }, i = k3Idx(c.x, c.y, c.z);
        if (k3Get(c.x, c.y, c.z) !== B_SU) { showMsg('🛢 Suya biraz daha yaklaş.'); return true; }
        k3SetBlock(c, B_HAVA); k3MarkDug(i); if (S.flv) delete S.flv[i]; S.kova = 1; showMsg('🛢 Kova doldu! Bir yere bak, E: dök.'); beep(700, 0.12, 'sine', 0.03, -300); return true;
      }
      const c = k3Cell(ray); if (!c) { showMsg('🛢 Dökmek için bir bloğa bak.'); return true; }
      if (!k3fPut(c.x, c.y, c.z, B_SU, 0)) { showMsg('Dünyada çok fazla akan su var, önce biraz kurusun.'); return true; }
      k3BuildDirty(3); S.kova = 0; showMsg('💦 Suyu döktün: boş yere akıyor!'); beep(500, 0.15, 'sine', 0.03, -200); return true;
    }
    if (K3B.tool && !K3B.sel) { const it = K3B_BY[K3B.tool]; if (it && !ob) { showMsg(`${it.ic} ${it.ad}: ${it.info}`); return true; } }
    return old(slot, ray, ob);
  };
}
// 29) taş kapılar kapalıyken geçilmez
if (typeof k3Collide === 'function') { const old = k3Collide; k3Collide = function (x, y, z) { if (old(x, y, z)) return true; const kd = game.k3.kd || {}; for (const d of K3P.doors) { if (kd[d.id]) continue; if (x + K3_RAD > d.x && x - K3_RAD < d.x + 1 && z + K3_RAD > d.z && z - K3_RAD < d.z + 3 && y + K3_H > d.y && y < d.y + 3) return true; } return false; }; }

// ===== YENİ YERLER (dünya üretimi: aynı tohumla hep aynı yerde) =====
if (typeof k3Generate === 'function') { const old = k3Generate; k3Generate = function (seed) { old(seed); try { k3pGenerate(seed); } catch (e) { console.warn('4. paket yerleri kurulamadı', e); } }; }
function k3pGenerate(seed) {
  const V = K3.V, TOP = K3_TOP; let s = (seed * 4111 + 97) % 233280; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const ok = (x, y, z) => x > 1 && z > 1 && x < K3_SX - 2 && z < K3_SZ - 2 && y > 3 && y < TOP - 1;
  const set = (x, y, z, t) => { if (ok(x, y, z)) V[k3Idx(x, y, z)] = t; };
  const get = (x, y, z) => ok(x, y, z) ? V[k3Idx(x, y, z)] : B_ANAKAYA;
  const ell = (cx, cy, cz, rx, ry, rz, fn) => { for (let y = Math.floor(cy - ry - 1); y <= cy + ry + 1; y++) for (let z = Math.floor(cz - rz - 1); z <= cz + rz + 1; z++) for (let x = Math.floor(cx - rx - 1); x <= cx + rx + 1; x++) { const e = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + ((z - cz) / rz) ** 2; fn(x, y, z, e); } };
  const box = (x0, y0, z0, x1, y1, z1, t) => { for (let y = y0; y <= y1; y++) for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) set(x, y, z, t); };
  const place = p => K3E2.places.push(p);
  // 22) şelale mağarası: tavandaki kaynaktan su aşağı akar
  { const c = [70, TOP - 26, 30]; ell(...c, 5, 6, 5, (x, y, z, e) => { if (e <= 1) set(x, y, z, B_HAVA); }); for (const dx of [0, 1]) set(c[0] + dx, c[1] + 7, c[2], B_SU);
    K3P.fall = { x: c[0] + 1, y: c[1] - 5, z: c[2] + 0.5 }; place({ name: 'Şelale Mağarası', icon: '💦', box: [c[0] - 5, c[1] - 6, c[2] - 5, c[0] + 5, c[1] + 6, c[2] + 5], dest: { x: c[0] - 3, y: c[1] - 5, z: c[2] } }); }
  // 23) yeraltı nehri: batıdan doğuya akar
  { const y0 = TOP - 28; K3P.river = { x0: 6, x1: 89, y0, z0: 40, z1: 42 }; for (let x = 5; x <= 90; x++) { for (let z = 39; z <= 43; z++) set(x, y0 - 1, z, B_TAS); set(x, y0, 39, B_TAS); set(x, y0, 43, B_TAS); for (let z = 40; z <= 42; z++) { set(x, y0, z, B_SU); set(x, y0 + 1, z, B_HAVA); set(x, y0 + 2, z, B_HAVA); } }
    for (let z = 38; z <= 44; z++) for (let y = y0 + 1; y <= y0 + 2; y++) for (const x of [5, 6, 7]) set(x, y, z, B_HAVA); // nehrin başında iskele
    for (let z = 38; z <= 44; z++) for (const x of [5, 6, 7]) set(x, y0, z, B_TAS);
    K3P.raft = { x: 8.5, y: y0 + 0.75, z: 41.5, home: [8.5, y0 + 0.75, 41.5] }; place({ name: 'Yeraltı Nehri', icon: '🌊', box: [5, y0, 38, 90, y0 + 2, 44], dest: { x: 6.5, y: y0 + 1, z: 41 } }); }
  // 26) buz mağarası: duvarları ve tabanı buz
  { const c = [20, TOP - 48, 44]; ell(...c, 6, 3.5, 6, (x, y, z, e) => { if (e <= 1) set(x, y, z, B_HAVA); else if (e <= 1.45 && get(x, y, z) !== B_HAVA) set(x, y, z, B_BUZ); });
    place({ name: 'Buz Mağarası', icon: '🧊', box: [c[0] - 6, c[1] - 3, c[2] - 6, c[0] + 6, c[1] + 3, c[2] + 6], dest: { x: c[0], y: c[1] - 2, z: c[2] } }); }
  // 29) Kapadokya yeraltı şehri: 2 kat, odalar, taş kapılar, havalandırma bacası; maden odasından merdivenle inilir
  { const yA = TOP - 17, yB = yA - 6; K3P.doors = [];
    for (let i = 0; i <= 5; i++) { const x = 69 + i, f = TOP - 13 - i; for (const z of [48, 49]) { set(x, f, z, B_TAS); for (let y = f + 1; y <= f + 3; y++) set(x, y, z, B_HAVA); } } // odadan iniş
    for (const [yy, fl] of [[yA, 0], [yB, 1]]) {
      box(74, yy - 1, 42, 90, yy - 1, 58, B_KUMTASI); box(74, yy + 3, 42, 90, yy + 3, 58, B_KUMTASI); // tüf taşı gibi taban ve tavan
      box(74, yy, 47, 90, yy + 2, 49, B_HAVA); // ana koridor
      for (const x of [76, 82, 88]) for (const side of [-1, 1]) { const z0 = side < 0 ? 42 : 51, z1 = side < 0 ? 45 : 56; box(x - 1, yy, z0, x + 1, yy + 2, z1, B_HAVA); box(x, yy, side < 0 ? 46 : 50, x, yy + 1, side < 0 ? 46 : 50, B_HAVA); }
      K3P.doors.push({ id: 'k' + fl, x: 85, y: yy, z: 47, fl });
    }
    for (let i = 0; i <= 6; i++) { const x = 77 + i, f = yA - 1 - i; for (const z of [49]) { set(x, f, z, B_KUMTASI); for (let y = f + 1; y <= f + 3; y++) set(x, y, z, B_HAVA); } } // katlar arası merdiven
    for (let y = yA + 3; y <= TOP - 2; y++) set(88, y, 53, B_HAVA); V[k3Idx(88, TOP - 1, 53)] = B_CAM; // havalandırma bacası (üstü cam ızgara: düşülmez)
    place({ name: 'Kapadokya Yeraltı Şehri', icon: '🏺', box: [74, yB, 42, 90, yA + 2, 58], dest: { x: 75, y: yA, z: 48.5 } }); K3P.kapa = { yA, yB }; }
  // 31) yeraltı bahçesi: lamba ışığında çimen ve çiçekler
  { const c = [40, TOP - 24, 84]; ell(...c, 6, 3, 5, (x, y, z, e) => { if (e <= 1) set(x, y, z, B_HAVA); }); ell(...c, 6, 3, 5, (x, y, z, e) => { if (e <= 1 && get(x, y - 1, z) !== B_HAVA) set(x, y - 1, z, B_CIMEN); });
    K3P.garden = { c }; place({ name: 'Yeraltı Bahçesi', icon: '🌷', box: [c[0] - 6, c[1] - 3, c[2] - 5, c[0] + 6, c[1] + 3, c[2] + 5], dest: { x: c[0], y: c[1] - 2, z: c[2] }, glow: '#fff59d', c: [c[0], c[1] + 1, c[2]] }); }
  // 33) yankı mağarası: kocaman salon (U: seslen)
  { const c = [48, TOP - 60, 52]; ell(...c, 9, 5, 9, (x, y, z, e) => { if (e <= 1) set(x, y, z, B_HAVA); }); K3P.echo = { c, r: 9 }; place({ name: 'Yankı Mağarası', icon: '🗣', box: [c[0] - 9, c[1] - 5, c[2] - 9, c[0] + 9, c[1] + 5, c[2] + 9], dest: { x: c[0], y: c[1] - 4, z: c[2] } }); }
  // 34) rüzgâr tüneli
  { const y0 = TOP - 36; box(8, y0 - 1, 8, 40, y0 - 1, 11, B_TAS); box(8, y0, 9, 40, y0 + 2, 10, B_HAVA); K3P.wind = [8, y0, 9, 40, y0 + 2, 10]; place({ name: 'Rüzgâr Tüneli', icon: '🌬', box: [8, y0, 9, 40, y0 + 2, 10], dest: { x: 9, y: y0, z: 9.5 } }); }
  // 35) ip köprülü derin yarık (dibinde su: düşen yaralanmaz)
  { const yb = TOP - 32; box(44, TOP - 47, 8, 48, TOP - 25, 26, B_HAVA); box(44, TOP - 48, 8, 48, TOP - 48, 26, B_TAS); box(44, TOP - 47, 8, 48, TOP - 46, 26, B_SU); box(36, yb, 16, 56, yb + 2, 18, B_HAVA); box(36, yb - 1, 16, 43, yb - 1, 18, B_TAS); box(49, yb - 1, 16, 56, yb - 1, 18, B_TAS); box(43, yb - 1, 17, 49, yb - 1, 17, B_PARKE);
    K3P.bridge = { x0: 43, x1: 50, y: yb, z: 17 }; place({ name: 'İp Köprülü Yarık', icon: '🌉', box: [36, yb - 15, 8, 56, yb + 7, 26], dest: { x: 38, y: yb, z: 17.5 } }); }
  // 36) yeraltı gölü, ortasında ada ve sandık
  { const c = [30, TOP - 58, 30]; ell(...c, 8, 4, 8, (x, y, z, e) => { if (e <= 1) set(x, y, z, y <= c[1] - 2 ? B_SU : B_HAVA); }); for (let x = c[0] - 1; x <= c[0] + 1; x++) for (let z = c[2] - 1; z <= c[2] + 1; z++) for (let y = c[1] - 5; y <= c[1] - 1; y++) set(x, y, z, B_TAS);
    if (!K3.chests.some(q => q.x === c[0] && q.y === c[1] && q.z === c[2])) K3.chests.push({ x: c[0], y: c[1], z: c[2], d: TOP - c[1], open: false, rot: 0, kind: 'demir' });
    place({ name: 'Adalı Yeraltı Gölü', icon: '🏝', box: [c[0] - 8, c[1] - 4, c[2] - 8, c[0] + 8, c[1] + 4, c[2] + 8], dest: { x: c[0] - 7, y: c[1] - 1, z: c[2] } }); }
  // 99) efsane sandık: haritanın en derininde
  { box(18, 4, 18, 22, 6, 22, B_HAVA); box(18, 3, 18, 22, 3, 22, B_TAS); K3.chests.push({ x: 20, y: 4, z: 20, d: TOP - 4, open: false, rot: 0, kind: 'efsane' }); place({ name: 'Efsane Salon', icon: '👑', box: [18, 4, 18, 22, 6, 22], dest: { x: 19, y: 4, z: 20 }, secret: true, glow: '#ffd54f', c: [20, 5, 20] }); }
  // 87) hazine haritasının gösterdiği yer: kayanın içinde gömülü sandık
  { set(80, TOP - 31, 20, B_TAS); set(80, TOP - 30, 20, B_HAVA); set(80, TOP - 29, 20, B_HAVA); K3.chests.push({ x: 80, y: TOP - 30, z: 20, d: 30, open: false, rot: 0, kind: 'hazine' }); }
  // 84) kehribar: yumuşak toprak katmanında
  for (let i = 0; i < 46; i++) { const x = 2 + Math.floor(R() * (K3_SX - 4)), y = TOP - 6 - Math.floor(R() * 22), z = 2 + Math.floor(R() * (K3_SZ - 4)); for (let k = 0; k < 2; k++) { const t = get(x + k, y, z); if (t === B_TOPRAK || t === B_KIL || t === B_TAS) set(x + k, y, z, B_KEHRIBAR); } }
}

// ===== İLK KAREDE: sal, köprü ipleri, taş kapılar, ışık havuzu, gökkuşağı, kar, yağmur sonrası =====
function k3pInit(G) {
  K3P.ready = true;
  const M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.85 }, o || {}));
  // 23) sal
  if (K3P.raft) { const g = new THREE.Group(), w = M('#8d6e4f'); for (let i = 0; i < 5; i++) { const l = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.6, 8), w); l.rotation.x = Math.PI / 2; l.position.set(-0.5 + i * 0.25, 0, 0); g.add(l); } const mast = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1, 0.06), M('#5d4037')); mast.position.y = 0.5; g.add(mast); g.position.set(K3P.raft.x, K3P.raft.y, K3P.raft.z); G.scene.add(g); K3P.raft.m = g; }
  // 35) köprünün ipleri
  if (K3P.bridge) { const B = K3P.bridge, rope = M('#c8a165'); for (const dz of [-0.05, 1.05]) { const r = new THREE.Mesh(new THREE.BoxGeometry(B.x1 - B.x0, 0.05, 0.05), rope); r.position.set((B.x0 + B.x1) / 2, B.y + 1, B.z + dz); G.scene.add(r); for (let x = B.x0; x <= B.x1; x++) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.04), rope); p.position.set(x, B.y + 0.5, B.z + dz); G.scene.add(p); } } }
  // 29) taş kapılar (yuvarlak değirmen taşı gibi)
  for (const d of K3P.doors) { const m = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.5, 20), M('#c9a27a')); m.rotation.x = Math.PI / 2; m.rotation.z = Math.PI / 2; m.position.set(d.x + 0.5, d.y + 1.3, d.z + 1.5); G.scene.add(m); d.m = m; }
  if (K3P.kapa) { k3e2Sign(G, 67.5, TOP_Y(-12), 46.7, '🏺 YERALTI ŞEHRİ →'); k3e2Sign(G, 76, K3P.kapa.yA, 54, 'Derinkuyu gibi: 8 kat!'); }
  // 31) bahçede çiçekler
  if (K3P.garden) { const c = K3P.garden.c, fl = new THREE.InstancedMesh(new THREE.SphereGeometry(0.09, 6, 4), new THREE.MeshStandardMaterial({ color: '#ffffff', emissive: '#ffffff', emissiveIntensity: 0.25 }), 60), st = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.015, 0.015, 0.3, 4), M('#4caf50'), 60); let n = 0; const mt = new THREE.Matrix4(), col = new THREE.Color(); let s = 77; const R = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    for (let i = 0; i < 400 && n < 60; i++) { const x = Math.floor(c[0] - 6 + R() * 12), z = Math.floor(c[2] - 5 + R() * 10); let y = c[1] + 2; while (y > c[1] - 4 && k3Get(x, y - 1, z) === B_HAVA) y--; if (k3Get(x, y - 1, z) !== B_CIMEN || k3Get(x, y, z) !== B_HAVA) continue; const px = x + 0.2 + R() * 0.6, pz = z + 0.2 + R() * 0.6; mt.makeTranslation(px, y + 0.15, pz); st.setMatrixAt(n, mt); mt.makeTranslation(px, y + 0.32, pz); fl.setMatrixAt(n, mt); fl.setColorAt(n, col.set(['#f06292', '#fff176', '#ba68c8', '#4fc3f7', '#ff8a65'][n % 5])); n++; }
    fl.count = st.count = n; G.scene.add(fl, st); }
  // ışık havuzu: lamba direkleri için en yakın 4 ışık (çok ışık oyunu yavaşlatır)
  K3P.pool = []; for (let i = 0; i < 4; i++) { const L = new THREE.PointLight('#ffd27a', 0, 13, 1.6); L.position.set(0, -50, 0); G.scene.add(L); K3P.pool.push(L); }
  // 52) gökkuşağı
  K3P.rainbow = new THREE.Group(); ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#1e88e5', '#3949ab', '#8e24aa'].forEach((c, i) => { const a = new THREE.Mesh(new THREE.TorusGeometry(150 - i * 4, 2.2, 6, 60, Math.PI), new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.32, fog: false, depthWrite: false })); K3P.rainbow.add(a); });
  K3P.rainbow.visible = false; G.scene.add(K3P.rainbow);
  // 53) kar taneleri
  const sp = new Float32Array(600 * 3); for (let i = 0; i < 600; i++) { sp[i * 3] = (Math.random() - 0.5) * 40; sp[i * 3 + 1] = Math.random() * 20; sp[i * 3 + 2] = (Math.random() - 0.5) * 40; }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); K3P.snow = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#ffffff', size: 0.12, transparent: true, opacity: 0.9, depthWrite: false })); K3P.snow.visible = false; G.scene.add(K3P.snow);
  // 54) yüzeydeki ağaç yaprakları ve çayır (mevsime göre renk)
  K3P.leaves = []; K3P.meadow = [];
  G.scene.traverse(o => { if (!o.isMesh) return; if (o.geometry && o.geometry.type === 'IcosahedronGeometry' && o.material && o.material.color && o.material.color.getHexString() === '3f8f35') K3P.leaves.push(o); if (o.geometry && o.geometry.type === 'PlaneGeometry' && Math.abs(o.position.y - (K3_TOP - 0.001)) < 0.01) K3P.meadow.push(o); });
  K3P.leafMat = K3P.leaves.length ? K3P.leaves[0].material : null; K3P.pinkMat = new THREE.MeshStandardMaterial({ color: '#f8bbd0', roughness: 0.85, flatShading: true });
  // 46) ıslak, hafif parlayan kaya
  for (const k of ['tas', 'fosil', 'gizli']) if (K3.mats[k]) { K3.mats[k].roughness = 0.72; K3.mats[k].metalness = 0.04; }
  if (K3.mats.buz) { K3.mats.buz.roughness = 0.18; K3.mats.buz.metalness = 0.12; }
  // 99, 87) efsane ve hazine sandıkları altın renginde, büyük
  for (const c of K3.chests) if (c.m && (c.kind === 'efsane' || c.kind === 'hazine')) { c.m.scale.setScalar(c.kind === 'efsane' ? 1.5 : 1.15); c.m.traverse(o => { if (o.isMesh && o.material.color && o.material.color.getHexString() === '6e3f1f') { o.material = o.material.clone(); o.material.color.set(c.kind === 'efsane' ? '#ffd54f' : '#c9a227'); o.material.metalness = 0.7; o.material.roughness = 0.3; o.material.emissive = new THREE.Color(c.kind === 'efsane' ? '#5a3c00' : '#2a1c00'); } }); }
}
function TOP_Y(d) { return K3_TOP + d; }

// ===== SANDIKLAR: harita parçası (87), efsane (99), hazine =====
if (typeof k3OpenChest === 'function') {
  const old = k3OpenChest;
  k3OpenChest = function (c) {
    old(c); const S = game.k3;
    if (c.kind === 'efsane') { k3WithInvDiff(() => { game.inv.diamond += 5; game.inv.gold += 8; }); earn(300); try { gainXp(100); } catch (e) { /* XP yok */ } setTimeout(() => showMsg('👑 EFSANE SANDIK! Haritanın en derinine indin: 5 elmas, 8 altın ve 300 TL!'), 200); happySound(); }
    if (c.kind === 'hazine') { k3WithInvDiff(() => { game.inv.diamond += 3; game.inv.emerald += 5; k3pAdd('sikke', 3); }); earn(150); setTimeout(() => showMsg('🗺 Hazine haritası doğruymuş! Gömülü hazineyi buldun: elmas, zümrüt ve antik sikkeler!'), 200); happySound(); if (K3.dest && K3.dest.treasure) K3.dest = null; }
    if (!c.kind || ['tahta', 'demir', 'altin'].includes(c.kind)) { const n = S.mapP || 0; if (n < 4 && Math.random() < 0.35) { S.mapP = n + 1; setTimeout(() => showMsg(S.mapP < 4 ? `🗺 Hazine haritası parçası (${S.mapP}/4)! Hepsini topla.` : '🗺 4 parça birleşti: HAZİNE HARİTASI! Mavi ok seni gömülü hazineye götürür (YER ARA).'), 900); if (S.mapP === 4) k3pTreasureDest(); } }
  };
}
function k3pTreasureDest() { const c = K3.chests.find(q => q.kind === 'hazine' && !q.open); if (c) K3.dest = { name: '🗺 Gömülü hazine', x: c.x + 0.5, y: c.y, z: c.z + 0.5, treasure: true }; }
if (typeof k3Places === 'function') { const old = k3Places; k3Places = function () { const l = old(), c = K3.chests.find(q => q.kind === 'hazine' && !q.open); if (c && (game.k3.mapP || 0) >= 4) l.push({ name: '🗺 Gömülü hazine (haritadan)', x: c.x + 0.5, y: c.y, z: c.z + 0.5 }); return l; }; }

// ===== IŞIK VE SÜS NESNELERİ (58, 59, 60), ZİL (73), KUYUMCU (90), RAFİNERİ (91), MÜZE (95), ŞARJ (41) =====
const K3P_NEON = ['#ff4081', '#40c4ff', '#69f0ae', '#ffd740', '#e040fb'];
function k3pM(c, o) { return new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {})); }
function k3pB(w, h, d, m, x, y, z) { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.set(x, y, z); return b; }
Object.assign(K3B.models, {
  direk: (o, g) => { g.rotation.y = o.a || 0; g.add(k3pB(0.12, 2.6, 0.12, k3pM('#37474f', { metalness: 0.6 }), 0, 1.3, 0), k3pB(0.5, 0.06, 0.06, k3pM('#37474f'), 0.2, 2.6, 0)); const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), k3pM('#fff8e1', { emissive: '#ffcc66', emissiveIntensity: 2.2 })); b.position.set(0.42, 2.45, 0); g.add(b); g.userData.bulb = b; return g; },
  neon: (o, g) => { const c = K3P_NEON[o.c || 0]; g.add(k3pB(0.9, 0.08, 0.04, k3pM(c, { emissive: c, emissiveIntensity: 2.4 }), 0, 0, 0)); g.rotation.y = o.a || 0; return g; },
  fosfor: (o, g) => { const sh = new THREE.Shape(); sh.moveTo(0, 0.35); sh.lineTo(0.25, 0.05); sh.lineTo(0.09, 0.05); sh.lineTo(0.09, -0.3); sh.lineTo(-0.09, -0.3); sh.lineTo(-0.09, 0.05); sh.lineTo(-0.25, 0.05); sh.closePath(); const m = new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshBasicMaterial({ color: '#76ff03', side: THREE.DoubleSide })); m.rotation.z = (o.r || 0) * Math.PI / 2; m.position.z = 0.02; const w = new THREE.Group(); w.add(m); w.rotation.y = o.a || 0; g.add(w); return g; },
  sarj: (o, g) => { g.add(k3pB(0.5, 0.9, 0.35, k3pM('#263238', { metalness: 0.4 }), 0, 0.45, 0), k3pB(0.3, 0.35, 0.02, k3pM('#00e676', { emissive: '#00e676', emissiveIntensity: 1.4 }), 0, 0.6, 0.18)); g.rotation.y = o.a || 0; return g; },
  zil: (o, g) => { g.add(k3pB(0.18, 0.26, 0.05, k3pM('#eceff1'), 0, 0, 0)); const b = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), k3pM('#ffca28', { metalness: 0.6 })); b.rotation.x = Math.PI / 2; b.position.z = 0.03; g.add(b); g.rotation.y = o.a || 0; return g; },
  kuyumcu: (o, g) => { g.add(k3pB(1, 0.85, 0.6, k3pM('#4e342e'), 0, 0.43, 0), k3pB(0.9, 0.25, 0.5, k3pM('#e3f2fd', { transparent: true, opacity: 0.35 }), 0, 0.98, 0)); for (let i = 0; i < 3; i++) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.06, 0.015, 6, 14), k3pM('#ffd54f', { metalness: 0.9, roughness: 0.2 })); r.position.set(-0.25 + i * 0.25, 0.93, 0); g.add(r); } g.rotation.y = o.a || 0; return g; },
  rafineri: (o, g) => { g.add(k3pB(1, 1.1, 0.9, k3pM('#607d8b', { metalness: 0.5 }), 0, 0.55, 0)); const c = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 1.2, 10), k3pM('#90a4ae', { metalness: 0.6 })); c.position.set(0.25, 1.6, 0); g.add(c); const gr = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), k3pM('#ffb300', { metalness: 0.6 })); gr.position.set(-0.2, 0.7, 0.46); g.add(gr); g.userData.gear = gr; return g; },
  muze: (o, g) => { g.add(k3pB(1, 0.5, 0.6, k3pM('#5d4037'), 0, 0.25, 0), k3pB(0.95, 1.1, 0.55, k3pM('#e3f2fd', { transparent: true, opacity: 0.25 }), 0, 1.05, 0), k3pB(0.95, 0.04, 0.55, k3pM('#8d6e63'), 0, 1.05, 0)); const n = (game.k3.muze || []).length, cols = ['#d4af37', '#bf6b3a', '#ffb300', '#ffab40', '#efe6d6', '#b388ff', '#8ff3ff', '#212121']; for (let i = 0; i < Math.min(8, n); i++) { const m = new THREE.Mesh(new THREE.DodecahedronGeometry(0.08), k3pM(cols[i], { metalness: 0.3, emissive: cols[i], emissiveIntensity: 0.2 })); m.position.set(-0.33 + (i % 4) * 0.22, i < 4 ? 0.62 : 1.17, 0); g.add(m); } g.rotation.y = o.a || 0; return g; },
});
Object.assign(K3B.acts, {
  direk: () => showMsg('🏮 Lamba direği: tünelini aydınlatır.'),
  neon: o => { o.c = ((o.c || 0) + 1) % K3P_NEON.length; k3bRefresh(o); beep(800 + o.c * 80, 0.05, 'sine', 0.03); },
  fosfor: o => { o.r = ((o.r || 0) + 1) % 4; k3bRefresh(o); beep(600, 0.04, 'triangle', 0.03); },
  sarj: () => { game.k3.bat = 100; showMsg('🔋 Fener pili doldu: %100!'); beep(500, 0.3, 'sine', 0.04, 600); },
  zil: o => k3pBell(o),
  kuyumcu: () => k3pPanel(k3pJewelPanel),
  rafineri: o => { const inv = game.inv; if ((inv.iron || 0) >= 3) { inv.iron -= 3; k3pAdd('celik', 1); showMsg('⚙ 3 Demir işlendi → 1 Çelik (demirden çok daha pahalı satılır).'); } else if ((inv.krom || 0) >= 3) { inv.krom -= 3; k3pAdd('kromcelik', 1); showMsg('⚙ 3 Krom işlendi → 1 Krom Çeliği.'); } else { showMsg('⚙ Rafineri: 3 Demir → Çelik · 3 Krom → Krom Çeliği. Cevherin yetmiyor.'); return; } beep(220, 0.4, 'sawtooth', 0.03, 100); },
  muze: o => k3pMuseum(o),
});
K3B.onPlace.neon = o => { o.c = K3P.neonC = ((K3P.neonC || 0) + 1) % K3P_NEON.length; o.a = Math.atan2(o.fx || 0, o.fz || 0); };
K3B.onPlace.fosfor = o => { o.a = Math.atan2(o.fx || 0, o.fz || 0); o.r = 0; };
K3B.onPlace.zil = o => { o.a = Math.atan2(o.fx || 0, o.fz || 0); };
// 95) müze: her nadir buluştan bir tane bağışla
const K3P_MUSEUM = [['fosil', 'Fosil'], ['sikke', 'Antik Sikke'], ['comlek', 'Çömlek Parçası'], ['amber', 'Kehribar'], ['meteor', 'Meteor Taşı'], ['oltu', 'Oltu Taşı'], ['amethyst', 'Ametist'], ['diamond', 'Elmas'], ['luletasi', 'Lületaşı'], ['bor', 'Bor']];
function k3pMuseum(o) {
  const S = game.k3, done = S.muze || (S.muze = []), give = K3P_MUSEUM.filter(([k]) => !done.includes(k) && (game.inv[k] || 0) > 0);
  if (!give.length) { showMsg(`🏛 Müzede ${done.length}/${K3P_MUSEUM.length} buluş var. Yeni buluş getir: ${K3P_MUSEUM.filter(([k]) => !done.includes(k)).map(a => a[1]).slice(0, 4).join(', ')}...`); return; }
  for (const [k] of give) { game.inv[k]--; done.push(k); }
  earn(20 * give.length); try { gainXp(15 * give.length); } catch (e) { /* XP yok */ }
  showMsg(`🏛 Müzeye bağışladın: ${give.map(a => a[1]).join(', ')}! (+${20 * give.length} TL, ziyaretçiler bayıldı)`); happySound(); k3bRefresh(o);
}
// 73) kapı zili: misafir gelir, hediye getirir (günde bir kez)
function k3pBell(o) {
  beep(988, 0.25, 'sine', 0.05); setTimeout(() => beep(784, 0.35, 'sine', 0.05), 260);
  if (K3P.guest) { showMsg('🔔 Misafirin zaten burada!'); return; }
  const day = new Date().toISOString().slice(0, 10), S = game.k3;
  setTimeout(() => {
    const g = k3pAvatar(); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'ef6c00') { m.material = m.material.clone(); m.material.color.set('#43a047'); } });
    const x = o.x + 0.5 + (o.fx || 0) * 1.2, z = o.z + 0.5 + (o.fz || 0) * 1.2; let y = o.y; while (y > 1 && !k3Solid(Math.floor(x), y - 1, Math.floor(z))) y--;
    g.position.set(x, y, z); g.rotation.y = Math.atan2(K3.P.x - x, K3.P.z - z) + Math.PI; K3.scene.add(g); K3P.guest = { m: g, t: 18 };
    if (S.guestDay !== day) { S.guestDay = day; const r = Math.random(); if (r < 0.4) { game.inv.bread = (game.inv.bread || 0) + 2; showMsg('👋 Misafir geldi: "Çok güzel bir üssün var! Sana 2 ekmek getirdim."'); } else if (r < 0.7) { game.inv.seed = (game.inv.seed || 0) + 3; showMsg('👋 Misafir geldi: "Bahçen için 3 tohum getirdim!"'); } else { earn(30); showMsg('👋 Misafir geldi: "Madencilik nasıl gidiyor? Al sana 30 TL harçlık!"'); } happySound(); }
    else showMsg('👋 Misafir: "Yine geldim! Üssün her gün daha güzel."');
  }, 2200);
}
// 90, 97) kuyumcu: yüzük, kolye, elmas kesme mini oyunu
function k3pJewelPanel() {
  const { x, y, w } = k3pBox('💍 KUYUMCU TEZGÂHI', 300), inv = game.inv;
  const row = (i, label, can, fn) => uiButton(x + 20, y + 56 + i * 52, w - 40, 44, label, () => { if (!can) { showMsg('Malzemen yetmiyor.'); return; } fn(); }, { bg: can ? '#5d4037' : '#3e2723', border: can ? '#ffd54f' : '#6d4c41', font: 'bold 14px system-ui, sans-serif' });
  row(0, `💍 Yüzük yap: 1 Altın + 1 Zümrüt (sende ${inv.gold || 0} / ${inv.emerald || 0})`, inv.gold >= 1 && inv.emerald >= 1, () => { inv.gold--; inv.emerald--; k3pAdd('yuzuk', 1); happySound(); });
  row(1, `📿 Kolye yap: 2 Altın + 1 Elmas (sende ${inv.gold || 0} / ${inv.diamond || 0})`, inv.gold >= 2 && inv.diamond >= 1, () => { inv.gold -= 2; inv.diamond--; k3pAdd('kolye', 1); happySound(); });
  row(2, `💎 Elmas kes (mini oyun): 1 Elmas → Kesilmiş Elmas (sende ${inv.diamond || 0})`, inv.diamond >= 1, () => { K3P.cut = { p: 0, dir: 1, zone: 0.35 + Math.random() * 0.4 }; K3B.panel = k3pCutPanel; });
  text('Yaptıklarını tüccara (G) iyi fiyata satabilirsin.', x + 20, y + 280, '13px system-ui, sans-serif', '#d7ccc8');
}
function k3pCutPanel() {
  const { x, y, w } = k3pBox('💎 ELMAS KESME', 260), C = K3P.cut; if (!C) { K3B.panel = k3pJewelPanel; return; }
  C.p += C.dir * 0.012; if (C.p > 1 || C.p < 0) { C.dir *= -1; C.p = Math.max(0, Math.min(1, C.p)); }
  const bx = x + 30, bw = w - 60, by = y + 80;
  text('Işık yeşil bölgedeyken KES düğmesine bas!', x + 20, y + 62, '14px system-ui, sans-serif', '#d7ccc8');
  ctx.fillStyle = '#37474f'; ctx.fillRect(bx, by, bw, 26); ctx.fillStyle = '#43a047'; ctx.fillRect(bx + C.zone * bw, by, bw * 0.14, 26);
  ctx.fillStyle = '#fff'; ctx.fillRect(bx + C.p * bw - 3, by - 6, 6, 38);
  uiButton(x + w / 2 - 90, y + 130, 180, 50, '✂ KES!', () => {
    if (C.p >= C.zone && C.p <= C.zone + 0.14) { game.inv.diamond--; k3pAdd('kesikElmas', 1); showMsg('💎 Harika kesim! Elmas pırıl pırıl parlıyor.'); happySound(); K3P.cut = null; }
    else { showMsg('Olmadı, elmas kaydı. Bir daha dene (elmas harcanmadı)!'); beep(200, 0.15, 'triangle', 0.04); C.zone = 0.15 + Math.random() * 0.6; }
  }, { bg: '#1565c0', font: 'bold 18px system-ui, sans-serif' });
  uiButton(x + 20, y + 200, 120, 34, '◀ Geri', () => { K3P.cut = null; }, { bg: '#455a64', font: 'bold 12px system-ui, sans-serif' });
}
// 98) eritme fırınında altın: külçeden para
if (typeof k3bInteract === 'function') { const old = k3bInteract; k3bInteract = function (o) { if (o.k === 'firin' && (game.inv.iron || 0) < 4 && (game.inv.gold || 0) >= 3) { game.inv.gold -= 3; const tl = Math.round(3 * orePrice(T.GOLD) * 1.3); earn(tl); showMsg(`🏭 3 Altını eritip külçe yaptın ve sattın: +${tl} TL!`); beep(300, 0.3, 'sawtooth', 0.04, 300); return; } return old(o); }; }

// ===== 79) BİNA PLANI: kaydet, başka yere aynısını kur =====
function k3pPlanSave() {
  const P = K3.P, px = Math.floor(P.x), py = Math.floor(P.y + 0.1), pz = Math.floor(P.z), plan = [];
  for (const o of game.k3.objs || []) if (o.b && K3B_BY[o.k] && Math.abs(o.x - px) <= 8 && Math.abs(o.z - pz) <= 8 && Math.abs(o.y - py) <= 4) plan.push({ k: o.k, dx: o.x - px, dy: o.y - py, dz: o.z - pz, a: o.a, ax: o.ax, fx: o.fx, fz: o.fz, text: o.text, c: o.c, r: o.r });
  for (const [i, t] of game.k3.placed || []) { if (!K3B_BLOCKS[t] && t !== B_ISKELE) continue; const x = i % K3_SX, r = Math.floor(i / K3_SX), z = r % K3_SZ, y = Math.floor(r / K3_SZ); if (Math.abs(x - px) <= 8 && Math.abs(z - pz) <= 8 && Math.abs(y - py) <= 4) plan.push({ b: t, dx: x - px, dy: y - py, dz: z - pz }); }
  if (!plan.length) { showMsg('📐 Çevrende (8 m) kaydedilecek yapı yok.'); return; }
  game.k3.plan = plan; showMsg(`📐 Plan kaydedildi: ${plan.length} parça. Başka bir yerde "Planı burada kur".`); happySound();
}
function k3pPlanCost() { return (game.k3.plan || []).reduce((s, p) => s + (p.b ? ((K3B_ITEMS.find(i => i.b === p.b || i.paint === p.b) || { tl: 1 }).tl) : (K3B_BY[p.k] || { tl: 0 }).tl), 0); }
function k3pPlanBuild() {
  const plan = game.k3.plan; if (!plan) { showMsg('📐 Önce bir plan kaydet.'); return; }
  const cost = k3pPlanCost(); if (game.money < cost) { showMsg(`📐 Plan ${cost} TL tutuyor, paran yetmiyor.`); return; }
  const P = K3.P, px = Math.floor(P.x), py = Math.floor(P.y + 0.1), pz = Math.floor(P.z); let n = 0, spent = 0;
  for (const p of plan) {
    const x = px + p.dx, y = py + p.dy, z = pz + p.dz; if (x < 1 || z < 1 || x >= K3_SX - 1 || z >= K3_SZ - 1 || y < 1 || y >= K3_SY - 1) continue;
    if (k3Get(x, y, z) !== B_HAVA || k3ObjAt(x, y, z) || k3BodyIn({ x, y, z })) continue;
    if (p.b) { k3SetBlock({ x, y, z }, p.b); spent += (K3B_ITEMS.find(i => i.b === p.b || i.paint === p.b) || { tl: 1 }).tl; }
    else { const o = { k: p.k, x, y, z, b: 1, a: p.a, ax: p.ax, fx: p.fx, fz: p.fz, text: p.text, c: p.c, r: p.r }; if (p.k === 'dolap' || p.k === 'kasa') { o.key = `k3${p.k}_${x}_${y}_${z}`; game.chests[o.key] = {}; } k3AddObj(o); spent += (K3B_BY[p.k] || { tl: 0 }).tl; }
    n++;
  }
  game.money -= spent; K3B.menu = false; showMsg(`🏗 Plan kuruldu: ${n} parça (${spent} TL). Dolu yerler atlandı.`); happySound();
}

// ===== HER KARE: pil, dedektör, halat, düşen küpler, buz, nehir, rüzgâr, ışık havuzu, misafir =====
K3H.update.push(dt => {
  const P = K3.P, S = game.k3, d = K3_TOP - P.y, M = typeof K3X !== 'undefined' && K3X.mount;
  k3pInvInit();
  // 41) fener pili: yeraltında azalır, yüzeyde / ateşin ve şarj istasyonunun yanında dolar
  if (typeof S.bat !== 'number') S.bat = 100;
  const charge = d < 1.5 || k3pNear('sarj', 3) || k3pNear('soba', 3) || (typeof k3xNearFire === 'function' && k3xNearFire(P.x, P.y, P.z, 3));
  S.bat = Math.max(0, Math.min(100, S.bat + (charge ? dt * 4 : d > 3 ? -dt / 7 : 0)));
  if (S.bat < 20 && !K3P.batWarn && !charge) { K3P.batWarn = true; showMsg('🔋 Fener pili azalıyor! Yüzeye çık, ateşin yanına git ya da şarj istasyonu kur (B → Işık).'); }
  if (S.bat > 30) K3P.batWarn = false;
  // 7) cevher dedektörü
  if (K3B.tool === 'dedektor') {
    K3P.detT -= dt; if (K3P.detT <= 0) { K3P.detT = 0.4; let best = 99; const x0 = Math.floor(P.x), y0 = Math.floor(P.y + 1), z0 = Math.floor(P.z); for (let y = y0 - 6; y <= y0 + 6; y++) for (let z = z0 - 6; z <= z0 + 6; z++) for (let x = x0 - 6; x <= x0 + 6; x++) { const t = k3Get(x, y, z); if (K3_INFO[t] && K3_INFO[t].gem) { const dd = Math.hypot(x + 0.5 - P.x, y + 0.5 - P.y - 1, z + 0.5 - P.z); if (dd < best) best = dd; } } K3P.detD = best; }
    K3P.bipT = (K3P.bipT || 0) - dt; if (K3P.detD < 99 && K3P.bipT <= 0) { K3P.bipT = 0.12 + K3P.detD * 0.13; beep(1400, 0.03, 'square', 0.02); }
  }
  // 9) halat
  if (K3P.rope) { const R = K3P.rope; if (K3B.tool !== 'halat' || Math.hypot(P.x - R.x, P.z - R.z) > 3) { K3P.rope = null; if (K3B.tool === 'halat') showMsg('🧶 Halat çok uzadı, çözüldü.'); } else if (P.y < R.y - 1) { if (keys.has('Space')) P.vy = 2.6; else P.vy = Math.max(P.vy, -2); } }
  // 2) düşen küpler sana uçar
  for (const D of K3P.drops) { D.t += dt; const m = D.m.position; if (D.t < 0.35) { D.vy -= 14 * dt; m.x += D.vx * dt; m.y += D.vy * dt; m.z += D.vz * dt; } else { const tx = P.x, ty = P.y + 0.9, tz = P.z, k = Math.min(1, dt * 9); m.x += (tx - m.x) * k; m.y += (ty - m.y) * k; m.z += (tz - m.z) * k; } D.m.rotation.y += dt * 4; if (D.t > 0.35 && Math.hypot(m.x - P.x, m.y - P.y - 0.9, m.z - P.z) < 0.5 || D.t > 2) { K3.scene.remove(D.m); D.done = true; beep(1300, 0.03, 'sine', 0.02, 400); } }
  K3P.drops = K3P.drops.filter(D => !D.done);
  // 26) buz: kayarsın (ayağının altı buzsa hızın devam eder)
  const under = k3Get(Math.floor(P.x), Math.floor(P.y - 0.05), Math.floor(P.z)), onIce = P.ground && (under === B_BUZ);
  if (K3P.lx !== undefined && dt > 0) { const vx = (P.x - K3P.lx) / dt, vz = (P.z - K3P.lz) / dt; if (onIce && !M) { K3P.ivx = (K3P.ivx || 0) * 0.95 + vx * 0.05; K3P.ivz = (K3P.ivz || 0) * 0.95 + vz * 0.05; const sx = K3P.ivx * dt * 0.6, sz = K3P.ivz * dt * 0.6; if (!k3Collide(P.x + sx, P.y, P.z)) P.x += sx; else K3P.ivx = 0; if (!k3Collide(P.x, P.y, P.z + sz)) P.z += sz; else K3P.ivz = 0; } else { K3P.ivx = 0; K3P.ivz = 0; } }
  // 23) nehrin akıntısı, 34) rüzgâr tüneli
  const Rv = K3P.river; if (Rv && !M && P.x > Rv.x0 && P.x < Rv.x1 && P.z > Rv.z0 && P.z < Rv.z1 + 1 && Math.abs(P.y - Rv.y0) < 1.2 && k3InWater(0.2)) { if (!k3Collide(P.x + 2 * dt, P.y, P.z)) P.x += 2 * dt; }
  const W = K3P.wind; if (W && !M && P.x > W[0] && P.x < W[3] + 1 && P.z > W[2] && P.z < W[5] + 1 && P.y >= W[1] - 0.2 && P.y < W[4]) { if (!k3Collide(P.x + 1.6 * dt, P.y, P.z)) P.x += 1.6 * dt; if (Math.random() < 0.5) K3.parts.push({ x: P.x - 3 + Math.random() * 6, y: P.y + Math.random() * 2.4, z: W[2] + Math.random() * 2, vx: 6, vy: 0.2, vz: 0, t: 0.8, col: '#d7ccc8' }); if (!K3P.windSaid) { K3P.windSaid = true; showMsg('🌬 Rüzgâr tüneli: hava akımı seni doğuya itiyor!'); } }
  K3P.lx = P.x; K3P.lz = P.z;
  // 22) şelale: köpük ve ses
  if (K3P.fall) { const F = K3P.fall, fd = Math.hypot(F.x - P.x, F.y - P.y, F.z - P.z); if (fd < 16 && Math.random() < 0.6) K3.parts.push({ x: F.x - 0.5 + Math.random() * 2, y: F.y + 0.2, z: F.z - 0.5 + Math.random(), vx: (Math.random() - 0.5) * 2, vy: 1 + Math.random() * 2, vz: (Math.random() - 0.5) * 2, t: 0.6, col: '#e1f5fe' }); k3pNoise(fd < 22 ? Math.max(0, 1 - fd / 22) * 0.05 : 0); }
  // 33) U: seslen (yankı mağarasında yankılanır)
  if (pressed.has('KeyU')) { const E = K3P.echo, inE = E && Math.hypot(P.x - E.c[0], P.y - E.c[1], P.z - E.c[2]) < E.r + 1; beep(330, 0.18, 'triangle', 0.05, 80); if (inE) { for (let k = 1; k <= 4; k++) setTimeout(() => beep(330, 0.18, 'triangle', 0.05 / (k + 1), 80), k * 380); showMsg('🗣 "Heeey!" ... "heey!" ... "hey!" — sesin yankılandı!'); } else showMsg('🗣 "Heeey!"'); for (const f of K3P.shout) { try { f(); } catch (e) { console.warn(e); } } }
  // ışık havuzu: en yakın lamba direkleri yanar
  K3P.poolT -= dt; if (K3P.pool && K3P.poolT <= 0) { K3P.poolT = 0.5; const L = (S.objs || []).filter(o => o.k === 'direk').map(o => [o, Math.hypot(o.x - P.x, o.y - P.y, o.z - P.z)]).filter(a => a[1] < 30).sort((a, b) => a[1] - b[1]).slice(0, 4); K3P.pool.forEach((pl, i) => { const a = L[i]; if (a) { pl.position.set(a[0].x + 0.5 + 0.42 * Math.cos(a[0].a || 0), a[0].y + 2.4, a[0].z + 0.5 - 0.42 * Math.sin(a[0].a || 0)); pl.intensity = 0.9; } else pl.intensity = 0; }); }
  // 73) misafir gider
  if (K3P.guest && (K3P.guest.t -= dt) <= 0) { K3.scene.remove(K3P.guest.m); K3P.guest = null; }
  // 92, 93) borsa ve günün cevheri (her gün)
  k3pMarket();
  // durum yazıları (sol tarafta, YAPI düğmesinin altında)
  const L2 = K3P.lines; L2.length = 0;
  if (d > 1 || S.bat < 100) L2.push([`🔋 Fener %${Math.round(S.bat)}`, S.bat < 20 ? '#ff8a80' : '#c5e1a5']);
  if (k3pDur() < 100) L2.push([`⛏ Kazma %${Math.round(k3pDur())}`, k3pDur() < 20 ? '#ff8a80' : '#ffe0b2']);
  if (S.dmode) L2.push([`⛏ ${K3P_DIGMODES[S.dmode]} (N)`, '#ffcc80']);
  if (K3B.tool === 'dedektor') L2.push([K3P.detD < 99 ? `📡 Cevher ${K3P.detD.toFixed(1)} m` : '📡 Yakında cevher yok', '#80deea']);
  if (K3B.tool === 'kova') L2.push([S.kova ? '🛢 Kova: su dolu' : '🛢 Kova: boş', '#81d4fa']);
  if (K3P.rope) L2.push(['🧶 Halata bağlısın', '#d7ccc8']);
  if ((S.mapP || 0) > 0 && S.mapP < 4) L2.push([`🗺 Harita ${S.mapP}/4`, '#ffe082']);
});
function k3pNoise(g) { // şelale sesi (hışırtı): oyunun ses sistemiyle
  try { if (typeof audio === 'undefined' || !audio) return; if (!K3P.nz) { const b = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) { l = l * 0.97 + (Math.random() * 2 - 1) * 0.03; d[i] = l * 6; } const s = audio.createBufferSource(); s.buffer = b; s.loop = true; const gn = audio.createGain(); gn.gain.value = 0; s.connect(gn); gn.connect(audio.destination); s.start(); K3P.nz = gn; } K3P.nz.gain.value += (g - K3P.nz.gain.value) * 0.1; } catch (e) { /* ses yok */ }
}
function k3pMarket() { // 92) borsa: Türk cevherleri ve yeni eşyaların fiyatı her gün değişir · 93) günün cevheri 2 kat
  const day = new Date().toISOString().slice(0, 10); if (K3P.mDay === day) return; K3P.mDay = day;
  let h = 0; for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) % 99991; const R = () => ((h = (h * 9301 + 49297) % 233280) / 233280);
  const list = (typeof K3E2_ORES !== 'undefined' ? K3E2_ORES.map(r => [r[2], r[3], r[1]]) : []).concat(K3P_SELL.map(k => [k, ORE_BY_KEY[k].price, ORE_BY_KEY[k].name]));
  const star = list.filter(a => !['meteor'].includes(a[0]))[Math.floor(R() * Math.min(5, list.length))];
  K3P.mk = list.map(([k, base, name]) => { const m = 0.75 + R() * 0.5, v = Math.max(1, Math.round(base * m * (star && star[0] === k ? 2 : 1))); game.prices[k] = v; return { k, name, base, v }; });
  K3P.star = star ? star[2] : null;
  if (game.k3.starDay !== day && K3P.star) { game.k3.starDay = day; setTimeout(() => showMsg(`⭐ Günün cevheri: ${K3P.star} — bugün 2 kat fiyat! (M → KİTAP → Borsa)`), 4000); }
}
// ===== ÇİZİM: aletler elde, halat, huzmeler, gökyüzü, lamba titremesi, mevsim, misafir =====
K3H.render.push(G => {
  if (!K3P.ready) k3pInit(G);
  const P = K3.P, S = game.k3, depth = K3_TOP - P.y, sf = Math.max(0, Math.min(1, 1 - (depth - 1) / 6)), now = performance.now();
  let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ }
  // 41, 42) fener: pil ve renk
  G.head.intensity *= 0.35 + 0.65 * Math.min(1, (S.bat === undefined ? 100 : S.bat) / 25); G.head.color.set({ beyaz: '#f4f7ff', mavi: '#9fd4ff' }[S.lampCol] || '#ffb866');
  // 18) kazmanın görünüşü yükselince yenilensin
  if (K3P.pickLv !== game.pick) { K3P.pickLv = game.pick; if (typeof K3X !== 'undefined') { K3X.handId = null; if (K3X.icons) K3X.icons.delete('pick'); } }
  // aletler elde (matkap, balyoz, dedektör, kova, halat)
  const tool = K3B.tool, want = tool && !(typeof K3X !== 'undefined' && K3X.mount) ? tool : null;
  for (const k in K3P.handM) K3P.handM[k].visible = k === want;
  if (want) { const m = K3P.handM[want] || (K3P.handM[want] = k3pToolModel(want)); if (!m.parent) G.hand.add(m); m.visible = true; if (typeof K3X !== 'undefined' && K3X.hand) K3X.hand.visible = false; const sw = Math.sin(P.swing) * 0.5; m.position.set(0.38, -0.36 + sw * 0.06, -0.7 - sw * 0.1); m.rotation.set(0.1 + sw * 0.5, -0.35, 0); if (want === 'matkap' && m.userData.bit) m.userData.bit.rotation.y = K3P.spin || 0; if (want === 'kova' && m.userData.water) m.userData.water.visible = !!S.kova; }
  else if (typeof K3X !== 'undefined' && K3X.hand) K3X.hand.visible = true;
  // 9) halat çizgisi
  if (K3P.rope) { if (!K3P.ropeL) { K3P.ropeL = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#c8a165' })); G.scene.add(K3P.ropeL); } const a = K3P.ropeL.geometry.attributes.position; a.setXYZ(0, K3P.rope.x, K3P.rope.y, K3P.rope.z); a.setXYZ(1, P.x, P.y + 1.1, P.z); a.needsUpdate = true; K3P.ropeL.visible = true; } else if (K3P.ropeL) K3P.ropeL.visible = false;
  // 43, 44) açık kuyulardan gün ışığı huzmesi ve içinde toz
  K3P.beamT -= 1 / 60; if (K3P.beamT <= 0) { K3P.beamT = 3; k3pBeams(G); }
  const day = (1 - nf) * Math.max(0, 1 - Math.max(0, depth - 40) / 20);
  for (const b of K3P.beams) { b.m.material.opacity = 0.09 * day; b.m.visible = day > 0.05; const p = b.dust.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - 0.004; if (y < b.y0) y = b.y1; p.setY(i, y); p.setX(i, b.x + Math.sin(now / 1500 + i) * 0.35); } p.needsUpdate = true; b.dust.visible = b.m.visible; }
  // 45) derinde hafif sis
  if (depth > 35) { const k = Math.min(1, (depth - 35) / 30); G.scene.fog.color.lerp(new THREE.Color('#3a3530'), 0.35 * k); G.scene.fog.far = Math.min(G.scene.fog.far, 22 - k * 5); G.scene.fog.near = 1.5; }
  // 49) lambalar titrer
  for (const L of K3.lamps) { const pl = L.children.find(c => c.isPointLight); if (pl) pl.intensity = 0.72 + Math.sin(now / 83 + L.position.x * 3) * 0.04 + Math.random() * 0.05; }
  // 50) gün doğumu / batımı turuncusu, 55) sisli sabah, 56) uzakta şimşek
  const tw = Math.max(0, 1 - Math.abs(nf - 0.45) / 0.35), trend = nf - (K3P.nf0 === undefined ? nf : K3P.nf0); K3P.nf0 = nf; K3P.trend = (K3P.trend || 0) * 0.98 + trend * 0.02;
  if (sf > 0 && tw > 0) { const o = new THREE.Color('#ff8a50'); G.scene.background.lerp(o, 0.45 * tw * sf); G.scene.fog.color.lerp(o, 0.3 * tw * sf); }
  if (sf > 0.5 && K3P.trend < 0 && nf < 0.55 && nf > 0.05) { G.scene.fog.near = 4; G.scene.fog.far = Math.min(G.scene.fog.far, 70); } // sabah sisi
  let wt = 'clear'; try { wt = weather.type; } catch (e) { /* yok */ }
  if (wt === 'storm' && sf > 0.3) { K3P.boltT = (K3P.boltT || 4) - 1 / 60; if (K3P.boltT <= 0) { K3P.boltT = 6 + Math.random() * 8; K3P.flash = 0.18; setTimeout(() => beep(55, 0.9, 'sine', 0.035, -15), 900 + Math.random() * 800); } }
  if (K3P.flash > 0) { K3P.flash -= 1 / 60; G.scene.background.lerp(new THREE.Color('#e8eaf6'), 0.6); }
  // 52) yağmurdan sonra gökkuşağı
  if ((K3P.wt0 === 'rain' || K3P.wt0 === 'storm') && wt === 'clear') K3P.rainT = 70; K3P.wt0 = wt;
  K3P.rainT = Math.max(0, (K3P.rainT || 0) - 1 / 60);
  K3P.rainbow.visible = K3P.rainT > 0 && sf > 0.4 && nf < 0.4; if (K3P.rainbow.visible) { K3P.rainbow.position.set(G.cam.position.x - 120, K3_TOP - 20, G.cam.position.z - 260); K3P.rainbow.children.forEach(a => { a.material.opacity = 0.32 * Math.min(1, K3P.rainT / 10) * sf; }); }
  // 53, 54) mevsim: kar, ağaç renkleri
  let sid = 'summer'; try { sid = season().id; } catch (e) { /* yaz */ }
  const snowing = (sid === 'winter' || wt === 'snow' || (weather && weather.snow)) && sf > 0.3;
  K3P.snow.visible = snowing; if (snowing) { const p = K3P.snow.geometry.attributes.position; for (let i = 0; i < p.count; i++) { let y = p.getY(i) - 0.05; if (y < -2) y = 20; p.setY(i, y); p.setX(i, p.getX(i) + Math.sin(now / 900 + i) * 0.01); } p.needsUpdate = true; K3P.snow.position.set(G.cam.position.x, K3_TOP, G.cam.position.z); }
  if (K3P.season !== sid) { K3P.season = sid; k3pSeason(sid); }
  // 73) misafir el sallar
  if (K3P.guest) { const U = K3P.guest.m.userData; if (U.armR) U.armR.rotation.z = 2.6 + Math.sin(now / 90) * 0.4; }
  // 58) direk ampulleri gece daha parlak
  // 29) taş kapılar yuvarlanır
  const kd = S.kd || {}; for (const d2 of K3P.doors) if (d2.m) { const tz = d2.z + (kd[d2.id] ? -0.2 : 1.5); d2.m.position.z += (tz - d2.m.position.z) * 0.08; d2.m.rotation.y = d2.m.position.z * 1.2; }
  // 23) sal suda sallanır
  if (K3P.raft && K3P.raft.m) { const Mt = typeof K3X !== 'undefined' && K3X.mount; if (Mt && Mt.type === 'raft') { K3P.raft.m.position.set(P.x, K3P.raft.y + Math.sin(now / 400) * 0.04, P.z); } else K3P.raft.m.position.set(K3P.raft.x, K3P.raft.y + Math.sin(now / 400) * 0.04, K3P.raft.z); }
  // rafineri dişlisi
  for (const o of S.objs || []) if (o.k === 'rafineri') { const m = K3.objMesh.get(o); if (m && m.userData.gear) m.userData.gear.rotation.z += 0.03; }
});
function k3pSeason(sid) {
  const leafCol = { spring: '#7cc35a', summer: '#3f8f35', autumn: '#d9822b', winter: '#e3edf2' }[sid] || '#3f8f35';
  if (K3P.leafMat) K3P.leafMat.color.set(leafCol);
  K3P.leaves.forEach((l, i) => { l.material = sid === 'spring' && i % 3 === 0 ? K3P.pinkMat : K3P.leafMat; }); // 138) baharda pembe çiçekler
  for (const m of K3P.meadow) if (m.material && m.material.color) m.material.color.set(sid === 'winter' ? '#f2f6f8' : sid === 'autumn' ? '#d9c27a' : '#ffffff');
  for (const [tx, cv, key, em] of K3.texList || []) if (key === 'cim' && !em) { k3PaintTex(cv, key, em); tx.needsUpdate = true; } // kışın çimen karla kaplanır
}
function k3pBeams(G) { // 43) gökyüzüne açılan kuyular
  for (const b of K3P.beams) { G.scene.remove(b.m); G.scene.remove(b.dust); b.m.geometry.dispose(); b.m.material.dispose(); b.dust.geometry.dispose(); b.dust.material.dispose(); }
  K3P.beams = []; const P = K3.P, list = [];
  for (let z = 1; z < K3_SZ - 1; z++) for (let x = 1; x < K3_SX - 1; x++) {
    const t = K3.V[k3Idx(x, K3_TOP - 1, z)]; if (t !== B_HAVA && t !== B_CAM) continue;
    if (Math.hypot(x - P.x, z - P.z) > 40) continue;
    let y = K3_TOP - 2; while (y > 1 && K3.V[k3Idx(x, y, z)] === B_HAVA) y--;
    if (K3_TOP - 1 - y >= 4 && !(K3.pond && ((x - K3.pond.x) / 11) ** 2 + ((z - K3.pond.z) / 8) ** 2 < 1)) list.push([x, y + 1, z, Math.hypot(x - P.x, z - P.z)]);
  }
  list.sort((a, b) => a[3] - b[3]);
  for (const [x, y0, z] of list.slice(0, 10)) {
    const h = K3_TOP - y0, m = new THREE.Mesh(new THREE.BoxGeometry(0.9, h, 0.9), new THREE.MeshBasicMaterial({ color: '#fff3c4', transparent: true, opacity: 0.09, depthWrite: false, blending: THREE.AdditiveBlending, fog: false }));
    m.position.set(x + 0.5, y0 + h / 2, z + 0.5); G.scene.add(m);
    const n = 14, pos = new Float32Array(n * 3); for (let i = 0; i < n; i++) { pos[i * 3] = x + 0.5; pos[i * 3 + 1] = y0 + Math.random() * h; pos[i * 3 + 2] = z + 0.2 + Math.random() * 0.6; }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const dust = new THREE.Points(g, new THREE.PointsMaterial({ color: '#fffde7', size: 0.05, transparent: true, opacity: 0.8, depthWrite: false })); G.scene.add(dust);
    K3P.beams.push({ m, dust, x: x + 0.5, y0, y1: K3_TOP });
  }
}
function k3pToolModel(id) {
  const g = new THREE.Group(), M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.5 }, o || {}));
  if (id === 'matkap') { g.add(k3pB(0.14, 0.18, 0.34, M('#ffb300'), 0, 0, 0), k3pB(0.08, 0.2, 0.1, M('#212121'), 0, -0.16, 0.08)); const bit = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.3, 6), M('#b0bec5', { metalness: 0.9, roughness: 0.2 })); bit.rotation.x = -Math.PI / 2; bit.position.z = -0.32; const b2 = new THREE.Group(); b2.add(bit); b2.rotation.x = 0; g.add(b2); g.userData.bit = bit; }
  else if (id === 'balyoz') { g.add(k3pB(0.04, 0.04, 0.9, M('#8a5a2e'), 0, 0, 0), k3pB(0.22, 0.16, 0.16, M('#607d8b', { metalness: 0.7 }), 0, 0, -0.45)); g.rotation.x = 0.3; }
  else if (id === 'dedektor') { g.add(k3pB(0.14, 0.08, 0.2, M('#455a64'), 0, 0, 0), k3pB(0.1, 0.02, 0.08, M('#00e676', { emissive: '#00e676', emissiveIntensity: 1 }), 0, 0.05, 0), k3pB(0.01, 0.01, 0.5, M('#cfd8dc', { metalness: 0.8 }), 0, 0, -0.33)); const r = new THREE.Mesh(new THREE.TorusGeometry(0.1, 0.01, 6, 16), M('#cfd8dc')); r.position.z = -0.58; r.rotation.x = Math.PI / 2; g.add(r); }
  else if (id === 'kova') { const b = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.09, 0.2, 14, 1, true), M('#90a4ae', { metalness: 0.6, side: THREE.DoubleSide })); g.add(b); const w = new THREE.Mesh(new THREE.CircleGeometry(0.11, 14), M('#4fc3f7', { emissive: '#0277bd', emissiveIntensity: 0.4 })); w.rotation.x = -Math.PI / 2; w.position.y = 0.07; g.add(w); g.userData.water = w; const h = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.008, 4, 16, Math.PI), M('#607d8b')); h.position.y = 0.1; g.add(h); }
  else if (id === 'halat') { const r = new THREE.Mesh(new THREE.TorusGeometry(0.12, 0.04, 8, 18), M('#c8a165', { roughness: 1 })); r.rotation.y = 0.6; g.add(r); }
  return g;
}
// ===== EKRAN: durum yazıları, sandık etiketi (67), mount yazıları =====
K3H.hud.push(() => {
  if (typeof K3B !== 'undefined' && K3B.hudY) { let y = K3B.hudY; const max = Math.max(3, Math.floor((VIEW_H - 60 - y) / 26)), lines = K3P.lines.length > max ? K3P.lines.slice(0, max - 1).concat([[`… +${K3P.lines.length - max + 1} bilgi daha`, '#b0bec5']]) : K3P.lines; for (const [t, c] of lines) { ctx.font = 'bold 12px system-ui, sans-serif'; const w = ctx.measureText(t).width + 16; ctx.fillStyle = 'rgba(0,0,0,0.55)'; roundRect(14, y, w, 22, 11); ctx.fill(); text(t, 22, y + 15, 'bold 12px system-ui, sans-serif', c); y += 26; } }
  // 67) bakılan sandığın / dolabın içinde ne var
  K3P.lookT = (K3P.lookT || 0) - 1 / 60; if (K3P.lookT <= 0) { K3P.lookT = 0.2; const ob = K3.target || K3.P ? k3ObjLook(k3Ray()) : null; K3P.lookOb = ob && (ob.k === 'chest' || ob.k === 'dolap' || ob.k === 'kasa') ? ob : null; }
  const ob = K3P.lookOb; if (ob) { const ch = game.chests[ob.key] || {}, items = Object.entries(ch).filter(([, v]) => v > 0), t = ob.k === 'kasa' ? '🔐 Şifreli kasa' : `${ob.label ? `🏷 ${ob.label} · ` : ''}📦 ${items.length ? items.slice(0, 4).map(([k, v]) => `${v} ${k3ItemName(k)}`).join(', ') + (items.length > 4 ? '...' : '') : 'boş'}  (Ctrl+E: etiket)`; text(fitText(t, 'bold 13px system-ui, sans-serif', VIEW_W - 80), VIEW_W / 2, VIEW_H / 2 + 52, 'bold 13px system-ui, sans-serif', '#ffe082', 'center'); }
});

// ===== HARİTA EKRANINA "📚 KİTAP": taşlar (94), rekorlar (20), borsa (92, 93) =====
K3P.book.push(['tas', '💎 Taşlar', k3pStonesPage], ['rekor', '🏅 Rekorlar', k3pRecordPage], ['borsa', '📈 Borsa', k3pMarketPage]);
if (typeof k3BigMap === 'function') {
  const old = k3BigMap;
  k3BigMap = function () {
    if (K3E.panel === 'book') {
      ctx.fillStyle = 'rgba(0,0,0,0.75)'; ctx.fillRect(0, 0, VIEW_W, VIEW_H); k3pBookPanel();
      uiButton(VIEW_W - 150, 20, 130, 34, '✕ KAPAT (M)', () => { K3.bigMap = false; K3E.panel = null; }, { bg: '#c62828', font: 'bold 13px system-ui, sans-serif' });
      [['📊 İSTATİSTİK', 'stats'], ['⚙ AYARLAR', 'opts'], ['❓ TUŞLAR', 'keys']].forEach(([l, p], i) => uiButton(VIEW_W - 150 - (3 - i) * 136, 20, 128, 34, l, () => { K3E.panel = p; }, { bg: '#263238', border: '#4fc3f7', font: 'bold 12px system-ui, sans-serif' }));
    } else old();
    uiButton(VIEW_W - 150 - 4 * 136, 20, 128, 34, K3E.panel === 'book' ? '◀ HARİTA' : '📚 KİTAP', () => { K3E.panel = K3E.panel === 'book' ? null : 'book'; }, { bg: K3E.panel === 'book' ? '#455a64' : '#263238', border: '#ffb74d', font: 'bold 12px system-ui, sans-serif' });
  };
}
function k3pBookPanel() {
  const { x, y } = k3ePanelBox('📚 MADENCİNİN KİTABI'), tabs = K3P.book;
  if (!tabs.some(t => t[0] === K3P.bookTab)) K3P.bookTab = tabs[0][0];
  const bw = Math.min(94, Math.floor((592 - (tabs.length - 1) * 4) / tabs.length)); tabs.forEach(([id, l], i) => uiButton(x + 24 + i * (bw + 4), y + 48, bw, 28, fitText(l, 'bold 11px system-ui, sans-serif', bw - 6), () => { K3P.bookTab = id; }, { bg: K3P.bookTab === id ? '#455a64' : '#1b2631', border: '#4fc3f7', font: 'bold 11px system-ui, sans-serif' }));
  tabs.find(t => t[0] === K3P.bookTab)[2](x, y + 84);
}
function k3pGem(cx, cy, r, col, spin) { // dönen kristal (3B gibi)
  const a = spin, k = Math.abs(Math.cos(a)); ctx.fillStyle = col; ctx.strokeStyle = 'rgba(0,0,0,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * k, cy); ctx.lineTo(cx, cy + r); ctx.lineTo(cx - r * k, cy); ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.moveTo(cx, cy - r); ctx.lineTo(cx + r * k * 0.5 * Math.sign(Math.cos(a)), cy - r * 0.2); ctx.lineTo(cx, cy); ctx.closePath(); ctx.fill();
}
const K3P_STONE_INFO = { Demir: 'Çelik yapılır; köprüler ve arabalar demirden.', Zümrüt: 'Yeşil değerli taş; berildir.', Altın: 'Paslanmaz, parlak bir metal.', Lapis: 'Mavi taş; eskiden boya yapılırdı.', Ametist: 'Mor kuvars kristali.', Kızıltaş: 'Kırmızı parlayan taş.', Elmas: 'En sert doğal madde: karbon.', Mermer: 'Kireçtaşının ısıyla değişmesiyle oluşur.', Lületaşı: 'Eskişehir\'in yumuşak beyaz taşı.', Krom: 'Paslanmaz çeliği parlatır.', Bor: 'Türkiye dünyadaki borun %73\'üne sahip.', 'Oltu Taşı': 'Erzurum\'un siyah takı taşı.', 'Meteor Taşı': 'Uzaydan düşmüş taş!', Geod: 'İçi kristal dolu yuvarlak taş.', Kehribar: 'Ağaç reçinesi; içinde eski yaprak olabilir.' };
function k3pStonesPage(x, y) {
  const S = (game.k3.stats || { ores: {} }).ores, list = Object.values(K3_INFO).filter(I => I.gem), t = performance.now() / 700;
  list.forEach((I, i) => { const cx = x + 30 + (i % 4) * 150, cy = y + 18 + Math.floor(i / 4) * 72, seen = S[I.ad] > 0; k3pGem(cx + 14, cy + 14, 14, seen ? I.gem : '#455a64', t + i); text(seen ? I.ad : '❔ ???', cx + 36, cy + 10, 'bold 13px system-ui, sans-serif', seen ? '#fff' : '#78909c'); text(fitText(seen ? (K3P_STONE_INFO[I.ad] || '') : 'Henüz bulmadın', '11px system-ui, sans-serif', 110), cx + 36, cy + 26, '11px system-ui, sans-serif', '#b0bec5'); if (seen) text(`${S[I.ad]} tane`, cx + 36, cy + 41, '11px system-ui, sans-serif', '#ffe082'); });
}
function k3pRecordPage(x, y) {
  const R = game.k3.rec || {}, S = game.k3, rows = [['Bugün kazdığın blok', R.d || 0], ['Bu hafta', R.w || 0], ['Günlük rekor', R.bd || 0], ['Haftalık rekor', R.bw || 0], ['En derin nokta', `${S.best || 0} m`], ['Müzedeki buluş', `${(S.muze || []).length} / ${K3P_MUSEUM.length}`], ['Hazine haritası', `${S.mapP || 0} / 4 parça`], ['Kazma dayanıklılığı', `%${Math.round(k3pDur())}`]];
  rows.forEach(([a, b], i) => { text(a, x + 30, y + 30 + i * 32, '15px system-ui, sans-serif', '#b0bec5'); text(String(b), x + 300, y + 30 + i * 32, 'bold 15px system-ui, sans-serif', '#fff'); });
}
function k3pMarketPage(x, y) {
  k3pMarket(); text(K3P.star ? `⭐ Günün cevheri: ${K3P.star} (2 kat fiyat)` : 'Borsa', x + 30, y + 22, 'bold 15px system-ui, sans-serif', '#ffe082');
  (K3P.mk || []).forEach((m, i) => { const cx = x + 30 + (i % 3) * 200, cy = y + 52 + Math.floor(i / 3) * 26, up = m.v >= m.base; text(fitText(`${m.name}: ${m.v} TL ${up ? '▲' : '▼'}`, '13px system-ui, sans-serif', 190), cx, cy, '13px system-ui, sans-serif', up ? '#a5d6a7' : '#ef9a9a'); });
  text('Fiyatlar her gün değişir. Altın ve elmas fiyatı: telefondaki borsada.', x + 30, y + 330, '12px system-ui, sans-serif', '#90a4ae');
}
