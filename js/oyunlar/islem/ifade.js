// İşlem zinciri: sayılar ve + - × ÷ (ayrıca * / x). Parantez yok; önce × ÷ sonra + - (soldan sağa).
// Bölme tam olmalı, sıfıra bölme yok, her verilen sayı en çok bir kez kullanılır.

export function ayristir(metin) {
  const s = String(metin ?? '').replace(/[×xX]/g, '*').replace(/÷/g, '/').replace(/−/g, '-');
  const sayilar = [], islemler = [];
  const re = /\s*(?:(\d+)|([+\-*/]))/y;
  let beklenenSayi = true, son = 0, m;
  if (!s.trim()) return { hata: 'İşlem boş.' };
  while (son < s.length) {
    re.lastIndex = son;
    m = re.exec(s);
    if (!m) {
      if (s.slice(son).trim() === '') break;
      return { hata: 'Geçersiz karakter. Yalnız sayı ve + - × ÷ kullanın.' };
    }
    son = re.lastIndex;
    if (beklenenSayi) {
      if (m[1] === undefined) return { hata: 'Sayı bekleniyordu.' };
      sayilar.push(Number(m[1]));
    } else {
      if (m[2] === undefined) return { hata: 'İki sayı arasında işlem olmalı.' };
      islemler.push(m[2]);
    }
    beklenenSayi = !beklenenSayi;
  }
  if (beklenenSayi) return { hata: 'İşlem bir sayıyla bitmeli.' };
  return { sayilar, islemler };
}

// Öncelikli hesap. Hata: {hata}. Başarı: {deger}
export function hesapla(sayilar, islemler) {
  const t = [sayilar[0]], op = [];
  for (let i = 0; i < islemler.length; i++) {
    const o = islemler[i], b = sayilar[i + 1];
    if (o === '*') t[t.length - 1] *= b;
    else if (o === '/') {
      if (b === 0) return { hata: 'Sıfıra bölme yapılamaz.' };
      const a = t[t.length - 1];
      if (a % b !== 0) return { hata: `${a} ÷ ${b} tam bölünmüyor.` };
      t[t.length - 1] = a / b;
    } else { op.push(o); t.push(b); }
  }
  let d = t[0];
  for (let i = 0; i < op.length; i++) d = op[i] === '+' ? d + t[i + 1] : d - t[i + 1];
  return { deger: d };
}

function kullanimKontrol(kullanilan, verilen) {
  const kalan = new Map();
  verilen.forEach((v) => kalan.set(v, (kalan.get(v) || 0) + 1));
  for (const k of kullanilan) {
    const n = kalan.get(k) || 0;
    if (n === 0) return verilen.includes(k) ? `${k} sayısı yalnız bir kez kullanılabilir.` : `${k} verilen sayılardan değil.`;
    kalan.set(k, n - 1);
  }
  return null;
}

export function degerlendir(metin, verilen) {
  const a = ayristir(metin);
  if (a.hata) return { ok: false, hata: a.hata };
  const kh = kullanimKontrol(a.sayilar, verilen);
  if (kh) return { ok: false, hata: kh };
  const h = hesapla(a.sayilar, a.islemler);
  if (h.hata) return { ok: false, hata: h.hata };
  return { ok: true, deger: h.deger };
}

export function dogrula(metin, verilen, hedef) {
  const r = degerlendir(metin, verilen);
  if (!r.ok) return r;
  if (r.deger !== hedef) return { ok: false, deger: r.deger, hata: `Sonuç ${r.deger}, hedef ${hedef}.` };
  return r;
}
