// Küp üretici: küpleri tek tek yerçekimiyle sütunlara yerleştirir; cevap = yerleştirilen sayı.
import { rastgele } from '../../cekirdek/rastgele.js';

const AYAR = {
  kolay: { n: 3, m: 3, maks: 3, kup: [6, 9] },
  orta: { n: 4, m: 4, maks: 4, kup: [10, 16] },
  zor: { n: 4, m: 5, maks: 5, kup: [14, 24] },
};

export function kupSorusu(tohum, zorluk = 'orta') {
  const a = AYAR[zorluk];
  const r = rastgele(`kup|${zorluk}|${tohum}`);
  const yukseklik = Array.from({ length: a.n }, () => Array(a.m).fill(0));
  const k = r.int(a.kup[0], a.kup[1]);
  let yerlesen = 0;
  while (yerlesen < k) {
    const y = r.int(0, a.n - 1), x = r.int(0, a.m - 1);
    // sütunlar kümelensin: komşusu dolu ya da kendisi doluysa şans yüksek
    if (yukseklik[y][x] >= a.maks) continue;
    const dolu = yukseklik[y][x] > 0 || (x > 0 && yukseklik[y][x - 1]) || (y > 0 && yukseklik[y - 1][x]);
    if (!dolu && r() < 0.45) continue;
    yukseklik[y][x]++;
    yerlesen++;
  }
  return { tur: 'kup', tohum: String(tohum), zorluk, satir: a.n, sutun: a.m, yukseklik, cevap: yerlesen };
}
