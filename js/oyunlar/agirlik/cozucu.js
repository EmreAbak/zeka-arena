// Ağırlık Terazisi çözücü/doğrulayıcı (DOM yok). Her şeklin değeri aralık[0]..aralık[1] arası tam sayı.
// Tüm değer kombinasyonları denklemlere karşı denenir; tek çözüm varsa soru geçerlidir.
export function agirlikCozumleri(soru) {
  const [lo, hi] = soru.aralik, k = soru.sekilSayisi, sonuc = [];
  const v = Array(k).fill(lo);
  for (;;) {
    if (soru.denklemler.every((d) => d.kat.reduce((t, a, i) => t + a * v[i], 0) === d.toplam)) sonuc.push(v.slice());
    let i = k - 1;
    while (i >= 0 && v[i] === hi) { v[i] = lo; i--; }
    if (i < 0) break;
    v[i]++;
  }
  return sonuc;
}

// Sunucu güvenli: cevabı soru.cevap alanına güvenmeden denklemlerden yeniden hesaplar.
export function agirlikDegerlendir(soru, girdi) {
  const c = agirlikCozumleri(soru);
  const tekil = c.length === 1;
  const cevap = tekil ? soru.sorgu.reduce((t, a, i) => t + a * c[0][i], 0) : null;
  const sayi = typeof girdi === 'string' && girdi.trim() === '' ? NaN : Number(girdi);
  return { tekil, cevap, degerler: tekil ? c[0] : null, dogru: tekil && Number.isFinite(sayi) && sayi === cevap };
}
