// Ağırlık Terazisi şekilleri: yalnız SVG (emoji yok). Renkler CSS sınıflarından gelir (.sk-daire ...).
// Şekiller hem renk hem biçimle ayrışır; renk körlüğünde de karışmaz.
export const SEKIL_ADI = { daire: 'Daire', kare: 'Kare', ucgen: 'Üçgen' };

const GOVDE = {
  daire: '<circle class="sk sk-daire" cx="16" cy="16" r="13"/>',
  kare: '<rect class="sk sk-kare" x="4" y="4" width="24" height="24" rx="5"/>',
  ucgen: '<polygon class="sk sk-ucgen" points="16,3.5 29.5,28 2.5,28"/>',
};

export function sekilSvg(sekil) {
  return `<svg viewBox="0 0 32 32" aria-hidden="true" focusable="false">${GOVDE[sekil]}</svg>`;
}

// Ekran okuyucu için denklemin düz metni: "2 Daire + 1 Kare = 14"
export function denklemMetni(kat, sekiller, sonuc) {
  const parca = kat.map((a, i) => (a ? `${a < 0 ? '− ' : ''}${Math.abs(a)} ${SEKIL_ADI[sekiller[i]]}` : null)).filter(Boolean);
  return `${parca.join(' + ').replace('+ −', '−')} = ${sonuc}`;
}
