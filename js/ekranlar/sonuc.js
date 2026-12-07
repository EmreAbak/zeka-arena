import { h, sayiyaSay, sn } from '../ui/dom.js';
import { OYUN_ADI, OYUNLAR } from '../cekirdek/gunluk.js';

export async function goster(ctx, kok) {
  const d = await ctx.depo.gunlukDurum(ctx.kullanici, ctx.tarih);
  if (!d.kayitlar.length) return ctx.git('#/challenge');
  const toplam = d.kayitlar.reduce((t, x) => t + x.puan, 0);
  const sure = d.kayitlar.reduce((t, x) => t + x.sureMs, 0);
  const seri = await ctx.depo.seri(ctx.kullanici, ctx.tarih);
  const sira = (await ctx.depo.siralama(ctx.tarih)).find((x) => x.kullanici === ctx.kullanici);
  const toplamEl = h('div', { sinif: 'say dev', 'data-testid': 'toplam-puan' }, '0');
  kok.replaceChildren(h('div', { sinif: 'sutun giris-anim' }, h('div', { sinif: 'kart sonuc-sayfa' },
    h('div', { sinif: 'etiket' }, d.tamam ? 'Challenge tamamlandı' : 'Challenge sürüyor'),
    toplamEl, h('p', { sinif: 'soluk' }, `toplam puan · toplam süre ${sn(sure)}`),
    h('div', { sinif: 'adimlar', style: 'text-align:left;margin:16px 0' },
      OYUNLAR.map((o) => {
        const k = d.kayitlar.find((x) => x.oyun === o);
        const durumMetni = !k ? 'oynanmadı' : k.cevapGoruldu ? 'yanlış sayıldı' : k.dogru ? (k.denemeSayisi > 1 ? `${k.denemeSayisi}. denemede doğru` : 'doğru') : 'yanlış';
        return h('div', { sinif: 'adim' + (k ? (k.dogru ? ' bitti' : ' yanlis') : ''), 'data-testid': 'sonuc-' + o, 'data-cevap-goruldu': k && k.cevapGoruldu ? '1' : '0' },
          h('div', { sinif: 'no' }, k ? (k.dogru ? '✓' : '✗') : '·'),
          h('div', { sinif: 'ad' }, OYUN_ADI[o], h('div', { sinif: 'soluk kucuk-yazi' }, durumMetni)),
          k && k.cevapGoruldu ? h('span', { sinif: 'rozet', 'data-testid': 'cevap-goruldu-isareti' }, 'cevap görüldü') : null,
          h('div', { sinif: 'puan-sag' }, k ? `${k.puan} p` : '-'));
      })),
    h('p', {}, sira ? `Bugünkü sıran: ${sira.sira}. ` : '', `Seri: ${seri.mevcut} gün · rekor ${seri.rekor} gün.`),
    h('div', { sinif: 'sira-dugme', style: 'justify-content:center' },
      !d.tamam ? h('a', { sinif: 'dugme ana buyuk-dugme', href: '#/challenge' }, 'Devam et') : null,
      h('a', { sinif: 'dugme ana', href: '#/siralama', 'data-testid': 'git-siralama' }, 'Günlük sıralama'),
      h('a', { sinif: 'dugme', href: '#/profil' }, 'Profil')))));
  sayiyaSay(toplamEl, toplam, 900);
}
