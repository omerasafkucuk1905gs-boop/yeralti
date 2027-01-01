/* Ekranlar, oda bağlantısı (PeerJS) ve sesler */
'use strict';
const $ = id => document.getElementById(id);
const SITE = 'https://omerasafkucuk1905gs-boop.github.io/yeralti/meyve-vampir/';
const ON_EK = 'meyvekoyu-vampir-v1-';
const LINK = location.protocol.startsWith('http') && !/^(localhost|127\.)/.test(location.hostname) ? location.origin + location.pathname : SITE;
const ROL_YAZI = {
  vampir: 'Her gece bir kişi seç ve evine gir. Gündüz kimseye belli etme. Bastonlu o kapıyı tutuyorsa içeri giremezsin.',
  dedektif: 'Her gece bir ev seç. O eve kaç kişinin girdiğini göreceksin, ama kim olduklarını göremezsin.',
  bastonlu: 'Her gece bir evin kapısını bastonunla tut. Vampir o eve gelirse kimse ölmez. Kendi evini de tutabilirsin.',
  koylu: 'Her gece bir eve misafir ol ya da evinde uyu. Gündüz söylenenleri dinle ve yalancıyı bul.'
};
let V = null, motor = null, peer = null, oda = null, baglanti = null, benId = null, meyvem = 'cilek', kalanBitis = 0;
let sonMesaj = 0, sonFaz = '', sonEl = -1, panelAnahtar = '', listeAnahtar = '', kapali = false, sonKapandi = false, denemeler = 0;

/* ---------- SES ---------- */
const Ses = {
  acik: true, a: null,
  hazir() { try { this.a = this.a || new (window.AudioContext || window.webkitAudioContext)(); this.a.resume(); } catch (e) { } },
  nota(f, sn, tur, g, gec, f2) { if (!this.acik || !this.a) return; const a = this.a, t = a.currentTime + (gec || 0), o = a.createOscillator(), k = a.createGain(); o.type = tur || 'sine'; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + sn); k.gain.setValueAtTime(.0001, t); k.gain.exponentialRampToValueAtTime(g || .12, t + .02); k.gain.exponentialRampToValueAtTime(.0001, t + sn); o.connect(k).connect(a.destination); o.start(t); o.stop(t + sn + .05); },
  cal(n) {
    const N = (d, tur, g, ara) => d.forEach((f, i) => this.nota(f, .35, tur, g, i * ara));
    if (n === 'tik') this.nota(620, .08, 'triangle', .1, 0, 820);
    else if (n === 'mesaj') this.nota(880, .07, 'sine', .04);
    else if (n === 'gece') { N([392, 330, 262, 196], 'sine', .1, .28); this.nota(420, 1.6, 'sine', .05, 1.2, 640); }
    else if (n === 'sabah') N([523, 659, 784, 1047], 'triangle', .09, .13);
    else if (n === 'isir') { this.nota(300, .9, 'sawtooth', .09, 1.6, 60); this.nota(110, 1.1, 'square', .05, 1.7, 50); }
    else if (n === 'baston') { this.nota(190, .15, 'square', .14, 1.6, 90); this.nota(1300, .5, 'triangle', .1, 1.63); }
    else if (n === 'oy') N([440, 440, 587], 'square', .04, .16);
    else if (n === 'kazan') N([523, 659, 784, 1047, 784, 1047, 1319], 'triangle', .12, .14);
    else if (n === 'kaybet') N([440, 392, 330, 262], 'triangle', .11, .26);
  }
};
addEventListener('pointerdown', () => Ses.hazir());

/* ---------- ODA ---------- */
function durum(y) { $('durum').textContent = y; }
function mesgul(b) { for (const i of ['katil', 'kur', 'tek']) $(i).disabled = b; }
function kimlik() {
  const ad = $('ad').value.trim(); if (!ad) { durum('Önce adını yaz.'); $('ad').focus(); return null; }
  try { localStorage.setItem('mv-ad', ad); localStorage.setItem('mv-meyve', meyvem); } catch (e) { }
  return { ad, meyve: meyvem };
}
function anahtar() { let a = null; try { a = sessionStorage.getItem('mv-anahtar'); } catch (e) { } if (!a) { a = Array.from(crypto.getRandomValues(new Uint32Array(3)), x => x.toString(36)).join(''); try { sessionStorage.setItem('mv-anahtar', a); } catch (e) { } } return a; }

const misafirler = new Map(); // conn -> {id, son}
const biletler = new Map();   // gizli anahtar -> oyuncu id (kopan geri dönebilsin)
let kirli = false;
function motorKur(k) {
  motor = new Oyun({ degisti: () => { kirli = true; } });
  window.motor = motor; benId = motor.ekle({ ad: k.ad, meyve: k.meyve, kurucu: true }).id;
  setInterval(() => { motor.tik(); dagit(); }, 200);
  setInterval(() => { const t = Date.now(); for (const [c, m] of misafirler) { if (t - m.son > 20000) misafirKoptu(c); else yolla(c, { t: 'nabiz' }); } }, 4000);
}
function yolla(c, m) { try { if (c.open) c.send(m); } catch (e) { } }
function dagit() {
  if (!kirli) return; kirli = false;
  for (const [c, m] of misafirler) if (m.id) yolla(c, { t: 'durum', v: motor.gorunum(m.id) });
  geldi(motor.gorunum(benId));
}
function misafirKoptu(c) { const m = misafirler.get(c); if (!m) return; misafirler.delete(c); try { c.close(); } catch (e) { } if (m.id && ![...misafirler.values()].some(x => x.id === m.id)) motor.cikar(m.id); }
function misafirGeldi(c) {
  misafirler.set(c, { id: null, son: Date.now() });
  c.on('data', d => {
    const m = misafirler.get(c); if (!m || !d || typeof d !== 'object') return; m.son = Date.now();
    if (d.t === 'selam' && !m.id) {
      const a = String(d.anahtar || '').slice(0, 60), eski = biletler.get(a), p0 = eski && motor.bul(eski);
      if (p0) { for (const [c2, m2] of misafirler) if (m2.id === eski) { misafirler.delete(c2); try { c2.close(); } catch (e) { } } m.id = eski; if (!p0.bagli) motor.don(eski); kirli = true; return; }
      const p = motor.ekle({ ad: d.ad, meyve: d.meyve });
      if (!p) { yolla(c, { t: 'red', yazi: motor.faz === 'lobi' ? 'Bu oda dolu.' : 'Oyun başlamış. Bitince tekrar dene.' }); setTimeout(() => misafirKoptu(c), 800); return; }
      m.id = p.id; if (a) biletler.set(a, p.id); kirli = true;
    } else if (d.t === 'cikti') misafirKoptu(c);
    else if (d.t !== 'nabiz' && m.id) motor.istek(m.id, d);
  });
  c.on('close', () => misafirKoptu(c)); c.on('error', () => misafirKoptu(c));
}
function odaKur() {
  const k = kimlik(); if (!k) return; mesgul(true); durum('Oda kuruluyor…'); let deneme = 0;
  const dene = () => {
    const no = String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000), p = new Peer(ON_EK + no); let acildi = false;
    const sure = setTimeout(() => { if (!acildi) { p.destroy(); mesgul(false); durum('İnternete bağlanılamadı. Tekrar dene ya da botlarla oyna.'); } }, 15000);
    p.on('open', () => { clearTimeout(sure); if (acildi) return; acildi = true; peer = p; oda = no; motorKur(k); });
    p.on('connection', c => misafirGeldi(c));
    p.on('disconnected', () => { if (acildi && !p.destroyed) setTimeout(() => { try { if (p.disconnected && !p.destroyed) p.reconnect(); } catch (e) { } }, 3000); });
    p.on('error', e => { if (acildi) return; clearTimeout(sure); p.destroy(); if (e.type === 'unavailable-id' && ++deneme < 6) dene(); else { mesgul(false); durum('Oda kurulamadı. İnternetini kontrol et.'); } });
  }; dene();
}
function odayaGir() {
  const no = $('odaNo').value.replace(/\D/g, ''); if (no.length !== 4) { durum('4 haneli oda numarasını yaz.'); $('odaNo').focus(); return; }
  const k = kimlik(); if (!k) return; mesgul(true); durum('Odaya bağlanılıyor…'); oda = no; baglan(k);
}
function baglan(k) {
  const p = peer = new Peer(); let bitti = false;
  const olmadi = y => { if (bitti) return; bitti = true; clearTimeout(sure); clearInterval(nabiz); p.destroy(); if (kapali) return; if (V && denemeler < 6) { denemeler++; $('fazAd').textContent = 'Bağlantı koptu, deneniyor…'; setTimeout(() => baglan(k), 2500); } else if (V) { kapali = true; menuyeDon('Odayla bağlantı koptu. Odayı kuran kişi çıkmış olabilir.'); } else { mesgul(false); durum(y); } };
  const sure = setTimeout(() => olmadi('Bağlanılamadı. Farklı bir internet ağıyla tekrar dene.'), 20000); let nabiz = 0, son = Date.now();
  p.on('open', () => {
    const c = baglanti = p.connect(ON_EK + no4(), { reliable: true });
    c.on('open', () => { son = Date.now(); yolla(c, { t: 'selam', ad: k.ad, meyve: k.meyve, anahtar: anahtar() }); nabiz = setInterval(() => { yolla(c, { t: 'nabiz' }); if (Date.now() - son > 20000) olmadi('Bağlantı koptu.'); }, 4000); });
    c.on('data', d => { son = Date.now(); if (d.t === 'durum') { clearTimeout(sure); denemeler = 0; geldi(d.v); } else if (d.t === 'red') { V = null; olmadi(d.yazi); } });
    c.on('close', () => olmadi('Odayla bağlantı kesildi.')); c.on('error', () => olmadi('Odaya bağlanılamadı.'));
  });
  p.on('error', e => { if (e.type === 'peer-unavailable') olmadi('Bu numarada açık bir oda yok.'); else if (!baglanti || !baglanti.open) olmadi('Bağlanılamadı. İnternetini kontrol et.'); });
}
const no4 = () => oda;
function menuyeDon(y) { try { sessionStorage.setItem('mv-not', y || ''); } catch (e) { } window.onbeforeunload = null; location.href = location.pathname; }
function cik() {
  if (V && !['lobi', 'bitti'].includes(V.faz) && !confirm(motor && oda ? 'Çıkarsan oda kapanır. Çıkılsın mı?' : 'Oyundan çıkılsın mı?')) return;
  kapali = true; if (baglanti) yolla(baglanti, { t: 'cikti' }); setTimeout(() => menuyeDon(''), 150);
}
function gonder(m) { Ses.cal('tik'); if (motor) { motor.istek(benId, m); dagit(); } else if (baglanti) yolla(baglanti, m); }

/* ---------- EKRAN ---------- */
const kisi = id => V.o.find(p => p.id === id), ad = id => id && kisi(id) ? kisi(id).ad : '?';
function el(t, yazi, sinif) { const e = document.createElement(t); if (yazi != null) e.textContent = yazi; if (sinif) e.className = sinif; return e; }
function geldi(v) {
  const ilk = !V; V = v; kalanBitis = performance.now() + v.kalan;
  if (ilk) { $('menu').hidden = true; $('ust').hidden = false; $('odaHap').textContent = oda ? 'Oda ' + oda : 'Botlarla'; if (motor) window.onbeforeunload = e => { e.preventDefault(); return ''; }; sonMesaj = v.sohbet.length ? v.sohbet[v.sohbet.length - 1].n : 0; $('sohbet').textContent = ''; v.sohbet.forEach(mesajYaz); }
  if (v.el !== sonEl) { sonEl = v.el; if (!ilk) $('sohbet').textContent = ''; Sahne.figur = {}; Sahne.balon = {}; }
  if (!ilk) for (const m of v.sohbet) if (m.n > sonMesaj) { sonMesaj = m.n; mesajYaz(m); if (m.kim) { Sahne.balon[m.kim] = { yazi: m.yazi, tur: m.tur, bit: performance.now() / 1000 + 4.5 }; Ses.cal('mesaj'); } }
  const f = v.faz + v.gece + '/' + v.el; if (f !== sonFaz) { sonFaz = f; fazDegisti(); }
  lobiCiz(); panelCiz(); defterCiz();
  const ben = kisi(v.ben), sus = v.faz === 'gece' && ben.canli; $('yazi').disabled = sus; $('yazi').placeholder = sus ? 'Gece herkes sessiz' : !ben.canli && v.faz !== 'bitti' ? 'Hayaletlere yaz' : 'Mesaj yaz';
}
function mesajYaz(m) {
  const d = el('div', null, 'm ' + m.tur), p = m.kim && kisi(m.kim); if (m.kim) { const b = el('b', (p ? p.ad : 'Ayrılan') + ':'); if (p && m.tur !== 'suphe' && m.tur !== 'ilan') b.style.color = karR(RENK[p.meyve], '#ffffff', .45); d.append(b); }
  d.append(m.yazi); const s = $('sohbet'), dipte = s.scrollHeight - s.scrollTop - s.clientHeight < 60; s.append(d); if (dipte || s.childElementCount < 3) s.scrollTop = s.scrollHeight;
}
const FAZ = { lobi: 'Lobi', rol: 'Roller dağıtıldı', gece: 'gece', safak: 'Güneş doğuyor', gunduz: 'gündüz', oylama: 'Oylama', sonuc: 'Oylama bitti', bitti: 'Oyun bitti' };
function fazDegisti() {
  const f = V.faz; $('fazAd').textContent = f === 'gece' || f === 'gunduz' ? V.gece + '. ' + FAZ[f] : FAZ[f];
  $('lobi').hidden = f !== 'lobi'; $('rolPerde').hidden = f !== 'rol'; $('son').hidden = f !== 'bitti'; sonKapandi = false; Sahne.olay = null;
  if (f === 'rol') { kucukMeyve($('rolResim'), kisi(V.ben).meyve, { rol: V.rolum === 'koylu' ? null : V.rolum, mutlu: V.rolum === 'koylu' }, 380); $('rolAd').textContent = ROL_AD[V.rolum]; $('rolYazi').textContent = ROL_YAZI[V.rolum]; }
  if (f === 'gece') Ses.cal('gece'); if (f === 'gunduz') Ses.cal('sabah'); if (f === 'oylama') Ses.cal('oy');
  if (f === 'safak' && V.rapor.ev) { Sahne.olay = { ev: V.rapor.ev, korundu: V.rapor.korundu, t: 0 }; Ses.cal(V.rapor.korundu ? 'baston' : 'isir'); }
  if (f === 'bitti') sonCiz();
}
function lobiCiz() {
  if (V.faz !== 'lobi') return; $('lobiOda').hidden = !oda; $('lobiNo').textContent = oda || ''; $('basla').hidden = !motor; $('lobiBekle').hidden = !!motor;
  const a = JSON.stringify(V.o.map(p => [p.id, p.ad, p.meyve])); if (a === listeAnahtar) return; listeAnahtar = a; const l = $('lobiListe'); l.textContent = '';
  const sirali = V.o.filter(p => !p.bot).concat(V.o.filter(p => p.bot));
  for (const p of sirali) { const k = el('div', null, 'kisi'); k.append(kucukMeyve(el('canvas'), p.meyve), el('div', p.ad), el('small', p.bot ? 'Bot' : p.id === V.ben ? 'Sen' : p.kurucu ? 'Odayı kuran' : 'Arkadaş')); l.append(k); }
  if (oda) for (let i = V.o.length; i < EN_COK_OYUNCU; i++) l.append(el('div', 'Arkadaşını bekliyor', 'kisi bosluk'));
  $('basla').textContent = 'Oyunu başlat (' + V.o.length + ' oyuncu, ' + V.o.length + ' ev)';
}
function panelCiz() {
  const f = V.faz, ben = kisi(V.ben), p = $('panel');
  const a = JSON.stringify([f, V.gece, V.el, V.eylem, V.oyum, V.beyanim, V.supheledim, V.rapor, V.sonuc, V.ilan.length, ben.hazir, V.o.map(x => [x.canli, x.ad])]); if (a === panelAnahtar) return; panelAnahtar = a;
  p.textContent = ''; Sahne.hedefler = new Set(); Sahne.secili = null; Sahne.tikla = null; p.hidden = f === 'lobi' || f === 'rol' || (f === 'bitti' && !sonKapandi);
  const yaz = (b, y) => { p.append(el('h2', b)); if (y) p.append(el('p', y)); };
  const sec = (liste, tip, bos) => {
    const d = el('div', null, 'secim');
    for (const x of liste) { const b = el('button'); b.append(kucukMeyve(el('canvas'), x.meyve, null, 72), x.ad); b.onclick = () => gonder({ t: tip, hedef: x.id }); d.append(b); Sahne.hedefler.add(x.id); }
    if (bos) { const b = el('button', bos, 'duz'); b.onclick = () => gonder({ t: tip, hedef: null }); d.append(b); }
    Sahne.tikla = id => gonder({ t: tip, hedef: id }); p.append(d); return d;
  };
  const diger = V.o.filter(x => x.canli && x.id !== V.ben);
  if (f === 'bitti') { yaz(V.kazanan === 'koy' ? 'Köy kazandı' : 'Vampir kazandı'); const b = el('button', 'Sonuçları göster', 'ana'); b.style.marginTop = '8px'; b.onclick = () => { sonKapandi = false; $('son').hidden = false; panelAnahtar = ''; panelCiz(); }; p.append(b); }
  else if (f === 'safak') {
    const r = V.rapor, n = V.not.find(x => x.gece === V.gece);
    if (r.olen) yaz(r.olen === V.ben ? 'Vampir senin evine girdi! Artık hayaletsin.' : 'Vampir ' + ad(r.olen) + ' evine girdi!', ad(r.olen) + ' hayalet oldu. Rolü: ' + ROL_AD[r.olenRol] + '.');
    else if (r.korundu) yaz('Bastonlu vampiri durdurdu!', ad(r.ev) + ' evinin kapısını tutuyordu. Kimse ölmedi.'); else yaz('Sessiz bir geceydi', 'Vampir bu gece kimseyi seçmedi.');
    if (n) p.append(el('p', 'Dedektif notun: ' + ad(n.ev) + ' evine ' + n.sayi + ' kişi girdi.'));
  } else if (f === 'sonuc') { const s = V.sonuc; if (s.giden) yaz(ad(s.giden) + ' köyden gönderildi', s.rol === 'vampir' ? 'Vampiri buldunuz!' : 'Vampir değildi. Rolü: ' + ROL_AD[s.rol] + '.'); else yaz('Kimse gönderilmedi', 'Oylar eşit çıktı ya da çoğunluk pas geçti.'); }
  else if (!ben.canli) yaz('Hayalet oldun', 'Oyunu izleyebilir ve diğer hayaletlerle yazışabilirsin.');
  else if (f === 'gece') {
    const r = V.rolum;
    if (V.eylem) { const h = V.eylem.hedef; Sahne.secili = h || V.ben; yaz(!h ? 'Evinde uyuyorsun' : r === 'vampir' ? ad(h) + ' evine gidiyorsun' : r === 'dedektif' ? ad(h) + ' evini izliyorsun' : r === 'bastonlu' ? (h === V.ben ? 'Kendi kapını tutuyorsun' : ad(h) + ' evinin kapısını tutuyorsun') : ad(h) + ' evine misafir oldun', 'Diğerleri bekleniyor.'); }
    else if (r === 'vampir') { yaz('Bu gece kimin evine gireceksin?', 'Evine ya da adına dokun.'); sec(diger, 'gece'); }
    else if (r === 'dedektif') { yaz('Hangi evi izleyeceksin?', 'O eve kaç kişi girdiğini göreceksin.'); sec(diger, 'gece'); }
    else if (r === 'bastonlu') { yaz('Hangi kapıyı tutacaksın?', 'Vampir o eve gelirse kimse ölmez.'); sec([ben].concat(diger), 'gece'); }
    else { yaz('Kime misafir olacaksın?', 'Misafirliğin dedektifin sayısına eklenir.'); sec(diger, 'gece', 'Evimde uyuyacağım'); }
  } else if (f === 'gunduz') {
    const n = V.not.find(x => x.gece === V.gece), gecen = V.defter[V.defter.length - 1];
    if (!V.beyanim) { yaz('Gece neredeydin?', V.rolum === 'vampir' ? 'Herkes duyacak. Yalan söyleyebilirsin.' : 'Herkes duyacak.'); sec(V.o.filter(x => x.id !== V.ben && (x.canli || x.id === gecen.olen)), 'beyan', 'Evimdeydim'); }
    else if (!V.supheledim) { yaz('Kimden şüpheleniyorsun?', 'Botlar da seni dinler. İstemezsen oylamayı bekle.'); sec(diger, 'suphe'); }
    else yaz('Tartışma zamanı', 'Deftere bak: söylenenler sayılarla tutuyor mu?');
    const d = el('div', null, 'secim');
    if (n && !V.ilan.some(x => x.gece === V.gece)) { const b = el('button', 'Herkese söyle: ' + ad(n.ev) + ' evine ' + n.sayi + ' kişi girdi', 'duz ana'); b.onclick = () => gonder({ t: 'ilan' }); d.append(b); }
    const h = el('button', ben.hazir ? 'Diğerleri bekleniyor' : 'Oylamaya geç', 'duz'); h.disabled = ben.hazir; h.onclick = () => gonder({ t: 'hazir' }); d.append(h); p.append(d);
  } else if (f === 'oylama') { if (V.oyum) { Sahne.secili = V.oyum.hedef; yaz(V.oyum.hedef ? 'Oyun: ' + ad(V.oyum.hedef) : 'Pas geçtin', 'Diğer oylar bekleniyor.'); } else { yaz('Sence vampir kim?', 'En çok oyu alan köyden gönderilir.'); sec(diger, 'oy', 'Pas geç'); } }
}
let defAnahtar = '';
function defterCiz() {
  const a = JSON.stringify([V.defter, V.ilan, V.not, V.el, V.faz === 'lobi']); if (a === defAnahtar) return; defAnahtar = a; const d = $('defter'); d.textContent = '';
  if (!V.defter.length) { d.append(el('p', 'Herkesin gece nerede olduğunu söylediği ve dedektifin sayıları burada birikir.', 'ip')); return; }
  for (const g of V.defter.slice().reverse()) {
    d.append(el('h3', g.gece + '. gece')); if (g.olen) d.append(el('p', 'Vampir ' + ad(g.olen) + ' evine girdi.')); if (g.korundu) d.append(el('p', 'Bastonlu ' + ad(g.korundu) + ' evini korudu.'));
    const i = V.ilan.find(x => x.gece === g.gece), n = V.not.find(x => x.gece === g.gece), s = i || n; if (s) { const q = el('div', 'Dedektif: ' + ad(s.ev) + ' evine ' + s.sayi + ' kişi girdi.' + (i ? '' : ' (yalnız sen biliyorsun)'), 'm ilan'); q.style.marginTop = '5px'; d.append(q); }
    const t = el('table'); for (const p of V.o) if (p.id in g.beyan) { const r = el('tr'); r.append(el('td', p.ad), el('td', g.beyan[p.id] ? ad(g.beyan[p.id]) + ' evinde' : 'Kendi evinde')); t.append(r); } d.append(t);
  }
  d.append(el('p', 'Vampir girebildiği evde sayıya eklenir. Bastonlu kapıda durduğu için, dedektif uzaktan baktığı için sayılmaz.', 'ip'));
}
function sonCiz() {
  const koy = V.kazanan === 'koy', v = V.o.find(p => p.rol === 'vampir'), kazandim = koy === (V.rolum !== 'vampir'); Ses.cal(kazandim ? 'kazan' : 'kaybet');
  $('sonBaslik').textContent = koy ? 'Köy kazandı!' : 'Vampir kazandı!'; $('sonYazi').textContent = 'Vampir ' + (v.id === V.ben ? 'sendin' : v.ad + ' idi') + '. ' + (kazandim ? 'Tebrikler, kazandın!' : 'Bu sefer kaybettin.');
  const l = $('sonListe'); l.textContent = ''; for (const p of V.o) { const k = el('div', null, 'kisi'); k.append(kucukMeyve(el('canvas'), p.meyve, { rol: p.rol === 'koylu' ? null : p.rol, hayalet: !p.canli }), el('div', p.ad), el('small', ROL_AD[p.rol])); l.append(k); }
  const o = $('sonOzet'); o.textContent = ''; for (const g of V.cozum) o.append(el('li', (g.hedef ? 'Vampir ' + ad(g.hedef) + ' evine gitti' + (g.korundu ? ', Bastonlu durdurdu.' : '.') : 'Vampir kimseyi seçmedi.') + (g.kapi && !g.korundu ? ' Bastonlu ' + ad(g.kapi) + ' kapısındaydı.' : '') + (g.bakilan ? ' Dedektif ' + ad(g.bakilan) + ' evinde ' + g.sayi + ' kişi saydı.' : '')));
  $('tekrar').hidden = !motor; $('sonBekle').hidden = !!motor;
}

/* ---------- DÜĞMELER ---------- */
function meyveSecici() {
  const m = $('meyveler'); MEYVELER.forEach(x => { const b = el('button'); b.type = 'button'; b.setAttribute('aria-label', { cilek: 'Çilek', muz: 'Muz', karpuz: 'Karpuz', uzum: 'Üzüm', ananas: 'Ananas', portakal: 'Portakal', armut: 'Armut', limon: 'Limon', elma: 'Elma', kiraz: 'Kiraz' }[x]); b.append(kucukMeyve(el('canvas'), x)); b.onclick = () => { meyvem = x; isaret(); Ses.cal('tik'); }; b.dataset.m = x; m.append(b); });
  const isaret = () => [...m.children].forEach(b => { b.classList.toggle('acik', b.dataset.m === meyvem); b.setAttribute('aria-pressed', b.dataset.m === meyvem); }); isaret();
}
try { $('ad').value = localStorage.getItem('mv-ad') || ''; const m = localStorage.getItem('mv-meyve'); meyvem = MEYVELER.includes(m) ? m : MEYVELER[Math.random() * MEYVELER.length | 0]; durum(sessionStorage.getItem('mv-not') || ''); sessionStorage.removeItem('mv-not'); } catch (e) { }
meyveSecici();
const gelenOda = new URLSearchParams(location.search).get('oda'); if (/^\d{4}$/.test(gelenOda || '')) $('odaNo').value = gelenOda;
$('odaNo').oninput = e => { e.target.value = e.target.value.replace(/\D/g, ''); }; $('odaNo').onkeydown = e => { if (e.key === 'Enter') odayaGir(); };
$('katil').onclick = odayaGir; $('kur').onclick = odaKur; $('tek').onclick = () => { const k = kimlik(); if (k) { oda = null; motorKur(k); dagit(); } };
$('basla').onclick =() => { Ses.cal('tik'); motor.baslat(); dagit(); };
// Yeni arkadaş gelebilsin diye oyun bitince önce lobiye dönülür
$('tekrar').onclick = () => { Ses.cal('tik'); listeAnahtar = ''; motor.lobiyeDon(); dagit(); };
$('kopyala').onclick = async () => { const y = 'Meyve Köyü: Gece Vampiri\n' + LINK + '\nOda numarası: ' + oda; try { await navigator.clipboard.writeText(y); $('kopyala').textContent = 'Kopyalandı!'; } catch (e) { prompt('Bunu kopyala:', y.replace(/\n/g, ' ')); } setTimeout(() => { $('kopyala').textContent = 'Linki ve numarayı kopyala'; }, 2000); };
$('cik').onclick = $('lobiCik').onclick = cik; $('nasil').onclick = () => { $('kural').hidden = false; $('kuralKapat').focus(); }; $('kuralKapat').onclick = () => { $('kural').hidden = true; };
$('sonKapat').onclick = () => { sonKapandi = true; $('son').hidden = true; panelAnahtar = ''; panelCiz(); };
$('ses').onclick = () => { Ses.acik = !Ses.acik; $('ses').textContent = Ses.acik ? 'Ses açık' : 'Ses kapalı'; };
$('yaz').onsubmit = e => { e.preventDefault(); const y = $('yazi').value.trim(); if (V && y) { gonder({ t: 'sohbet', yazi: y }); $('yazi').value = ''; } };
document.querySelectorAll('#sekme button').forEach(b => b.onclick = () => { document.querySelectorAll('#sekme button').forEach(x => x.classList.toggle('acik', x === b)); $('sohbet').hidden = b.dataset.s !== 'sohbet'; $('defter').hidden = b.dataset.s !== 'defter'; if (b.dataset.s === 'sohbet') $('sohbet').scrollTop = 1e6; });
$('sahne').onclick = e => { if (!V || !Sahne.tikla) return; const r = e.target.getBoundingClientRect(), id = Sahne.vurus(e.clientX - r.left, e.clientY - r.top); if (id && Sahne.hedefler.has(id)) Sahne.tikla(id); };

/* ---------- DÖNGÜ ---------- */
Sahne.kur($('sahne')); let onceki = performance.now();
const MENU_O = { faz: 'lobi', ben: null, o: ['cilek', 'muz', 'karpuz', 'uzum', 'ananas', 'portakal', 'armut'].map((m, i) => ({ id: 'm' + i, ad: ['Çilo', 'Muzo', 'Karpi', 'Üzümcan', 'Nanas', 'Porti', 'Armo'][i], meyve: m, canli: true, rol: i === 3 ? 'vampir' : null })) };
function kare(t) {
  const dt = Math.min(.1, (t - onceki) / 1000); onceki = t;
  Sahne.altBosluk = V && !$('panel').hidden ? $('panel').offsetHeight + 10 : 0;
  Sahne.ciz(V || MENU_O, t / 1000, dt);
  if (V) { const s = Math.ceil(Math.max(0, kalanBitis - t) / 1000), e = $('sure'); e.hidden = V.faz === 'lobi' || V.faz === 'bitti'; e.textContent = s; e.classList.toggle('az', s <= 5 && ['gece', 'gunduz', 'oylama'].includes(V.faz)); }
  requestAnimationFrame(kare);
}
requestAnimationFrame(kare);
