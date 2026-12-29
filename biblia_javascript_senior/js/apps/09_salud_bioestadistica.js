/**
 * APP 09 — Sector Salud: Cohortes, Biomarcadores e Intervalos de Confianza 95%
 * #aquí se conecta con SQL/Python/API REST: análogo a R `survival`/`metafor` o FHIR API.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { createSeededRandom, randomNormal, welfordStats } from '../core/ds_math.js';
import { setupHiDPICanvas, getCSSVar } from '../core/ui_components.js';

initThemeSwitcher();

let seed = 77;
// #aquí se conecta con HTML5/CSS: renderiza KPIs clínicos y Forest Plot en Canvas 2D HiDPI
function simulate() {
  const n = Number(document.getElementById('sal-n').value);
  const eff = Number(document.getElementById('sal-eff').value);
  document.getElementById('sal-n-v').textContent = String(n);
  document.getElementById('sal-eff-v').textContent = eff.toFixed(1);
  const rng = createSeededRandom(seed);

  // #aquí va el algoritmo tal: cálculo de diferencia media + IC 95% para 5 biomarcadores
  const markers = [
    { name: 'HbA1c (%)', shift: -eff * 0.45, sd: 1.4 },
    { name: 'PCR (mg/L)', shift: -eff * 0.7, sd: 2.2 },
    { name: 'LDL (mg/dL)', shift: -eff * 0.55, sd: 2.1 },
    { name: 'HDL (mg/dL)', shift: eff * 0.35, sd: 1.5 },
    { name: 'Presión Sist.', shift: -eff * 0.6, sd: 2.4 },
  ].map((m) => {
    const ctrl = Array.from({ length: n }, () => randomNormal(0, m.sd, rng));
    const trt = Array.from({ length: n }, () => randomNormal(m.shift, m.sd, rng));
    const sc = welfordStats(ctrl), st = welfordStats(trt);
    const diff = st.mean - sc.mean;
    const se = Math.sqrt(sc.varianceSample / n + st.varianceSample / n);
    return { name: m.name, diff, lo: diff - 1.96 * se, hi: diff + 1.96 * se, sig: (diff - 1.96 * se > 0) || (diff + 1.96 * se < 0) };
  });

  const sigCount = markers.filter((m) => m.sig).length;
  document.getElementById('sal-kpis').innerHTML = [
    ['Pacientes / Brazo', n],
    ['Biomarcadores Sig.', `${sigCount}/5`],
    ['Nivel Confianza', '95% (z=1.96)'],
    ['Semilla RNG', seed],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');

  const c = document.getElementById('sal-forest');
  const w = c.parentElement.clientWidth - 2, h = 260;
  const { ctx } = setupHiDPICanvas(c, w, h);
  ctx.clearRect(0, 0, w, h);
  const padL = 125, padR = 24;
  const minX = -4, maxX = 4;
  const toX = (v) => padL + ((v - minX) / (maxX - minX)) * (w - padL - padR);

  // Línea nula x = 0
  ctx.strokeStyle = getCSSVar('--border', '#475569');
  ctx.setLineDash([4, 4]);
  ctx.beginPath(); ctx.moveTo(toX(0), 20); ctx.lineTo(toX(0), h - 25); ctx.stroke();
  ctx.setLineDash([]);

  markers.forEach((m, i) => {
    const y = 48 + i * 42;
    const col = m.sig ? getCSSVar('--ok', '#34d399') : getCSSVar('--warn', '#fbbf24');
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(toX(m.lo), y); ctx.lineTo(toX(m.hi), y); ctx.stroke();
    ctx.fillStyle = col;
    ctx.beginPath(); ctx.arc(toX(m.diff), y, 6, 0, Math.PI * 2); ctx.fill();

    ctx.fillStyle = getCSSVar('--text', '#fff');
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(m.name, padL - 12, y + 4);
    ctx.font = '11px ui-monospace, monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${m.diff.toFixed(2)} [${m.lo.toFixed(2)}, ${m.hi.toFixed(2)}]`, toX(m.hi) + 8, y + 4);
  });
}

document.getElementById('sal-sim').addEventListener('click', () => { seed++; simulate(); });
['sal-n', 'sal-eff'].forEach((id) => document.getElementById(id).addEventListener('input', simulate));
window.addEventListener('resize', simulate);
document.addEventListener('ds:themechange', simulate);
simulate();
