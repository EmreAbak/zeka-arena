// Günlük challenge: tarih (YYYY-MM-DD) tohumdur; herkes için aynı 6 soru (her oyundan 1).
import { kupSorusu } from '../oyunlar/kup/uretici.js';
import { islemSorusu } from '../oyunlar/islem/uretici.js';
import { dikdortgenSorusu } from '../oyunlar/dikdortgen/uretici.js';
import { agirlikSorusu } from '../oyunlar/agirlik/uretici.js';
import { hafizaSorusu } from '../oyunlar/hafiza/uretici.js';
import { gizliSorusu } from '../oyunlar/gizli/uretici.js';

export const OYUNLAR = ['kup', 'islem', 'dikdortgen', 'agirlik', 'hafiza', 'gizli'];
export const OYUN_ADI = { kup: 'Küp Saymaca', islem: 'Hedef Sayı: İşlem', dikdortgen: 'Hedef Sayı: Dikdörtgen',
  agirlik: 'Ağırlık Terazisi', hafiza: 'Hafıza Izgarası', gizli: 'Gizli Sayı' };

export function bugun(d = new Date()) {
  const p = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

export function dun(tarih) {
  const [y, m, g] = tarih.split('-').map(Number);
  const d = new Date(Date.UTC(y, m - 1, g - 1));
  return d.toISOString().slice(0, 10);
}

export function soruUret(oyun, tohum, zorluk = 'orta') {
  if (oyun === 'kup') return kupSorusu(tohum, zorluk);
  if (oyun === 'islem') return islemSorusu(tohum, zorluk);
  if (oyun === 'dikdortgen') return dikdortgenSorusu(tohum, zorluk);
  if (oyun === 'agirlik') return agirlikSorusu(tohum, zorluk);
  if (oyun === 'hafiza') return hafizaSorusu(tohum, zorluk);
  if (oyun === 'gizli') return gizliSorusu(tohum, zorluk);
  throw new Error('Bilinmeyen oyun: ' + oyun);
}

export function gunlukSorular(tarih) {
  return OYUNLAR.map((oyun) => ({ oyun, soru: soruUret(oyun, `${tarih}|${oyun}`, 'orta') }));
}
