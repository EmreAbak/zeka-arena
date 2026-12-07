// İşlem üretici: rastgele bir ifade kurar, değerini hedef yapar -> çözülebilirlik garantili.
import { rastgele } from '../../cekirdek/rastgele.js';
import { hesapla } from './ifade.js';

const AYAR = {
  kolay: { adet: 4, kullan: 3, buyuk: [], aralik: [10, 100] },
  orta: { adet: 5, kullan: 4, buyuk: [10, 25], aralik: [20, 400] },
  zor: { adet: 5, kullan: 5, buyuk: [25, 50, 75], aralik: [50, 999] },
};

export function islemSorusu(tohum, zorluk = 'orta') {
  const a = AYAR[zorluk];
  const r = rastgele(`islem|${zorluk}|${tohum}`);
  for (;;) {
    const sayilar = Array.from({ length: a.adet }, () => r.int(1, 10));
    if (a.buyuk.length) sayilar[a.adet - 1] = r.sec(a.buyuk);
    const sirali = r.karistir(sayilar).slice(0, a.kullan);
    const ops = sirali.slice(1).map(() => r.sec(['+', '-', '*', '*', '/']));
    const h = hesapla(sirali, ops);
    if (h.hata || !Number.isInteger(h.deger)) continue;
    if (h.deger < a.aralik[0] || h.deger > a.aralik[1] || sayilar.includes(h.deger)) continue;
    return { tur: 'islem', tohum: String(tohum), zorluk, sayilar: sayilar.slice().sort((x, y) => x - y), hedef: h.deger };
  }
}
