/**
 * APP 07 — Transformaciones Lineales 2D, Descenso de Gradiente, Newton-Raphson y RK4
 * #aquí se conecta con SQL/Python/API REST: análogo a SciPy (optimize, integrate) / NumPy.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

// 1. Transformación lineal 2D
const linCanvas = document.getElementById('lin-canvas');
const ids = ['m-a', 'm-b', 'm-c', 'm-d'];
// #aquí se conecta con HTML5/CSS: dibuja el plano transformado en Canvas 2D HiDPI desde sliders
function drawLinear() {
  const [a, b, c, d] = ids.map((id) => Number(document.getElementById(id).value));
  ids.forEach((id, i) => { document.getElementById(`${id}-v`).textContent = [a, b, c, d][i].toFixed(1); });
  const det = a * d - b * c;
  document.getElementById('lin-det').textContent = `det(A) = ${det.toFixed(2)} (${det === 0 ? 'Singular: colapsa dimensión' : det < 0 ? 'Invierte orientación' : 'Escala área ×' + det.toFixed(2)})`;

  const w = linCanvas.parentElement.clientWidth - 2;
  const h = 240;
  const { ctx } = setupHiDPICanvas(linCanvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const cx = w / 2, cy = h / 2, scale = 42;
  const tx = (x, y) => [cx + (a * x + b * y) * scale, cy - (c * x + d * y) * scale];

  ctx.strokeStyle = getCSSVar('--border', '#334155');
  ctx.lineWidth = 1;
  for (let i = -3; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(...tx(i, -3)); ctx.lineTo(...tx(i, 3)); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(...tx(-3, i)); ctx.lineTo(...tx(3, i)); ctx.stroke();
  }
  // Cuadrado unitario transformado
  ctx.fillStyle = 'rgba(56, 189, 248, 0.2)';
  ctx.beginPath();
  ctx.moveTo(...tx(0, 0)); ctx.lineTo(...tx(1, 0)); ctx.lineTo(...tx(1, 1)); ctx.lineTo(...tx(0, 1));
  ctx.closePath(); ctx.fill();

  const drawVec = (x, y, col) => {
    const [px, py] = tx(x, y);
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(px, py); ctx.stroke();
  };
  drawVec(1, 0, getCSSVar('--danger', '#f87171')); // i-hat
  drawVec(0, 1, getCSSVar('--ok', '#34d399'));     // j-hat
}

// 2. Descenso de gradiente
const fGD = (x) => x * x + 0.5 * Math.sin(2 * x);
const dfGD = (x) => 2 * x + Math.cos(2 * x);
let gdHistory = [3.2];
const gdCanvas = document.getElementById('gd-canvas');
const gdLrEl = document.getElementById('gd-lr');

function drawGD() {
  document.getElementById('gd-lr-v').textContent = Number(gdLrEl.value).toFixed(2);
  const w = gdCanvas.parentElement.clientWidth - 2;
  const h = 240;
  const { ctx } = setupHiDPICanvas(gdCanvas, w, h);
  ctx.clearRect(0, 0, w, h);
  const mapX = (x) => ((x + 4) / 8) * (w - 30) + 15;
  const mapY = (y) => h - 20 - (y / 17) * (h - 36);

  ctx.strokeStyle = getCSSVar('--accent', '#38bdf8');
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i <= 160; i++) {
    const x = -4 + (i / 160) * 8;
    const px = mapX(x), py = mapY(fGD(x));
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.stroke();

  ctx.strokeStyle = getCSSVar('--warn', '#fbbf24');
  ctx.beginPath();
  gdHistory.forEach((x, i) => {
    const px = mapX(x), py = mapY(fGD(x));
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();

  const cur = gdHistory.at(-1);
  ctx.fillStyle = getCSSVar('--danger', '#f87171');
  ctx.beginPath(); ctx.arc(mapX(cur), mapY(fGD(cur)), 6, 0, Math.PI * 2); ctx.fill();
  document.getElementById('gd-log').textContent = `iter=${gdHistory.length - 1} | x=${cur.toFixed(5)} | f(x)=${fGD(cur).toFixed(5)} | f'(x)=${dfGD(cur).toFixed(5)}`;
}

// #aquí va el algoritmo tal: actualización θ_{t+1} = θ_t - η·∇f(θ_t)
document.getElementById('gd-step').addEventListener('click', () => {
  const x = gdHistory.at(-1);
  const lr = Number(gdLrEl.value);
  gdHistory.push(Math.max(-4, Math.min(4, x - lr * dfGD(x))));
  drawGD();
});
document.getElementById('gd-reset').addEventListener('click', () => { gdHistory = [3.2]; drawGD(); });
gdLrEl.addEventListener('input', drawGD);

// 3. Newton-Raphson
function runNR() {
  let x = Number(document.getElementById('nr-x0').value) || 2.5;
  const f = (v) => v ** 3 - 2 * v - 5;
  const df = (v) => 3 * v ** 2 - 2;
  const lines = [];
  for (let i = 1; i <= 8; i++) {
    const d = df(x);
    if (Math.abs(d) < 1e-12) break;
    x = x - f(x) / d;
    lines.push(`iter ${i}: x = ${x.toFixed(12)} | f(x) = ${f(x).toExponential(2)}`);
  }
  document.getElementById('nr-out').textContent = lines.join('\n');
}

// 4. #aquí va el algoritmo tal: Runge-Kutta 4 (RK4) para modelo epidémico SIR
function runRK4() {
  const beta = 0.35, gamma = 0.10, dt = 0.5, steps = 160;
  let S = 0.99, I = 0.01, R = 0.0;
  const seriesS = [S], seriesI = [I], seriesR = [R];
  const deriv = (s, i) => [-beta * s * i, beta * s * i - gamma * i, gamma * i];
  for (let t = 0; t < steps; t++) {
    const k1 = deriv(S, I);
    const k2 = deriv(S + 0.5 * dt * k1[0], I + 0.5 * dt * k1[1]);
    const k3 = deriv(S + 0.5 * dt * k2[0], I + 0.5 * dt * k2[1]);
    const k4 = deriv(S + dt * k3[0], I + dt * k3[1]);
    S += (dt / 6) * (k1[0] + 2 * k2[0] + 2 * k3[0] + k4[0]);
    I += (dt / 6) * (k1[1] + 2 * k2[1] + 2 * k3[1] + k4[1]);
    R += (dt / 6) * (k1[2] + 2 * k2[2] + 2 * k3[2] + k4[2]);
    seriesS.push(S); seriesI.push(I); seriesR.push(R);
  }
  const c = document.getElementById('rk4-canvas');
  const w = c.parentElement.clientWidth - 2, h = 190;
  const { ctx } = setupHiDPICanvas(c, w, h);
  ctx.clearRect(0, 0, w, h);
  const plot = (arr, col) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2; ctx.beginPath();
    arr.forEach((v, idx) => {
      const x = 16 + (idx / (arr.length - 1)) * (w - 32);
      const y = h - 18 - v * (h - 32);
      if (idx === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    });
    ctx.stroke();
  };
  plot(seriesS, getCSSVar('--accent', '#38bdf8'));
  plot(seriesI, getCSSVar('--danger', '#f87171'));
  plot(seriesR, getCSSVar('--ok', '#34d399'));
  ctx.fillStyle = getCSSVar('--text-muted', '#94a3b8');
  ctx.font = '11px ui-monospace, monospace';
  ctx.fillText('Azul: S | Rojo: I | Verde: R', 18, 16);
}

// 5. #aquí va el algoritmo tal: Sistemas No Lineales — Mapa Logístico (bifurcación / caos)
function drawLogistic() {
  const r = Number(document.getElementById('log-r').value);
  document.getElementById('log-r-v').textContent = r.toFixed(2);
  let x = 0.2;
  const vals = [x];
  for (let i = 0; i < 60; i++) {
    x = r * x * (1 - x);
    vals.push(x);
  }
  const c = document.getElementById('log-canvas');
  const w = c.parentElement.clientWidth - 2, h = 190;
  const { ctx } = setupHiDPICanvas(c, w, h);
  ctx.clearRect(0, 0, w, h);
  ctx.strokeStyle = getCSSVar('--accent-2', '#a78bfa');
  ctx.lineWidth = 2;
  ctx.beginPath();
  vals.forEach((v, i) => {
    const px = 14 + (i / (vals.length - 1)) * (w - 28);
    const py = h - 16 - v * (h - 32);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  });
  ctx.stroke();
  const regime = r < 3.0 ? 'Punto fijo estable' : r < 3.45 ? 'Ciclo periodo 2' : r < 3.57 ? 'Doblado de periodo (4, 8...)' : 'Régimen caótico (sensible a x₀)';
  document.getElementById('log-regime').textContent = `Régimen dinámico: ${regime} · último valor x₆₀ = ${x.toFixed(4)}`;
}

// 6. #aquí va el algoritmo tal: Investigación de Operaciones — evaluación de vértices factibles LP 2D
function solveLP() {
  const c1 = Number(document.getElementById('io-c1').value);
  const c2 = Number(document.getElementById('io-c2').value);
  document.getElementById('io-c1-v').textContent = String(c1);
  document.getElementById('io-c2-v').textContent = String(c2);
  // Vértices de la región factible: x+y<=6, 2x+y<=8, x>=0, y>=0
  const vertices = [
    { x: 0, y: 0 },
    { x: 4, y: 0 },
    { x: 2, y: 4 },
    { x: 0, y: 6 },
  ];
  let best = { x: 0, y: 0, z: -Infinity };
  const lines = vertices.map((v) => {
    const z = c1 * v.x + c2 * v.y;
    if (z > best.z) best = { ...v, z };
    return `Vértice (${v.x}, ${v.y}) → Z = ${z}`;
  });
  lines.push(`\nÓptimo global: (x*=${best.x}, y*=${best.y}) con Z* = ${best.z}`);
  document.getElementById('io-out').textContent = lines.join('\n');
}

ids.forEach((id) => document.getElementById(id).addEventListener('input', drawLinear));
document.getElementById('btn-nr').addEventListener('click', runNR);
document.getElementById('btn-rk4').addEventListener('click', runRK4);
document.getElementById('log-r').addEventListener('input', drawLogistic);
['io-c1', 'io-c2'].forEach((id) => document.getElementById(id).addEventListener('input', solveLP));
window.addEventListener('resize', () => { drawLinear(); drawGD(); runRK4(); drawLogistic(); });
document.addEventListener('ds:themechange', () => { drawLinear(); drawGD(); runRK4(); drawLogistic(); });
drawLinear(); drawGD(); runNR(); runRK4(); drawLogistic(); solveLP();
