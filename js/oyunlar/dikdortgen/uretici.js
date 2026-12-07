// Dikdörtgen üretici: boyut + zorluk -> hedef toplamı tam "toplam" kadar farklı dikdörtgene veren tablo.
import { rastgele } from '../../cekirdek/rastgele.js';
import { tumDikdortgenler } from './sayim.js';

const AYAR = {
  kolay: { R: 4, C: 4, aralik: [2, 3], bos: 0.25, hedef: [5, 12] },
  orta: { R: 5, C: 5, aralik: [3, 5], bos: 0.25, hedef: [8, 20] },
  zor: { R: 6, C: 6, aralik: [4, 7], bos: 0.3, hedef: [10, 28] },
};

export function dikdortgenSorusu(tohum, zorluk = 'orta', boyut = null) {
  const a = { ...AYAR[zorluk], ...(boyut || {}) };
  const r = rastgele(`dikdortgen|${zorluk}|${tohum}`);
  for (;;) {
    const tablo = Array.from({ length: a.R }, () =>
      Array.from({ length: a.C }, () => (r() < a.bos ? 0 : r.int(1, 9))));
    if (!tablo.flat().includes(0)) continue;
    // hedef adayları: [hedef aralığındaki] farklı toplamlar, deterministik sırayla
    const hedefler = r.karistir(Array.from({ length: a.hedef[1] - a.hedef[0] + 1 }, (_, i) => a.hedef[0] + i));
    for (const h of hedefler) {
      const t = tumDikdortgenler(tablo, h).length;
      if (t >= a.aralik[0] && t <= a.aralik[1]) {
        return { tur: 'dikdortgen', tohum: String(tohum), zorluk, tablo, hedef: h, toplam: t };
      }
    }
  }
}
