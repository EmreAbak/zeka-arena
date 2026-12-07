import { anahtar, bolgeToplam, onEk } from './tablo.js';

// Toplamı hedefe eşit tüm FARKLI dikdörtgenler (anahtar: üst-sol|alt-sağ).
export function tumDikdortgenler(tablo, hedef) {
  const p = onEk(tablo), R = tablo.length, C = tablo[0].length, l = [];
  for (let a = 0; a < R; a++) for (let b = 0; b < C; b++)
    for (let c = a; c < R; c++) for (let d = b; d < C; d++)
      if (bolgeToplam(tablo, a, b, c, d, p) === hedef) l.push(anahtar(a, b, c, d));
  return l;
}

// a, b: [satır, sütun] köşe hücreleri. durum: 'yeni' | 'tekrar' | 'yanlis'
export function secimDogrula(tablo, hedef, a, b, bulunan) {
  const k = anahtar(a[0], a[1], b[0], b[1]);
  const toplam = bolgeToplam(tablo, a[0], a[1], b[0], b[1]);
  if (toplam !== hedef) return { durum: 'yanlis', anahtar: k, toplam };
  return { durum: bulunan.has(k) ? 'tekrar' : 'yeni', anahtar: k, toplam };
}
