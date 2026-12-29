/**
 * APP 02 — Explorador EDA & DataFrames Interactivos
 * #aquí se conecta con SQL/Python/API REST: reemplaza `dataset` por
 * fetch('/api/eda/sample').then(r => r.json()).
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { createSeededRandom, randomNormal, summaryStats, percentile } from '../core/ds_math.js';
import { setupHiDPICanvas, getCSSVar, exportCSV } from '../core/ui_components.js';

initThemeSwitcher();

const rng = createSeededRandom(101);
const regions = ['CDMX', 'NL', 'JAL', 'QRO'];
const dataset = Array.from({ length: 240 }, (_, i) => {
  const isOutlier = i % 29 === 0;
  return {
    id: i + 1,
    region: regions[i % regions.length],
    edad: Math.max(18, Math.round(randomNormal(36, 9, rng))),
    ingreso: Math.max(8000, Math.round((isOutlier ? randomNormal(125000, 15000, rng) : randomNormal(34000, 9500, rng)))),
    score: Number(Math.max(0, Math.min(1, isOutlier ? 0.99 : randomNormal(0.45, 0.18, rng))).toFixed(3)),
  };
});

let sortKey = 'id';
let sortDir = 1;
let currentFiltered = [];

const regionEl = document.getElementById('eda-region');
const colEl = document.getElementById('eda-col');
const methodEl = document.getElementById('eda-method');
const searchEl = document.getElementById('eda-search');
const histCanvas = document.getElementById('eda-hist');

// #aquí va el algoritmo tal: detección de outliers IQR Tukey vs Z-Score
function isOutlierValue(v, stats, method) {
  if (method === 'iqr') return v < stats.lowerFence || v > stats.upperFence;
  const z = stats.stdSample > 0 ? Math.abs((v - stats.mean) / stats.stdSample) : 0;
  return z > 2.5;
}

function drawHistogram(values, stats, col) {
  const w = histCanvas.parentElement.clientWidth - 2;
  const h = 240;
  const { ctx } = setupHiDPICanvas(histCanvas, w, h);
  ctx.clearRect(0, 0, w, h);
  if (!values.length) return;

  const bins = 16;
  const min = stats.min;
  const max = stats.max === min ? min + 1 : stats.max;
  const step = (max - min) / bins;
  const counts = new Uint32Array(bins);
  for (const v of values) {
    const idx = Math.min(bins - 1, Math.floor((v - min) / step));
    counts[idx]++;
  }
  const maxCount = Math.max(...counts, 1);
  const pad = { l: 38, r: 14, t: 18, b: 30 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const bw = iw / bins;
  const accent = getCSSVar('--accent', '#38bdf8');
  const danger = getCSSVar('--danger', '#f87171');
  const text = getCSSVar('--text-muted', '#94a3b8');

  for (let i = 0; i < bins; i++) {
    const center = min + (i + 0.5) * step;
    const out = isOutlierValue(center, stats, methodEl.value);
    const bh = (counts[i] / maxCount) * ih;
    ctx.fillStyle = out ? danger : accent;
    ctx.fillRect(pad.l + i * bw + 1, pad.t + ih - bh, Math.max(1, bw - 2), bh);
  }
  ctx.fillStyle = text;
  ctx.font = '11px ui-monospace, monospace';
  ctx.textAlign = 'left';
  ctx.fillText(`${col}: ${min.toFixed(1)}`, pad.l, h - 8);
  ctx.textAlign = 'right';
  ctx.fillText(`${max.toFixed(1)}`, w - pad.r, h - 8);
  ctx.textAlign = 'right';
  ctx.fillText(String(maxCount), pad.l - 6, pad.t + 10);
}

function render() {
  const reg = regionEl.value;
  const col = colEl.value;
  const method = methodEl.value;
  const q = searchEl.value.trim();

  currentFiltered = dataset
    .filter((r) => (reg === 'ALL' || r.region === reg) && (!q || String(r.id).includes(q)))
    .toSorted((a, b) => {
      if (a[sortKey] < b[sortKey]) return -1 * sortDir;
      if (a[sortKey] > b[sortKey]) return 1 * sortDir;
      return 0;
    });

  const vals = currentFiltered.map((r) => r[col]);
  const stats = summaryStats(vals);
  const outliers = currentFiltered.filter((r) => isOutlierValue(r[col], stats, method));

  // #aquí se conecta con HTML5/CSS: render KPI, percentiles y tabla DOM
  document.getElementById('eda-kpis').innerHTML = [
    ['Filas Filtradas', currentFiltered.length],
    ['Media', Number.isFinite(stats.mean) ? stats.mean.toFixed(2) : '—'],
    ['Mediana', Number.isFinite(stats.median) ? stats.median.toFixed(2) : '—'],
    ['Outliers Detectados', outliers.length],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');

  document.getElementById('eda-percentiles').textContent = vals.length
    ? [5, 10, 25, 50, 75, 90, 95, 99].map((p) => `P${String(p).padStart(2, '0')}: ${percentile(vals, p).toFixed(3)}`).join('\n')
    : 'Sin datos';

  const tbody = document.querySelector('#eda-table tbody');
  tbody.innerHTML = currentFiltered.slice(0, 80).map((r) => {
    const out = isOutlierValue(r[col], stats, method);
    return `<tr>
      <td>${r.id}</td><td>${r.region}</td><td class="num">${r.edad}</td>
      <td class="num">$${r.ingreso.toLocaleString('es-MX')}</td><td class="num">${r.score.toFixed(3)}</td>
      <td>${out ? '<span class="badge badge--crit">Outlier</span>' : '<span class="badge badge--ok">Normal</span>'}</td>
    </tr>`;
  }).join('');

  drawHistogram(vals, stats, col);
}

document.querySelectorAll('#eda-table th[data-sort]').forEach((th) => {
  th.style.cursor = 'pointer';
  th.addEventListener('click', () => {
    const key = th.dataset.sort;
    sortDir = sortKey === key ? -sortDir : 1;
    sortKey = key;
    render();
  });
});

[regionEl, colEl, methodEl, searchEl].forEach((el) => el.addEventListener('input', render));
document.getElementById('eda-export').addEventListener('click', () => exportCSV('eda_filtrado.csv', currentFiltered));
window.addEventListener('resize', render);
document.addEventListener('ds:themechange', render);
render();
