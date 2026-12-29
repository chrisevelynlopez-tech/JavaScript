/**
 * APP 04 — Consola MLOps en Tiempo Real con ReadableStream + AbortController
 * #aquí se conecta con SQL/Python/API REST: en producción reemplaza el stream
 * simulado por (await fetch('/api/mlops/stream', { signal })).body.getReader()
 * o una conexión WebSocket (wss://...).
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

const btnStart = document.getElementById('btn-stream-start');
const btnStop = document.getElementById('btn-stream-stop');
const stateBadge = document.getElementById('stream-state');
const logBox = document.getElementById('mlops-logs');
const kpiHost = document.getElementById('mlops-kpis');
const canvas = document.getElementById('mlops-canvas');

let controller = null;
const latencies = [];
const MAX_POINTS = 50;

// #aquí va el algoritmo tal: productor ReadableStream cancelable vía AbortSignal
function createMetricsStream(signal) {
  let timer = null;
  let tick = 0;
  return new ReadableStream({
    start(ctrl) {
      timer = setInterval(() => {
        if (signal.aborted) {
          clearInterval(timer);
          ctrl.close();
          return;
        }
        tick++;
        const spike = tick % 17 === 0 ? 55 : 0;
        ctrl.enqueue({
          ts: new Date().toLocaleTimeString('es-MX'),
          gpu: Math.round(55 + Math.random() * 38),
          qps: Math.round(420 + Math.random() * 240),
          p95: Math.round(28 + Math.random() * 24 + spike),
          psi: Number((0.04 + Math.random() * 0.14 + (spike ? 0.14 : 0)).toFixed(3)),
          worker: `gpu-node-${(tick % 4) + 1}`,
        });
      }, 450);
    },
    cancel() { clearInterval(timer); },
  });
}

function drawLine() {
  const w = canvas.parentElement.clientWidth - 2;
  const h = 230;
  const { ctx } = setupHiDPICanvas(canvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const pad = { l: 40, r: 14, t: 16, b: 22 };
  const iw = w - pad.l - pad.r;
  const ih = h - pad.t - pad.b;
  const maxY = Math.max(120, ...latencies, 1);

  ctx.strokeStyle = getCSSVar('--border', '#334155');
  ctx.beginPath();
  const slaY = pad.t + ih * (1 - 75 / maxY);
  ctx.setLineDash([4, 4]);
  ctx.moveTo(pad.l, slaY);
  ctx.lineTo(w - pad.r, slaY);
  ctx.stroke();
  ctx.setLineDash([]);

  ctx.fillStyle = getCSSVar('--warn', '#fbbf24');
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText('SLA 75ms', pad.l + 4, slaY - 4);

  if (latencies.length < 2) return;
  ctx.strokeStyle = getCSSVar('--accent', '#38bdf8');
  ctx.lineWidth = 2;
  ctx.beginPath();
  latencies.forEach((v, i) => {
    const x = pad.l + (i / (MAX_POINTS - 1)) * iw;
    const y = pad.t + ih * (1 - v / maxY);
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  });
  ctx.stroke();
}

// #aquí se conecta con HTML5/CSS: actualiza KPIs, consola de logs y gráfico Canvas en vivo
function updateUI(m) {
  latencies.push(m.p95);
  if (latencies.length > MAX_POINTS) latencies.shift();
  const driftState = m.psi > 0.2 ? 'CRÍTICO' : m.psi > 0.1 ? 'ALERTA' : 'OK';
  kpiHost.innerHTML = [
    ['Uso GPU', `${m.gpu}%`],
    ['Throughput', `${m.qps} qps`],
    ['Latencia P95', `${m.p95} ms`],
    ['Drift PSI', `${m.psi} (${driftState})`],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');

  const line = `[${m.ts}] ${m.worker} | gpu=${m.gpu}% qps=${m.qps} p95=${m.p95}ms psi=${m.psi}\n`;
  logBox.textContent = (line + logBox.textContent).slice(0, 3500);
  drawLine();
}

btnStart.addEventListener('click', async () => {
  controller = new AbortController();
  btnStart.disabled = true;
  btnStop.disabled = false;
  stateBadge.textContent = 'STREAM ACTIVO';
  stateBadge.className = 'badge badge--ok';

  const reader = createMetricsStream(controller.signal).getReader();
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      updateUI(value);
    }
  } finally {
    btnStart.disabled = false;
    btnStop.disabled = true;
    stateBadge.textContent = 'DETENIDO';
    stateBadge.className = 'badge';
  }
});

btnStop.addEventListener('click', () => controller?.abort());
window.addEventListener('resize', drawLine);
document.addEventListener('ds:themechange', drawLine);
drawLine();
