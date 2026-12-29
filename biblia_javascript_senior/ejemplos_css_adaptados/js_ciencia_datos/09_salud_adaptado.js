/**
 * ADAPTADOR JS — Página 09: Sector Salud & Bioestadística
 * #aquí se conecta con HTML5/CSS: actualiza --val-pos, data-triage, --ci-low, --ci-high y --hr-pos
 * #aquí se conecta con SQL/Python/API REST: análogo a R survival / FHIR API clínica
 */
import { createRng, randNormal } from './core_ds.js';

let seed = 3;
// #aquí va el algoritmo tal: simulación de biomarcadores y Hazard Ratio con IC 95%
document.getElementById('salud-btn-sim')?.addEventListener('click', () => {
  seed++;
  const rng = createRng(seed);
  const rows = [...document.querySelectorAll('.biomarker-row')];
  if (rows[0]) {
    const val = Math.round(Math.max(60, Math.min(180, randNormal(98, 22, rng))));
    const pos = Math.round(((val - 60) / 120) * 100);
    rows[0].querySelector('.biomarker-patient-dot')?.style.setProperty('--val-pos', `${pos}%`);
    rows[0].querySelector('.ds-numeric').textContent = String(val);
    rows[0].dataset.triage = val > 125 ? 'red' : 'green';
  }
  if (rows[1]) {
    const val = Number(Math.max(0.02, Math.min(0.8, randNormal(0.28, 0.2, rng))).toFixed(2));
    const pos = Math.round((val / 0.8) * 100);
    rows[1].querySelector('.biomarker-patient-dot')?.style.setProperty('--val-pos', `${pos}%`);
    rows[1].querySelector('.ds-numeric').textContent = String(val);
    rows[1].dataset.triage = val > 0.25 ? 'red' : 'green';
  }
  const frows = [...document.querySelectorAll('.forest-plot-row')];
  frows.forEach((fr, idx) => {
    const hr = Number(Math.max(0.3, Math.min(2.1, randNormal(idx === 0 ? 0.72 : 1.38, 0.22, rng))).toFixed(2));
    const lo = Math.max(5, Math.round((hr - 0.22) * 45));
    const hi = Math.min(95, Math.round((hr + 0.22) * 45));
    const mid = Math.round((lo + hi) / 2);
    const ci = fr.querySelector('.forest-ci-line');
    if (ci) { ci.style.setProperty('--ci-low', `${lo}%`); ci.style.setProperty('--ci-high', `${hi}%`); }
    fr.querySelector('.forest-point-estimate')?.style.setProperty('--hr-pos', `${mid}%`);
    fr.querySelector('.ds-numeric').textContent = hr.toFixed(2);
  });
});
