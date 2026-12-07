// Veri erişimi tek arayüz: ekranlar yalnız depoOlustur(surucu) çıktısını kullanır.
// Yeni sürücü (ör. Supabase) bu dosyadaki yöntem adlarını (DEPO_YONTEMLERI) sağlayarak takılır.
import { sirala } from '../cekirdek/puan.js';
import { dun, OYUNLAR } from '../cekirdek/gunluk.js';

export const DEPO_YONTEMLERI = [
  'kullaniciKaydet', 'girisYap', 'cikisYap', 'oturumKullanici', 'kullanicilar',
  'skorKaydet', 'gunlukSkorlar', 'gunlukDurum', 'siralama',
  'arkadasEkle', 'arkadasSil', 'arkadaslar', 'seri', 'istatistik',
];

const AD_DESEN = /^[A-Za-z0-9_çğıöşüÇĞİÖŞÜ]{3,16}$/;
const kucuk = (s) => s.toLocaleLowerCase('tr');

// Eski kayıtlarda alan yok: deneme 1, cevap görülmedi.
const kayitDuzelt = (x) => ({ ...x, denemeSayisi: x.denemeSayisi ?? 1, cevapGoruldu: !!x.cevapGoruldu });

export function depoOlustur(surucu) {
  const oku = (k, v) => surucu.oku(k, v);
  const yaz = (k, v) => surucu.yaz(k, v);

  async function bul(ad) {
    const l = await oku('kullanicilar', []);
    return l.find((x) => kucuk(x) === kucuk(String(ad ?? ''))) ?? null;
  }

  const depo = {
    async kullaniciKaydet(ad) {
      ad = String(ad ?? '').trim();
      if (!AD_DESEN.test(ad)) throw new Error('Kullanıcı adı 3-16 karakter olmalı (harf, rakam, alt çizgi).');
      if (await bul(ad)) throw new Error('Bu kullanıcı adı alınmış.');
      const l = await oku('kullanicilar', []);
      l.push(ad);
      await yaz('kullanicilar', l);
      await yaz('oturum', ad);
      return ad;
    },
    async girisYap(ad) {
      const k = await bul(String(ad ?? '').trim());
      if (!k) throw new Error('Böyle bir kullanıcı yok. Önce kayıt olun.');
      await yaz('oturum', k);
      return k;
    },
    async cikisYap() { await yaz('oturum', null); },
    async oturumKullanici() { return (await oku('oturum', null)) ?? null; },
    async kullanicilar() { return oku('kullanicilar', []); },

    async skorKaydet(k) {
      const { kullanici, tarih, oyun, puan, sureMs, dogru } = k;
      const cevapGoruldu = !!k.cevapGoruldu;
      const denemeSayisi = Math.max(1, Math.floor(Number(k.denemeSayisi) || 1));
      const l = await oku('skorlar', []);
      if (l.some((x) => x.kullanici === kullanici && x.tarih === tarih && x.oyun === oyun))
        throw new Error('Bu oyun bugün zaten oynandı.');
      // Cevap görüldüyse doğru sayılmaz; kayıt yine de yazılır (gün tamamlanır, seri bozulmaz).
      l.push({ kullanici, tarih, oyun, puan, sureMs, dogru: !!dogru && !cevapGoruldu, denemeSayisi, cevapGoruldu });
      await yaz('skorlar', l);
      const durum = await depo.gunlukDurum(kullanici, tarih);
      if (durum.tamam) {
        const s = await oku('seriler', {});
        const e = s[kullanici] || { mevcut: 0, rekor: 0, son: null };
        if (e.son !== tarih) {
          e.mevcut = e.son === dun(tarih) ? e.mevcut + 1 : 1;
          e.son = tarih;
          e.rekor = Math.max(e.rekor, e.mevcut);
        }
        s[kullanici] = e;
        await yaz('seriler', s);
      }
    },
    async gunlukSkorlar(tarih) {
      return (await oku('skorlar', [])).filter((x) => x.tarih === tarih).map(kayitDuzelt);
    },
    async gunlukDurum(kullanici, tarih) {
      const l = (await depo.gunlukSkorlar(tarih)).filter((x) => x.kullanici === kullanici);
      const biten = OYUNLAR.filter((o) => l.some((x) => x.oyun === o));
      return { biten, tamam: biten.length === OYUNLAR.length, kayitlar: l };
    },
    // Genel sıra: yalnız challenge'ı (tüm oyunları) tamamlayanlar. { oyun } verilirse yalnız o oyunun
    // puanı ve süresiyle ayrı sıralama (oyun türüne göre sıralama için hazırlık).
    // arkadasKullanici verilirse o kişi + arkadaşları.
    async siralama(tarih, { arkadasKullanici = null, oyun = null } = {}) {
      const l = (await depo.gunlukSkorlar(tarih)).filter((x) => !oyun || x.oyun === oyun);
      const grup = new Map();
      for (const x of l) {
        const g = grup.get(x.kullanici) || { kullanici: x.kullanici, puan: 0, sureMs: 0, oyun: 0 };
        g.puan += x.puan; g.sureMs += x.sureMs; g.oyun++;
        grup.set(x.kullanici, g);
      }
      let satirlar = [...grup.values()].filter((g) => g.oyun === (oyun ? 1 : OYUNLAR.length));
      if (arkadasKullanici) {
        const ark = new Set(await depo.arkadaslar(arkadasKullanici));
        ark.add(arkadasKullanici);
        satirlar = satirlar.filter((g) => ark.has(g.kullanici));
      }
      return sirala(satirlar);
    },

    async arkadasEkle(kullanici, arkadas) {
      const a = await bul(arkadas);
      if (!a) throw new Error('Böyle bir kullanıcı yok.');
      if (kucuk(a) === kucuk(kullanici)) throw new Error('Kendinizi ekleyemezsiniz.');
      const m = await oku('arkadaslar', {});
      const l = m[kullanici] || [];
      if (l.includes(a)) throw new Error('Zaten arkadaşsınız.');
      m[kullanici] = [...l, a];
      await yaz('arkadaslar', m);
      return a;
    },
    async arkadasSil(kullanici, arkadas) {
      const m = await oku('arkadaslar', {});
      m[kullanici] = (m[kullanici] || []).filter((x) => x !== arkadas);
      await yaz('arkadaslar', m);
    },
    async arkadaslar(kullanici) { return (await oku('arkadaslar', {}))[kullanici] || []; },

    async seri(kullanici, bugunTarih) {
      const e = (await oku('seriler', {}))[kullanici];
      if (!e) return { mevcut: 0, rekor: 0 };
      const canli = e.son === bugunTarih || e.son === dun(bugunTarih);
      return { mevcut: canli ? e.mevcut : 0, rekor: e.rekor };
    },
    async istatistik(kullanici) {
      const l = (await oku('skorlar', [])).filter((x) => x.kullanici === kullanici).map(kayitDuzelt);
      const dogru = l.filter((x) => x.dogru && !x.cevapGoruldu).length;
      return {
        toplamOyun: l.length,
        enYuksekPuan: l.reduce((m, x) => Math.max(m, x.puan), 0),
        ortSureMs: l.length ? Math.round(l.reduce((t, x) => t + x.sureMs, 0) / l.length) : 0,
        basariYuzde: l.length ? Math.round((100 * dogru) / l.length) : 0,
        dogruSayisi: dogru,
        cevapGorulen: l.filter((x) => x.cevapGoruldu).length,
        oyunBazli: Object.fromEntries(OYUNLAR.map((o) => {
          const k = l.filter((x) => x.oyun === o);
          return [o, { adet: k.length, dogru: k.filter((x) => x.dogru && !x.cevapGoruldu).length, enYuksekPuan: k.reduce((m, x) => Math.max(m, x.puan), 0) }];
        })),
      };
    },
  };
  return depo;
}
