// Puanlama: doğru = 100 + hız bonusu (0..100, süreyle doğrusal azalır). Yanlış = 0. Süre sınırı yok; 60 sn sonra bonus 0, oyun sürer.
// Deneme tavanı (Günlük Challenge, TEK KURAL YERİ; sunucu ileride aynısını uygular):
// 1. deneme tam, 2. deneme en çok %50, 3. ve sonrası en çok %25 (hız bonusu dahil, üst sınır yok).
// Antrenman puansızdır; bu dosyadaki fonksiyonları çağırmaz.
export const SURE_LIMIT_MS = 60000;
export const TABAN_PUAN = 100;
export const MAX_BONUS = 100;

export function denemeTavani(deneme = 1) {
  const n = Number(deneme);
  if (!(n >= 2)) return 1;
  return n < 3 ? 0.5 : 0.25;
}

export function puanla(dogru, sureMs, limitMs = SURE_LIMIT_MS, deneme = 1) {
  if (!dogru) return { taban: 0, bonus: 0, toplam: 0 };
  const oran = Math.min(1, Math.max(0, 1 - sureMs / limitMs));
  const t = denemeTavani(deneme);
  const taban = Math.round(TABAN_PUAN * t), bonus = Math.round(MAX_BONUS * oran * t);
  return { taban, bonus, toplam: taban + bonus };
}

// Kısmi puan (dikdörtgen): tam puanın bulunan/toplam oranı; deneme tavanı bu oranın üstüne çarpılır.
export function kismiPuanla(bulunan, toplam, sureMs, limitMs = SURE_LIMIT_MS, deneme = 1) {
  if (!toplam || bulunan <= 0) return { taban: 0, bonus: 0, toplam: 0 };
  const oran = Math.min(1, bulunan / toplam);
  if (oran === 1) return puanla(true, sureMs, limitMs, deneme);
  const bos = puanla(true, sureMs, limitMs, 1), t = denemeTavani(deneme);
  const tp = Math.round(bos.toplam * oran * t), taban = Math.min(tp, Math.round(bos.taban * oran * t));
  return { taban, bonus: tp - taban, toplam: tp };
}

// Hafıza Izgarası: tam doğru (hedefin hepsi, yanlış işaret yok) = puanla(true) (100 + hız bonusu).
// Aksi halde 100 × max(0, doğru − yanlış) / hedef; hız bonusu YOK. Deneme tavanı ikisine de uygulanır.
export function hafizaPuanla(dogru, yanlis, hedef, sureMs, limitMs = SURE_LIMIT_MS, deneme = 1) {
  if (!hedef) return { taban: 0, bonus: 0, toplam: 0 };
  if (dogru === hedef && yanlis === 0) return puanla(true, sureMs, limitMs, deneme);
  const tp = Math.round(TABAN_PUAN * (Math.max(0, dogru - yanlis) / hedef) * denemeTavani(deneme));
  return { taban: tp, bonus: 0, toplam: tp };
}

// Gizli Sayı: bulunan tahmin sırasına göre taban 100, her ek tahmin -10, en az 30; + hız bonusu (0..100).
// Önce formül, sonra deneme tavanı. Bulunamazsa 0.
export const GIZLI_TABAN_MIN = 30, GIZLI_TAHMIN_DUSUS = 10;
export function gizliPuanla(tahminSayisi, bulundu, sureMs, limitMs = SURE_LIMIT_MS, deneme = 1) {
  if (!bulundu) return { taban: 0, bonus: 0, toplam: 0 };
  const n = Math.max(1, Math.floor(Number(tahminSayisi) || 1));
  const ham = Math.max(GIZLI_TABAN_MIN, TABAN_PUAN - GIZLI_TAHMIN_DUSUS * (n - 1));
  const oran = Math.min(1, Math.max(0, 1 - sureMs / limitMs)), t = denemeTavani(deneme);
  const taban = Math.round(ham * t), bonus = Math.round(MAX_BONUS * oran * t);
  return { taban, bonus, toplam: taban + bonus };
}

// satir: {kullanici, puan, sureMs}. Puan çoksa önde; eşitlikte kısa süre önde.
// Tam eşitlikte (puan ve süre) aynı sıra numarası verilir (1,2,2,4).
export function sirala(satirlar) {
  const s = satirlar.slice().sort((a, b) =>
    b.puan - a.puan || a.sureMs - b.sureMs || a.kullanici.localeCompare(b.kullanici, 'tr'));
  return s.map((x, i) => {
    const onceki = s[i - 1];
    const sira = onceki && onceki.puan === x.puan && onceki.sureMs === x.sureMs ? s[i - 1]._sira : i + 1;
    x._sira = sira;
    return x;
  }).map(({ _sira, ...x }) => ({ ...x, sira: _sira }));
}
