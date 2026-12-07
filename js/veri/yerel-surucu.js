// Yerel sürücü: depo.js'in beklediği en küçük sözleşme: { oku(anahtar, varsayilan), yaz(anahtar, deger) } (async).
// Supabase sürücüsü ileride aynı sözleşmeyi (veya doğrudan depo arayüzünü) uygular.
// UYARI: localStorage tarayıcıda herkesçe okunup değiştirilebilir; bu gerçek güvenlik değildir.
const ONEK = 'sg:';

export function bellekDepolama() {
  const m = new Map();
  return {
    getItem: (k) => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => { m.set(k, String(v)); },
    removeItem: (k) => { m.delete(k); },
  };
}

export function yerelSurucu(depolama = globalThis.localStorage) {
  return {
    ad: 'localStorage',
    async oku(anahtar, varsayilan) {
      const ham = depolama.getItem(ONEK + anahtar);
      if (ham == null) return varsayilan;
      try { return JSON.parse(ham); } catch { return varsayilan; }
    },
    async yaz(anahtar, deger) {
      depolama.setItem(ONEK + anahtar, JSON.stringify(deger));
    },
  };
}
