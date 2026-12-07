// Tablo yardımcıları. Boş hücre = 0. Satır/sütun 0 tabanlı.
export function anahtar(r1, c1, r2, c2) {
  const a = Math.min(r1, r2), b = Math.min(c1, c2), c = Math.max(r1, r2), d = Math.max(c1, c2);
  return `${a},${b}|${c},${d}`; // üst-sol|alt-sağ
}

export function onEk(tablo) {
  const R = tablo.length, C = tablo[0].length;
  const p = Array.from({ length: R + 1 }, () => Array(C + 1).fill(0));
  for (let i = 0; i < R; i++) for (let j = 0; j < C; j++)
    p[i + 1][j + 1] = tablo[i][j] + p[i][j + 1] + p[i + 1][j] - p[i][j];
  return p;
}

export function bolgeToplam(tablo, r1, c1, r2, c2, p = onEk(tablo)) {
  const a = Math.min(r1, r2), b = Math.min(c1, c2), c = Math.max(r1, r2), d = Math.max(c1, c2);
  return p[c + 1][d + 1] - p[a][d + 1] - p[c + 1][b] + p[a][b];
}
