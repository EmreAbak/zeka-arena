import { h, yakinda, sn } from '../ui/dom.js';
import { OYUN_ADI, OYUNLAR } from '../cekirdek/gunluk.js';
import { PLATFORM_ADI, PLATFORM_ALT_BASLIK } from '../ayar.js';

const OYUN_ACIKLAMA = {
  kup: 'Yığındaki tüm küpleri say.',
  islem: 'Verilen sayılarla hedefe ulaş.',
  dikdortgen: 'Hedef toplamlı tüm dikdörtgenleri bul.',
  agirlik: 'Şekil denklemlerini çöz, soru işaretini bul.',
  hafiza: 'Parlayan kareleri aklında tut, işaretle.',
  gizli: '4 haneli gizli sayıyı ipuçlarıyla bul.',
};
const tarihMetni = (t) => new Date(t + 'T12:00:00').toLocaleDateString('tr-TR', { day: 'numeric', month: 'long', weekday: 'long' });

export async function goster(ctx, kok) {
  let gunluk, onizleme = [];
  if (ctx.kullanici) {
    const d = await ctx.depo.gunlukDurum(ctx.kullanici, ctx.tarih);
    const seri = await ctx.depo.seri(ctx.kullanici, ctx.tarih);
    onizleme = (await ctx.depo.siralama(ctx.tarih)).slice(0, 3);
    const toplam = d.kayitlar.reduce((t, x) => t + x.puan, 0);
    const istatistikler = h('div', { sinif: 'mini-istat', 'data-testid': 'ana-durum' },
      h('div', {}, h('b', {}, `${d.biten.length}/${OYUNLAR.length}`), h('span', {}, d.tamam ? 'tamam' : 'bugün')),
      h('div', {}, h('b', {}, seri.mevcut), h('span', {}, `gün seri (rekor ${seri.rekor})`)),
      h('div', {}, h('b', {}, toplam), h('span', {}, 'bugünkü puan')));
    gunluk = h('div', { sinif: 'kart gunluk-kart' },
      h('div', { sinif: 'etiket' }, `Günlük Challenge · ${tarihMetni(ctx.tarih)}`),
      h('h1', {}, d.tamam ? 'Bugünkü challenge tamam' : `Bugünün ${OYUNLAR.length} sorusu`),
      h('div', { sinif: 'ilerleme genis', 'aria-label': 'günlük ilerleme' }, OYUNLAR.map((o) => h('span', { sinif: 'nokta' + (d.biten.includes(o) ? ' bitti' : '') }))),
      istatistikler,
      h('a', { sinif: 'dugme ana buyuk-dugme', href: d.tamam ? '#/sonuc' : '#/challenge', 'data-testid': 'baslat' }, d.tamam ? 'Sonucu gör' : d.biten.length ? 'Devam et' : 'Başla'));
  } else {
    gunluk = h('div', { sinif: 'kart gunluk-kart' },
      h('div', { sinif: 'etiket' }, `Günlük Challenge · ${tarihMetni(ctx.tarih)}`),
      h('h1', {}, `Herkesle aynı ${OYUNLAR.length} soru`),
      h('p', { sinif: 'soluk' }, 'Küp say, hedefe ulaş, şekilleri çöz, deseni ezberle, gizli sayıyı bul. Doğru 100 puan + hız bonusu en çok 100. Oynamak için yerel bir kullanıcı adı oluştur.'),
      h('a', { sinif: 'dugme ana buyuk-dugme', href: '#/giris', 'data-testid': 'baslat' }, 'Kayıt ol / Giriş yap'));
  }
  kok.replaceChildren(h('div', { sinif: 'sutun giris-anim' },
    h('div', { sinif: 'karsilama' }, h('h1', { sinif: 'marka-baslik' }, PLATFORM_ADI), h('p', { sinif: 'soluk' }, PLATFORM_ALT_BASLIK)),
    gunluk,
    ctx.kullanici ? h('section', { sinif: 'kart' },
      h('div', { sinif: 'baslik-satir' }, h('h2', {}, 'Bugünün sıralaması'), h('a', { href: '#/siralama' }, 'Tümü')),
      onizleme.length
        ? h('ol', { sinif: 'onizleme', 'data-testid': 'siralama-onizleme' }, onizleme.map((s) => h('li', { sinif: s.kullanici === ctx.kullanici ? 'ben' : '' },
          h('span', { sinif: 'madalya' + (s.sira === 1 ? ' m1' : '') }, s.sira), h('span', { sinif: 'ad' }, s.kullanici), h('span', { sinif: 'soluk' }, sn(s.sureMs)), h('b', {}, s.puan))))
        : h('p', { sinif: 'soluk' }, 'Henüz challenge\'ı bitiren yok. İlk sen ol.')) : null,
    h('section', {},
      h('h2', {}, 'Antrenman'),
      h('div', { sinif: 'oyun-listesi' }, OYUNLAR.map((o) => h('a', { sinif: 'oyun-satir', href: `#/oyun/antrenman/${o}`, 'data-testid': 'antrenman-' + o },
        h('span', { sinif: 'oyun-ikon ' + o, 'aria-hidden': 'true' }),
        h('span', { sinif: 'oyun-metin' }, h('b', {}, OYUN_ADI[o]), h('span', { sinif: 'soluk' }, OYUN_ACIKLAMA[o] + ' Puansız, sınırsız deneme.')),
        h('span', { sinif: 'ok', 'aria-hidden': 'true' }, '›'))))),
    h('section', {},
      h('h2', {}, 'Çok yakında'),
      h('div', { sinif: 'sutun kucuk-bosluk' },
        yakinda('Canlı Yarışma', 'Arkadaşlarınla aynı anda yarış. Henüz çalışmıyor.'),
        yakinda('Yönetici Paneli', 'Soru ve kullanıcı yönetimi. Henüz çalışmıyor.'),
        yakinda('Çevrimiçi Sunucu', 'Sıralama ve arkadaşlar şimdilik yalnız bu cihazda.')))));
}
