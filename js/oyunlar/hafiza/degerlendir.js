// Hafıza doğrulayıcı (DOM yok): işaretlenen kare numaralarını desenle karşılaştırır.
export function hafizaDegerlendir(soru, isaretli) {
  const kare = soru.n * soru.n;
  const secim = new Set((isaretli || []).filter((x) => Number.isInteger(x) && x >= 0 && x < kare));
  const desen = new Set(soru.desen);
  let dogru = 0;
  for (const x of secim) if (desen.has(x)) dogru++;
  const yanlis = secim.size - dogru;
  return { dogru, yanlis, kacirilan: desen.size - dogru, hedef: soru.hedef, tam: dogru === soru.hedef && yanlis === 0 };
}
