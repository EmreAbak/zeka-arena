// Ağırlık Terazisi üretici: gizli değerlerden denklem sistemi kurar; çözücü tek çözümü doğrular.
// kat: her şeklin katsayısı (zorda eksi olabilir: o şekil çıkarılır). sorgu: sorulan toplamın katsayıları.
import { rastgele } from '../../cekirdek/rastgele.js';
import { agirlikCozumleri } from './cozucu.js';

export const SEKILLER = ['daire', 'kare', 'ucgen'];
const AYAR = {
  kolay: { k: 2, max: 9, kat: [0, 2], topKat: 4 },
  orta: { k: 3, max: 9, kat: [0, 2], topKat: 5 },
  zor: { k: 3, max: 15, kat: [-2, 3], topKat: 6 },
};

const dolu = (kat) => kat.filter((a) => a !== 0).length;
const buyukluk = (kat) => kat.reduce((t, a) => t + Math.abs(a), 0);

export function agirlikSorusu(tohum, zorluk = 'orta') {
  const a = AYAR[zorluk];
  const eksi = a.kat[0] < 0;
  const r = rastgele(`agirlik|${zorluk}|${tohum}`);
  for (let deneme = 0; deneme < 20000; deneme++) {
    const deger = [];
    while (deger.length < a.k) { const v = r.int(1, a.max); if (!deger.includes(v)) deger.push(v); }
    const katUret = (alt) => Array.from({ length: a.k }, () => r.int(alt, a.kat[1]));
    const denklemler = [];
    while (denklemler.length < a.k) {
      const kat = katUret(a.kat[0]);
      if (dolu(kat) < 2 || buyukluk(kat) > a.topKat) continue;
      denklemler.push({ kat, toplam: kat.reduce((t, c, j) => t + c * deger[j], 0) });
    }
    if (denklemler.some((d) => d.toplam < 1)) continue;
    if (eksi && !denklemler.some((d) => d.kat.some((c) => c < 0))) continue;
    const sorgu = katUret(0);
    if (dolu(sorgu) < 2 || buyukluk(sorgu) > a.topKat) continue;
    if (denklemler.some((d) => d.kat.every((c, j) => c === sorgu[j]))) continue;
    const soru = {
      tur: 'agirlik', tohum: String(tohum), zorluk, sekilSayisi: a.k, sekiller: SEKILLER.slice(0, a.k),
      aralik: [1, a.max], denklemler, sorgu, cevap: sorgu.reduce((t, c, j) => t + c * deger[j], 0),
    };
    if (agirlikCozumleri(soru).length === 1) return soru;
  }
  throw new Error('Ağırlık sorusu üretilemedi');
}
