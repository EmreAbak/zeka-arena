// Küp çözücü: yükseklik matrisindeki her sütun yerden yukarı doludur; alttaki ve arkada kalan
// (gizli) küpler de sayılır. yukseklik[y][x] = o sütundaki küp sayısı.
export function kupListesi(yukseklik) {
  const l = [];
  yukseklik.forEach((satir, y) => satir.forEach((h, x) => {
    for (let z = 0; z < h; z++) l.push({ x, y, z });
  }));
  return l;
}
export function kupSay(yukseklik) {
  return kupListesi(yukseklik).length;
}
