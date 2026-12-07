// Gizli Sayı üretici: 4 haneli, rakamları birbirinden farklı; ilk hane 0 olabilir. En çok 8 tahmin.
import { rastgele } from '../../cekirdek/rastgele.js';

export const GIZLI_HANE = 4;
export const GIZLI_HAK = 8;

export function gizliSorusu(tohum, zorluk = 'orta') {
  const r = rastgele(`gizli|${zorluk}|${tohum}`);
  const gizli = r.karistir(['0', '1', '2', '3', '4', '5', '6', '7', '8', '9']).slice(0, GIZLI_HANE).join('');
  return { tur: 'gizli', tohum: String(tohum), zorluk, hane: GIZLI_HANE, enCok: GIZLI_HAK, gizli };
}
