/**
 * LÓGICA DEL PORTAL MAESTRO (Cookbook Vivo — index.html)
 * #aquí se conecta con SQL/Python/API REST: sustituye la generación local
 * por fetch('/api/dataset') o Arrow/Parquet streaming.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import {
  debounce,
  initTabs,
  bindModal,
  initTooltips,
  setupHiDPICanvas,
  getCSSVar,
  exportCSV,
  exportJSON,
} from '../core/ui_components.js';
import { VirtualTable } from '../core/virtual_table.js';
import { createSeededRandom, randomNormal } from '../core/ds_math.js';

initThemeSwitcher();
initTooltips();
initTabs(document.getElementById('portal-tabs'));

// Modal accesible
bindModal({
  openButtons: [document.getElementById('btn-open-modal')],
  backdrop: document.getElementById('portal-modal'),
  closeButtons: document.querySelectorAll('[data-close-modal]'),
});

// Botón asíncrono con estado aria-busy
// #aquí se conecta con HTML5/CSS: enlaza el botón asíncrono con estados disabled / aria-busy / .is-loading
const btnTrain = document.getElementById('btn-async-train');
btnTrain.addEventListener('click', async () => {
  const prev = btnTrain.textContent;
  btnTrain.disabled = true;
  btnTrain.setAttribute('aria-busy', 'true');
  btnTrain.classList.add('is-loading');
  btnTrain.textContent = 'Entrenando...';
  await new Promise((r) => setTimeout(r, 950));
  btnTrain.disabled = false;
  btnTrain.removeAttribute('aria-busy');
  btnTrain.classList.remove('is-loading');
  btnTrain.textContent = prev;
});

// Tarjeta reactiva via data-severity
const reactiveCard = document.getElementById('reactive-card');
const btnSev = document.getElementById('btn-toggle-sev');
btnSev.addEventListener('click', () => {
  const next = reactiveCard.dataset.severity === 'critical' ? 'ok' : 'critical';
  reactiveCard.dataset.severity = next;
  btnSev.textContent = next === 'critical' ? 'Restaurar Estado OK' : 'Simular Alerta Drift';
});

// Búsqueda con debounce
const searchInput = document.getElementById('debounce-input');
const searchStatus = document.getElementById('debounce-status');
let callCount = 0;
const runQuery = debounce((q) => {
  callCount++;
  searchStatus.textContent = `Consulta #${callCount} ejecutada para: "${q || '(vacío)'}"`;
}, 300);
searchInput.addEventListener('input', (e) => {
  searchStatus.textContent = 'Esperando pausa de teclado (300ms)...';
  runQuery(e.target.value);
});

// Validación en tiempo real
const form = document.getElementById('hp-form');
const lrInput = document.getElementById('hp-lr');
const thInput = document.getElementById('hp-th');
function validateForm() {
  const errLr = document.getElementById('err-lr');
  const errTh = document.getElementById('err-th');
  errLr.textContent = lrInput.validity.valid ? '' : 'Ingresa un valor entre 0.0001 y 1.';
  errTh.textContent = thInput.validity.valid ? '' : 'Ingresa un umbral entre 0 y 1.';
}
form.addEventListener('input', validateForm);

// #aquí va el algoritmo tal: generación perezosa de 100,000 registros sin saturar RAM/DOM
const TOTAL_ROWS = 100_000;
const regions = ['CDMX', 'NL', 'JAL', 'QRO', 'PUE', 'YUC'];
const segments = ['Enterprise', 'PyME', 'Salud', 'Público'];
const scoreAt = (i) => {
  const x = Math.sin(i * 12.9898) * 43758.5453;
  return x - Math.floor(x);
};
const getRow = (i) => {
  const r = scoreAt(i + 1);
  return {
    id: i + 1,
    entidad: `cliente_${String(i + 1).padStart(6, '0')} (${segments[i % segments.length]})`,
    region: regions[i % regions.length],
    score: r,
    ltv: Math.round(1500 + r * 48500),
  };
};

const vt = new VirtualTable(document.getElementById('virtual-table-host'), {
  rowHeight: 32,
  columns: [
    { key: 'id', label: 'ID', format: (v) => `#${v}` },
    { key: 'entidad', label: 'Entidad / Segmento' },
    { key: 'region', label: 'Región' },
    { key: 'score', label: 'Prob. Churn', format: (v) => v.toFixed(4) },
    { key: 'ltv', label: 'LTV ($)', format: (v) => `$${v.toLocaleString('es-MX')}` },
  ],
});
vt.setData(TOTAL_ROWS, getRow);

// Exportación CSV/JSON de muestra (primeras 1,000 filas)
const getSample = () => Array.from({ length: 1000 }, (_, i) => getRow(i));
document.getElementById('btn-export-csv').addEventListener('click', () => {
  exportCSV('muestra_1000_filas.csv', getSample(), ['id', 'entidad', 'region', 'score', 'ltv']);
});
document.getElementById('btn-export-json').addEventListener('click', () => {
  exportJSON('muestra_1000_filas.json', getSample());
});

// Gráfico Canvas 2D HiDPI interactivo con hit-testing
const rng = createSeededRandom(2026);
const series = Array.from({ length: 12 }, (_, i) => ({
  label: `M${i + 1}`,
  value: Math.max(12, Math.round(60 + 25 * Math.sin(i * 0.6) + randomNormal(0, 8, rng))),
}));
const canvas = document.getElementById('portal-canvas');
const hoverInfo = document.getElementById('canvas-hover-info');
let hoveredIdx = -1;
let barRects = [];

function drawChart() {
  const width = canvas.parentElement.clientWidth - 2;
  const height = 220;
  const { ctx } = setupHiDPICanvas(canvas, width, height);
  const pad = { l: 42, r: 16, t: 18, b: 32 };
  const innerW = width - pad.l - pad.r;
  const innerH = height - pad.t - pad.b;
  const maxVal = Math.max(...series.map((s) => s.value), 100);
  const textCol = getCSSVar('--text', '#fff');
  const mutedCol = getCSSVar('--text-muted', '#94a3b8');
  const accentCol = getCSSVar('--accent', '#38bdf8');
  const accent2Col = getCSSVar('--accent-2', '#a78bfa');

  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = getCSSVar('--border', '#334155');
  ctx.lineWidth = 1;
  for (let g = 0; g <= 4; g++) {
    const y = pad.t + (innerH * g) / 4;
    ctx.beginPath();
    ctx.moveTo(pad.l, y);
    ctx.lineTo(width - pad.r, y);
    ctx.stroke();
    ctx.fillStyle = mutedCol;
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'right';
    ctx.fillText(String(Math.round(maxVal * (1 - g / 4))), pad.l - 6, y + 4);
  }

  const slot = innerW / series.length;
  const barW = slot * 0.64;
  barRects = series.map((item, i) => {
    const x = pad.l + i * slot + (slot - barW) / 2;
    const h = (item.value / maxVal) * innerH;
    const y = pad.t + innerH - h;
    ctx.fillStyle = i === hoveredIdx ? accent2Col : accentCol;
    ctx.fillRect(x, y, barW, h);
    ctx.fillStyle = textCol;
    ctx.textAlign = 'center';
    ctx.fillText(item.label, x + barW / 2, height - 10);
    return { x, y, w: barW, h, item };
  });
}

canvas.addEventListener('mousemove', (e) => {
  const rect = canvas.getBoundingClientRect();
  const mx = e.clientX - rect.left;
  const idx = barRects.findIndex((b) => mx >= b.x && mx <= b.x + b.w);
  if (idx !== hoveredIdx) {
    hoveredIdx = idx;
    hoverInfo.textContent = idx >= 0
      ? `Mes ${barRects[idx].item.label}: ${barRects[idx].item.value} inferencias/s`
      : 'Pasa el cursor sobre las barras para inspeccionar el valor exacto.';
    drawChart();
  }
});
canvas.addEventListener('mouseleave', () => { hoveredIdx = -1; drawChart(); });
window.addEventListener('resize', drawChart);
document.addEventListener('ds:themechange', drawChart);
drawChart();
