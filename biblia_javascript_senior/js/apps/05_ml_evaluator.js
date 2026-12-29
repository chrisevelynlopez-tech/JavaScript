/**
 * APP 05 — Evaluador Interactivo ML: Matriz de Confusión, Precision, Recall, F1 y ROC-AUC
 * #aquí se conecta con SQL/Python/API REST: carga y_true / y_score reales
 * generados por scikit-learn / XGBoost / PyTorch vía JSON o Arrow.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { createSeededRandom, randomNormal, sigmoid } from '../core/ds_math.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

const thEl = document.getElementById('ml-threshold');
const sepEl = document.getElementById('ml-sep');
const canvas = document.getElementById('roc-canvas');

let samples = [];
function generateDataset(sep) {
  const rng = createSeededRandom(2025);
  samples = Array.from({ length: 600 }, (_, i) => {
    const y = i < 240 ? 1 : 0; // 40% positivos
    const z = randomNormal(y === 1 ? sep / 2 : -sep / 2, 1.0, rng);
    return { y, score: sigmoid(z) };
  });
}

// #aquí va el algoritmo tal: métricas de confusión para un umbral τ dado
function evaluateAt(th) {
  let tp = 0, fp = 0, tn = 0, fn = 0;
  for (let i = 0; i < samples.length; i++) {
    const pred = samples[i].score >= th ? 1 : 0;
    const real = samples[i].y;
    if (pred === 1 && real === 1) tp++;
    else if (pred === 1 && real === 0) fp++;
    else if (pred === 0 && real === 0) tn++;
    else fn++;
  }
  const precision = tp + fp ? tp / (tp + fp) : 0;
  const recall = tp + fn ? tp / (tp + fn) : 0; // TPR
  const fpr = fp + tn ? fp / (fp + tn) : 0;
  const f1 = precision + recall ? (2 * precision * recall) / (precision + recall) : 0;
  return { tp, fp, tn, fn, precision, recall, fpr, f1 };
}

// #aquí va el algoritmo tal: curva ROC e integración trapezoidal del AUC
function computeROC() {
  const pts = [];
  for (let i = 0; i <= 100; i++) {
    const th = 1 - i / 100;
    const m = evaluateAt(th);
    pts.push({ fpr: m.fpr, tpr: m.recall, th });
  }
  pts.sort((a, b) => a.fpr - b.fpr || a.tpr - b.tpr);
  let auc = 0;
  for (let i = 1; i < pts.length; i++) {
    auc += (pts[i].fpr - pts[i - 1].fpr) * (pts[i].tpr + pts[i - 1].tpr) * 0.5;
  }
  return { pts, auc };
}

function drawROC(pts, current, auc) {
  const w = canvas.parentElement.clientWidth - 2;
  const h = 270;
  const { ctx } = setupHiDPICanvas(canvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const pad = { l: 42, r: 16, t: 18, b: 32 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;

  const toX = (fpr) => pad.l + fpr * iw;
  const toY = (tpr) => pad.t + (1 - tpr) * ih;

  // Diagonal aleatoria
  ctx.strokeStyle = getCSSVar('--border', '#475569');
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(toX(0), toY(0));
  ctx.lineTo(toX(1), toY(1));
  ctx.stroke();
  ctx.setLineDash([]);

  // Área ROC
  ctx.beginPath();
  ctx.moveTo(toX(0), toY(0));
  pts.forEach((p) => ctx.lineTo(toX(p.fpr), toY(p.tpr)));
  ctx.lineTo(toX(1), toY(0));
  ctx.closePath();
  ctx.fillStyle = 'rgba(56, 189, 248, 0.16)';
  ctx.fill();

  // Línea ROC
  ctx.strokeStyle = getCSSVar('--accent', '#38bdf8');
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  pts.forEach((p, i) => (i === 0 ? ctx.moveTo(toX(p.fpr), toY(p.tpr)) : ctx.lineTo(toX(p.fpr), toY(p.tpr))));
  ctx.stroke();

  // Punto operativo actual
  ctx.fillStyle = getCSSVar('--danger', '#f87171');
  ctx.beginPath();
  ctx.arc(toX(current.fpr), toY(current.recall), 6, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = getCSSVar('--text', '#f1f5f9');
  ctx.font = '12px ui-monospace, monospace';
  ctx.fillText(`AUC = ${auc.toFixed(4)}`, pad.l + 10, pad.t + 18);
  ctx.fillText('FPR (1 - Especificidad)', pad.l + iw / 2 - 60, h - 8);
}

// #aquí se conecta con HTML5/CSS: actualiza celdas de matriz de confusión, KPIs y curva ROC en Canvas
function update() {
  const th = Number(thEl.value);
  document.getElementById('th-val').textContent = th.toFixed(2);
  document.getElementById('sep-val').textContent = Number(sepEl.value).toFixed(2);

  const m = evaluateAt(th);
  const { pts, auc } = computeROC();

  document.getElementById('cm-tp').textContent = m.tp;
  document.getElementById('cm-fp').textContent = m.fp;
  document.getElementById('cm-tn').textContent = m.tn;
  document.getElementById('cm-fn').textContent = m.fn;

  document.getElementById('ml-kpis').innerHTML = [
    ['Precision', m.precision.toFixed(3)],
    ['Recall (TPR)', m.recall.toFixed(3)],
    ['F1-Score', m.f1.toFixed(3)],
    ['ROC-AUC', auc.toFixed(4)],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');

  drawROC(pts, m, auc);
}

sepEl.addEventListener('input', () => { generateDataset(Number(sepEl.value)); update(); });
thEl.addEventListener('input', update);
window.addEventListener('resize', update);
document.addEventListener('ds:themechange', update);
generateDataset(Number(sepEl.value));
update();
