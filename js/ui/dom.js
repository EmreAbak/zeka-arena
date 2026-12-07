export function h(tag, ozn = {}, ...cocuklar) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(ozn || {})) {
    if (v === false || v == null) continue;
    if (k === 'sinif') e.className = v;
    else if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'html') e.innerHTML = v;
    else e.setAttribute(k, v === true ? '' : v);
  }
  cocuklar.flat(Infinity).forEach((c) => {
    if (c == null || c === false) return;
    e.append(c.nodeType ? c : document.createTextNode(String(c)));
  });
  return e;
}

export const sn = (ms) => (ms / 1000).toFixed(1).replace('.', ',') + ' sn';

export function sayiyaSay(el, hedef, sureMs = 700) {
  const t0 = performance.now();
  const adim = (t) => {
    const o = Math.min(1, (t - t0) / sureMs);
    el.textContent = Math.round(hedef * (1 - (1 - o) ** 3));
    if (o < 1) requestAnimationFrame(adim);
  };
  requestAnimationFrame(adim);
}

export function yakinda(baslik, aciklama) {
  return h('div', { sinif: 'kart yakinda', 'aria-disabled': 'true' },
    h('div', {}, h('span', { sinif: 'rozet' }, 'Yakında')),
    h('h3', {}, baslik), h('p', { sinif: 'soluk' }, aciklama));
}

// Tek adımlı onay penceresi. Esc = vazgeç. Sonuç: Promise<boolean>.
export function onayPenceresi({ baslik, metin, evet = 'Evet', hayir = 'Vazgeç' }) {
  return new Promise((coz) => {
    const kok = document.getElementById('kok');
    const onceki = document.activeElement;
    const evetBtn = h('button', { type: 'button', sinif: 'dugme ana', 'data-testid': 'onay-evet', onclick: () => kapat(true) }, evet);
    const hayirBtn = h('button', { type: 'button', sinif: 'dugme', 'data-testid': 'onay-hayir', onclick: () => kapat(false) }, hayir);
    const kutu = h('div', { sinif: 'modal-ort', 'data-modal': '', 'data-testid': 'onay-pencere' },
      h('div', { sinif: 'modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': baslik },
        h('h2', {}, baslik), h('p', { sinif: 'soluk' }, metin), h('div', { sinif: 'modal-dugme' }, hayirBtn, evetBtn)));
    const tus = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); kapat(false); }
      else if (e.key === 'Tab') { e.preventDefault(); (document.activeElement === evetBtn ? hayirBtn : evetBtn).focus(); }
    };
    let kapali = false;
    function kapat(deger) {
      if (kapali) return;
      kapali = true;
      document.removeEventListener('keydown', tus, true);
      kok.inert = false; kutu.remove(); onceki?.focus?.();
      coz(deger);
    }
    kutu.__kapat = kapat;
    kutu.addEventListener('click', (e) => { if (e.target === kutu) kapat(false); });
    document.addEventListener('keydown', tus, true);
    kok.inert = true;
    document.body.append(kutu);
    evetBtn.focus();
  });
}

export function acikOnayiKapat() { document.querySelector('[data-modal]')?.__kapat?.(false); }
