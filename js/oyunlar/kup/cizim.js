// İzometrik küp yığını SVG çizimi (arkadan öne boyama; yalnız üst, sol-ön, sağ-ön yüzler).
import { kupListesi } from './cozucu.js';

const S = 30;
const P = (x, y, z) => [(x - y) * S * 0.866, (x + y) * S * 0.5 - z * S];

export function kupCiz(yukseklik) {
  const kupler = kupListesi(yukseklik).sort((a, b) => (a.x + a.y) - (b.x + b.y) || a.z - b.z);
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const yuz = (pts, sinif) => {
    pts.forEach(([x, y]) => { minX = Math.min(minX, x); maxX = Math.max(maxX, x); minY = Math.min(minY, y); maxY = Math.max(maxY, y); });
    return `<polygon class="${sinif}" points="${pts.map((p) => p.map((v) => v.toFixed(1)).join(',')).join(' ')}"/>`;
  };
  const parca = kupler.map(({ x, y, z }) => [
    yuz([P(x, y, z + 1), P(x + 1, y, z + 1), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], 'ust-yuz'),
    yuz([P(x, y + 1, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x, y + 1, z + 1)], 'sol-yuz'),
    yuz([P(x + 1, y, z), P(x + 1, y + 1, z), P(x + 1, y + 1, z + 1), P(x + 1, y, z + 1)], 'sag-yuz'),
  ].join('')).join('');
  const k = 8;
  return `<svg class="kup-svg" data-testid="kup-svg" viewBox="${(minX - k).toFixed(1)} ${(minY - k).toFixed(1)} ${(maxX - minX + 2 * k).toFixed(1)} ${(maxY - minY + 2 * k).toFixed(1)}" role="img" aria-label="Küp yığınlarının izometrik görünümü; kaç küp var?">${parca}</svg>`;
}
