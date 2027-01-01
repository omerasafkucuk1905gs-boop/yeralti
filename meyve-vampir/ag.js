/* ODA BAĞLANTISI: cihazlar birbirine doğrudan bağlanmaz; mesajlar iki herkese açık MQTT sunucusundan birden geçer
   (biri çökerse diğeri sürdürür). Oyun mesajları her misafir için ayrı anahtarla (ECDH + AES-GCM) şifrelenir. */
'use strict';
const AG_SUNUCU = ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
const ODA_NO = '3450'; // hep bu numara; o an kullanan baska oda varsa rastgele numara
const AG_KOK = 'meyvekoyu-vampir-v2/';
const agYazi = new TextEncoder(), agOku = new TextDecoder();
const rastgeleAd = () => Array.from(crypto.getRandomValues(new Uint8Array(10)), x => x.toString(16).padStart(2, '0')).join('');
function birlestir(...d) { const r = new Uint8Array(d.reduce((a, x) => a + x.length, 0)); let i = 0; for (const x of d) { r.set(x, i); i += x.length; } return r; }

/* Arka planda yavaşlamayan zamanlayıcı */
function saat(is, ms) {
  try { const w = new Worker(URL.createObjectURL(new Blob([`setInterval(()=>postMessage(0),${ms})`], { type: 'text/javascript' }))); w.onmessage = is; return () => w.terminate(); }
  catch (e) { const i = setInterval(is, ms); return () => clearInterval(i); }
}

/* Küçük MQTT 3.1.1 istemcisi (QoS 0) */
class Hat {
  constructor(url, konu, mesaj, acildi) { Object.assign(this, { url, konu, mesaj, acildi, acik: false, kapali: false, tampon: new Uint8Array(0) }); this.baglan(); }
  paket(tip, govde) { const u = []; let n = govde.length; do { let b = n % 128; n = n / 128 | 0; if (n) b |= 128; u.push(b); } while (n); return birlestir(new Uint8Array([tip, ...u]), govde); }
  yazi(s) { const b = agYazi.encode(s); return birlestir(new Uint8Array([b.length >> 8, b.length & 255]), b); }
  baglan() {
    if (this.kapali) return; let w; this.tampon = new Uint8Array(0);
    try { w = this.ws = new WebSocket(this.url, 'mqtt'); } catch (e) { return; }
    w.binaryType = 'arraybuffer'; this.son = Date.now();
    w.onopen = () => w.send(this.paket(0x10, birlestir(this.yazi('MQTT'), new Uint8Array([4, 2, 0, 50]), this.yazi('mv' + rastgeleAd()))));
    w.onmessage = e => { if (w !== this.ws) return; this.son = Date.now(); this.tampon = birlestir(this.tampon, new Uint8Array(e.data)); this.coz(); };
    w.onclose = () => { if (w !== this.ws) return; this.acik = false; if (!this.kapali) setTimeout(() => { if (w === this.ws) this.baglan(); }, 2000); };
  }
  coz() {
    for (;;) {
      const t = this.tampon; let i = 1, n = 0, k = 1, b; if (t.length < 2) return;
      do { if (i >= t.length) return; b = t[i++]; n += (b & 127) * k; k *= 128; } while (b & 128);
      if (t.length < i + n) return; const g = t.slice(i, i + n); this.tampon = t.slice(i + n);
      const tip = t[0] >> 4;
      if (tip === 2) { if (g[1]) { this.ws.close(); return; } this.ws.send(this.paket(0x82, birlestir(new Uint8Array([0, 1]), this.yazi(this.konu), new Uint8Array([0])))); }
      else if (tip === 9) { if (g[2] === 128) { this.ws.close(); return; } this.acik = true; this.acildi(); }
      else if (tip === 3) { const l = g[0] << 8 | g[1]; this.mesaj(agOku.decode(g.slice(2, 2 + l)), g.slice(2 + l)); }
    }
  }
  yayinla(konu, veri) { if (this.acik && this.ws.readyState === 1) this.ws.send(this.paket(0x30, birlestir(this.yazi(konu), veri))); }
  nabiz() { // telefon uykudan dönünce ölü bağlantıyı yenile
    if (this.kapali) return; const w = this.ws;
    if (!w || w.readyState > 1 || Date.now() - this.son > 30000) { this.acik = false; this.ws = null; try { w && w.close(); } catch (e) { } this.baglan(); }
    else if (this.acik) w.send(this.paket(0xC0, new Uint8Array(0)));
  }
  kapat() { this.kapali = true; this.acik = false; try { this.ws.close(); } catch (e) { } }
}
class Santral {
  constructor(konu, mesaj, acildi) {
    let ilk = true; this.hatlar = AG_SUNUCU.map(u => new Hat(u, konu, mesaj, () => { if (ilk) { ilk = false; acildi && acildi(); } }));
    this.dur = saat(() => this.hatlar.forEach(h => h.nabiz()), 10000);
    this.uyan = () => { if (!document.hidden) this.hatlar.forEach(h => h.nabiz()); }; document.addEventListener('visibilitychange', this.uyan);
  }
  get acik() { return this.hatlar.some(h => h.acik); }
  yayinla(konu, veri) { this.hatlar.forEach(h => h.yayinla(konu, veri)); }
  acikYaz(konu, m) { this.yayinla(konu, birlestir(new Uint8Array([0]), agYazi.encode(JSON.stringify(m)))); }
  kapat() { this.dur(); document.removeEventListener('visibilitychange', this.uyan); setTimeout(() => this.hatlar.forEach(h => h.kapat()), 300); }
}
const ciftUret = () => crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, false, ['deriveKey']);
const acikAnahtar = async c => Array.from(new Uint8Array(await crypto.subtle.exportKey('raw', c.publicKey)));
const ortakAnahtar = async (c, d) => crypto.subtle.deriveKey({ name: 'ECDH', public: await crypto.subtle.importKey('raw', new Uint8Array(d), { name: 'ECDH', namedCurve: 'P-256' }, false, []) }, c.privateKey, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);

/* İki taraf arasında şifreli kanal */
class Kanal {
  constructor(santral, konu, anahtar) { this.s = santral; this.konu = konu; this.a = anahtar; this.open = true; this.n = 0; this.gorulen = new Set(); this.d = {}; this.sonDurum = 0; }
  on(o, f) { this.d[o] = f; }
  async send(m) {
    if (!this.open) return; const iv = crypto.getRandomValues(new Uint8Array(12)), v = agYazi.encode(JSON.stringify({ n: ++this.n, m }));
    const s = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, this.a, v)); this.s.yayinla(this.konu, birlestir(new Uint8Array([1]), iv, s));
  }
  async al(veri) {
    let p; try { p = JSON.parse(agOku.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: veri.slice(1, 13) }, this.a, veri.slice(13)))); } catch (e) { return; }
    if (!this.open || this.gorulen.has(p.n)) return; // aynı mesaj iki sunucudan da gelir
    this.gorulen.add(p.n); if (this.gorulen.size > 600) this.gorulen = new Set([...this.gorulen].slice(-300));
    if (p.m && p.m.t === 'durum') { if (p.n < this.sonDurum) return; this.sonDurum = p.n; }
    this.d.data && this.d.data(p.m);
  }
  close() { if (!this.open) return; this.open = false; this.d.close && this.d.close(); }
}

/* Oda açar: boş numara bulur, gelen misafirleri bildirir */
async function odaAc(misafir) {
  const cift = await ciftUret(), acikA = await acikAnahtar(cift);
  for (let deneme = 0; deneme < 6; deneme++) {
    const no = deneme ? String(1000 + crypto.getRandomValues(new Uint32Array(1))[0] % 9000) : ODA_NO, kok = AG_KOK + no + '/', benim = rastgeleAd(), kanallar = new Map(); let dolu = false, hazir = false;
    let s; const acildi = await new Promise(tamam => {
      const t = setTimeout(() => tamam(false), 15000);
      s = new Santral(kok + 'h/+', async (konu, veri) => {
        const g = konu.split('/').pop(); if (!/^[0-9a-f]{20}$/.test(g)) return;
        if (veri[0] === 1) { const k = kanallar.get(g); if (k) (await k).al(veri); return; }
        let m; try { m = JSON.parse(agOku.decode(veri.slice(1))); } catch (e) { return; }
        if (m.t === 'varmi') { if (g !== benim && hazir) s.acikYaz(kok + 'h/' + g, { t: 'dolu' }); }
        else if (m.t === 'dolu' && g === benim) dolu = true;
        else if (m.t === 'selam' && hazir && Array.isArray(m.a) && m.a.length === 65) {
          if (!kanallar.has(g)) {
            if (kanallar.size > 60) return;
            kanallar.set(g, ortakAnahtar(cift, m.a).then(a => { const k = new Kanal(s, kok + 'g/' + g, a); misafir(k); return k; }));
            kanallar.get(g).catch(() => kanallar.delete(g));
          }
          try { await kanallar.get(g); } catch (e) { return; }
          s.acikYaz(kok + 'g/' + g, { t: 'anahtar', a: acikA });
        }
      }, () => { clearTimeout(t); tamam(true); });
    });
    if (!acildi) { s.kapat(); throw new Error('ag'); }
    s.acikYaz(kok + 'h/' + benim, { t: 'varmi' }); await new Promise(r => setTimeout(r, 1500));
    if (!dolu) { hazir = true; return { no, santral: s }; }
    s.kapat();
  }
  throw new Error('numara');
}
/* Odaya girer: oda cevap verene kadar selam yollar. Hata: 'ag' (internet) ya da 'yok' (oda cevap vermedi) */
async function odayaBaglan(no, sureMs) {
  const cift = await ciftUret(), a = await acikAnahtar(cift), g = rastgeleAd(), kok = AG_KOK + no + '/';
  return new Promise((tamam, olmadi) => {
    let kanal = null, kuruluyor = false; const selam = () => { if (!kanal) s.acikYaz(kok + 'h/' + g, { t: 'selam', a }); };
    const s = new Santral(kok + 'g/' + g, async (konu, veri) => {
      if (veri[0] === 1) { if (kanal) kanal.al(veri); return; }
      if (kuruluyor) return; let m; try { m = JSON.parse(agOku.decode(veri.slice(1))); } catch (e) { return; }
      if (m.t !== 'anahtar') return; kuruluyor = true;
      try { const k = new Kanal(s, kok + 'h/' + g, await ortakAnahtar(cift, m.a)); clearInterval(i); clearTimeout(t); kanal = k; tamam({ kanal: k, santral: s }); } catch (e) { kuruluyor = false; }
    }, selam);
    const i = setInterval(selam, 1500), t = setTimeout(() => { clearInterval(i); const ag = !s.acik; s.kapat(); olmadi(new Error(ag ? 'ag' : 'yok')); }, sureMs);
  });
}
