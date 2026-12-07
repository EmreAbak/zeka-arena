// Oyun bileşenleri. Her biri { el, gonder() -> {dogru}, tekrar(), cevapGoster() -> element, cevapMetni() } döner.
import { h } from '../ui/dom.js';
import { kupCiz } from '../oyunlar/kup/cizim.js';
import { kupSay } from '../oyunlar/kup/cozucu.js';
import { degerlendir, dogrula } from '../oyunlar/islem/ifade.js';
import { secimDogrula } from '../oyunlar/dikdortgen/sayim.js';
import { kupAciklama, islemCevabi, dikdortgenCevabi } from '../cekirdek/cevap.js';

export const DAR = () => window.matchMedia('(max-width: 640px)').matches;

// Ekran tuş takımı (mobil): rakam girişi. Dar ekranda görünür (CSS); sistem klavyesi açılmaz.
export function tusTakimi(giris, enCok = 4) {
  const yaz = (v) => { giris.value = v; giris.dispatchEvent(new Event('input', { bubbles: true })); };
  const tus = (etiket, tid, ek, f) => h('button', { type: 'button', sinif: 'tus ' + ek, 'data-testid': tid, 'aria-label': etiket === '⌫' ? 'sil' : etiket === 'C' ? 'temizle' : etiket, onclick: f }, etiket);
  const ekle = (n) => () => { if (giris.value.length < enCok) yaz(giris.value + n); };
  return h('div', { sinif: 'tus-takimi', 'data-testid': 'tus-takimi' },
    ...[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => tus(String(n), 'tus-' + n, '', ekle(n))),
    tus('C', 'tus-temizle', 'ikincil', () => yaz('')), tus('0', 'tus-0', '', ekle(0)), tus('⌫', 'tus-sil', 'ikincil', () => yaz(giris.value.slice(0, -1))));
}

export function kupBileseni(soru, { gonderTetik }) {
  const giris = h('input', { type: 'number', inputmode: DAR() ? 'none' : 'numeric', min: 0, 'data-testid': 'kup-cevap', 'aria-label': 'Toplam küp sayısı', placeholder: '?' });
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') gonderTetik(); });
  const el = h('div', {},
    h('p', { sinif: 'soru-baslik' }, 'Bu şekilde toplam kaç küp var?'),
    h('p', { sinif: 'soluk' }, 'Üst üste duran, arkada kalan ve görünmeyen küpleri de say.'),
    h('div', { sinif: 'oyun-alani', html: kupCiz(soru.yukseklik) }),
    h('div', { sinif: 'cevap-satir' }, giris), tusTakimi(giris));
  setTimeout(() => { if (!DAR()) giris.focus(); }, 50);
  return {
    el,
    gonder: () => ({ dogru: Number(giris.value) === kupSay(soru.yukseklik) && giris.value !== '', bos: giris.value === '' }),
    tekrar: () => { giris.value = ''; if (!DAR()) giris.focus(); },
    cevapMetni: () => `Doğru cevap: ${soru.cevap} küp.`,
    cevapGoster: () => {
      const k = kupAciklama(soru.yukseklik);
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Doğru cevap'),
        h('div', { sinif: 'say', 'data-testid': 'cevap-sayi' }, k.toplam, h('small', {}, ' küp')),
        h('p', { sinif: 'soluk' }, 'Şekle yukarıdan bakınca her kare bir sütundur; sayı, o sütundaki küp yüksekliğidir (alttaki ve arkada kalan küpler dahil). Boş kareler (·) küp içermez.'),
        h('div', { sinif: 'yuk-tablo', style: `grid-template-columns:repeat(${soru.yukseklik[0].length},1fr)`, 'data-testid': 'kup-yukseklikler' },
          soru.yukseklik.flat().map((v) => h('span', { sinif: 'yuk' + (v ? '' : ' bos') }, v || '·'))),
        h('p', { sinif: 'toplam-metni' }, 'Toplam: ', k.toplamMetni));
    },
  };
}

export function islemBileseni(soru, { gonderTetik }) {
  const giris = h('input', { type: 'text', inputmode: DAR() ? 'none' : 'text', autocomplete: 'off', 'data-testid': 'islem-giris', 'aria-label': 'İşlem zinciri', placeholder: 'örn. 4+3×2' });
  const canli = h('div', { sinif: 'canli', 'data-testid': 'islem-canli' }, 'İşlem zincirini yaz ya da düğmelerle kur.');
  const cipler = h('div', { sinif: 'cipler' });
  const guncelle = () => {
    const d = degerlendir(giris.value, soru.sayilar);
    canli.className = 'canli ' + (d.ok ? (d.deger === soru.hedef ? 'ok' : '') : (giris.value.trim() ? 'kotu' : ''));
    canli.textContent = !giris.value.trim() ? 'İşlem zincirini yaz ya da düğmelerle kur.' : d.ok ? `= ${d.deger}` : d.hata;
    // kullanılan sayıları pasifleştir
    const kalan = soru.sayilar.slice();
    (giris.value.match(/\d+/g) || []).forEach((s) => { const i = kalan.indexOf(Number(s)); if (i >= 0) kalan.splice(i, 1); });
    cipler.querySelectorAll('[data-sayi]').forEach((b) => {
      const i = kalan.indexOf(Number(b.dataset.sayi));
      b.disabled = i < 0; if (i >= 0) kalan.splice(i, 1);
    });
  };
  soru.sayilar.forEach((s, i) => cipler.append(h('button', { type: 'button', sinif: 'cip', 'data-sayi': s, 'data-testid': 'cip-' + i, onclick: () => { giris.value += s; guncelle(); } }, s)));
  const op = h('div', { sinif: 'cipler' },
    ...[['+', '+'], ['-', '−'], ['*', '×'], ['/', '÷']].map(([v, g]) => h('button', { type: 'button', sinif: 'cip islem', 'aria-label': 'işlem ' + g, onclick: () => { giris.value += v; guncelle(); } }, g)),
    h('button', { type: 'button', sinif: 'cip islem', 'aria-label': 'son karakteri sil', onclick: () => { giris.value = giris.value.slice(0, -1); guncelle(); } }, '⌫'),
    h('button', { type: 'button', sinif: 'cip islem', 'aria-label': 'temizle', onclick: () => { giris.value = ''; guncelle(); } }, 'C'));
  giris.addEventListener('input', guncelle);
  giris.addEventListener('keydown', (e) => { if (e.key === 'Enter') gonderTetik(); });
  const el = h('div', {},
    h('p', { sinif: 'soru-baslik' }, 'Verilen sayılarla hedefe ulaş.'),
    h('p', { sinif: 'soluk' }, 'Her sayı en çok bir kez. Önce × ÷, sonra + −. Bölme tam olmalı, sıfıra bölünmez. Birden çok çözüm olabilir.'),
    h('div', { sinif: 'hedef-kutu' }, h('div', { sinif: 'etiket' }, 'Hedef'), h('div', { sinif: 'say', 'data-testid': 'hedef' }, soru.hedef)),
    cipler, op, giris, canli);
  guncelle();
  return {
    el,
    gonder: () => ({ dogru: dogrula(giris.value, soru.sayilar, soru.hedef).ok, bos: !giris.value.trim() }),
    tekrar: () => { if (!DAR()) giris.focus(); },
    cevapMetni: () => { const c = islemCevabi(soru); return c ? `Örnek çözüm: ${c.gorunum}` : 'Bu sayılarla çözüm bulunamadı.'; },
    cevapGoster: () => {
      const c = islemCevabi(soru);
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Örnek çözüm'),
        c ? h('div', { sinif: 'say kucuk', 'data-testid': 'cevap-ifade' }, c.gorunum) : h('p', { 'data-testid': 'cevap-ifade' }, 'Bu sayılarla çözüm bulunamadı.'),
        h('p', { sinif: 'soluk' }, 'Birden çok çözüm olabilir; bu yalnız biridir. Her sayı en çok bir kez, önce × ÷ sonra + −.'));
    },
  };
}

export function dikdortgenBileseni(soru, { gonderTetik, otomatikBitir }) {
  const R = soru.tablo.length, C = soru.tablo[0].length;
  const bulunan = new Set();
  let capa = null;
  const bilgi = h('div', { sinif: 'canli', 'data-testid': 'dd-bilgi' });
  const liste = h('div', { sinif: 'bulunanlar', 'data-testid': 'dd-bulunan' });
  const izgara = h('div', { sinif: 'tablo', style: `grid-template-columns:repeat(${C},1fr)`, 'data-testid': 'dd-tablo' });
  const hucreler = soru.tablo.map((satir, r) => satir.map((v, c) => {
    const b = h('button', { type: 'button', sinif: 'hucre' + (v === 0 ? ' bos' : ''), 'data-r': r, 'data-c': c, 'data-testid': `h-${r}-${c}`, 'aria-label': `satır ${r + 1} sütun ${c + 1}: ${v === 0 ? 'boş' : v}`, onclick: () => tikla(r, c) }, v === 0 ? '0' : v);
    izgara.append(b);
    return b;
  }));
  const yaz = (m, sinif = '') => { bilgi.className = 'canli ' + sinif; bilgi.textContent = m; };
  const sayac = () => `Bulunan: ${bulunan.size} / ${soru.toplam}`;
  const boya = (a, b, sinif, sure) => {
    for (let r = Math.min(a[0], b[0]); r <= Math.max(a[0], b[0]); r++)
      for (let c = Math.min(a[1], b[1]); c <= Math.max(a[1], b[1]); c++) {
        const el = hucreler[r][c]; el.classList.add(sinif);
        if (sure) setTimeout(() => el.classList.remove(sinif), sure);
      }
  };
  function tikla(r, c) {
    if (!capa) {
      capa = [r, c]; hucreler[r][c].classList.add('capa');
      yaz('Şimdi karşı köşe hücreyi seç (aynı hücre = tek hücre).'); return;
    }
    const a = capa; capa = null;
    hucreler[a[0]][a[1]].classList.remove('capa');
    const s = secimDogrula(soru.tablo, soru.hedef, a, [r, c], bulunan);
    if (s.durum === 'yeni') {
      bulunan.add(s.anahtar);
      boya(a, [r, c], 'bulundu'); boya(a, [r, c], 'yanip', 500);
      liste.append(h('span', {}, `${s.toplam}`));
      yaz(`Doğru! ${sayac()}`, 'ok');
      if (bulunan.size === soru.toplam) setTimeout(otomatikBitir, 450);
    } else if (s.durum === 'tekrar') yaz('Bu dikdörtgeni zaten buldun.', 'kotu');
    else { boya(a, [r, c], 'sal', 400); yaz(`Toplam ${s.toplam}, hedef ${soru.hedef}.`, 'kotu'); }
  }
  yaz(sayac());
  const el = h('div', {},
    h('p', { sinif: 'soru-baslik' }, 'Toplamı hedefe eşit TÜM dikdörtgenleri bul.'),
    h('p', { sinif: 'soluk' }, 'İki köşe hücreye dokun. Boş hücre 0 sayılır. Üst-sol ve alt-sağ hücresi farklı olan her dikdörtgen ayrı sayılır.'),
    h('div', { sinif: 'hedef-kutu' }, h('div', { sinif: 'etiket' }, 'Hedef toplam'), h('div', { sinif: 'say', 'data-testid': 'hedef' }, soru.hedef),
      h('div', { sinif: 'soluk', 'data-testid': 'dd-toplam' }, `Toplam ${soru.toplam} farklı dikdörtgen var`)),
    h('div', { sinif: 'tablo-kap oyun-alani' }, izgara), liste, bilgi);
  return {
    el,
    gonder: () => ({ dogru: bulunan.size === soru.toplam, bulunan: bulunan.size, toplam: soru.toplam }),
    tekrar: () => { if (capa) hucreler[capa[0]][capa[1]].classList.remove('capa'); capa = null; yaz(sayac()); },
    cevapMetni: () => `${soru.toplam} dikdörtgenin ${bulunan.size} tanesini buldun.`,
    cevapGoster: () => {
      if (capa) { hucreler[capa[0]][capa[1]].classList.remove('capa'); capa = null; }
      const tum = dikdortgenCevabi(soru);
      const kapsam = hucreler.map((s) => s.map(() => 0));
      const bolge = (d, f) => { for (let r = d.r1; r <= d.r2; r++) for (let c = d.c1; c <= d.c2; c++) f(r, c); };
      tum.forEach((d) => bolge(d, (r, c) => { kapsam[r][c]++; }));
      hucreler.forEach((s, r) => s.forEach((b, c) => {
        b.classList.toggle('cozum', kapsam[r][c] > 0);
        b.style.setProperty('--n', Math.min(kapsam[r][c], 5));
      }));
      izgara.classList.add('cevaplandi');
      yaz(`${bulunan.size} / ${soru.toplam} dikdörtgeni buldun.`);
      const chipler = [];
      const odakla = (d, dugme) => {
        const acik = dugme.getAttribute('aria-pressed') === 'true';
        chipler.forEach((x) => x.setAttribute('aria-pressed', 'false'));
        hucreler.flat().forEach((b) => b.classList.remove('odak'));
        if (!acik) { dugme.setAttribute('aria-pressed', 'true'); bolge(d, (r, c) => hucreler[r][c].classList.add('odak')); }
      };
      tum.forEach((d) => chipler.push(h('button', { type: 'button', sinif: 'chip' + (bulunan.has(d.anahtar) ? ' bulundu' : ''), 'aria-pressed': 'false', 'data-anahtar': d.anahtar, 'data-testid': 'cevap-dd', onclick: (e) => odakla(d, e.currentTarget) }, d.etiket)));
      return h('div', { sinif: 'cevap-panel', 'data-testid': 'cevap-aciklama' },
        h('div', { sinif: 'etiket' }, 'Doğru dikdörtgenler'),
        h('div', { sinif: 'say', 'data-testid': 'cevap-sayi' }, tum.length, h('small', {}, ' dikdörtgen · toplam ' + soru.hedef)),
        h('p', { sinif: 'soluk' }, 'Tabloda vurgulanan hücreler çözümlerin içindedir; koyu hücre birden çok dikdörtgende yer alır. Listeden birine dokunarak tek başına gör. Yeşil çerçeveli olanları sen buldun.'),
        h('div', { sinif: 'chip-liste' }, chipler));
    },
  };
}
