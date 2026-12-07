// Hafıza Izgarası üretici: n×n ızgarada hedef sayıda kare. Kare numarası = satır × n + sütun.
import { rastgele } from '../../cekirdek/rastgele.js';

const AYAR = {
  kolay: { n: 3, hedef: 4, gosterSn: 4 },
  orta: { n: 4, hedef: 6, gosterSn: 3 },
  zor: { n: 5, hedef: 9, gosterSn: 2 },
};

export function hafizaSorusu(tohum, zorluk = 'orta') {
  const a = AYAR[zorluk];
  const r = rastgele(`hafiza|${zorluk}|${tohum}`);
  const tum = Array.from({ length: a.n * a.n }, (_, i) => i);
  for (;;) {
    const desen = r.karistir(tum).slice(0, a.hedef).sort((x, y) => x - y);
    // tek satır ya da tek sütundan oluşan desen ezberi çok kolaylaştırır
    if (new Set(desen.map((x) => Math.floor(x / a.n))).size < 2 || new Set(desen.map((x) => x % a.n)).size < 2) continue;
    return { tur: 'hafiza', tohum: String(tohum), zorluk, n: a.n, gosterSn: a.gosterSn, hedef: a.hedef, desen };
  }
}
