import { h, sn } from '../ui/dom.js';
import { OYUN_ADI, OYUNLAR } from '../cekirdek/gunluk.js';

export async function goster(ctx, kok) {
  const i = await ctx.depo.istatistik(ctx.kullanici);
  const seri = await ctx.depo.seri(ctx.kullanici, ctx.tarih);
  const kutu = (etiket, deger, birim, tid) => h('div', { sinif: 'kart istat' }, h('div', { sinif: 'etiket' }, etiket), h('div', { sinif: 'say', 'data-testid': tid }, deger, birim ? h('small', {}, ' ' + birim) : null));
  kok.replaceChildren(h('div', { sinif: 'sutun giris-anim' },
    h('div', { sinif: 'profil-baslik' },
      h('span', { sinif: 'avatar', 'aria-hidden': 'true' }, ctx.kullanici.slice(0, 1).toLocaleUpperCase('tr')),
      h('div', {}, h('h1', {}, ctx.kullanici), h('p', { sinif: 'soluk' }, i.toplamOyun ? 'Kişisel istatistikler (bu cihazdaki kayıtlara göre).' : 'Henüz oynanmış oyun yok.'))),
    h('div', { sinif: 'izgara' },
      kutu('En yüksek puan', i.enYuksekPuan, 'tek soru', 'st-puan'),
      kutu('Ortalama süre', i.toplamOyun ? sn(i.ortSureMs) : '-', '', 'st-sure'),
      kutu('Toplam oyun', i.toplamOyun, 'soru', 'st-toplam'),
      kutu('Başarı', i.toplamOyun ? '%' + i.basariYuzde : '-', i.toplamOyun ? `${i.dogruSayisi}/${i.toplamOyun} doğru` : '', 'st-basari'),
      kutu('Mevcut seri', seri.mevcut, 'gün', 'st-seri'),
      kutu('Seri rekoru', seri.rekor, 'gün', 'st-rekor'),
      kutu('Cevap görülen', i.cevapGorulen, 'soru (yanlış sayılır)', 'st-cevap')),
    h('section', { sinif: 'kart' },
      h('h2', {}, 'Oyunlara göre'),
      h('ul', { sinif: 'liste oyun-istat', 'data-testid': 'oyun-bazli' }, OYUNLAR.map((o) => {
        const x = i.oyunBazli[o];
        return h('li', { 'data-oyun': o },
          h('span', {}, OYUN_ADI[o]),
          h('span', { sinif: 'soluk' }, x.adet ? `${x.dogru}/${x.adet} doğru · en yüksek ${x.enYuksekPuan}` : 'henüz oynanmadı'));
      }))),
    h('div', { sinif: 'sira-dugme' },
      h('button', { sinif: 'dugme', type: 'button', 'data-testid': 'cikis', onclick: async () => { await ctx.depo.cikisYap(); ctx.git('#/giris'); } }, 'Çıkış yap'))));
}
