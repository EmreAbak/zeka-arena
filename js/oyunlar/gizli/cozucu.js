// Gizli Sayı çözücü/doğrulayıcı (DOM yok): ipucu, geçerlilik, aday süzme, tahmin geçmişini yeniden oynatma.
import { GIZLI_HANE, GIZLI_HAK } from './uretici.js';

export function gizliGecerli(tahmin, hane = GIZLI_HANE) {
  if (typeof tahmin !== 'string' || !new RegExp(`^\\d{${hane}}$`).test(tahmin)) return { ok: false, hata: `${hane} rakam gir.` };
  if (new Set(tahmin).size !== hane) return { ok: false, hata: 'Rakamlar birbirinden farklı olmalı.' };
  return { ok: true, hata: '' };
}

// dogruYer: rakam ve yer doğru. yanlisYer: rakam var ama yeri yanlış.
export function gizliIpucu(gizli, tahmin) {
  let dogruYer = 0, yanlisYer = 0;
  for (let i = 0; i < tahmin.length; i++) {
    if (tahmin[i] === gizli[i]) dogruYer++;
    else if (gizli.includes(tahmin[i])) yanlisYer++;
  }
  return { dogruYer, yanlisYer };
}

let TUM = null;
function tumAdaylar() {
  if (TUM) return TUM;
  TUM = [];
  const ekle = (s) => {
    if (s.length === GIZLI_HANE) { TUM.push(s); return; }
    for (let d = 0; d < 10; d++) if (!s.includes(String(d))) ekle(s + d);
  };
  ekle('');
  return TUM;
}

// gecmis: [{tahmin, dogruYer, yanlisYer}] -> bu ipuçlarıyla çelişmeyen tüm sayılar
export function gizliAdaylar(gecmis) {
  return tumAdaylar().filter((a) => gecmis.every((g) => {
    const i = gizliIpucu(a, g.tahmin);
    return i.dogruYer === g.dogruYer && i.yanlisYer === g.yanlisYer;
  }));
}

// Sunucu için: tahmin listesini baştan oynatır. Bulununca ya da hak dolunca sonrası yok sayılır.
export function gizliDegerlendir(soru, tahminler) {
  const enCok = soru.enCok || GIZLI_HAK, gecmis = [];
  let bulundu = false;
  for (const t of tahminler || []) {
    if (bulundu || gecmis.length >= enCok) break;
    if (!gizliGecerli(t).ok) return { gecerli: false, gecmis, bulundu: false, tahminSayisi: gecmis.length, bitti: false };
    gecmis.push({ tahmin: t, ...gizliIpucu(soru.gizli, t) });
    bulundu = t === soru.gizli;
  }
  return { gecerli: true, gecmis, bulundu, tahminSayisi: gecmis.length, bitti: bulundu || gecmis.length >= enCok };
}
