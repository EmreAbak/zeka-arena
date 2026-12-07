import { h } from '../ui/dom.js';

export async function goster(ctx, kok) {
  let mod = 'kayit';
  const hata = h('div', { sinif: 'hata', role: 'alert', 'data-testid': 'giris-hata' });
  const giris = h('input', { type: 'text', id: 'kadi', autocomplete: 'username', 'data-testid': 'kadi', maxlength: 16, placeholder: 'örn. zeki_emre' });
  const dugme = h('button', { sinif: 'dugme ana', type: 'submit', 'data-testid': 'giris-gonder' }, 'Kayıt ol');
  const sekmeKayit = h('button', { type: 'button', sinif: 'dugme secili', 'data-testid': 'sekme-kayit', onclick: () => sec('kayit') }, 'Kayıt ol');
  const sekmeGiris = h('button', { type: 'button', sinif: 'dugme', 'data-testid': 'sekme-giris', onclick: () => sec('giris') }, 'Giriş yap');
  function sec(m) {
    mod = m; hata.textContent = '';
    sekmeKayit.classList.toggle('secili', m === 'kayit'); sekmeGiris.classList.toggle('secili', m === 'giris');
    dugme.textContent = m === 'kayit' ? 'Kayıt ol' : 'Giriş yap';
  }
  const form = h('form', { onsubmit: async (e) => {
    e.preventDefault(); hata.textContent = '';
    try {
      if (mod === 'kayit') await ctx.depo.kullaniciKaydet(giris.value); else await ctx.depo.girisYap(giris.value);
      ctx.git('#/');
    } catch (x) { hata.textContent = x.message; }
  } },
  h('div', { sinif: 'sekmeler' }, sekmeKayit, sekmeGiris),
  h('div', { sinif: 'alan' }, h('label', { for: 'kadi' }, 'Kullanıcı adı (benzersiz)'), giris), hata, dugme);
  kok.replaceChildren(h('div', { sinif: 'kart giris-anim giris-kart' },
    h('h1', {}, 'Oyuna katıl'), form,
    h('p', { sinif: 'not' }, 'Yerel kayıt: şifre yok, hesap yalnız bu tarayıcıda durur. Gerçek güvenlik sağlamaz; başkası aynı adla giriş yapabilir.')));
}
