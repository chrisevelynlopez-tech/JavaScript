/**
 * APP 08 — Dashboard IoT con Buffer Circular Float64Array y Z-Score Móvil
 * #aquí se conecta con SQL/Python/API REST: en producción recibe tramas MQTT/WebSocket.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { welfordStats, randomNormal } from '../core/ds_math.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

// #aquí va el algoritmo tal: Ring Buffer O(1) con Float64Array (cero asignaciones GC)
class RingBuffer {
  constructor(capacity) {
    this.cap = capacity;
    this.data = new Float64Array(capacity);
    this.flags = new Uint8Array(capacity);
    this.head = 0;
    this.count = 0;
  }
  push(val, isAnomaly = false) {
    this.data[this.head] = val;
    this.flags[this.head] = isAnomaly ? 1 : 0;
    this.head = (this.head + 1) % this.cap;
    if (this.count < this.cap) this.count++;
  }
  toArrays() {
    const vals = [];
    const anom = [];
    const start = (this.head - this.count + this.cap) % this.cap;
    for (let i = 0; i < this.count; i++) {
      const idx = (start + i) % this.cap;
      vals.push(this.data[idx]);
      anom.push(this.flags[idx] === 1);
    }
    return { vals, anom };
  }
}

const ring = new RingBuffer(100);
let timer = null;
let injectSpike = false;
let totalAnom = 0;

function step() {
  const win = Math.max(5, Math.min(40, Number(document.getElementById('iot-win').value) || 20));
  const zThresh = Number(document.getElementById('iot-z').value) || 2.5;
  const val = injectSpike ? 94 + randomNormal(0, 2) : 45 + 6 * Math.sin(performance.now() * 0.002) + randomNormal(0, 3.2);
  injectSpike = false;

  const { vals } = ring.toArrays();
  const tail = vals.slice(-win);
  let z = 0, isAnom = false;
  if (tail.length >= 5) {
    const st = welfordStats(tail);
    z = st.stdSample > 0 ? (val - st.mean) / st.stdSample : 0;
    isAnom = Math.abs(z) > zThresh;
  }
  if (isAnom) totalAnom++;
  ring.push(val, isAnom);

  document.getElementById('iot-kpis').innerHTML = [
    ['Temp. Sensor', `${val.toFixed(1)} °C`],
    ['Z-Score Móvil', z.toFixed(2)],
    ['Anomalías Acum.', totalAnom],
    ['Muestras en Ring', `${ring.count}/${ring.cap}`],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');

  draw();
}

// #aquí se conecta con HTML5/CSS: actualiza el gráfico temporal Canvas con anomalías marcadas en rojo
function draw() {
  const c = document.getElementById('iot-canvas');
  const w = c.parentElement.clientWidth - 2, h = 270;
  const { ctx } = setupHiDPICanvas(c, w, h);
  ctx.clearRect(0, 0, w, h);
  const { vals, anom } = ring.toArrays();
  if (vals.length < 2) return;
  const pad = { l: 38, r: 14, t: 18, b: 22 };
  const iw = w - pad.l - pad.r, ih = h - pad.t - pad.b;
  const minY = 20, maxY = 110;
  const toX = (i) => pad.l + (i / (ring.cap - 1)) * iw;
  const toY = (v) => pad.t + ih * (1 - (Math.max(minY, Math.min(maxY, v)) - minY) / (maxY - minY));

  ctx.strokeStyle = getCSSVar('--accent', '#38bdf8');
  ctx.lineWidth = 2;
  ctx.beginPath();
  vals.forEach((v, i) => (i === 0 ? ctx.moveTo(toX(i), toY(v)) : ctx.lineTo(toX(i), toY(v))));
  ctx.stroke();

  ctx.fillStyle = getCSSVar('--danger', '#f87171');
  vals.forEach((v, i) => {
    if (anom[i]) {
      ctx.beginPath(); ctx.arc(toX(i), toY(v), 5, 0, Math.PI * 2); ctx.fill();
    }
  });
}

for (let i = 0; i < 30; i++) step();
document.getElementById('iot-toggle').addEventListener('click', (e) => {
  if (timer) {
    clearInterval(timer); timer = null;
    e.currentTarget.textContent = 'Iniciar Telemetría';
  } else {
    timer = setInterval(step, 350);
    e.currentTarget.textContent = 'Pausar Telemetría';
  }
});
document.getElementById('iot-spike').addEventListener('click', () => { injectSpike = true; if (!timer) step(); });
window.addEventListener('resize', draw);
document.addEventListener('ds:themechange', draw);
