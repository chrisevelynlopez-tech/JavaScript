/**
 * APP 11 — Sector Público y Demografía: Pirámide Poblacional & Mapa Coroplético SVG
 * #aquí se conecta con SQL/Python/API REST: sustituye escenarios censales por API INEGI / PostGIS.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

const scenarios = {
  '2020': {
    groups: ['0-14', '15-29', '30-44', '45-59', '60-74', '75+'],
    men: [13.1, 12.6, 10.4, 7.8, 4.2, 1.4],
    women: [12.7, 12.5, 10.9, 8.3, 4.6, 1.8],
    regions: [
      { id: 'Norte', val: 72, x: 20, y: 20, w: 180, h: 70 },
      { id: 'Occidente', val: 64, x: 20, y: 100, w: 120, h: 75 },
      { id: 'Centro', val: 91, x: 150, y: 100, w: 110, h: 75 },
      { id: 'Golfo', val: 53, x: 270, y: 80, w: 125, h: 95 },
      { id: 'Sur', val: 38, x: 60, y: 185, w: 200, h: 55 },
      { id: 'Península', val: 46, x: 270, y: 185, w: 125, h: 55 },
    ],
  },
  '2035': {
    groups: ['0-14', '15-29', '30-44', '45-59', '60-74', '75+'],
    men: [10.4, 11.1, 10.8, 8.9, 6.2, 2.3],
    women: [10.1, 10.9, 11.0, 9.4, 6.7, 2.9],
    regions: [
      { id: 'Norte', val: 78, x: 20, y: 20, w: 180, h: 70 },
      { id: 'Occidente', val: 70, x: 20, y: 100, w: 120, h: 75 },
      { id: 'Centro', val: 95, x: 150, y: 100, w: 110, h: 75 },
      { id: 'Golfo', val: 58, x: 270, y: 80, w: 125, h: 95 },
      { id: 'Sur', val: 45, x: 60, y: 185, w: 200, h: 55 },
      { id: 'Península', val: 55, x: 270, y: 185, w: 125, h: 55 },
    ],
  },
  '2050': {
    groups: ['0-14', '15-29', '30-44', '45-59', '60-74', '75+'],
    men: [8.2, 9.3, 9.9, 9.8, 8.4, 4.1],
    women: [7.9, 9.1, 10.1, 10.2, 9.1, 5.2],
    regions: [
      { id: 'Norte', val: 84, x: 20, y: 20, w: 180, h: 70 },
      { id: 'Occidente', val: 76, x: 20, y: 100, w: 120, h: 75 },
      { id: 'Centro', val: 98, x: 150, y: 100, w: 110, h: 75 },
      { id: 'Golfo', val: 65, x: 270, y: 80, w: 125, h: 95 },
      { id: 'Sur', val: 52, x: 60, y: 185, w: 200, h: 55 },
      { id: 'Península', val: 63, x: 270, y: 185, w: 125, h: 55 },
    ],
  },
};

const yearEl = document.getElementById('pub-year');
const hoverEl = document.getElementById('pub-hover');

function drawPyramid(sc) {
  const c = document.getElementById('pyr-canvas');
  const w = c.parentElement.clientWidth - 2, h = 290;
  const { ctx } = setupHiDPICanvas(c, w, h);
  ctx.clearRect(0, 0, w, h);
  const midX = w / 2;
  const maxPct = 15;
  const barZone = (w - 80) / 2;
  const rowH = (h - 50) / sc.groups.length;
  const colM = getCSSVar('--accent', '#38bdf8');
  const colW = getCSSVar('--accent-2', '#a78bfa');
  const txt = getCSSVar('--text', '#fff');

  sc.groups.forEach((g, idx) => {
    const rev = sc.groups.length - 1 - idx;
    const y = 26 + rev * rowH + 4;
    const bh = rowH - 10;
    const wm = (sc.men[idx] / maxPct) * barZone;
    const ww = (sc.women[idx] / maxPct) * barZone;
    ctx.fillStyle = colM; ctx.fillRect(midX - 28 - wm, y, wm, bh);
    ctx.fillStyle = colW; ctx.fillRect(midX + 28, y, ww, bh);
    ctx.fillStyle = txt; ctx.font = '11px ui-monospace, monospace'; ctx.textAlign = 'center';
    ctx.fillText(g, midX, y + bh / 2 + 4);
  });
  ctx.fillStyle = getCSSVar('--text-muted', '#94a3b8');
  ctx.textAlign = 'left'; ctx.fillText('← Hombres (%)', 12, 16);
  ctx.textAlign = 'right'; ctx.fillText('Mujeres (%) →', w - 12, 16);
}

// #aquí va el algoritmo tal: clasificación en 5 cuantiles secuenciales (paleta sin sesgo)
function drawChoropleth(sc) {
  const svg = document.getElementById('choro-svg');
  const palette = ['#dbeafe', '#93c5fd', '#60a5fa', '#2563eb', '#1e3a8a'];
  svg.innerHTML = sc.regions.map((r) => {
    const q = Math.min(4, Math.floor(((r.val - 35) / 65) * 5));
    const fill = palette[Math.max(0, q)];
    return `<g data-region="${r.id}" data-val="${r.val}" style="cursor:pointer;">
      <rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="10" fill="${fill}" stroke="#0f172a" stroke-width="2"></rect>
      <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 - 4}" text-anchor="middle" font-size="13" font-weight="700" fill="${q >= 3 ? '#fff' : '#0f172a'}">${r.id}</text>
      <text x="${r.x + r.w / 2}" y="${r.y + r.h / 2 + 14}" text-anchor="middle" font-size="12" fill="${q >= 3 ? '#e2e8f0' : '#1e293b'}">Índice ${r.val}</text>
    </g>`;
  }).join('');

  svg.querySelectorAll('g[data-region]').forEach((g) => {
    g.addEventListener('mouseenter', () => {
      hoverEl.textContent = `Región ${g.dataset.region}: Índice de Desarrollo/Cobertura = ${g.dataset.val}/100 (Escenario ${yearEl.value})`;
    });
  });
}

// #aquí se conecta con HTML5/CSS: sincroniza pirámide poblacional (Canvas) y mapa coroplético (SVG)
function render() {
  const sc = scenarios[yearEl.value];
  drawPyramid(sc);
  drawChoropleth(sc);
}

yearEl.addEventListener('change', render);
window.addEventListener('resize', render);
document.addEventListener('ds:themechange', render);
render();
