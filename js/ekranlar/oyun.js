// Tek soru ekranı: geri sayım halkası, cevap, tekrar dene, cevabı gör, puan animasyonu.
// mod: 'challenge' (kayıtlı, deneme tavanlı) | 'antrenman' (sınırsız deneme, puansız).
// Durumlar: 'oynuyor' -> (yanlış) 'yanlis' -> (tekrar dene) 'oynuyor' ... -> 'kilit'.
// Kilit: doğru cevap, süre dolması, "cevabı gör" ya da "geç". Kayıt yalnız kilitlenince yazılır.
import { h, sayiyaSay, sn, onayPenceresi, acikOnayiKapat } from '../ui/dom.js';
import { gunlukSorular, soruUret, OYUN_ADI, OYUNLAR } from '../cekirdek/gunluk.js';
import { puanla, kismiPuanla, denemeTavani, SURE_LIMIT_MS } from '../cekirdek/puan.js';
import { kupBileseni, islemBileseni, dikdortgenBileseni } from './oyun-parcalari.js';
import { agirlikBileseni, hafizaBileseni, gizliBileseni } from './oyun-parcalari-yeni.js';

const BILESEN = { kup: kupBileseni, islem: islemBileseni, dikdortgen: dikdortgenBileseni, agirlik: agirlikBileseni, hafiza: hafizaBileseni, gizli: gizliBileseni };
const SON = OYUNLAR.length - 1; // son günlük sorunun sırası
const SIFIR = { taban: 0, bonus: 0, toplam: 0 };
const HALKA_R = 26, HALKA_C = 2 * Math.PI * HALKA_R;

export async function goster(ctx, kok, [mod, p]) {
  let oyun, soru, idx = -1;
  const challenge = mod === 'challenge';
  if (challenge) {
    idx = Number(p);
    const s = gunlukSorular(ctx.tarih)[idx];
    if (!s) return ctx.git('#/challenge');
    ({ oyun, soru } = s);
    const durum = await ctx.depo.gunlukDurum(ctx.kullanici, ctx.tarih);
    if (durum.biten.includes(oyun)) return ctx.git(idx < SON ? `#/oyun/challenge/${idx + 1}` : '#/sonuc');
  } else {
    oyun = p;
    if (!OYUNLAR.includes(oyun)) return ctx.git('#/');
    soru = soruUret(oyun, 'antrenman-' + Math.random().toString(36).slice(2), 'orta');
  }

  const LIMIT = ctx.sureLimitMs || SURE_LIMIT_MS; // sureLimitMs: yalnız test kancası
  let t0 = performance.now(); // hazırlık (ör. Hafıza deseni) bitince sıfırlanır
  const gecen = () => Math.min(LIMIT, Math.round(performance.now() - t0));
  let durum = 'oynuyor', deneme = 0, sonYanlis = null, sonrakiEl = null, zamanlayici = null, bitti = false;

  const sayiEl = h('span', { 'data-testid': 'sayac', role: 'timer' }, String(Math.ceil(LIMIT / 1000)));
  const halka = h('div', { sinif: 'halka', html: `<svg viewBox="0 0 64 64" width="64" height="64" aria-hidden="true"><circle class="iz" cx="32" cy="32" r="${HALKA_R}"/><circle class="ilerle" cx="32" cy="32" r="${HALKA_R}" stroke-dasharray="${HALKA_C.toFixed(2)}" stroke-dashoffset="0"/></svg>` }, sayiEl);
  const halkaYay = halka.querySelector('.ilerle');
  const adimMetni = challenge ? `${idx + 1}/${OYUNLAR.length}` : 'Antrenman';
  const bar = h('div', { sinif: 'ilerleme', 'aria-label': 'ilerleme' },
    OYUNLAR.map((_, i) => h('span', { sinif: 'nokta' + (challenge ? (i === idx ? ' su' : i < idx ? ' bitti' : '') : (i === OYUNLAR.indexOf(oyun) ? ' su' : '')) })));
  const kart = h('div', { sinif: 'kart oyun-karti giris-anim', 'data-testid': 'oyun-karti', 'data-oyun': oyun });
  const geri = h('div', { 'data-testid': 'geri-bildirim' });
  const eylem = h('div', { sinif: 'eylem' });
  const ipucu = h('div', { sinif: 'ipucu', role: 'status' });

  const bilesen = BILESEN[oyun](soru, { gonderTetik: () => gonder(), otomatikBitir: () => gonder() });
  const gonderBtn = h('button', { type: 'button', sinif: 'dugme ana buyuk-dugme', 'data-testid': 'gonder', onclick: () => gonder() }, oyun === 'dikdortgen' ? 'Bitir' : oyun === 'gizli' ? 'Tahmin et' : 'Gönder');
  const cevapBtn = (ek = '') => h('button', { type: 'button', sinif: 'dugme hayalet' + ek, 'data-testid': 'cevabi-gor', onclick: cevabiGorIste }, 'Cevabı gör');

  const gecBtn = () => h('button', { type: 'button', sinif: 'dugme hayalet', 'data-testid': 'sonraki', onclick: () => kilitle('pas') }, challenge ? (idx < SON ? 'Geç' : 'Geç ve bitir') : 'Yeni soru');
  function eylemCiz() {
    if (durum !== 'oynuyor') return eylem.replaceChildren();
    // Sürekli oyunda (Gizli Sayı) yanlış tahmin kilitlemez; Tekrar dene ve Geç oynarken de görünür.
    eylem.replaceChildren(gonderBtn, bilesen.surekli
      ? h('div', { sinif: 'eylem-uclu' }, h('button', { type: 'button', sinif: 'dugme hayalet', 'data-testid': 'tekrar', onclick: yenidenBasla }, 'Tekrar dene'), cevapBtn(), gecBtn())
      : cevapBtn());
  }
  kart.append(
    h('div', { sinif: 'oyun-ust' },
      h('div', { sinif: 'oyun-baslik' },
        h('div', { sinif: 'adim-etiketi' }, h('span', { sinif: 'adim-no', 'data-testid': 'adim-no' }, adimMetni), challenge ? h('span', { sinif: 'soluk' }, 'Günlük Challenge') : h('span', { sinif: 'soluk' }, 'puansız · sınırsız deneme')),
        h('h2', {}, OYUN_ADI[oyun])),
      halka),
    bar, bilesen.el, ipucu, eylem, geri);
  eylemCiz();
  kok.replaceChildren(kart);
  ctx.enter = () => {
    if (durum === 'oynuyor') gonder();
    else if (durum === 'yanlis') tekrarDene();
    else if (durum === 'kilit') sonrakiEl?.click();
  };

  function sayaciBaslat() {
    t0 = performance.now();
    zamanlayici = setInterval(() => {
      const kalan = Math.max(0, LIMIT - (performance.now() - t0));
      sayiEl.textContent = Math.ceil(kalan / 1000);
      halkaYay.style.strokeDashoffset = (HALKA_C * (1 - kalan / LIMIT)).toFixed(2);
      halka.classList.toggle('az', kalan < Math.min(10000, LIMIT / 3));
      if (kalan <= 0) kilitle('sure');
    }, 100);
  }
  ctx.temizle = () => { bitti = true; clearInterval(zamanlayici); bilesen.temizle?.(); acikOnayiKapat(); };
  if (bilesen.hazirla) {
    // Süre, hazırlık (desen gösterimi) bittikten sonra başlar.
    durum = 'hazirlik'; eylemCiz();
    bilesen.hazirla().then(() => { if (bitti) return; durum = 'oynuyor'; eylemCiz(); sayaciBaslat(); });
  } else sayaciBaslat();

  function bildir(m) {
    ipucu.textContent = m;
    setTimeout(() => { if (ipucu.textContent === m) ipucu.textContent = ''; }, 2200);
  }
  const vurgu = (sinif) => { kart.classList.remove('parla', 'salla'); void kart.offsetWidth; kart.classList.add(sinif); };

  function gonder() {
    if (durum !== 'oynuyor') return;
    const sonuc = bilesen.gonder();
    if (sonuc.bos) return bildir(sonuc.mesaj || 'Önce bir cevap gir.');
    if (!sonuc.surekli) deneme++;
    const sureMs = gecen();
    if (sonuc.dogru) return kilitle('dogru');
    if (sonuc.bitti) return kilitle('hak');
    if (sonuc.devam) return vurgu('salla');
    const puan = sonuc.puanFn ? sonuc.puanFn(sureMs, LIMIT, deneme)
      : (sonuc.toplam > 0 && sonuc.bulunan > 0 ? kismiPuanla(sonuc.bulunan, sonuc.toplam, sureMs, LIMIT, deneme) : SIFIR);
    const kismi = sonuc.puanFn ? puan.toplam > 0 : (sonuc.toplam > 0 && sonuc.bulunan > 0);
    sonYanlis = { puan, kismi, sonuc };
    durum = 'yanlis';
    bilesen.el.inert = true; kart.classList.add('kilitli');
    eylemCiz(); vurgu('salla');
    const puanEl = h('div', { sinif: 'buyuk', 'data-testid': 'puan' }, '0');
    const sonrakiTavan = Math.round(denemeTavani(deneme + 1) * 100);
    const tekrarNotu = bilesen.tekrarNotu ? ' ' + bilesen.tekrarNotu : '';
    geri.replaceChildren(h('div', { sinif: 'sonuc-kat yanlis', 'data-testid': 'yanlis', role: 'status' },
      h('div', { sinif: 'etiket' }, kismi ? 'Kısmi puan' : 'Olmadı'),
      challenge ? puanEl : null,
      h('p', { sinif: 'soluk' }, sonuc.ozet ? sonuc.ozet + ' ' : (kismi ? `${sonuc.bulunan}/${sonuc.toplam} bulundu. ` : 'Cevap yanlış. '), `Deneme ${deneme}.`),
      h('p', { sinif: 'soluk kucuk-yazi', 'data-testid': 'deneme-notu' }, (challenge ? `Tekrar denersen bu soruda en çok %${sonrakiTavan} puan alırsın (hız bonusu dahil). Süre akmaya devam eder.` : 'Antrenmanda deneme sınırsız, puan yok.') + tekrarNotu),
      h('div', { sinif: 'eylem' },
        h('button', { type: 'button', sinif: 'dugme ana buyuk-dugme', 'data-testid': 'tekrar', onclick: tekrarDene }, 'Tekrar dene'),
        cevapBtn(),
        gecBtn())));
    if (challenge) sayiyaSay(puanEl, puan.toplam);
  }

  // Sürekli oyunda (Gizli Sayı) "Tekrar dene": aynı soruyu baştan başlatır, deneme sayılır (tavan uygulanır).
  function yenidenBasla() {
    if (durum !== 'oynuyor') return;
    deneme = Math.max(1, deneme) + 1;
    bilesen.tekrar();
    bildir(challenge ? `Baştan başladın: bu soruda en çok %${Math.round(denemeTavani(deneme) * 100)} puan alırsın.` : 'Baştan başladın.');
  }

  function tekrarDene() {
    if (durum !== 'yanlis') return;
    durum = 'oynuyor';
    geri.replaceChildren(); bilesen.el.inert = false; kart.classList.remove('kilitli');
    eylemCiz(); bilesen.tekrar();
  }

  async function cevabiGorIste() {
    if (durum === 'kilit') return;
    const onay = await onayPenceresi({
      baslik: 'Cevabı görmek istiyor musun?',
      metin: challenge ? 'Bu soru 0 puan olur, yanlış sayılır ve kilitlenir. Gün tamamlanmış sayılır, serin bozulmaz.' : 'Cevap gösterilir ve soru kilitlenir.',
      evet: 'Cevabı gör', hayir: 'Vazgeç',
    });
    if (onay && durum !== 'kilit') kilitle('cevap');
  }

  // neden: 'dogru' | 'sure' | 'cevap' | 'pas'
  async function kilitle(neden) {
    if (durum === 'kilit') return;
    durum = 'kilit';
    clearInterval(zamanlayici); acikOnayiKapat();
    const sureMs = gecen();
    const dogru = neden === 'dogru';
    const puan = dogru ? (bilesen.dogruPuan ? bilesen.dogruPuan(sureMs, LIMIT, Math.max(1, deneme)) : puanla(true, sureMs, LIMIT, Math.max(1, deneme)))
      : neden === 'cevap' ? SIFIR : (sonYanlis ? sonYanlis.puan : SIFIR);
    const sonraki = challenge ? (idx < SON ? `#/oyun/challenge/${idx + 1}` : '#/sonuc') : null;
    let kayitHata = null;
    if (challenge) {
      try {
        await ctx.depo.skorKaydet({ kullanici: ctx.kullanici, tarih: ctx.tarih, oyun, puan: puan.toplam, sureMs, dogru, denemeSayisi: Math.max(1, deneme), cevapGoruldu: neden === 'cevap' });
      } catch (e) { kayitHata = e.message; }
    }
    if (neden === 'pas') {
      if (challenge) return ctx.git(sonraki);
      ctx.temizle?.(); return goster(ctx, kok, [mod, p]);
    }
    bilesen.el.inert = true; kart.classList.add('kilitli');
    eylemCiz();
    const goster_ = !dogru; // süre doldu / cevap görüldü: doğru cevabı göster
    const panel = goster_ ? bilesen.cevapGoster() : null;
    if (goster_) kart.classList.remove('kilitli'); // tabloda vurgulanan cevap soluk görünmesin
    const puanEl = h('div', { sinif: 'buyuk', 'data-testid': 'puan' }, challenge ? '0' : (dogru ? '✓' : '·'));
    const etiket = dogru ? 'Doğru!' : neden === 'cevap' ? 'Cevap görüldü' : neden === 'hak' ? 'Tahmin hakkın bitti' : 'Süre doldu';
    let alt;
    if (dogru) {
      const ozetD = bilesen.ozetDogru ? bilesen.ozetDogru() + ' · ' : '';
      alt = challenge
        ? `${ozetD}${puan.taban} + ${puan.bonus} hız bonusu · ${sn(sureMs)}${deneme > 1 ? ` · ${deneme}. denemede (en çok %${Math.round(denemeTavani(deneme) * 100)})` : ''}`
        : `${ozetD}${sn(sureMs)} · ${deneme}. denemede`;
    } else if (neden === 'hak') {
      alt = challenge ? 'Tüm tahmin haklarını kullandın · 0 puan' : 'Antrenman: puan yok';
    } else if (neden === 'cevap') {
      alt = challenge ? '0 puan · bu soru yanlış sayılır · seri bozulmaz' : 'Antrenman: puan yok';
    } else {
      alt = challenge ? (puan.toplam ? `Son denemendeki kısmi puan yazıldı · ${sonYanlis.sonuc.bulunan}/${sonYanlis.sonuc.toplam} bulundu` : 'Bu soru 0 puan.') : 'Antrenman: puan yok';
    }
    sonrakiEl = challenge
      ? h('a', { sinif: 'dugme ana buyuk-dugme', href: sonraki, 'data-testid': 'sonraki' }, idx < SON ? 'Sonraki soru' : 'Sonucu gör')
      : h('button', { type: 'button', sinif: 'dugme ana buyuk-dugme', 'data-testid': 'sonraki', onclick: () => { ctx.temizle?.(); goster(ctx, kok, [mod, p]); } }, 'Yeni soru');
    geri.replaceChildren(h('div', { sinif: 'sonuc-kat ' + (dogru ? 'dogru' : 'yanlis'), 'data-testid': dogru ? 'dogru' : 'kilit', 'data-neden': neden, role: 'status' },
      h('div', { sinif: 'etiket' }, etiket),
      puanEl,
      h('p', { sinif: 'soluk', 'data-testid': 'puan-aciklama' }, alt),
      kayitHata ? h('p', { sinif: 'hata' }, kayitHata) : null,
      panel,
      h('div', { sinif: 'eylem' }, sonrakiEl, !challenge ? h('a', { sinif: 'dugme hayalet', href: '#/' }, 'Ana sayfa') : null)));
    if (challenge) sayiyaSay(puanEl, puan.toplam);
    if (dogru) vurgu('parla');
    geri.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  }
}
