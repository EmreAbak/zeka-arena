import { h, sn, yakinda } from '../ui/dom.js';

export async function goster(ctx, kok, args, durum = { sekme: 'genel' }) {
  const ark = await ctx.depo.arkadaslar(ctx.kullanici);
  const satirlar = await ctx.depo.siralama(ctx.tarih, durum.sekme === 'arkadas' ? { arkadasKullanici: ctx.kullanici } : {});
  const hata = h('div', { sinif: 'hata', role: 'alert', 'data-testid': 'ark-hata' });
  const giris = h('input', { type: 'text', 'data-testid': 'ark-ad', 'aria-label': 'Arkadaş kullanıcı adı', placeholder: 'kullanıcı adı' });
  const yenile = () => goster(ctx, kok, args, durum);
  const sekme = (ad, anahtar, tid) => h('button', { type: 'button', sinif: 'dugme' + (durum.sekme === anahtar ? ' secili' : ''), 'aria-pressed': durum.sekme === anahtar ? 'true' : 'false', 'data-testid': tid, onclick: () => { durum.sekme = anahtar; yenile(); } }, ad);
  kok.replaceChildren(h('div', { sinif: 'sutun giris-anim' },
    h('div', { sinif: 'kart' },
      h('div', { sinif: 'etiket' }, `Günlük sıralama · ${ctx.tarih}`),
      h('h1', {}, 'Sıralama'),
      h('p', { sinif: 'soluk' }, 'Yalnız bu cihazdaki kullanıcılar; 6 soruyu bitirenler sıralanır. Eşitlikte kısa süre öne geçer.'),
      h('div', { sinif: 'sekmeler' }, sekme('Genel', 'genel', 'sekme-genel'), sekme('Arkadaşlarım', 'arkadas', 'sekme-arkadas')),
      satirlar.length
        ? h('table', { sinif: 'siralama', 'data-testid': 'siralama-tablo' },
          h('thead', {}, h('tr', {}, h('th', {}, '#'), h('th', {}, 'Oyuncu'), h('th', { sinif: 'sag' }, 'Puan'), h('th', { sinif: 'sag' }, 'Süre'))),
          h('tbody', {}, satirlar.map((s) => h('tr', { sinif: s.kullanici === ctx.kullanici ? 'ben' : '', 'data-kullanici': s.kullanici },
            h('td', {}, h('span', { sinif: 'madalya' + (s.sira === 1 ? ' m1' : '') }, s.sira)),
            h('td', {}, s.kullanici, ark.includes(s.kullanici) ? ' ★' : ''),
            h('td', { sinif: 'sag' }, s.puan), h('td', { sinif: 'sag' }, sn(s.sureMs))))))
        : h('p', { sinif: 'soluk', 'data-testid': 'siralama-bos' }, 'Henüz challenge\'ı bitiren yok.')),
    h('div', { sinif: 'kart' },
      h('h2', {}, 'Arkadaşlar (yerel)'),
      h('form', { onsubmit: async (e) => { e.preventDefault(); try { await ctx.depo.arkadasEkle(ctx.kullanici, giris.value); yenile(); } catch (x) { hata.textContent = x.message; } } },
        h('div', { sinif: 'cevap-satir' }, giris, h('button', { sinif: 'dugme ana', type: 'submit', 'data-testid': 'ark-ekle' }, 'Ekle')), hata),
      h('ul', { sinif: 'liste', 'data-testid': 'ark-liste', style: 'margin-top:10px' }, ark.map((a) => h('li', {}, a, h('button', { sinif: 'dugme', type: 'button', onclick: async () => { await ctx.depo.arkadasSil(ctx.kullanici, a); yenile(); } }, 'Çıkar')))),
      h('p', { sinif: 'not' }, 'Arkadaş eklemek yalnız bu cihazda kayıtlı kullanıcılar arasında çalışır; karşı tarafa bildirim gitmez.')),
    yakinda('Canlı Sıralama', 'Çevrimiçi, cihazlar arası sıralama sunucu gelince açılacak.')));
}
