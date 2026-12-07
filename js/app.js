// Giriş noktası: depo + hash yönlendirici + klavye (Enter / Esc).
import { depoOlustur } from './veri/depo.js';
import { yerelSurucu } from './veri/yerel-surucu.js';
import { bugun } from './cekirdek/gunluk.js';
import { h, acikOnayiKapat } from './ui/dom.js';
import { PLATFORM_ADI, YEREL_NOT } from './ayar.js';

const depo = depoOlustur(yerelSurucu());
const ctx = { depo, kullanici: null, tarih: bugun(), temizle: null, enter: null, anahtar: '', sureLimitMs: null, git: (k) => { location.hash = k; } };
window.__sg = { depo, ctx }; // test ve hata ayıklama için (ctx.sureLimitMs: test kancası, süreyi kısaltır)

const EKRANLAR = {
  '': ['ana', false], giris: ['giris', false], challenge: ['challenge', true], oyun: ['oyun', true],
  sonuc: ['sonuc', true], siralama: ['siralama', true], profil: ['profil', true],
};
const MENU = [['', 'Ana sayfa', 'M3 11l9-8 9 8v9a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z'], ['challenge', 'Günlük', 'M12 2l2.9 6.3 6.9.8-5.1 4.7 1.4 6.8L12 17.3 5.9 20.6l1.4-6.8L2.2 9.1l6.9-.8z'],
  ['siralama', 'Sıralama', 'M5 21V11h4v10zM10 21V3h4v18zM15 21v-7h4v7z'], ['profil', 'Profil', 'M12 12a4.5 4.5 0 1 0 0-9 4.5 4.5 0 0 0 0 9zm-8 9a8 8 0 0 1 16 0z']];

document.title = PLATFORM_ADI;
document.getElementById('alt').replaceChildren(h('div', {}, PLATFORM_ADI + ' · ' + YEREL_NOT));

const ikon = (d) => h('span', { sinif: 'ikon', html: `<svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="${d}" fill="currentColor"/></svg>` });

async function yonlendir() {
  acikOnayiKapat();
  gezintiKaydet();
  ctx.temizle?.(); ctx.temizle = null; ctx.enter = null;
  ctx.kullanici = await depo.oturumKullanici();
  ctx.tarih = bugun();
  const [anahtar, ...args] = location.hash.replace(/^#\/?/, '').split('/');
  ctx.anahtar = EKRANLAR[anahtar] ? anahtar : '';
  const [dosya, girisGerek] = EKRANLAR[anahtar] || EKRANLAR[''];
  const kok = document.getElementById('kok');
  document.body.dataset.ekran = ctx.anahtar || 'ana';
  menuCiz(ctx.anahtar);
  if (girisGerek && !ctx.kullanici) return ctx.git('#/giris');
  try {
    const m = await import(`./ekranlar/${dosya}.js`);
    await m.goster(ctx, kok, args);
  } catch (e) {
    console.error(e);
    kok.replaceChildren(h('div', { sinif: 'kart' }, h('h2', {}, 'Bir şeyler ters gitti'), h('p', { sinif: 'soluk' }, e.message)));
  }
  window.scrollTo(0, 0);
}

// Uygulama içi gezinti yığını: geri, bir önceki uygulama ekranına gider (yoksa ana sayfa).
const gezilen = [];
function gezintiKaydet() {
  const k = location.hash || '#/';
  if (gezilen[gezilen.length - 1] === k) return;
  if (gezilen[gezilen.length - 2] === k) gezilen.pop(); else gezilen.push(k);
}
function geriGit() {
  const onceki = gezilen[gezilen.length - 2];
  ctx.git(onceki || '#/');
}

function menuCiz(anahtar) {
  const ust = document.getElementById('ust');
  const oyundaMi = anahtar === 'oyun';
  ust.replaceChildren(...[
    anahtar === ''
      ? h('a', { sinif: 'marka', href: '#/' }, h('i'), PLATFORM_ADI)
      : (oyundaMi
        ? h('a', { sinif: 'geri', href: '#/', 'aria-label': 'Ana sayfaya dön', 'data-testid': 'oyun-kapat' }, '✕')
        : h('button', { sinif: 'geri', type: 'button', 'aria-label': 'Geri', 'data-testid': 'geri', onclick: geriGit }, '‹')),
    anahtar === '' ? null : h('a', { sinif: 'marka kucuk', href: '#/' }, PLATFORM_ADI),
    ctx.kullanici ? h('a', { sinif: 'rozet-kullanici', href: '#/profil', 'data-testid': 'kullanici-rozet' }, '● ' + ctx.kullanici) : h('a', { sinif: 'rozet-kullanici', href: '#/giris', 'data-testid': 'giris-link' }, 'Giriş')].filter(Boolean));
  document.getElementById('alt-menu').replaceChildren(
    ...MENU.map(([k, ad, d]) => h('a', { href: k ? `#/${k}` : '#/', sinif: k === anahtar || (k === 'challenge' && anahtar === 'sonuc') ? 'aktif' : '', 'data-testid': 'menu-' + (k || 'ana') }, ikon(d), h('span', {}, ad))));
}

window.addEventListener('hashchange', yonlendir);
window.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.isComposing) return;
  if (e.key === 'Escape') {
    if (document.querySelector('[data-modal]')) return;
    if (ctx.anahtar === 'oyun') ctx.git('#/');
    else if (ctx.anahtar !== '') geriGit();
  } else if (e.key === 'Enter' && ctx.enter && !document.querySelector('[data-modal]')) {
    const t = e.target;
    if (t && /^(INPUT|TEXTAREA|SELECT|BUTTON|A)$/.test(t.tagName)) return;
    e.preventDefault(); ctx.enter();
  }
});
yonlendir();
