// =====================================================================================
// YERALTI 2 — 300 FİKİR: 5. PAKET (2. KISIM) — GÖREVLER VE HİKÂYE, MİNİ OYUNLAR
// 181 hikâye (8 bölüm) · 182 kayıp madenci · 183 kuyu tamiri · 184 müzeye 10 fosil · 185 tren tüneli · 186 sıkışmış kedi
// 187 doğum günü hediyesi · 188 bayram süsü · 189 köprü · 190 zamana karşı · 191 derinlik · 192 turist rehberliği · 193 fotoğraf görevi
// 194 haftalık zincir · 195 günlük 3 görev · 196 görev kitabı · 197 özel kask ve tulum ödülü · 198 gizemli mektuplar · 199 festival · 200 büyük final
// 241 kazı yarışı · 242 kristal yarışı · 243 saklambaç · 244 hedef tahtası · 245 maden bowlingi · 246 yeraltı futbolu · 247 müzik mağarası
// 248 fotoğraf yarışması · 249 en güzel üs · 250 labirent koşusu · 251 sal yarışı · 252 kaydırak yarışı · 253 bilgi yarışması
// 254 hazine avı haftası · 255 bayram şenliği · 256 maden festivali (hafta sonu) · 257 havai fişek · 258 gece mağara turu · 259 kar topu · 260 uçurtma
// =====================================================================================
const K3Q = { ready: false, npcs: [], fw: [], shots: [], picks: [], game: null, tourists: [] };
K3H.hud = K3H.hud || [];
function k3qS() { const S = game.k3; return S.q || (S.q = { acc: {}, done: [], rec: {}, ch: 0 }); }
function k3qDay() { return new Date().toISOString().slice(0, 10); }
function k3qWeek() { const n = new Date(); return `${n.getFullYear()}-${Math.floor((n - new Date(n.getFullYear(), 0, 1)) / 6048e5)}`; }
function k3qRec(k, v, low) { const R = k3qS().rec, old = R[k]; if (old === undefined || (low ? v < old : v > old)) { R[k] = v; return true; } return false; }

// ===== 181, 200) HİKÂYE: bölüm bölüm =====
const K3Q_CH = [
  ['⛏ İlk adımlar', '20 blok kaz', S => (S.stats || {}).blocks >= 20, () => null],
  ['🏠 Maden odası', '12 m derindeki maden odasını bul', S => !!(S.q && S.q.room), () => ({ x: K3.room.x, y: K3.room.y, z: K3.room.z })],
  ['🏘 Köy', 'Köye git, muhtarla tanış', S => !!(S.q && S.q.muhtar), () => ({ x: 75.5, y: K3_TOP, z: 13 })],
  ['⛑ Kayıp madenci', 'Terk edilmiş madende kaybolan Rıza Usta\'yı bul', S => !!(S.q && S.q.miner), () => ({ x: 79.5, y: K3_TOP - 33, z: 78.5 })],
  ['🗺 Kâşif', '6 gizemli yer keşfet', S => (S.found || []).length >= 6, () => null],
  ['🧩 Bilge', 'Bulmaca mağarasında 5 oda çöz', S => ((S.pz || {}).s || []).filter(Boolean).length >= 5, () => ({ x: 7, y: K3_TOP - 46, z: 91.5 })],
  ['🎉 Festival', 'Köy festivalini düzenle (görev panosu)', S => !!(S.q && S.q.festival), () => ({ x: 71.5, y: K3_TOP, z: 13.5 })],
  ['👑 Büyük final', 'En derindeki Efsane Salon\'a in, sandığı aç', () => K3.chests.some(c => c.kind === 'efsane' && c.open), () => ({ x: 19, y: 4, z: 20 })],
];
function k3qChapter() { const S = game.k3, Q = k3qS(); while (Q.ch < K3Q_CH.length && K3Q_CH[Q.ch][2](S)) { Q.ch++; if (Q.ch < K3Q_CH.length) { setTimeout(() => showMsg(`📖 Bölüm ${Q.ch + 1}: ${K3Q_CH[Q.ch][0]} — ${K3Q_CH[Q.ch][1]}`), 1500); earn(50); try { gainXp(30); } catch (e) { /* XP yok */ } } else setTimeout(() => { showMsg('👑 YERALTI 2 HİKÂYESİNİ BİTİRDİN! Sen artık efsane bir madencisin. Teşekkürler! 🎉'); k3qFireworks(K3.P.x, K3.P.y + 12, K3.P.z, 8); }, 1200); } return Q.ch; }

// ===== MENÜ: oyun eşyaları =====
[
  { id: 'hedef', ad: 'Hedef tahtası (F: taş at)', ic: '🎯', tl: 25, tab: 'bilim', obj: true, h: 2 },
  { id: 'bowling', ad: 'Maden bowlingi', ic: '🎳', tl: 60, tab: 'bilim', obj: true },
  { id: 'kale', ad: 'Futbol kalesi + top', ic: '⚽', tl: 50, tab: 'bilim', obj: true, h: 2 },
  { id: 'ucurtma', ad: 'Uçurtma', ic: '🪁', tl: 20, tab: 'bilim', buy: 1, equip: 1, info: 'Yüzeyde rüzgârla uçar!' },
].forEach(k3pItem);

// ===== DÜNYA: müzik mağarasında kristal ksilofon, köydeki panolar =====
function k3qInit(G) {
  K3Q.ready = true; const S = G.scene, TOP = K3_TOP, M = (c, o) => new THREE.MeshStandardMaterial(Object.assign({ color: c, roughness: 0.7 }, o || {}));
  const board = (x, z, title, col) => { const g = new THREE.Group(); for (const s of [-0.9, 0.9]) { const p = new THREE.Mesh(new THREE.BoxGeometry(0.12, 2.2, 0.12), M('#5d4037')); p.position.set(s, 1.1, 0); g.add(p); } const b = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 1.2), new THREE.MeshStandardMaterial({ map: k3SignTex([title, 'E: aç'], col, '#ffffff'), side: THREE.DoubleSide })); b.position.y = 1.5; g.add(b); g.position.set(x, TOP, z); S.add(g); return { x, z, y: TOP }; };
  K3Q.qBoard = board(71.5, 12.6, '📜 GÖREVLER', '#4e342e'); K3Q.eBoard = board(80.5, 27.2, '🎪 ETKİNLİK', '#1565c0');
  // 247) yankı mağarasında kristal ksilofon
  if (typeof K3P !== 'undefined' && K3P.echo) { const c = K3P.echo.c, cols = ['#e53935', '#fb8c00', '#fdd835', '#43a047', '#00acc1', '#1e88e5', '#8e24aa', '#ec407a']; K3Q.xylo = cols.map((col, k) => { let y = c[1]; while (y > c[1] - 6 && !k3Solid(c[0] - 3 + k, y - 1, c[2] + 4)) y--; const h = 0.6 + k * 0.15, m = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, h, 6), M(col, { emissive: col, emissiveIntensity: 0.6, roughness: 0.2 })); m.position.set(c[0] - 2.5 + k, y + h / 2, c[2] + 4.5); S.add(m); return { m, x: c[0] - 2.5 + k, z: c[2] + 4.5, y, f: [262, 294, 330, 349, 392, 440, 494, 523][k] }; }); }
  K3Q.fwGeo = new THREE.SphereGeometry(0.12, 4, 3);
}
function k3qNPC(col, x, y, z, hat) { const g = k3pAvatar(); g.traverse(m => { if (m.isMesh && m.material.color && m.material.color.getHexString() === 'ef6c00') { m.material = m.material.clone(); m.material.color.set(col); } if (!hat && m.isMesh && m.material.color && m.material.color.getHexString() === 'fdd835') m.visible = false; }); g.position.set(x, y, z); K3.scene.add(g); return g; }

// ===== GÖREV PANOSU (183-199) =====
const K3Q_QUESTS = [
  { id: 'kuyu', ad: '🛢 Köyün kuyusunu tamir et', txt: '3 Demir + 2 Odun ile kuyuya E', tl: 60, check: () => !!k3qS().well },
  { id: 'fosil', ad: '🦴 Müze için 10 fosil', txt: 'Çantanda 10 Fosil olsun, teslim et', tl: 150, need: { fosil: 10 } },
  { id: 'tunel', ad: '🚂 Tren hattı için tünel', txt: 'Görevi aldıktan sonra yeraltında 40 blok kaz', tl: 70, count: 'dig', n: 40 },
  { id: 'kedi', ad: '🐱 Sıkışmış kediyi kurtar', txt: 'Madende kaybolan yavru kediyi bul (YER ARA)', tl: 40, check: () => !!game.k3.lostDone },
  { id: 'hediye', ad: '🎂 Doğum günü hediyesi', txt: 'Muhtarın torununa 2 Ametist (kristal) getir', tl: 50, need: { amethyst: 2 } },
  { id: 'bayram', ad: '🎊 Bayram için meydanı süsle', txt: 'Köye 5 süs kur (neon, lamba direği, fosforlu ok)', tl: 80, check: () => (game.k3.objs || []).filter(o => ['neon', 'direk', 'fosfor'].includes(o.k) && o.x >= 56 && o.x <= 92 && o.z <= 34 && o.y >= K3_TOP - 1).length >= 5 },
  { id: 'kopru', ad: '🌉 Köprü inşa et', txt: 'Derenin üstüne 4 Köprü tahtası koy (B → Ulaşım)', tl: 90, check: () => (game.k3.placed || []).filter(([i, t]) => { if (t !== B_PARKE) return false; const x = i % K3_SX, r = Math.floor(i / K3_SX), z = r % K3_SZ, y = Math.floor(r / K3_SZ); return y >= K3_TOP - 1 && y <= K3_TOP && z >= 65 && z <= 68 && x >= 32; }).length >= 4 },
  { id: 'hizli', ad: '⏱ Zamana karşı', txt: '5 dakikada 100 blok kaz (alınca süre başlar)', tl: 120, count: 'dig', n: 100, time: 300 },
  { id: 'derin', ad: '⬇ Derinlik rekoru', txt: '60 metre derine in', tl: 80, check: () => (game.k3.best || 0) >= 60 },
  { id: 'rehber', ad: '🧭 Mağara rehberliği', txt: '3 turisti 3 farklı keşfedilmiş yere götür', tl: 100, count: 'tour', n: 3 },
  { id: 'foto', ad: '📸 Fotoğraf görevi', txt: 'Yeraltında 5 fotoğraf çek (F2)', tl: 50, count: 'photo', n: 5 },
  { id: 'festival', ad: '🎉 Kasaba festivali', txt: '3 Bal + 3 Elma + 3 Süt getir: festival başlasın!', tl: 100, need: { bal: 3, elma: 3, sut: 3 } },
];
function k3qQuestPanel() {
  const { x, y, w } = k3pBox('📜 GÖREV PANOSU', 470), Q = k3qS(), inv = game.inv;
  K3Q_QUESTS.forEach((q, k) => {
    const yy = y + 50 + k * 31, done = Q.done.includes(q.id), acc = Q.acc[q.id], prog = k3qProg(q), can = !done && k3qReady(q);
    text(`${done ? '✅' : acc || !q.count ? '🔸' : '⬜'} ${q.ad}`, x + 16, yy + 16, 'bold 13px system-ui, sans-serif', done ? '#a5d6a7' : '#fff');
    text(fitText(done ? 'tamamlandı' : `${q.txt}${prog ? ` (${prog})` : ''}`, '11px system-ui, sans-serif', w - 330), x + 230, yy + 16, '11px system-ui, sans-serif', '#d7ccc8');
    if (!done) uiButton(x + w - 104, yy, 92, 26, q.count && !acc ? 'Görevi al' : can ? `Teslim +${q.tl}` : '...', () => { if (q.count && !acc) { Q.acc[q.id] = { n: 0, t0: Date.now() }; if (q.id === 'rehber') k3qTourists(); showMsg(`📜 Görev alındı: ${q.ad}`); return; } if (!k3qReady(q)) { showMsg(q.txt); return; } k3qComplete(q); }, { bg: can ? '#2e7d32' : '#37474f', font: 'bold 11px system-ui, sans-serif' });
  });
  text(`Biten: ${Q.done.length}/${K3Q_QUESTS.length} · 5 görevde özel kask, 10 görevde altın tulum!`, x + 16, y + 456, '12px system-ui, sans-serif', '#ffcc80');
}
function k3qProg(q) { const a = k3qS().acc[q.id]; if (q.need) return Object.entries(q.need).map(([k, n]) => `${Math.min(n, game.inv[k] || 0)}/${n}`).join(' · '); if (q.count && a) return `${Math.min(q.n, a.n)}/${q.n}${q.time ? ` · ${Math.max(0, Math.ceil(q.time - (Date.now() - a.t0) / 1000))} sn` : ''}`; return ''; }
function k3qReady(q) { if (q.need) return Object.entries(q.need).every(([k, n]) => (game.inv[k] || 0) >= n); if (q.count) { const a = k3qS().acc[q.id]; return !!a && a.n >= q.n; } return q.check(); }
function k3qComplete(q) {
  const Q = k3qS(); if (Q.done.includes(q.id)) return; if (q.need) for (const [k, n] of Object.entries(q.need)) game.inv[k] -= n;
  Q.done.push(q.id); delete Q.acc[q.id]; earn(q.tl); try { gainXp(25); } catch (e) { /* XP yok */ } showMsg(`📜 Görev tamam: ${q.ad} (+${q.tl} TL)`); happySound();
  if (q.id === 'festival') { Q.festival = true; k3qFireworks(76, K3_TOP + 14, 18, 10); showMsg('🎉 KASABA FESTİVALİ BAŞLADI! Havai fişekler, müzik ve şenlik!'); k3qSong(); }
  if (Q.done.length === 5) setTimeout(() => showMsg('⛑ 5 görev bitti: ÖZEL KASK kazandın! (M → KİTAP → Karakter)'), 1500);
  if (Q.done.length === 10) setTimeout(() => showMsg('🥇 10 görev bitti: ALTIN TULUM kazandın! (M → KİTAP → Karakter)'), 1500);
}
// 183) kuyu: yasam.js bunu sorar
K3Q.wellBroken = () => !k3qS().well;
K3Q.wellMsg = () => { const inv = game.inv; if ((inv.iron || 0) >= 3 && (inv.odun || 0) >= 2) { inv.iron -= 3; inv.odun -= 2; k3qS().well = true; showMsg('🛢 Kuyuyu tamir ettin! Köylüler tekrar su çekebilir. (Görev panosundan ödülünü al)'); happySound(); } else showMsg('🛢 Kuyu bozuk: makarası kırık. Tamir için 3 Demir + 2 Odun lazım.'); };
// 192) turistler
function k3qTourists() { for (const t of K3Q.tourists) K3.scene.remove(t.m); K3Q.tourists = ['#7e57c2', '#26a69a', '#ec407a'].map((c, k) => ({ m: k3qNPC(c, K3.P.x + k, K3.P.y, K3.P.z + 1, false), x: K3.P.x + k, y: K3.P.y, z: K3.P.z + 1, seen: [] })); showMsg('🧭 3 turist seninle! Onları keşfettiğin 3 farklı yere götür.'); }

// ===== ETKİNLİK PANOSU (241-259) =====
const K3Q_THEMES = [['Şelale Mağarası', '💦'], ['Kristal Salonu', '💎'], ['Mantar Mağarası', '🍄'], ['Köy', '🏘'], ['Yeraltı Bahçesi', '🌷'], ['Buz Mağarası', '🧊']];
const K3Q_QUIZ = [['Türkiye dünyadaki bor rezervlerinin yaklaşık yüzde kaçına sahip?', ['%7', '%73', '%37'], 1], ['En sert doğal madde hangisi?', ['Altın', 'Elmas', 'Mermer'], 1], ['Tavandan aşağı sarkan mağara oluşumuna ne denir?', ['Sarkıt', 'Dikit', 'Sütun'], 0], ['Lületaşı hangi ilimizde çıkar?', ['Erzurum', 'Eskişehir', 'Antalya'], 1], ['Oltu taşı ne renktir?', ['Siyah', 'Beyaz', 'Mavi'], 0], ['Lavın çok hızlı soğumasıyla oluşan doğal cam?', ['Kuvars', 'Obsidyen', 'Kehribar'], 1], ['Derine indikçe sıcaklık ne olur?', ['Artar', 'Azalır', 'Değişmez'], 0], ['Kehribar aslında nedir?', ['Ağaç reçinesi', 'Deniz kabuğu', 'Meteor'], 0]];
function k3qEventPanel() {
  const { x, y, w } = k3pBox('🎪 ETKİNLİK PANOSU', 470), Q = k3qS(), R = Q.rec, day = k3qDay();
  let nf = 0; try { nf = nightFactor(); } catch (e) { /* gündüz */ } const night = nf > 0.5, theme = K3Q_THEMES[(new Date().getDate()) % K3Q_THEMES.length];
  const rows = [
    ['⛏ Kazı yarışı (60 sn)', `rekor ${R.dig || 0} blok`, () => k3qStart('dig', 60)],
    ['💎 Kristal toplama yarışı (90 sn)', `rekor ${R.cry || 0} kristal`, () => k3qStart('cry', 90)],
    ['🙈 Saklambaç (60 sn)', `bulduğun ${R.hide || 0}`, () => k3qStart('hide', 60)],
    ['❓ Taşlar bilgi yarışması', `en iyi ${R.quiz || 0}/5`, () => { K3Q.quiz = { k: 0, ok: 0, list: [...K3Q_QUIZ].sort(() => Math.random() - 0.5).slice(0, 5) }; K3B.panel = k3qQuizPanel; }],
    [`📸 Fotoğraf yarışması: ${theme[1]} ${theme[0]}`, Q.photoDay === day ? '✅ bugün kazandın' : 'oraya git, F2', () => showMsg(`📸 Bugünün konusu: ${theme[1]} ${theme[0]}. Oraya gidip F2 ile fotoğraf çek!`)],
    ['🏠 En güzel üs yarışması', Q.baseDay === day ? '✅ bugün katıldın' : `puanın ${k3qBaseScore()}`, () => k3qBaseContest()],
    ['🌀 Labirent koşusu', R.maze ? `rekor ${R.maze.toFixed(1)} sn` : 'rekor yok', () => k3qMazeRun()],
    ['🛶 Sal / 🎢 kaydırak / 🛒 vagon rekorları', `${R.raft ? R.raft.toFixed(1) + ' sn' : '—'} / ${R.slide ? R.slide.toFixed(1) + ' m' : '—'} / ${game.k3.cartBest ? game.k3.cartBest.toFixed(1) + ' sn' : '—'}`, () => showMsg('🛶 Sal yarışı: yeraltı nehrinin başından sona · 🎢 Kaydırak: en uzun kayış · 🛒 Vagon: raylarda tur')],
    ['🎉 Bayram şenliği (maden odasında)', Q.partyDay === day ? '✅ bugün kutlandı' : 'günde bir', () => k3qParty()],
    [night ? '🎆 Havai fişek gösterisi' : '🎆 Havai fişek (gece olunca)', night ? 'başlat' : 'gece', () => { if (!night) { showMsg('🎆 Havai fişek gece daha güzel! Gece olunca gel.'); return; } K3B.menu = false; for (let k = 0; k < 8; k++) setTimeout(() => k3qFireworks(60 + Math.random() * 30, K3_TOP + 18 + Math.random() * 10, 10 + Math.random() * 25, 1), k * 1300); }],
    [night ? '🔦 Gece mağara turu' : '🔦 Gece mağara turu (gece)', Q.tourDay === day ? '✅ yapıldı' : '3 yer', () => { if (!night) { showMsg('🔦 Gece turu gece başlar.'); return; } k3qNightTour(); }],
    ['💰 Hazine avı haftası', `bu hafta ${(Q.hunt && Q.hunt.w === k3qWeek() ? Q.hunt.got.length : 0)}/3 kese`, () => k3qHuntInfo()],
  ];
  rows.forEach(([a, b, fn], k) => { const yy = y + 48 + k * 33; uiButton(x + 14, yy, w - 28, 29, '', () => fn(), { bg: '#263238', border: '#4fc3f7' }); text(a, x + 26, yy + 19, 'bold 13px system-ui, sans-serif', '#fff'); text(b, x + w - 26, yy + 19, '12px system-ui, sans-serif', '#80deea', 'right'); });
  if (k3qFest()) text('🎉 Hafta sonu MADEN FESTİVALİ: tüm satışlar +%20!', x + 14, y + 456, 'bold 12px system-ui, sans-serif', '#ffd54f');
}
function k3qQuizPanel() {
  const { x, y, w } = k3pBox('❓ TAŞLAR BİLGİ YARIŞMASI', 320), Z = K3Q.quiz; if (!Z) return;
  if (Z.k >= Z.list.length) { text(`Bitti! ${Z.ok}/5 doğru · ödül +${Z.ok * 10} TL`, x + 20, y + 90, 'bold 16px system-ui, sans-serif', '#ffe082'); if (!Z.paid) { Z.paid = true; earn(Z.ok * 10); k3qRec('quiz', Z.ok); if (Z.ok === 5) happySound(); } uiButton(x + 20, y + 120, 160, 36, '◀ Panoya dön', () => { K3B.panel = k3qEventPanel; }, { bg: '#455a64', font: 'bold 13px system-ui, sans-serif' }); return; }
  const q = Z.list[Z.k]; text(`Soru ${Z.k + 1}/5`, x + 20, y + 60, 'bold 13px system-ui, sans-serif', '#80deea'); text(fitText(q[0], 'bold 15px system-ui, sans-serif', w - 40), x + 20, y + 88, 'bold 15px system-ui, sans-serif', '#fff');
  q[1].forEach((o, k) => uiButton(x + 20, y + 110 + k * 50, w - 40, 42, o, () => { if (k === q[2]) { Z.ok++; beep(880, 0.1, 'sine', 0.04); } else { beep(200, 0.15, 'triangle', 0.04); showMsg(`Doğru cevap: ${q[1][q[2]]}`); } Z.k++; }, { bg: '#4e342e', font: 'bold 14px system-ui, sans-serif' }));
}
function k3qBaseScore() { const ob = (game.k3.objs || []).filter(o => o.b); return Math.round((typeof k3bScore === 'function' ? k3bScore() : 0) + new Set(ob.map(o => o.k)).size * 2); }
function k3qBaseContest() { const Q = k3qS(), day = k3qDay(); if (Q.baseDay === day) { showMsg('🏠 Bugün zaten katıldın. Yarın yine gel!'); return; } Q.baseDay = day; const s = k3qBaseScore(); if (s >= 40) { earn(120); showMsg(`🏆 Jüri bayıldı! Üs puanın ${s}: BİRİNCİSİN (+120 TL)`); happySound(); } else if (s >= 20) { earn(40); showMsg(`🥈 Üs puanın ${s}: ikincisin (+40 TL). Daha çeşitli yapılar kur!`); } else showMsg(`🏠 Üs puanın ${s}. B menüsünden mobilya ve süs ekle, tekrar katıl!`); }
function k3qFest() { const d = new Date().getDay(); return d === 0 || d === 6; }
function k3qStart(kind, sec) {
  K3B.menu = false; const P = K3.P; K3Q.game = { kind, t: sec, n: 0, b0: (game.k3.stats || {}).blocks || 0 };
  if (kind === 'cry') { K3Q.picks.forEach(p => K3.scene.remove(p.m)); K3Q.picks = []; for (let i = 0; i < 300 && K3Q.picks.length < 10; i++) { const x = Math.floor(P.x + (Math.random() - 0.5) * 30), z = Math.floor(P.z + (Math.random() - 0.5) * 30), y = typeof k3yStand === 'function' ? k3yStand(x + 0.5, P.y, z + 0.5) : null; if (y === null || x < 2 || z < 2 || x > K3_SX - 3 || z > K3_SZ - 3) continue; const m = new THREE.Mesh(new THREE.OctahedronGeometry(0.25), new THREE.MeshStandardMaterial({ color: '#ea80fc', emissive: '#aa00ff', emissiveIntensity: 1.2 })); m.position.set(x + 0.5, y + 0.5, z + 0.5); K3.scene.add(m); K3Q.picks.push({ m, x: x + 0.5, y, z: z + 0.5 }); } }
  if (kind === 'hide') { let spot = null; for (let i = 0; i < 400 && !spot; i++) { const a = Math.random() * 6.28, d = 8 + Math.random() * 16, x = P.x + Math.cos(a) * d, z = P.z + Math.sin(a) * d; if (x < 2 || z < 2 || x > K3_SX - 3 || z > K3_SZ - 3) continue; const y = typeof k3yStand === 'function' ? k3yStand(x, P.y, z) : null; if (y !== null) spot = { x, y, z }; } if (!spot) { showMsg('Burada saklanacak yer yok, başka yerde dene.'); K3Q.game = null; return; } K3Q.hider = { ...spot, m: k3qNPC('#ab47bc', spot.x, spot.y, spot.z, false) }; K3Q.hider.m.scale.setScalar(0.7); }
  showMsg({ dig: '⛏ KAZI YARIŞI BAŞLADI! 60 saniyede kazabildiğin kadar kaz!', cry: '💎 KRİSTAL YARIŞI! Etrafta parlayan 10 kristali topla (üstünden geç).', hide: '🙈 SAKLAMBAÇ! Köyün çocuğu saklandı: "sıcak / soğuk" ipuçlarını izle, bulunca E!' }[kind]); beep(660, 0.3, 'square', 0.04, 200);
}
function k3qEnd() {
  const G2 = K3Q.game; K3Q.game = null; if (!G2) return;
  if (G2.kind === 'dig') { const rec = k3qRec('dig', G2.n); earn(G2.n); showMsg(`⏱ Süre bitti! ${G2.n} blok kazdın (+${G2.n} TL)${rec ? ' — YENİ REKOR!' : ''}`); }
  if (G2.kind === 'cry') { K3Q.picks.forEach(p => K3.scene.remove(p.m)); K3Q.picks = []; const rec = k3qRec('cry', G2.n); earn(G2.n * 5); showMsg(`💎 ${G2.n} kristal topladın (+${G2.n * 5} TL)${rec ? ' — REKOR!' : ''}`); }
  if (G2.kind === 'hide') { if (K3Q.hider) { K3.scene.remove(K3Q.hider.m); K3Q.hider = null; } showMsg(G2.found ? '🙈 Buldun! Çocuk kıkırdadı: "Bir daha oynayalım!" (+20 TL)' : '🙈 Süre bitti, çocuk saklandığı yerden çıkıp güldü: "Bulamadın!"'); if (G2.found) { earn(20); k3qS().rec.hide = (k3qS().rec.hide || 0) + 1; } }
  if (G2.kind === 'maze') { const t = G2.el; if (G2.found) { const rec = k3qRec('maze', t, true); showMsg(`🌀 Labirent koşusu: ${t.toFixed(1)} sn${rec ? ' — YENİ REKOR!' : ''}`); earn(25); } else showMsg('🌀 Süre doldu, labirentten çıkardık.'); if (G2.back) Object.assign(K3.P, G2.back); }
  happySound();
}
function k3qMazeRun() { const pz = k3sPZ(), R = k3sRoom(5); if (!pz.s[4]) { showMsg('🌀 Labirent koşusu için önce bulmaca mağarasının 5. odasını çöz.'); return; } const P = K3.P; K3B.menu = false; K3Q.game = { kind: 'maze', t: 90, el: 0, back: { x: P.x, y: P.y, z: P.z } }; Object.assign(P, { x: R.x0 + 0.5, y: K3S_Y, z: 88.5, vy: 0, yaw: -Math.PI / 2 }); showMsg('🌀 LABİRENT KOŞUSU! Kırık heykelin kaidesine koş!'); }
function k3qParty() { const Q = k3qS(), day = k3qDay(); if (Q.partyDay === day) { showMsg('🎉 Bugün şenlik yapıldı, yarın yine!'); return; } Q.partyDay = day; K3B.menu = false; game.inv.candy = (game.inv.candy || 0) + 3; k3qBunting(); k3qSong(); showMsg('🎉 Maden odasında BAYRAM ŞENLİĞİ! Bayraklar asıldı, şarkılar söylendi: +3 Şeker'); happySound(); }
function k3qBunting() { if (K3Q.bunting) return; const R = K3.room, g = new THREE.Group(), cols = ['#e53935', '#fdd835', '#43a047', '#1e88e5', '#ffffff']; for (let k = 0; k < 14; k++) { const f = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.25, 3), new THREE.MeshStandardMaterial({ color: cols[k % 5], emissive: cols[k % 5], emissiveIntensity: 0.3 })); f.rotation.x = Math.PI; f.position.set(R.x - 2.2 + k * 0.38, R.y + 2.5 - Math.sin(k / 13 * Math.PI) * 0.3, R.z); g.add(f); } K3.scene.add(g); K3Q.bunting = g; }
function k3qSong() { [523, 587, 659, 523, 659, 784, 659, 587, 523].forEach((f, i) => setTimeout(() => beep(f, 0.16, 'triangle', 0.035), i * 180)); }
function k3qNightTour() { const Q = k3qS(), list = (typeof K3E2 !== 'undefined' ? K3E2.places : []).filter(p => (game.k3.found || []).includes(p.name) && !p.secret); if (list.length < 3) { showMsg('🔦 Gece turu için en az 3 yer keşfetmiş ol.'); return; } K3B.menu = false; K3Q.tour = { list: list.slice(0, 3), k: 0 }; const p = list[0]; K3.dest = { name: `🔦 Tur: ${p.name}`, x: p.dest.x, y: p.dest.y, z: p.dest.z }; showMsg(`🔦 GECE TURU başladı! Önce: ${p.name} (mavi ok)`); Q.tourStart = true; }
function k3qHunt() { const Q = k3qS(), w = k3qWeek(); if (!Q.hunt || Q.hunt.w !== w) Q.hunt = { w, got: [] }; if (!K3Q.hunt || K3Q.hunt.w !== w) { K3Q.hunt && K3Q.hunt.list.forEach(h => h.m && K3.scene.remove(h.m)); let h = 0; for (const ch of w) h = (h * 31 + ch.charCodeAt(0)) % 99991; const R = () => ((h = (h * 9301 + 49297) % 233280) / 233280), list = []; for (let i = 0; i < 400 && list.length < 3; i++) { const x = 3 + Math.floor(R() * (K3_SX - 6)), z = 3 + Math.floor(R() * (K3_SZ - 6)), y = K3_TOP - 8 - Math.floor(R() * 40); if (k3Get(x, y, z) === B_HAVA && k3Get(x, y + 1, z) === B_HAVA && k3Solid(x, y - 1, z)) list.push({ x: x + 0.5, y, z: z + 0.5, i: list.length }); } K3Q.hunt = { w, list }; for (const it of list) { if (Q.hunt.got.includes(it.i)) continue; const m = new THREE.Group(); m.add(new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: '#c9a227', metalness: 0.6, roughness: 0.3, emissive: '#5a3c00', emissiveIntensity: 0.5 }))); m.position.set(it.x, it.y + 0.25, it.z); K3.scene.add(m); it.m = m; } } }
function k3qHuntInfo() { k3qHunt(); const Q = k3qS(), left = K3Q.hunt.list.filter(h => !Q.hunt.got.includes(h.i)); if (!left.length) { showMsg('💰 Bu haftanın 3 hazine kesesini de buldun! Gelecek hafta yenileri saklanacak.'); return; } const P = K3.P, h = left.sort((a, b) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(b.x - P.x, b.z - P.z))[0]; showMsg(`💰 Hazine avı: en yakın kese ${Math.round(K3_TOP - h.y)} m derinde, ${h.x < K3_SX / 2 ? 'batıda' : 'doğuda'}, ${h.z < K3_SZ / 2 ? 'kuzeyde' : 'güneyde'}. (${3 - left.length}/3 bulundu)`); }
// 257) havai fişek
function k3qFireworks(x, y, z, n) { for (let k = 0; k < (n || 1); k++) setTimeout(() => { const col = ['#ff1744', '#ffea00', '#00e676', '#2979ff', '#d500f9', '#ff9100'][Math.floor(Math.random() * 6)], N = 70, pos = new Float32Array(N * 3), vel = []; const cx = x + (Math.random() - 0.5) * 10, cy = y + Math.random() * 6, cz = z + (Math.random() - 0.5) * 10; for (let i = 0; i < N; i++) { pos[i * 3] = cx; pos[i * 3 + 1] = cy; pos[i * 3 + 2] = cz; const a = Math.random() * 6.28, b = Math.acos(Math.random() * 2 - 1), s = 5 + Math.random() * 3; vel.push([Math.sin(b) * Math.cos(a) * s, Math.cos(b) * s, Math.sin(b) * Math.sin(a) * s]); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const pts = new THREE.Points(g, new THREE.PointsMaterial({ color: col, size: 0.35, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, fog: false })); K3.scene.add(pts); K3Q.fw.push({ pts, vel, t: 0 }); beep(120 + Math.random() * 60, 0.4, 'sawtooth', 0.02, -60); }, k * 700); }

// ===== E: panolar, ksilofon, saklambaç, madenci, nesneler =====
if (typeof k3xUse === 'function') {
  const old = k3xUse;
  k3xUse = function (slot, ray, ob) {
    const P = K3.P; if (typeof K3X !== 'undefined' && K3X.mount) return old(slot, ray, ob);
    const near = (o, r) => o && Math.hypot(o.x - P.x, o.z - P.z) < r && Math.abs((o.y === undefined ? K3_TOP : o.y) - P.y) < 2.5;
    if (!ob && near(K3Q.qBoard, 2)) { k3pPanel(k3qQuestPanel); return true; }
    if (!ob && near(K3Q.eBoard, 2)) { k3pPanel(k3qEventPanel); return true; }
    if (!ob && K3Q.miner && near(K3Q.miner, 2)) { const Q = k3qS(); Q.miner = true; K3.scene.remove(K3Q.miner.m); K3Q.miner = null; earn(100); showMsg('⛑ Rıza Usta: "Çok şükür buldun beni evladım! Feneri sönmüştü, yolu kaybettim." (+100 TL) Köye döndü.'); happySound(); k3qMinerHome(); return true; }
    if (!ob && K3Q.hider && near(K3Q.hider, 1.8) && K3Q.game && K3Q.game.kind === 'hide') { K3Q.game.found = true; k3qEnd(); return true; }
    if (!ob && K3Q.xylo) { const b = K3Q.xylo.filter(q => near(q, 1.5)).sort((a, c) => Math.hypot(a.x - P.x, a.z - P.z) - Math.hypot(c.x - P.x, c.z - P.z))[0]; if (b) { beep(b.f, 0.5, 'sine', 0.05); setTimeout(() => beep(b.f, 0.4, 'sine', 0.02), 380); b.m.scale.y = 1.2; setTimeout(() => { b.m.scale.y = 1; }, 150); const mel = K3Q.mel || (K3Q.mel = []); mel.push(K3Q.xylo.indexOf(b)); if (mel.length > 5) mel.shift(); if (mel.join() === '0,1,2,3,4') { K3Q.mel = []; showMsg('🎶 Do-re-mi-fa-sol! Müzik mağarasında harika bir melodi çaldın!'); happySound(); } return true; } }
    return old(slot, ray, ob);
  };
}
function k3qMinerHome() { if (K3Q.minerHome) return; K3Q.minerHome = k3qNPC('#ef6c00', 68.5, K3_TOP, 23.5, true); }
// 244) hedef tahtası: F ile taş at · 259) kar topu
if (typeof k3xAttack === 'function') {
  const old = k3xAttack;
  k3xAttack = function (tool, ray) {
    const P = K3.P; if (typeof K3X !== 'undefined' && K3X.mount) return old(tool, ray);
    const r = old(tool, ray); if (r) return r;
    if (!pressed.has('KeyF')) return false; // taş / kar topu sadece F ile
    const [dx, dy, dz] = ray.dir;
    const tgt = (game.k3.objs || []).filter(o => o.k === 'hedef').map(o => { const cx = o.x + 0.5, cy = o.y + 1.3, cz = o.z + 0.5, vx = cx - P.x, vy = cy - (P.y + K3_EYE), vz = cz - P.z, d = Math.hypot(vx, vy, vz); return { o, d, ang: Math.acos(Math.max(-1, Math.min(1, (vx * dx + vy * dy + vz * dz) / d))) }; }).filter(t => t.d < 18 && t.ang < 0.3).sort((a, b) => a.ang - b.ang)[0];
    let wintry = false; try { wintry = season().id === 'winter'; } catch (e) { /* yok */ }
    if (tgt || (wintry && K3_TOP - P.y < 2)) { k3qThrow(tgt ? 'stone' : 'snow', ray, tgt); return true; }
    return false;
  };
}
function k3qThrow(kind, ray, tgt) {
  const P = K3.P, [dx, dy, dz] = ray.dir, sp = 16, m = new THREE.Mesh(new THREE.SphereGeometry(kind === 'snow' ? 0.13 : 0.1, 8, 6), new THREE.MeshStandardMaterial({ color: kind === 'snow' ? '#ffffff' : '#9e9e9e' }));
  m.position.set(P.x + dx * 0.6, P.y + K3_EYE - 0.15, P.z + dz * 0.6); K3.scene.add(m); K3Q.shots.push({ m, kind, vx: dx * sp, vy: dy * sp + 2.5, vz: dz * sp, t: 2.5, tgt });
  if (tgt) { const pts = tgt.ang < 0.04 ? 10 : tgt.ang < 0.1 ? 5 : 1; K3Q.pending = { pts, at: tgt.d / sp }; } beep(500, 0.06, 'triangle', 0.03, -200);
}
// 245) bowling, 246) futbol: modeller ve kullanma
Object.assign(K3B.models, {
  hedef: (o, g) => { const M = k3yM; g.add(k3yB(0.1, 1.2, 0.1, M('#6d4c41'), 0, 0.6, 0)); [['#ffffff', 0.6], ['#e53935', 0.45], ['#ffffff', 0.3], ['#e53935', 0.15]].forEach(([c, r], k) => { const d = new THREE.Mesh(new THREE.CircleGeometry(r, 24), M(c, { side: THREE.DoubleSide })); d.position.set(0, 1.3, 0.06 + k * 0.005); g.add(d); }); g.rotation.y = o.a || 0; return g; },
  bowling: (o, g) => { g.add(k3yB(1.2, 0.04, 8, k3yM('#d7b98a', { roughness: 0.3 }), 0, 0.02, -4)); const pins = []; let k = 0; for (let row = 0; row < 4; row++) for (let c = 0; c <= row; c++) { const p = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.08, 0.4, 8), k3yM('#ffffff')); p.position.set((c - row / 2) * 0.26, 0.22, -6.8 - row * 0.23); g.add(p); pins.push(p); k++; } g.userData.pins = pins; g.rotation.y = o.a || 0; return g; },
  kale: (o, g) => { const M = k3yM('#ffffff'); g.add(k3yB(0.1, 1.6, 0.1, M, -1.5, 0.8, 0), k3yB(0.1, 1.6, 0.1, M, 1.5, 0.8, 0), k3yB(3.1, 0.1, 0.1, M, 0, 1.6, 0)); const net = new THREE.Mesh(new THREE.PlaneGeometry(3, 1.6, 8, 4), new THREE.MeshBasicMaterial({ color: '#ffffff', wireframe: true, transparent: true, opacity: 0.5 })); net.position.set(0, 0.8, 0.6); g.add(net); g.rotation.y = o.a || 0; return g; },
});
Object.assign(K3B.acts, {
  hedef: () => showMsg('🎯 Hedefe bak ve F ile taş at! Ortası 10 puan.'),
  bowling: o => { const m = K3.objMesh.get(o); if (!m || K3Q.bowl) return; const a = o.a || 0, P = K3.P, lx = Math.cos(a) * (P.x - o.x - 0.5) - Math.sin(a) * (P.z - o.z - 0.5), aim = (-Math.sin(P.yaw - a)); const off = lx + aim * 6.8; let down = 0; m.userData.pins.forEach(p => { if (Math.abs(p.position.x - off) < 0.32 || (Math.abs(p.position.x - off) < 0.55 && Math.random() < 0.5)) { p.userData.fall = 1; down++; } }); const ball = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 8), k3yM('#1a237e', { metalness: 0.4 })); ball.position.set(lx, 0.15, -0.5); m.add(ball); K3Q.bowl = { o, m, ball, off, t: 0, down }; beep(100, 1.2, 'triangle', 0.03); },
  kale: o => { K3Q.ballOwner = o; k3qBallReset(o); showMsg('⚽ Top ortada! Üstüne yürüyerek vur, kaleye sok!'); },
});
K3B.onPlace.kale = o => { setTimeout(() => { K3Q.ballOwner = o; k3qBallReset(o); }, 0); };
function k3qBallReset(o) { if (!K3Q.ball) { K3Q.ball = { m: new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: '#fafafa', flatShading: true })), vx: 0, vz: 0, vy: 0 }; K3.scene.add(K3Q.ball.m); } const a = o.a || 0, B2 = K3Q.ball; B2.x = o.x + 0.5 - Math.sin(a) * -6; B2.z = o.z + 0.5 - Math.cos(a) * -6; B2.y = o.y + 0.22; B2.vx = B2.vz = B2.vy = 0; }

// ===== SAYAÇLAR: kazı, sandık, satış, fotoğraf (195, 194, 185, 190, 193, 198, 241, 256) =====
if (typeof k3Break === 'function') { const old = k3Break; k3Break = function (ray) { const i = k3Idx(ray.x, ray.y, ray.z); old(ray); if (K3.V[i] !== B_HAVA) return; k3qCount('dig'); }; }
function k3qCount(kind) {
  const Q = k3qS(), d = k3qDay(), w = k3qWeek(), P = K3.P;
  if (!Q.daily || Q.daily.d !== d) Q.daily = { d, dig: 0, chest: 0, sell: 0, paid: [] }; if (!Q.weekly || Q.weekly.w !== w) Q.weekly = { w, dig: 0, chest: 0, sell: 0, paid: false };
  Q.daily[kind] = (Q.daily[kind] || 0) + 1; Q.weekly[kind] = (Q.weekly[kind] || 0) + 1;
  for (const id in Q.acc) { const q = K3Q_QUESTS.find(z => z.id === id); if (q && q.count === kind && (kind !== 'dig' || K3_TOP - P.y > 1.5 || id !== 'tunel')) Q.acc[id].n++; }
  if (K3Q.game && K3Q.game.kind === 'dig' && kind === 'dig') K3Q.game.n++;
  const D = Q.daily, goals = [['dig', 50, '⛏ 50 blok kaz'], ['chest', 1, '🎁 1 sandık aç'], ['sell', 1, '💰 1 kez sat']];
  for (const [k, n, l] of goals) if (D[k] >= n && !D.paid.includes(k)) { D.paid.push(k); earn(15); K3.float.push({ text: `📅 Günlük görev: ${l} (+15 TL)`, t: 2, col: '#ffe082' }); if (D.paid.length === 3) setTimeout(() => { earn(30); showMsg('📅 Günün 3 görevini bitirdin! +30 TL bonus'); happySound(); }, 800); }
  const W = Q.weekly; if (!W.paid && W.dig >= 300 && W.chest >= 5 && W.sell >= 3) { W.paid = true; earn(200); setTimeout(() => showMsg('🗓 Haftalık görev zinciri tamam: 300 blok, 5 sandık, 3 satış! +200 TL'), 600); happySound(); }
}
if (typeof k3OpenChest === 'function') { const old = k3OpenChest; k3OpenChest = function (c) { old(c); k3qCount('chest'); if (Math.random() < 0.2) { const far = K3.chests.filter(q => !q.open && q !== c).sort((a, b) => Math.hypot(b.x - c.x, b.z - c.z) - Math.hypot(a.x - c.x, a.z - c.z))[0]; if (far) { k3qS().letters = (k3qS().letters || 0) + 1; setTimeout(() => { showMsg(`📜 Sandıktan GİZEMLİ BİR MEKTUP çıktı: "${far.d} metre derinde, ${far.x < K3_SX / 2 ? 'batı' : 'doğu'} yakasında bir sandık seni bekliyor..." (mavi ok)`); K3.dest = { name: '📜 Mektuptaki sandık', x: far.x + 0.5, y: far.y, z: far.z + 0.5 }; }, 1800); } } }; }
if (typeof sellAll === 'function') { const old = sellAll; sellAll = function () { const n = typeof invCount === 'function' ? invCount() : 0, before = game.money; old(); if (n > 0 && game.money > before) { if (typeof K3 !== 'undefined' && K3.on) k3qCount('sell'); if (k3qFest()) { const b = Math.round((game.money - before) * 0.2); if (b > 0) { game.money += b; K3.float && K3.float.push({ text: `🎉 Festival bonusu +${b} TL`, t: 1.8, col: '#ffd54f' }); } } } }; }
if (typeof snapPhoto === 'function') { const old = snapPhoto; snapPhoto = function (title) { try { if (typeof K3 !== 'undefined' && K3.on && K3.P) { const P = K3.P; if (K3_TOP - P.y > 5) k3qCount('photo'); const Q = k3qS(), day = k3qDay(), theme = K3Q_THEMES[(new Date().getDate()) % K3Q_THEMES.length][0]; if (Q.photoDay !== day) { const pl = typeof K3E2 !== 'undefined' && K3E2.places.find(p => p.name === theme), inPl = pl ? (P.x >= pl.box[0] - 2 && P.x <= pl.box[3] + 2 && P.z >= pl.box[2] - 2 && P.z <= pl.box[5] + 2 && P.y >= pl.box[1] - 2 && P.y <= pl.box[4] + 3) : (theme === 'Köy' && P.x > 56 && P.z < 34 && K3_TOP - P.y < 2); if (inPl) { Q.photoDay = day; setTimeout(() => { earn(60); showMsg(`📸 Fotoğraf yarışmasını kazandın: "${theme}" konulu en güzel kare! +60 TL`); happySound(); }, 500); } } } } catch (e) { /* normal */ } return old(title); }; }
// 251) sal yarışı, 252) kaydırak yarışı
if (typeof k3xDismount === 'function') { const old = k3xDismount; k3xDismount = function () { const M = typeof K3X !== 'undefined' && K3X.mount; const raft = M && M.type === 'raft' && M.end ? M.t : 0, slide = M && M.type === 'slide' ? Math.hypot(K3.P.x - (M.sx || K3.P.x), K3.P.z - (M.sz || K3.P.z)) : 0; old(); if (raft > 3) { const r = k3qRec('raft', raft, true); setTimeout(() => showMsg(`🛶 Sal yarışı: ${raft.toFixed(1)} sn${r ? ' — YENİ REKOR!' : ''}`), 1500); } if (slide > 1) { const r = k3qRec('slide', slide); setTimeout(() => showMsg(`🎢 Kaydırak: ${slide.toFixed(1)} m kaydın${r ? ' — REKOR!' : ''}`), 300); } }; }

// ===== HER KARE =====
K3H.update.push(dt => {
  if (!K3Q.ready) return;
  const P = K3.P, S = game.k3, Q = k3qS(), L = K3P.lines;
  if (!Q.room && Math.hypot(P.x - K3.room.x, P.z - K3.room.z) < 4 && Math.abs(P.y - K3.room.y) < 2) Q.room = true;
  if (!Q.muhtar && Math.hypot(P.x - 75.5, P.z - 11.7) < 4 && K3_TOP - P.y < 2) Q.muhtar = true;
  K3Q.chT = (K3Q.chT || 0) - dt; if (K3Q.chT <= 0) { K3Q.chT = 1; k3qChapter(); for (const q of K3Q_QUESTS) if (q.time && Q.acc[q.id] && (Date.now() - Q.acc[q.id].t0) / 1000 > q.time && Q.acc[q.id].n < q.n) { delete Q.acc[q.id]; showMsg(`⏱ Süre doldu: ${q.ad}. Panodan tekrar alabilirsin.`); } }
  if (k3qFest() && K3_TOP - P.y < 2) L.push(['🎉 Maden festivali: satışlar +%20', '#ffd54f']);
  const ch = Q.ch < K3Q_CH.length ? K3Q_CH[Q.ch] : null; if (ch) L.push([`📖 ${Q.ch + 1}/8 ${ch[0]}: ${ch[1]}`, '#ffe0b2']);
  // 182) kayıp madenci (4. bölümde)
  if (Q.ch === 3 && !Q.miner && !K3Q.miner) K3Q.miner = { x: 79.5, y: K3_TOP - 33, z: 78.5, m: k3qNPC('#ef6c00', 79.5, K3_TOP - 33, 78.5, true) };
  if (K3Q.miner) K3Q.miner.m.rotation.y = Math.atan2(P.x - K3Q.miner.x, P.z - K3Q.miner.z) + Math.PI;
  if (Q.miner) k3qMinerHome();
  // mini oyun süresi
  const G2 = K3Q.game; if (G2) { G2.t -= dt; G2.el = (G2.el || 0) + dt; L.push([`⏱ ${{ dig: 'Kazı yarışı', cry: 'Kristal yarışı', hide: 'Saklambaç', maze: 'Labirent' }[G2.kind]} · ${Math.ceil(G2.t)} sn${G2.kind === 'dig' || G2.kind === 'cry' ? ` · ${G2.n}` : ''}`, '#ffd54f']);
    if (G2.kind === 'cry') for (const p of K3Q.picks) if (!p.got && Math.hypot(p.x - P.x, p.z - P.z) < 1.2 && Math.abs(p.y - P.y) < 2) { p.got = true; K3.scene.remove(p.m); G2.n++; beep(1200 + G2.n * 60, 0.08, 'sine', 0.04); if (G2.n >= 10) G2.t = 0; }
    if (G2.kind === 'hide' && K3Q.hider) { const d = Math.hypot(K3Q.hider.x - P.x, K3Q.hider.z - P.z); L.push([d < 4 ? '🔥 ÇOK SICAK!' : d < 9 ? '♨ Sıcak' : d < 16 ? '🌤 Ilık' : '❄ Soğuk', d < 9 ? '#ff8a65' : '#81d4fa']); }
    if (G2.kind === 'maze') { const R = k3sRoom(5); if (Math.hypot(P.x - R.x0 - 5.5, P.z - R.z0 - 4.5) < 1.4) { G2.found = true; G2.t = 0; } }
    if (G2.t <= 0) k3qEnd(); }
  // 192) turistler peşinden gelir, keşfedilen yerleri sayar
  if (K3Q.tourists.length) { K3Q.tourists.forEach((t, k) => { const a = P.yaw + Math.PI + (k - 1) * 0.6, tx = P.x + Math.sin(a) * 2.2, tz = P.z + Math.cos(a) * 2.2, dd = Math.hypot(tx - t.x, tz - t.z); if (dd > 16) { t.x = tx; t.z = tz; t.y = P.y; } else if (dd > 0.4) { t.x += (tx - t.x) * Math.min(1, dt * 2.5); t.z += (tz - t.z) * Math.min(1, dt * 2.5); const y = typeof k3yStand === 'function' ? k3yStand(t.x, t.y, t.z) : null; if (y !== null && Math.abs(y - t.y) < 2) t.y = y; else t.y = P.y; } t.m.position.set(t.x, t.y, t.z); t.m.rotation.y = Math.atan2(P.x - t.x, P.z - t.z) + Math.PI; });
    const a = Q.acc.rehber; if (a) { const pl = (K3E2.places || []).find(p => (S.found || []).includes(p.name) && P.x >= p.box[0] && P.x <= p.box[3] + 1 && P.z >= p.box[2] && P.z <= p.box[5] + 1 && P.y >= p.box[1] - 1 && P.y <= p.box[4] + 1); a.seen = a.seen || []; if (pl && !a.seen.includes(pl.name)) { a.seen.push(pl.name); a.n = a.seen.length; showMsg(`🧭 Turistler çok beğendi: "${pl.name}"! (${a.n}/3)`); if (a.n >= 3) { K3Q.tourists.forEach(t => K3.scene.remove(t.m)); K3Q.tourists = []; showMsg('🧭 Tur bitti! Turistler teşekkür etti. Panodan ödülünü al.'); } } } }
  // 258) gece turu ilerler
  const TR = K3Q.tour; if (TR) { const p = TR.list[TR.k]; if (Math.hypot(P.x - p.dest.x, P.z - p.dest.z) < 3 && Math.abs(P.y - p.dest.y) < 3) { TR.k++; if (TR.k >= TR.list.length) { K3Q.tour = null; Q.tourDay = k3qDay(); K3.dest = null; earn(60); showMsg('🔦 Gece turu bitti! Mağaralar gece bambaşka görünüyor. +60 TL'); happySound(); } else { const n = TR.list[TR.k]; K3.dest = { name: `🔦 Tur: ${n.name}`, x: n.dest.x, y: n.dest.y, z: n.dest.z }; showMsg(`🔦 Sıradaki durak: ${n.name}`); } } }
  // 254) hazine avı keseleri
  if (K3_TOP - P.y > 6) { k3qHunt(); for (const h of K3Q.hunt.list) if (h.m && Math.hypot(h.x - P.x, h.z - P.z) < 1.3 && Math.abs(h.y - P.y) < 2) { K3.scene.remove(h.m); h.m = null; Q.hunt.got.push(h.i); earn(50); showMsg(`💰 Hazine avı kesesi buldun! +50 TL (${Q.hunt.got.length}/3)`); happySound(); } }
  // 246) futbol topu
  const B2 = K3Q.ball; if (B2) { const d = Math.hypot(B2.x - P.x, B2.z - P.z); if (d < 0.7 && Math.abs(B2.y - P.y - 0.2) < 1.2) { const vx = (P.x - (K3Q.lpx || P.x)) / dt, vz = (P.z - (K3Q.lpz || P.z)) / dt, ax = (B2.x - P.x) / (d || 1), az = (B2.z - P.z) / (d || 1); B2.vx = ax * 4 + vx * 1.3; B2.vz = az * 4 + vz * 1.3; B2.vy = 2.5; beep(180, 0.05, 'square', 0.03); }
    B2.vy -= 14 * dt; const nx = B2.x + B2.vx * dt, nz = B2.z + B2.vz * dt, ny = B2.y + B2.vy * dt; if (k3Solid(Math.floor(nx), Math.floor(B2.y), Math.floor(B2.z))) B2.vx *= -0.6; else B2.x = nx; if (k3Solid(Math.floor(B2.x), Math.floor(B2.y), Math.floor(nz))) B2.vz *= -0.6; else B2.z = nz; if (k3Solid(Math.floor(B2.x), Math.floor(ny - 0.22), Math.floor(B2.z))) { B2.vy = Math.abs(B2.vy) > 2 ? -B2.vy * 0.4 : 0; B2.y = Math.floor(ny - 0.22) + 1.22; B2.vx *= Math.pow(0.4, dt); B2.vz *= Math.pow(0.4, dt); } else B2.y = ny;
    B2.m.position.set(B2.x, B2.y, B2.z); B2.m.rotation.x += B2.vz * dt * 3; B2.m.rotation.z -= B2.vx * dt * 3;
    const K = K3Q.ballOwner; if (K) { const a = K.a || 0, lx = Math.cos(a) * (B2.x - K.x - 0.5) - Math.sin(a) * (B2.z - K.z - 0.5), lz = Math.sin(a) * (B2.x - K.x - 0.5) + Math.cos(a) * (B2.z - K.z - 0.5); if (Math.abs(lx) < 1.4 && lz > 0 && lz < 0.9 && B2.y < K.y + 1.6) { Q.goals = (Q.goals || 0) + 1; showMsg(`⚽ GOOOOL! (${Q.goals}. gol)`); happySound(); k3qFireworks(K.x, K.y + 5, K.z, 1); k3qBallReset(K); } if (Math.hypot(B2.x - K.x, B2.z - K.z) > 30 || B2.y < 0) k3qBallReset(K); } }
  K3Q.lpx = P.x; K3Q.lpz = P.z;
  // 244) hedefe isabet
  if (K3Q.pending) { K3Q.pending.at -= dt; if (K3Q.pending.at <= 0) { const p = K3Q.pending.pts; K3Q.pending = null; Q.target = (Q.target || 0) + p; showMsg(`🎯 ${p === 10 ? 'TAM ORTADAN! 10 puan' : p + ' puan'} · toplam ${Q.target}`); beep(p === 10 ? 1200 : 700, 0.1, 'sine', 0.04); } }
  // 259) kar topu savaşı: kışın köyün çocukları
  let wintry = false; try { wintry = season().id === 'winter'; } catch (e) { /* yok */ }
  if (wintry && K3_TOP - P.y < 2 && !K3Q.kids) K3Q.kids = [[54, 30], [58, 34]].map(([x, z]) => ({ x: x + 0.5, z: z + 0.5, y: K3_TOP, m: k3qNPC('#29b6f6', x + 0.5, K3_TOP, z + 0.5, false), cd: 3 + Math.random() * 3 }));
  if (!wintry && K3Q.kids) { K3Q.kids.forEach(k => K3.scene.remove(k.m)); K3Q.kids = null; }
  if (K3Q.kids) for (const k of K3Q.kids) { k.m.scale.setScalar(0.75); k.m.rotation.y = Math.atan2(P.x - k.x, P.z - k.z) + Math.PI; k.cd -= dt; if (k.cd <= 0 && Math.hypot(P.x - k.x, P.z - k.z) < 14) { k.cd = 3 + Math.random() * 4; if (Math.random() < 0.5) { K3Q.splat = 0.6; beep(300, 0.08, 'triangle', 0.03); } } }
  // 260) uçurtma
});
// kar topu / taş uçuşu ve çocuklara isabet
K3H.render.push(G => {
  if (!K3Q.ready) k3qInit(G);
  const P = K3.P, dt = 1 / 60;
  for (const s of K3Q.shots) { s.vy -= 9.8 * dt; s.m.position.x += s.vx * dt; s.m.position.y += s.vy * dt; s.m.position.z += s.vz * dt; s.t -= dt; const p = s.m.position; if (s.kind === 'snow' && K3Q.kids) for (const k of K3Q.kids) if (Math.hypot(p.x - k.x, p.z - k.z) < 0.5 && p.y > k.y && p.y < k.y + 1.6) { s.t = 0; k3qS().snowHits = (k3qS().snowHits || 0) + 1; showMsg(`❄ İsabet! Çocuk kahkahalarla güldü (${k3qS().snowHits})`); for (let i = 0; i < 10; i++) K3.parts.push({ x: p.x, y: p.y, z: p.z, vx: (Math.random() - 0.5) * 3, vy: Math.random() * 2, vz: (Math.random() - 0.5) * 3, t: 0.6, col: '#ffffff' }); } if (k3Solid(Math.floor(p.x), Math.floor(p.y), Math.floor(p.z))) s.t = 0; }
  K3Q.shots = K3Q.shots.filter(s => { if (s.t <= 0) K3.scene.remove(s.m); return s.t > 0; });
  for (const f of K3Q.fw) { f.t += dt; const pos = f.pts.geometry.attributes.position; for (let i = 0; i < pos.count; i++) { const v = f.vel[i]; v[1] -= 3 * dt; pos.setXYZ(i, pos.getX(i) + v[0] * dt, pos.getY(i) + v[1] * dt, pos.getZ(i) + v[2] * dt); } pos.needsUpdate = true; f.pts.material.opacity = Math.max(0, 1 - f.t / 2.2); }
  K3Q.fw = K3Q.fw.filter(f => { if (f.t > 2.2) { K3.scene.remove(f.pts); f.pts.geometry.dispose(); f.pts.material.dispose(); return false; } return true; });
  for (const p of K3Q.picks) p.m.rotation.y += 0.05;
  if (K3Q.hunt) for (const h of K3Q.hunt.list) if (h.m) h.m.rotation.y += 0.03;
  // 245) bowling animasyonu
  const Bw = K3Q.bowl; if (Bw) { Bw.t += dt; Bw.ball.position.z = -0.5 - Math.min(7, Bw.t * 5); Bw.ball.position.x += (Bw.off - Bw.ball.position.x) * 0.03; if (Bw.t > 1.3) Bw.m.userData.pins.forEach(p => { if (p.userData.fall) p.rotation.x = Math.max(p.rotation.x - 0.12, -1.4); }); if (Bw.t > 1.6 && !Bw.said) { Bw.said = true; showMsg(Bw.down === 10 ? '🎳 STRIKE! Bütün labutlar devrildi!' : `🎳 ${Bw.down} labut devrildi!`); if (Bw.down === 10) happySound(); k3qRec('bowl', Bw.down); } if (Bw.t > 3.5) { Bw.m.remove(Bw.ball); Bw.m.userData.pins.forEach(p => { p.rotation.x = 0; p.userData.fall = 0; }); K3Q.bowl = null; } }
  // 260) uçurtma
  const kite = K3B.tool === 'ucurtma' && K3_TOP - P.y < 2; if (kite && !K3Q.kite) { const g = new THREE.Group(), sh = new THREE.Shape(); sh.moveTo(0, 0.7); sh.lineTo(0.45, 0); sh.lineTo(0, -0.8); sh.lineTo(-0.45, 0); sh.closePath(); g.add(new THREE.Mesh(new THREE.ShapeGeometry(sh), new THREE.MeshStandardMaterial({ color: '#e53935', side: THREE.DoubleSide, emissive: '#b71c1c', emissiveIntensity: 0.3 }))); const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3()]), new THREE.LineBasicMaterial({ color: '#eeeeee' })); G.scene.add(g, line); K3Q.kite = { g, line }; }
  if (K3Q.kite) { K3Q.kite.g.visible = K3Q.kite.line.visible = kite; if (kite) { const t = performance.now() / 1000, kx = P.x + 4 + Math.sin(t * 0.7) * 2, ky = P.y + 12 + Math.sin(t * 1.3), kz = P.z - 8 + Math.cos(t * 0.5) * 2; K3Q.kite.g.position.set(kx, ky, kz); K3Q.kite.g.rotation.z = Math.sin(t * 2) * 0.3; const a = K3Q.kite.line.geometry.attributes.position; a.setXYZ(0, P.x + 0.3, P.y + 1.2, P.z); a.setXYZ(1, kx, ky - 0.7, kz); a.needsUpdate = true; } }
});
K3H.hud.push(() => {
  if (K3Q.splat > 0) { K3Q.splat -= 1 / 60; ctx.fillStyle = `rgba(255,255,255,${K3Q.splat})`; ctx.beginPath(); ctx.arc(VIEW_W / 2 + 120, VIEW_H / 2 - 40, 70, 0, 7); ctx.fill(); }
});
// slide başlangıcını kaydet (kaydırak yarışı)
if (typeof k3xMount === 'function') { const old = k3xMount; k3xMount = function (type, extra) { old(type, extra); if (type === 'slide' && K3X.mount) { K3X.mount.sx = K3.P.x; K3X.mount.sz = K3.P.z; } }; }
// ===== KİTAP: 📜 Görevler (hikâye, günlük, haftalık) =====
K3P.book.push(['gorev', '📜 Görevler', (x, y) => {
  const Q = k3qS(), S = game.k3; text('📖 Hikâye', x + 30, y + 12, 'bold 15px system-ui, sans-serif', '#ffe082');
  K3Q_CH.forEach((c, k) => text(`${k < Q.ch ? '✅' : k === Q.ch ? '▶' : '⬜'} ${k + 1}. ${c[0]}: ${c[1]}`, x + 30, y + 36 + k * 21, '13px system-ui, sans-serif', k < Q.ch ? '#a5d6a7' : k === Q.ch ? '#fff' : '#78909c'));
  const ch = K3Q_CH[Q.ch]; if (ch && ch[3]()) uiButton(x + 420, y, 180, 28, '📍 Yolu göster', () => { const d = ch[3](); K3.dest = { name: `📖 ${ch[0]}`, ...d }; K3.bigMap = false; K3E.panel = null; }, { bg: '#1565c0', font: 'bold 12px system-ui, sans-serif' });
  const D = Q.daily && Q.daily.d === k3qDay() ? Q.daily : { dig: 0, chest: 0, sell: 0, paid: [] }, W = Q.weekly && Q.weekly.w === k3qWeek() ? Q.weekly : { dig: 0, chest: 0, sell: 0 };
  text('📅 Bugünün 3 görevi', x + 30, y + 220, 'bold 14px system-ui, sans-serif', '#ffe082'); [['dig', 50, '⛏ 50 blok'], ['chest', 1, '🎁 1 sandık'], ['sell', 1, '💰 1 satış']].forEach(([k, n, l], i) => text(`${D[k] >= n ? '✅' : '⬜'} ${l} (${Math.min(n, D[k] || 0)}/${n})`, x + 30 + i * 190, y + 244, '13px system-ui, sans-serif', '#eceff1'));
  text(`🗓 Haftalık zincir: ⛏ ${Math.min(300, W.dig || 0)}/300 · 🎁 ${Math.min(5, W.chest || 0)}/5 · 💰 ${Math.min(3, W.sell || 0)}/3`, x + 30, y + 276, '13px system-ui, sans-serif', '#eceff1');
  text(`📜 Görev panosu: ${Q.done.length}/${K3Q_QUESTS.length} bitti · gizemli mektup: ${Q.letters || 0} · gol: ${Q.goals || 0} · hedef puanı: ${Q.target || 0}`, x + 30, y + 306, '12px system-ui, sans-serif', '#b0bec5');
}]);
