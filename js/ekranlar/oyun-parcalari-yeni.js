// Yeni oyun bileşenleri: Ağırlık Terazisi, Hafıza Izgarası, Gizli Sayı.
// Bileşen sözleşmesi oyun-parcalari.js başındaki gibidir: { el, gonder(), tekrar(), cevapGoster(), cevapMetni() }.
// İsteğe bağlı alanlar (oyun.js okur):
//  gonder() sonucunda: bos+mesaj (hak yemez), puanFn(sureMs, limit, deneme), ozet, surekli+devam/bitti (Gizli Sayı).
//  hazirla() -> Promise (süre sayacı bu bitince başlar), tekrarNotu, surekli, dogruPuan(), ozetDogru(), temizle().
import { h } from '../ui/dom.js';
import { tusTakimi, DAR } from './oyun-parcalari.js';
import { agirlikCevabi, hafizaCevabi, gizliCevabi } from '../cekirdek/cevap.js';
import { sekilSvg, denklemMetni, SEKIL_ADI } from '../oyunlar/agirlik/cizim.js';
import { hafizaDegerlendir } from '../oyunlar/hafiza/degerlendir.js';
import { gizliGecerli, gizliIpucu } from '../oyunlar/gizli/cozucu.js';
import { hafizaPuanla, gizliPuanla } from '../cekirdek/puan.js';

// ---------- Ağırlık Terazisi ----------
const sekilEl = (s) => h('span', { sinif: 'sekil ' + s, role: 'img', 'aria-label': SEKIL_ADI[s], html: sekilSvg(s) });

function denklemSatiri(kat, sekiller, sag, sinif, tid) {
  const parca = [];
  kat.forEach((a, i) => {
    for (let j = 0; j < Math.abs(a); j++) {
      if (parca.length || a < 0) parca.push(h('span', { sinif: 'op', 'aria-hidden': 'true' }, a < 0 ? '−' : '+'));
      parca.push(sekilEl(sekiller[i]));
    }
  });
  return h('div', { sinif: 'denklem ' + sinif, 'data-testid': tid, role: 'group', 'aria-label': denklemMetni(kat, sekiller, sag) },
    ...parca, h('span', { sinif: 'op', 'aria-hidden': 'true' }, '='), h('b', { sinif: 'sonuc', 'aria-hidden': 'true' }, sag));
}

export function agirlikBileseni(soru, { gonderTetik }) {
  const giris = h('input', { type: 'number', inputmode: DAR() ? 'none' : 'numeric', 'data-testid': 'agirlik-cevap', 'aria-label': 'Soru işaretinin değeri', placeholder: '?' });
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') gonderTetik(); });
  const el = h('div', {},
    h('p', { sinif: 'soru-baslik' }, 'Soru işaretinin yerine ne gelir?'),
    h('p', { sinif: 'soluk' }, `Aynı şekil her satırda aynı değeri taşır. Her şeklin değeri 1 ile ${soru.aralik[1]} arasında bir tam sayıdır.${soru.sekilSayisi > 2 ? ' Farklı şekillerin değerleri farklıdır.' : ''}`),
    h('div', { sinif: 'denklemler oyun-alani', 'data-testid': 'agirlik-denklemler' },
      soru.denklemler.map((d, i) => denklemSatiri(d.kat, soru.sekiller, d.toplam, '', 'agirlik-denklem-' + i)),
      denklemSatiri(soru.sorgu, soru.sekiller, '?', 'sorgu', 'agirlik-sorgu')),
    h('div', { sinif: 'cevap-satir' }, giris), tusTakimi(giris, 3));
  setTimeout(() => { if (!DAR()) giris.focus(); }, 50);
  return {
    el,
    gonder: () => ({ dogru: giris.value !== '' && Number(giris.value) === soru.cevap, bos: giris.value === '', mesaj: 'Önce bir sayı gir.' }),
    tekrar: () => { giris.value = ''; if (!DAR()) giris.focus(); },
    cevapMetni: () => `Doğru cevap: ${soru.cevap}.`,
    cevapGoster: () => {
      const c = agirlikCevabi(soru);
      if (!c) return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' }, h('p', {}, 'Bu soru için çözüm bulunamadı.'));
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Doğru cevap'),
        h('div', { sinif: 'say', 'data-testid': 'cevap-sayi' }, c.cevap),
        h('p', { sinif: 'soluk' }, 'Denklemleri birlikte çözünce her şeklin değeri bulunur:'),
        h('div', { sinif: 'sekil-degerler', 'data-testid': 'agirlik-degerler' },
          c.degerler.map((d) => h('span', { sinif: 'sekil-deger', 'data-sekil': d.sekil }, sekilEl(d.sekil), h('b', {}, ' = ' + d.deger)))),
        h('p', { sinif: 'toplam-metni', 'data-testid': 'agirlik-ifade' }, 'Sorulan toplam: ', c.ifade));
    },
  };
}

// ---------- Hafıza Izgarası ----------
export function hafizaBileseni(soru, { gonderTetik }) {
  const n = soru.n, isaretli = new Set(), zamanlar = [];
  let asama = 'bekle';
  const durumEl = h('p', { sinif: 'canli', role: 'status', 'data-testid': 'hz-durum' });
  const kareler = Array.from({ length: n * n }, (_, i) => h('button', {
    type: 'button', sinif: 'hz-kare', 'data-testid': 'hz-' + i, 'aria-pressed': 'false', disabled: true,
    'aria-label': `satır ${Math.floor(i / n) + 1}, sütun ${(i % n) + 1}`, onclick: () => degistir(i),
  }));
  const izgara = h('div', { sinif: 'hafiza-izgara', style: `grid-template-columns:repeat(${n},1fr)`, 'data-testid': 'hz-izgara' }, kareler);
  const sayac = () => `İşaretlenen: ${isaretli.size} / ${soru.hedef}`;
  function degistir(i) {
    if (asama !== 'oyna') return;
    const vardi = isaretli.has(i);
    if (vardi) isaretli.delete(i); else isaretli.add(i);
    kareler[i].classList.toggle('secili', !vardi);
    kareler[i].setAttribute('aria-pressed', String(!vardi));
    durumEl.textContent = sayac();
  }
  const el = h('div', { 'data-asama': 'bekle' },
    h('p', { sinif: 'soru-baslik' }, 'Deseni aklında tut, sonra işaretle.'),
    h('p', { sinif: 'soluk' }, `Parlayan ${soru.hedef} kare ${soru.gosterSn} saniye gösterilir, sonra gizlenir. Hangi kareler parladıysa onları işaretleyip gönder. Yanlış işaretler doğruları götürür.`),
    h('p', { sinif: 'not', 'data-testid': 'hz-uyari' }, 'Tekrar denemede desen yeniden gösterilmez. Süre, desen gizlendikten sonra başlar.'),
    h('div', { sinif: 'oyun-alani hafiza-kap' }, izgara), durumEl);
  function asamaYaz(a) { asama = a; el.dataset.asama = a; }
  return {
    el,
    hazirla: () => new Promise((coz) => {
      asamaYaz('goster');
      soru.desen.forEach((i) => kareler[i].classList.add('acik'));
      let kalan = soru.gosterSn;
      durumEl.textContent = `Deseni aklında tut: ${kalan}`;
      const tik = () => {
        kalan--;
        if (kalan > 0) { durumEl.textContent = `Deseni aklında tut: ${kalan}`; zamanlar.push(setTimeout(tik, 1000)); return; }
        kareler.forEach((k) => { k.classList.remove('acik'); k.disabled = false; });
        asamaYaz('oyna');
        durumEl.textContent = 'Parlayan kareleri işaretle. ' + sayac();
        coz();
      };
      zamanlar.push(setTimeout(tik, 1000));
    }),
    temizle: () => zamanlar.forEach(clearTimeout),
    tekrarNotu: 'Tekrar denemede desen yeniden gösterilmez.',
    gonder: () => {
      if (asama !== 'oyna') return { bos: true, mesaj: 'Önce deseni izle.' };
      if (!isaretli.size) return { bos: true, mesaj: 'En az bir kare işaretle.' };
      const d = hafizaDegerlendir(soru, [...isaretli]);
      return {
        dogru: d.tam, bulunan: d.dogru, toplam: d.hedef,
        ozet: `${d.dogru} doğru, ${d.yanlis} yanlış kare işaretledin.`,
        puanFn: (ms, limit, deneme) => hafizaPuanla(d.dogru, d.yanlis, d.hedef, ms, limit, deneme),
      };
    },
    tekrar: () => {
      isaretli.clear();
      kareler.forEach((k) => { k.classList.remove('secili'); k.setAttribute('aria-pressed', 'false'); });
      asamaYaz('oyna');
      durumEl.textContent = 'Desen tekrar gösterilmez; hafızandan işaretle. ' + sayac();
    },
    cevapMetni: () => `Desen: ${soru.desen.map((i) => i + 1).join(', ')}.`,
    cevapGoster: () => {
      zamanlar.forEach(clearTimeout);
      asamaYaz('cevap');
      const c = hafizaCevabi(soru, [...isaretli]);
      const durumDe = (i) => (c.dogru.includes(i) ? 'dogru' : c.yanlis.includes(i) ? 'yanlis' : c.kacirilan.includes(i) ? 'kacirilan' : '');
      const simge = { dogru: '✓', yanlis: '✗', kacirilan: '●' };
      const mini = h('div', { sinif: 'hafiza-izgara kucuk', style: `grid-template-columns:repeat(${n},1fr)`, 'data-testid': 'hz-cevap-izgara' },
        Array.from({ length: n * n }, (_, i) => h('span', { sinif: 'hz-kare ' + durumDe(i), 'data-durum': durumDe(i) || 'bos', 'data-i': i }, simge[durumDe(i)] || '')));
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Desen yeniden gösterildi'),
        h('div', { sinif: 'say', 'data-testid': 'cevap-sayi' }, c.desen.length, h('small', {}, ' parlayan kare')),
        mini,
        h('p', { sinif: 'soluk' }, 'Yeşil ✓ doğru bildiğin, kırmızı ✗ yanlış işaretin, mavi ● kaçırdığın karedir.'),
        h('p', { sinif: 'toplam-metni' }, `${c.dogru.length} doğru · ${c.yanlis.length} yanlış · ${c.kacirilan.length} kaçırılan`));
    },
  };
}

// ---------- Gizli Sayı ----------
export function gizliBileseni(soru, { gonderTetik }) {
  const gecmis = [];
  const giris = h('input', { type: 'text', inputmode: DAR() ? 'none' : 'numeric', maxlength: soru.hane, autocomplete: 'off', 'data-testid': 'gizli-giris', 'aria-label': `${soru.hane} haneli tahmin`, placeholder: '····' });
  const tus = tusTakimi(giris, soru.hane);
  const sayac = h('div', { sinif: 'gizli-sayac', 'data-testid': 'gizli-sayac', role: 'status' });
  const liste = h('ol', { sinif: 'gizli-gecmis', 'data-testid': 'gizli-gecmis', 'aria-label': 'Tahmin geçmişi' });
  const guncelle = () => {
    const temiz = [...giris.value].filter((c, i, a) => /\d/.test(c) && a.indexOf(c) === i).slice(0, soru.hane).join('');
    if (temiz !== giris.value) giris.value = temiz;
    tus.querySelectorAll('[data-testid^="tus-"]').forEach((b) => {
      const d = b.dataset.testid.slice(4);
      if (/^\d$/.test(d)) b.disabled = giris.value.includes(d);
    });
  };
  const sayacYaz = () => { sayac.textContent = `Tahmin ${gecmis.length} / ${soru.enCok}`; };
  giris.addEventListener('input', guncelle);
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') gonderTetik(); });
  sayacYaz();
  const satir = (g, no) => h('li', { 'data-testid': 'gizli-satir', 'data-tahmin': g.tahmin },
    h('span', { sinif: 'no' }, no + '.'),
    h('span', { sinif: 'rakamlar' }, [...g.tahmin].map((c) => h('span', {}, c))),
    h('span', { sinif: 'sayi dogru-yer', 'data-testid': 'ip-dogru', 'aria-label': `${g.dogruYer} doğru` }, String(g.dogruYer)),
    h('span', { sinif: 'sayi yanlis-yer', 'data-testid': 'ip-yanlis', 'aria-label': `${g.yanlisYer} yanlış` }, String(g.yanlisYer)));
  const baslik = h('div', { sinif: 'gizli-baslik', 'data-testid': 'gizli-baslik' },
    h('span'), h('span', {}, 'Tahmin'), h('span', { sinif: 'b-dogru' }, 'Doğru'), h('span', { sinif: 'b-yanlis' }, 'Yanlış'));
  const ipucuSatiri = h('p', { sinif: 'soluk gizli-ipucu-satiri', 'data-testid': 'gizli-ipucu-satiri' }, 'Doğru: rakam da yeri de doğru · Yanlış: rakam var ama yeri yanlış');
  const el = h('div', {},
    h('p', { sinif: 'soru-baslik' }, 'Gizli sayıyı bul.'),
    h('p', { sinif: 'soluk' }, `${soru.hane} haneli, rakamları birbirinden farklı bir sayı tuttum; ilk hane 0 olabilir. En çok ${soru.enCok} tahmin hakkın var. Her tahminden sonra kaç rakamın Doğru, kaçının Yanlış olduğunu söylerim.`),
    sayac, ipucuSatiri, baslik, liste,
    h('div', { sinif: 'cevap-satir' }, giris), tus,
    h('p', { sinif: 'soluk kucuk-yazi' }, '"Tekrar dene" aynı sayıyı baştan başlatır; yeni hak sayılmaz, deneme tavanı uygulanır.'));
  setTimeout(() => { if (!DAR()) giris.focus(); }, 50);
  return {
    el, surekli: true,
    gonder: () => {
      const t = giris.value, g = gizliGecerli(t, soru.hane);
      if (!g.ok) return { bos: true, mesaj: g.hata };
      if (gecmis.some((x) => x.tahmin === t)) return { bos: true, mesaj: 'Bu tahmini zaten denedin.' };
      const kayit = { tahmin: t, ...gizliIpucu(soru.gizli, t) };
      gecmis.push(kayit);
      liste.append(satir(kayit, gecmis.length));
      sayacYaz();
      giris.value = ''; guncelle();
      if (t === soru.gizli) return { dogru: true, surekli: true };
      return gecmis.length >= soru.enCok ? { dogru: false, surekli: true, bitti: true } : { dogru: false, surekli: true, devam: true };
    },
    tekrar: () => { gecmis.length = 0; liste.replaceChildren(); giris.value = ''; guncelle(); sayacYaz(); if (!DAR()) giris.focus(); },
    ozetDogru: () => `${gecmis.length}. tahminde buldun`,
    dogruPuan: (ms, limit, deneme) => gizliPuanla(gecmis.length, true, ms, limit, deneme),
    cevapMetni: () => gizliCevabi(soru).metin,
    cevapGoster: () => {
      const c = gizliCevabi(soru);
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Gizli sayı'),
        h('div', { sinif: 'say dev gizli-cevap', 'data-testid': 'cevap-sayi' }, c.gizli),
        h('p', { sinif: 'soluk' }, `${gecmis.length} tahmin kullandın. Yukarıdaki ipuçlarını bu sayıyla karşılaştırabilirsin.`));
    },
  };
}
