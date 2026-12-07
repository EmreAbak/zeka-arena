import { h } from '../ui/dom.js';
import { OYUN_ADI, OYUNLAR } from '../cekirdek/gunluk.js';

export async function goster(ctx, kok) {
  const d = await ctx.depo.gunlukDurum(ctx.kullanici, ctx.tarih);
  const siradaki = OYUNLAR.findIndex((o) => !d.biten.includes(o));
  const adimlar = OYUNLAR.map((o, i) => {
    const k = d.kayitlar.find((x) => x.oyun === o);
    const not = !k ? 'bekliyor' : k.cevapGoruldu ? `cevap görüldü · ${k.puan} puan` : `${k.puan} puan${k.denemeSayisi > 1 ? ` · ${k.denemeSayisi}. deneme` : ''}`;
    return h('div', { sinif: 'adim' + (k ? (k.dogru ? ' bitti' : ' yanlis') : (i === siradaki ? ' sirada' : '')), 'data-testid': 'adim-' + o, 'data-cevap-goruldu': k && k.cevapGoruldu ? '1' : '0' },
      h('div', { sinif: 'no' }, k ? (k.dogru ? '✓' : '✗') : i + 1),
      h('div', { sinif: 'ad' }, OYUN_ADI[o]),
      h('div', { sinif: 'soluk' }, not));
  });
  kok.replaceChildren(h('div', { sinif: 'sutun giris-anim' },
    h('div', { sinif: 'kart' },
      h('div', { sinif: 'etiket' }, `Günlük Challenge · ${ctx.tarih}`),
      h('h1', {}, `Bugünün ${OYUNLAR.length} sorusu`),
      h('p', { sinif: 'soluk' }, 'Her soru 60 saniye. Her oyun günde bir kez oynanır; herkes aynı soruları görür. Yanlışta tekrar deneyebilirsin: 2. denemede en çok %50, 3. ve sonrasında en çok %25 puan.'),
      h('div', { sinif: 'adimlar' }, adimlar),
      h('div', { sinif: 'sira-dugme' }, d.tamam
        ? [h('a', { sinif: 'dugme ana buyuk-dugme', href: '#/sonuc', 'data-testid': 'challenge-sonuc' }, 'Sonucu gör'), h('a', { sinif: 'dugme', href: '#/siralama' }, 'Sıralama')]
        : h('a', { sinif: 'dugme ana buyuk-dugme', href: `#/oyun/challenge/${siradaki}`, 'data-testid': 'challenge-basla' }, d.biten.length ? 'Devam et' : 'Başla')))));
}
