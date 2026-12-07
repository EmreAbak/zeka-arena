// "Cevabı göster" için saf yardımcılar (DOM yok, test edilebilir). Eksik veriye karşı korumalı.
import { kupSay } from '../oyunlar/kup/cozucu.js';
import { birCozum } from '../oyunlar/islem/cozucu.js';
import { tumDikdortgenler } from '../oyunlar/dikdortgen/sayim.js';
import { agirlikCozumleri } from '../oyunlar/agirlik/cozucu.js';

// Her sütunun (her karenin) küp sayısı; boş sütunlar atlanır.
export function kupAciklama(yukseklik) {
  const sutunlar = (yukseklik || []).flat().filter((v) => v > 0);
  const toplam = kupSay(yukseklik || []);
  return { sutunlar, toplam, toplamMetni: sutunlar.length ? `${sutunlar.join(' + ')} = ${toplam}` : '0' };
}

// { ifade, gorunum } ya da çözüm bulunamazsa null.
export function islemCevabi(soru) {
  if (!soru || !Array.isArray(soru.sayilar) || typeof soru.hedef !== 'number') return null;
  const ifade = birCozum(soru.sayilar, soru.hedef);
  if (!ifade) return null;
  return { ifade, gorunum: `${ifade.replace(/\*/g, '×').replace(/\//g, '÷')} = ${soru.hedef}` };
}

// Tüm doğru dikdörtgenler: [{ anahtar, r1, c1, r2, c2, etiket }]
export function dikdortgenCevabi(soru) {
  if (!soru || !Array.isArray(soru.tablo) || !soru.tablo.length) return [];
  return tumDikdortgenler(soru.tablo, soru.hedef).map((k) => {
    const [a, b] = k.split('|'), [r1, c1] = a.split(',').map(Number), [r2, c2] = b.split(',').map(Number);
    return { anahtar: k, r1, c1, r2, c2, etiket: `Satır ${r1 + 1}–${r2 + 1}, sütun ${c1 + 1}–${c2 + 1}` };
  });
}

const SEKIL_ADI = { daire: 'Daire', kare: 'Kare', ucgen: 'Üçgen' };

// { cevap, degerler:[{sekil, ad, deger}], ifade } (değerler çözücüden gelir) ya da null.
export function agirlikCevabi(soru) {
  if (!soru || !Array.isArray(soru.denklemler) || !Array.isArray(soru.sorgu)) return null;
  const c = agirlikCozumleri(soru);
  if (c.length !== 1) return null;
  const v = c[0];
  const degerler = soru.sekiller.map((sekil, i) => ({ sekil, ad: SEKIL_ADI[sekil], deger: v[i] }));
  const cevap = soru.sorgu.reduce((t, a, i) => t + a * v[i], 0);
  const parca = soru.sorgu.map((a, i) => (a ? (a === 1 ? `${v[i]}` : `${a}×${v[i]}`) : null)).filter(Boolean);
  return { cevap, degerler, ifade: `${parca.join(' + ')} = ${cevap}` };
}

// Kare numaraları: dogru (desende ve işaretli), yanlis (işaretli ama desende yok), kacirilan (desende ama işaretsiz).
export function hafizaCevabi(soru, isaretli = []) {
  if (!soru || !Array.isArray(soru.desen)) return null;
  const sec = new Set(isaretli), desen = new Set(soru.desen);
  return {
    desen: soru.desen.slice(),
    dogru: soru.desen.filter((x) => sec.has(x)),
    yanlis: [...sec].filter((x) => !desen.has(x)).sort((a, b) => a - b),
    kacirilan: soru.desen.filter((x) => !sec.has(x)),
  };
}

export function gizliCevabi(soru) {
  if (!soru || typeof soru.gizli !== 'string') return null;
  return { gizli: soru.gizli, metin: `Gizli sayı: ${soru.gizli}` };
}
