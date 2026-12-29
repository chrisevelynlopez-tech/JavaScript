/**
 * APP 10 — Calculadora Bayesiana Beta-Binomial A/B Testing, Cohortes y Churn
 * #aquí se conecta con SQL/Python/API REST: reemplaza inputs por métricas de GA4/BigQuery/Snowflake.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { createSeededRandom, sampleBeta } from '../core/ds_math.js';

initThemeSwitcher();

// #aquí va el algoritmo tal: posterior Beta(1+k, 1+n-k) y P(θ_B > θ_A) por Monte Carlo
function runAB() {
  const nA = Math.max(1, Number(document.getElementById('ab-na').value));
  const kA = Math.max(0, Math.min(nA, Number(document.getElementById('ab-ka').value)));
  const nB = Math.max(1, Number(document.getElementById('ab-nb').value));
  const kB = Math.max(0, Math.min(nB, Number(document.getElementById('ab-kb').value)));

  const rng = createSeededRandom(555);
  const M = 8000;
  let bWins = 0;
  let liftSum = 0;
  for (let i = 0; i < M; i++) {
    const pA = sampleBeta(1 + kA, 1 + nA - kA, rng);
    const pB = sampleBeta(1 + kB, 1 + nB - kB, rng);
    if (pB > pA) bWins++;
    liftSum += (pB - pA) / Math.max(pA, 1e-6);
  }
  const probBWins = bWins / M;
  const meanLift = liftSum / M;
  const churnA = 1 - kA / nA;
  const churnB = 1 - kB / nB;

  document.getElementById('ab-kpis').innerHTML = [
    ['P(B > A)', `${(probBWins * 100).toFixed(1)}%`],
    ['Lift Esperado', `${(meanLift * 100).toFixed(2)}%`],
    ['No-Conv (A)', `${(churnA * 100).toFixed(1)}%`],
    ['No-Conv (B)', `${(churnB * 100).toFixed(1)}%`],
  ].map(([k, v]) => `<div class="kpi"><div class="kpi__label">${k}</div><div class="kpi__val">${v}</div></div>`).join('');
}

// #aquí se conecta con HTML5/CSS: genera la grilla de retención por cohortes (.heatmap-grid)
function renderCohorts() {
  const data = [
    { name: 'Ene 2026', vals: [100, 68, 54, 46, 41, 38] },
    { name: 'Feb 2026', vals: [100, 72, 58, 51, 46, null] },
    { name: 'Mar 2026', vals: [100, 75, 62, 55, null, null] },
    { name: 'Abr 2026', vals: [100, 79, 66, null, null, null] },
    { name: 'May 2026', vals: [100, 81, null, null, null, null] },
  ];
  const host = document.getElementById('cohort-grid');
  host.style.gridTemplateColumns = '110px repeat(6, 1fr)';
  let html = '<div class="heatmap-cell"><strong>Cohorte</strong></div>';
  for (let m = 0; m < 6; m++) html += `<div class="heatmap-cell"><strong>M+${m}</strong></div>`;
  for (const row of data) {
    html += `<div class="heatmap-cell"><strong>${row.name}</strong></div>`;
    for (const v of row.vals) {
      if (v === null) {
        html += '<div class="heatmap-cell muted">—</div>';
      } else {
        const alpha = (v / 100) * 0.72;
        html += `<div class="heatmap-cell" style="background:rgba(56,189,248,${alpha.toFixed(2)});">${v}%</div>`;
      }
    }
  }
  host.innerHTML = html;
}

document.getElementById('ab-run').addEventListener('click', runAB);
runAB();
renderCohorts();
