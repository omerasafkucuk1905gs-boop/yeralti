/* MEYVE KÖYÜ: GECE VAMPİRİ — oyun kuralları ve botlar.
   Bu dosya yalnız odayı kuran kişinin tarayıcısında çalışır; diğerleri sadece kendi görebileceği bilgiyi alır. */
(function (kok) {
  'use strict';
  const BOT_SAYISI = 4, EN_COK_OYUNCU = 7;
  const MEYVELER = ['cilek', 'muz', 'karpuz', 'uzum', 'ananas', 'portakal', 'armut', 'limon', 'elma', 'kiraz'];
  const BOT_ADLARI = { cilek: 'Çilo', muz: 'Muzo', karpuz: 'Karpi', uzum: 'Üzümcan', ananas: 'Nanas', portakal: 'Porti', armut: 'Armo', limon: 'Limoş', elma: 'Elmas', kiraz: 'Kiro' };
  const SURE = { rol: 9, gece: 35, safak: 9, gunduz: 80, oylama: 25, sonuc: 8 };

  class Oyun {
    constructor(ayar) {
      ayar = ayar || {};
      this.r = ayar.rastgele || Math.random;
      this.simdi = ayar.simdi || (() => Date.now());
      this.degisti = ayar.degisti || (() => {});
      this.faz = 'lobi'; this.gece = 0; this.bitis = 0;
      this.o = []; this.sohbet = []; this.sayac = 0; this.elSayisi = 0;
      this.isler = [];
      this.sifirla();
      for (let i = 0; i < BOT_SAYISI; i++) {
        const m = this.bosMeyve(); this.ekle({ ad: BOT_ADLARI[m], meyve: m, bot: true });
      }
    }
    sifirla() {
      this.eylem = {}; this.oy = {}; this.beyan = {}; this.hazir = {}; this.sup = {};
      this.gecmis = []; this.ilan = []; this.rapor = null; this.sonuc = null; this.kazanan = null; this.dedNot = [];
      this.isler = [];
    }
    sec(d) { return d[Math.floor(this.r() * d.length)]; }
    bul(id) { return this.o.find(p => p.id === id); }
    canli() { return this.o.filter(p => p.canli); }
    bosMeyve() { return this.sec(MEYVELER.filter(m => !this.o.some(p => p.meyve === m))); }
    ekle(b) {
      if (this.faz !== 'lobi' || this.o.length >= EN_COK_OYUNCU) return null;
      let ad = String(b.ad || '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, 10) || 'Oyuncu';
      let m = b.meyve;
      const sahip = this.o.find(p => p.meyve === m);
      if (!MEYVELER.includes(m)) m = this.bosMeyve();
      else if (sahip) {
        if (sahip.bot) { sahip.meyve = this.bosMeyve(); sahip.ad = BOT_ADLARI[sahip.meyve]; } // bot meyvesini insana bırakır
        else m = this.bosMeyve();
      }
      let ek = 2; const asil = ad;
      while (this.o.some(p => p.ad === ad)) ad = asil.slice(0, 8) + ek++;
      const p = { id: 'o' + (++this.sayac), ad, meyve: m, bot: !!b.bot, kurucu: !!b.kurucu, bagli: true, canli: true, rol: null };
      this.o.push(p); this.degisti(); return p;
    }
    cikar(id) {
      const p = this.bul(id); if (!p) return;
      if (this.faz === 'lobi') this.o = this.o.filter(x => x !== p);
      else {
        p.bagli = false; this.sistem(p.ad + ' bağlantıdan düştü, yerine bot oynuyor.');
        if (this.faz === 'gece' && p.canli && !(p.id in this.eylem)) this.zamanla(1.5, () => this.botGece(p));
        if (this.faz === 'oylama' && p.canli && !(p.id in this.oy)) this.zamanla(1.5, () => this.botOy(p));
      }
      this.degisti();
    }
    don(id) { const p = this.bul(id); if (p) { p.bagli = true; this.sistem(p.ad + ' geri geldi!'); this.degisti(); } }
    otomatik(p) { return p.bot || !p.bagli; }
    mesaj(kim, yazi, tur) { this.sohbet.push({ n: ++this.sayac, kim, yazi, tur: tur || '' }); if (this.sohbet.length > 90) this.sohbet.shift(); }
    sistem(y) { this.mesaj(null, y, 'sistem'); }
    zamanla(sn, is) { this.isler.push({ t: this.simdi() + sn * 1000, is, faz: this.faz, gece: this.gece }); }

    baslat() {
      if (this.faz !== 'lobi' && this.faz !== 'bitti') return;
      this.o = this.o.filter(p => p.bot || p.bagli);
      this.sifirla(); this.sohbet = []; this.gece = 0; this.elSayisi++;
      const roller = ['vampir', 'dedektif', 'bastonlu'];
      while (roller.length < this.o.length) roller.push('koylu');
      for (let i = roller.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [roller[i], roller[j]] = [roller[j], roller[i]]; }
      const ozel = this.o.findIndex(p => !p.bot && p.ad.normalize('NFC') === 'HÜMA'), vi = roller.indexOf('vampir'); // HÜMA hep vampir
      if (ozel >= 0) [roller[ozel], roller[vi]] = [roller[vi], roller[ozel]];
      this.o.forEach((p, i) => { p.canli = true; p.rol = roller[i]; });
      this.fazaGec('rol');
    }
    lobiyeDon() { this.o = this.o.filter(p => p.bot || p.bagli); this.sifirla(); this.faz = 'lobi'; this.o.forEach(p => { p.canli = true; p.rol = null; }); this.degisti(); }
    fazaGec(f) {
      this.faz = f; this.isler = []; let sn = SURE[f] || 0;
      const insanVar = this.o.some(p => !this.otomatik(p) && p.canli);
      if (f === 'gece') {
        this.gece++; this.eylem = {}; this.rapor = null; this.sonuc = null;
        this.canli().forEach(p => { if (this.otomatik(p)) this.zamanla(3 + this.r() * 6, () => this.botGece(p)); });
      } else if (f === 'gunduz') {
        this.beyan = {}; this.hazir = {}; this.sup = {};
        if (!insanVar) sn = 20;
        this.canli().forEach(p => { if (this.otomatik(p)) this.botGunduz(p); });
      } else if (f === 'oylama') {
        this.oy = {};
        this.canli().forEach(p => { if (this.otomatik(p)) this.zamanla(2 + this.r() * 7, () => this.botOy(p)); });
      }
      this.bitis = sn ? this.simdi() + sn * 1000 : 0;
      this.degisti();
    }
    tik() {
      const t = this.simdi();
      const vakti = this.isler.filter(i => i.t <= t);
      if (vakti.length) {
        this.isler = this.isler.filter(i => i.t > t);
        for (const i of vakti) if (i.faz === this.faz && i.gece === this.gece) i.is();
        this.degisti();
      }
      if (this.bitis && t >= this.bitis) this.sureBitti();
    }
    sureBitti() {
      switch (this.faz) {
        case 'rol': return this.fazaGec('gece');
        case 'gece': return this.geceyiCoz();
        case 'safak': return this.bittiMi() || this.fazaGec('gunduz');
        case 'gunduz': return this.fazaGec('oylama');
        case 'oylama': return this.oylariSay();
        case 'sonuc': return this.bittiMi() || this.fazaGec('gece');
      }
    }

    /* Oyuncudan gelen her istek burada denetlenir */
    istek(id, m) {
      const p = this.bul(id); if (!p || !m || typeof m !== 'object') return;
      const hedef = typeof m.hedef === 'string' ? this.bul(m.hedef) : null;
      if (m.t === 'sohbet') {
        const y = String(m.yazi || '').replace(/[\u0000-\u001f]/g, ' ').trim().slice(0, 120); if (!y) return;
        const t = this.simdi(); if (p.sonYazi && t - p.sonYazi < 500) return; p.sonYazi = t;
        const oyunda = !['lobi', 'bitti'].includes(this.faz);
        if (oyunda && p.canli && this.faz === 'gece') return; // gece herkes uyuyor
        this.mesaj(p.id, y, oyunda && !p.canli ? 'hayalet' : '');
      } else if (m.t === 'meyve' && this.faz === 'lobi' && MEYVELER.includes(m.meyve)) {
        const s = this.o.find(x => x.meyve === m.meyve);
        if (s === p || (s && !s.bot)) return;
        const eski = p.meyve; p.meyve = m.meyve;
        if (s) { s.meyve = eski; s.ad = BOT_ADLARI[eski]; }
      } else if (!p.canli) return;
      else if (m.t === 'gece' && this.faz === 'gece') {
        if (p.id in this.eylem) return;
        if (m.hedef !== null && (!hedef || !hedef.canli)) return;
        if (hedef === p && p.rol !== 'bastonlu') return;
        this.geceSec(p, hedef ? hedef.id : null);
      } else if (m.t === 'beyan' && this.faz === 'gunduz') {
        if (p.id in this.beyan) return;
        if (m.hedef !== null && (!hedef || hedef === p)) return;
        this.beyanEt(p, hedef ? hedef.id : null);
      } else if (m.t === 'suphe' && this.faz === 'gunduz' && hedef && hedef.canli && hedef !== p) {
        if (this.sup[p.id]) return;
        this.sup[p.id] = hedef.id; this.mesaj(p.id, hedef.ad + ' bana şüpheli geliyor!', 'suphe');
      } else if (m.t === 'ilan' && this.faz === 'gunduz') this.ilanEt(p);
      else if (m.t === 'hazir' && this.faz === 'gunduz') {
        this.hazir[p.id] = 1;
        if (this.canli().filter(x => !this.otomatik(x)).every(x => this.hazir[x.id])) return this.fazaGec('oylama');
      } else if (m.t === 'oy' && this.faz === 'oylama') {
        if (p.id in this.oy) return;
        if (m.hedef !== null && (!hedef || !hedef.canli || hedef === p)) return;
        this.oyVer(p, hedef ? hedef.id : null);
      } else return;
      this.degisti();
    }
    geceSec(p, h) {
      if (p.id in this.eylem) return;
      this.eylem[p.id] = h;
      if (this.canli().every(x => x.id in this.eylem)) this.bitis = Math.min(this.bitis, this.simdi() + 2500);
    }
    beyanEt(p, h) {
      if (p.id in this.beyan) return;
      this.beyan[p.id] = h; this.gecmis[this.gecmis.length - 1].beyan[p.id] = h;
      this.mesaj(p.id, h ? 'Gece ' + this.bul(h).ad + ' evine misafirliğe gittim.' : 'Gece evimde uyudum.', 'beyan');
    }
    ilanEt(p) {
      const n = this.dedNot.find(x => x.gece === this.gece);
      if (p.rol !== 'dedektif' || !n || this.ilan.some(x => x.gece === this.gece)) return;
      this.ilan.push({ gece: this.gece, ev: n.ev, sayi: n.sayi, kim: p.id });
      this.mesaj(p.id, 'Ben dedektifim! Gece ' + this.bul(n.ev).ad + ' evine ' + n.sayi + ' kişi girdi.', 'ilan');
    }
    oyVer(p, h) {
      if (p.id in this.oy) return;
      this.oy[p.id] = h;
      if (this.canli().every(x => x.id in this.oy)) this.bitis = Math.min(this.bitis, this.simdi() + 1200);
    }

    geceyiCoz() {
      const rolde = r => this.o.find(p => p.rol === r && p.canli);
      const v = rolde('vampir'), d = rolde('dedektif'), b = rolde('bastonlu');
      const hedef = v && this.eylem[v.id] || null, kapi = b && this.eylem[b.id] || null;
      const korundu = !!hedef && hedef === kapi;
      const g = { gece: this.gece, gercek: {}, beyan: {}, ev: hedef, korundu, olen: null, hedef, kapi, bakilan: null, sayi: 0 };
      // Eve giren sayısı: misafir köylüler + içeri girebilen vampir. Bastonlu kapıda durur, dedektif uzaktan bakar: sayılmaz.
      const giren = {};
      for (const p of this.canli()) {
        const h = this.eylem[p.id] || null;
        if (p.rol === 'koylu') { g.gercek[p.id] = h; if (h) giren[h] = (giren[h] || 0) + 1; }
        else g.gercek[p.id] = null;
      }
      if (hedef && !korundu) giren[hedef] = (giren[hedef] || 0) + 1;
      if (d && this.eylem[d.id]) {
        g.bakilan = this.eylem[d.id]; g.sayi = giren[g.bakilan] || 0;
        this.dedNot.push({ gece: this.gece, ev: g.bakilan, sayi: g.sayi });
      }
      if (hedef && !korundu) {
        const k = this.bul(hedef); k.canli = false; g.olen = hedef;
        g.beyan[hedef] = g.gercek[hedef];
      }
      this.gecmis.push(g);
      this.rapor = { olen: g.olen, ev: hedef, korundu, olenNerede: g.olen ? g.gercek[g.olen] : null, olenRol: g.olen ? this.bul(g.olen).rol : null };
      this.sistem(g.olen ? this.gece + '. gece: Vampir ' + this.bul(g.olen).ad + ' evine girdi. ' + this.bul(g.olen).ad + ' hayalet oldu!'
        : korundu ? this.gece + '. gece: Bastonlu, ' + this.bul(hedef).ad + ' evinin kapısını tutuyordu. Vampir kaçtı!'
          : this.gece + '. gece sessiz geçti.');
      this.fazaGec('safak');
    }
    oylariSay() {
      const say = {}; let pas = 0;
      this.canli().forEach(p => { const h = this.oy[p.id]; if (h) say[h] = (say[h] || 0) + 1; else pas++; });
      const sira = Object.entries(say).sort((a, b) => b[1] - a[1]);
      let giden = null;
      if (sira.length && sira[0][1] > pas && (sira.length === 1 || sira[0][1] > sira[1][1])) giden = sira[0][0];
      if (giden) this.bul(giden).canli = false;
      this.sonuc = { giden, rol: giden ? this.bul(giden).rol : null, oylar: Object.assign({}, this.oy), say, pas };
      this.sistem(giden ? 'Köy ' + this.bul(giden).ad + ' adlı meyveyi gönderdi. Rolü: ' + ROL_AD[this.sonuc.rol] + '.' : 'Oylar yetmedi, kimse gönderilmedi.');
      this.fazaGec('sonuc');
    }
    bittiMi() {
      const v = this.o.find(p => p.rol === 'vampir');
      const diger = this.canli().filter(p => p !== v).length;
      if (!v.canli) this.kazanan = 'koy'; else if (diger <= 1) this.kazanan = 'vampir'; else return false;
      this.fazaGec('bitti'); return true;
    }

    /* ---------- BOTLAR: yalnız kendi rollerinin bildiği ve herkese açık bilgiyi kullanırlar ---------- */
    botGece(p) {
      if (!p.canli || p.id in this.eylem) return;
      const diger = this.canli().filter(x => x !== p); let h = null;
      const ilanci = this.ilan.length ? this.bul(this.ilan[this.ilan.length - 1].kim) : null;
      if (p.rol === 'vampir') h = ilanci && ilanci.canli && this.r() < .55 ? ilanci : this.sec(diger);
      else if (p.rol === 'bastonlu') h = ilanci && ilanci.canli && this.r() < .6 ? ilanci : this.sec(this.canli());
      else if (p.rol === 'dedektif') h = this.sec(diger);
      else h = this.r() < .7 ? this.sec(diger) : null;
      this.geceSec(p, h ? h.id : null);
    }
    botGunduz(p) {
      const g = this.gecmis[this.gecmis.length - 1];
      let b = g.gercek[p.id] || null;
      if (p.rol === 'vampir') { // vampir yalan söyleyebilir
        const z = this.r(), ev = this.sec(this.canli().filter(x => x !== p));
        b = z < .25 && g.hedef ? g.hedef : z < .6 ? null : ev.id;
      }
      this.zamanla(1.5 + this.r() * 8, () => this.beyanEt(p, b));
      if (p.rol === 'dedektif') {
        const n = this.dedNot.find(x => x.gece === this.gece);
        if (n && (n.sayi > 0 || this.r() < .4)) this.zamanla(11 + this.r() * 5, () => this.ilanEt(p));
      }
      this.zamanla(14 + this.r() * 22, () => {
        if (!p.canli) return;
        const s = this.supheListesi(p)[0];
        if (s && s.puan > 2 && !this.sup[p.id]) { this.sup[p.id] = s.p.id; this.mesaj(p.id, this.sec([s.p.ad + ' bence yalan söylüyor.', 'Gözüm ' + s.p.ad + ' üzerinde.', s.p.ad + ', o gece neredeydin sen?']), 'suphe'); }
        else if (this.r() < .55) this.mesaj(p.id, this.sec(['Ben hiçbir şey görmedim.', 'Kapımı kilitleyip yatacağım.', 'Söylenenlerle sayılar tutuyor mu, bir bakın.', 'Ben vampir değilim, suyum bile tatlı!', 'Çok uykum var ama korkudan uyuyamadım.', 'Dedektif bir şey gördüyse söylesin!']));
      });
    }
    /* Herkesin yapabileceği mantık: "o eve gittim" diyenler ile dedektifin sayısını karşılaştır */
    supheListesi(p) {
      const puan = {}; this.o.forEach(x => { puan[x.id] = 0; });
      for (const g of this.gecmis) {
        const diyen = e => this.o.filter(x => g.beyan[x.id] === e).map(x => x.id);
        let bilgi = this.ilan.find(x => x.gece === g.gece);
        if (!bilgi && p.rol === 'dedektif') bilgi = this.dedNot.find(x => x.gece === g.gece);
        if (bilgi) {
          const masum = bilgi.sayi - (g.olen === bilgi.ev ? 1 : 0), d = diyen(bilgi.ev).filter(x => x !== g.olen), olu = diyen(bilgi.ev).length - d.length;
          if (d.length + olu > masum) d.forEach(x => { puan[x] += 7 / d.length; });
          else if (d.length + olu === masum) d.forEach(x => { puan[x] -= 3; });
        }
        if (g.olen) diyen(g.olen).forEach(x => { puan[x] += .9; });
      }
      this.ilan.forEach(i => { puan[i.kim] -= 20; });
      Object.entries(this.sup).forEach(([k, h]) => { if (k !== p.id) puan[h] += .6; });
      return this.canli().filter(x => x !== p).map(x => ({ p: x, puan: puan[x.id] })).sort((a, b) => b.puan - a.puan);
    }
    botOy(p) {
      if (!p.canli || p.id in this.oy) return;
      const l = this.supheListesi(p).map(s => ({ p: s.p, puan: s.puan + this.r() * 1.3 })).sort((a, b) => b.puan - a.puan);
      const pasGec = l[0].puan < 1 && this.canli().length > 4;
      this.oyVer(p, pasGec ? null : l[0].p.id);
    }

    /* Bir oyuncunun görmeye hakkı olan her şey */
    gorunum(id) {
      const ben = this.bul(id), son = this.faz === 'bitti';
      return {
        faz: this.faz, gece: this.gece, el: this.elSayisi, kalan: this.bitis ? Math.max(0, this.bitis - this.simdi()) : 0, ben: id,
        rolum: ben ? ben.rol : null,
        o: this.o.map(p => ({
          id: p.id, ad: p.ad, meyve: p.meyve, bot: p.bot, kurucu: p.kurucu, bagli: p.bagli, canli: p.canli,
          rol: son || !p.canli || p.id === id ? p.rol : null,
          hazir: !!this.hazir[p.id], oyVerdi: this.faz === 'oylama' && p.id in this.oy
        })),
        eylem: ben && id in this.eylem ? { hedef: this.eylem[id] } : null,
        oyum: id in this.oy ? { hedef: this.oy[id] } : null,
        beyanim: id in this.beyan, supheledim: !!this.sup[id],
        rapor: this.rapor, sonuc: this.sonuc, kazanan: this.kazanan,
        not: ben && ben.rol === 'dedektif' ? this.dedNot : [], ilan: this.ilan,
        defter: this.gecmis.map(g => ({ gece: g.gece, beyan: g.beyan, olen: g.olen, korundu: g.korundu ? g.hedef : null })),
        cozum: son ? this.gecmis.map(g => ({ gece: g.gece, hedef: g.hedef, kapi: g.kapi, bakilan: g.bakilan, sayi: g.sayi, olen: g.olen, korundu: g.korundu })) : null,
        sohbet: this.sohbet.filter(m => m.tur !== 'hayalet' || son || (ben && !ben.canli)).slice(-50)
      };
    }
  }
  const ROL_AD = { vampir: 'Vampir', dedektif: 'Dedektif', bastonlu: 'Bastonlu', koylu: 'Köylü' };
  const disari = { Oyun, MEYVELER, ROL_AD, BOT_SAYISI, EN_COK_OYUNCU };
  if (typeof module !== 'undefined') module.exports = disari; else Object.assign(kok, disari);
})(typeof window !== 'undefined' ? window : globalThis);
