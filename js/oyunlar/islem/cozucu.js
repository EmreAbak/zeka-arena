// Kaba kuvvet çözücü: verilen sayıların (her biri en çok bir kez) sıralı alt kümeleri x işlemler.
import { hesapla } from './ifade.js';

const OPS = ['+', '-', '*', '/'];

function* kombinasyonlar(sayilar, hedef) {
  const n = sayilar.length;
  const kullan = Array(n).fill(false);
  const dizi = [];
  function* sec() {
    if (dizi.length >= 2) yield* islemler(dizi.slice());
    if (dizi.length === n) return;
    const gorulen = new Set();
    for (let i = 0; i < n; i++) {
      if (kullan[i] || gorulen.has(sayilar[i])) continue;
      gorulen.add(sayilar[i]);
      kullan[i] = true; dizi.push(sayilar[i]);
      yield* sec();
      dizi.pop(); kullan[i] = false;
    }
  }
  function* islemler(d) {
    const k = d.length - 1;
    const op = Array(k).fill(0);
    const toplam = 4 ** k;
    for (let c = 0; c < toplam; c++) {
      let v = c;
      const ops = [];
      for (let i = 0; i < k; i++) { ops.push(OPS[v & 3]); v >>= 2; }
      const h = hesapla(d, ops);
      if (h.deger === hedef) yield d.map((x, i) => (i < k ? `${x}${ops[i]}` : `${x}`)).join('');
    }
  }
  yield* sec();
}

export function tumCozumler(sayilar, hedef, limit = Infinity) {
  const s = [];
  for (const c of kombinasyonlar(sayilar, hedef)) { s.push(c); if (s.length >= limit) break; }
  return s;
}
export function birCozum(sayilar, hedef) {
  return tumCozumler(sayilar, hedef, 1)[0] ?? null;
}
