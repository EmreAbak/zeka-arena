// Tohumlu sözde rastgele sayı üreteci (xmur3 + mulberry32). Aynı tohum -> aynı dizi.
export function tohumdanSayi(s) {
  s = String(s);
  let h = 1779033703 ^ s.length;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  h = Math.imul(h ^ (h >>> 16), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

export function rastgele(tohum) {
  let a = tohumdanSayi(tohum);
  const f = () => {
    a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  f.int = (lo, hi) => lo + Math.floor(f() * (hi - lo + 1));
  f.sec = (dizi) => dizi[f.int(0, dizi.length - 1)];
  f.karistir = (dizi) => {
    const k = dizi.slice();
    for (let i = k.length - 1; i > 0; i--) {
      const j = f.int(0, i);
      [k[i], k[j]] = [k[j], k[i]];
    }
    return k;
  };
  return f;
}
