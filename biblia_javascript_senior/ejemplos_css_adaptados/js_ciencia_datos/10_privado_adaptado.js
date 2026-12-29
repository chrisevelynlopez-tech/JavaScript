/**
 * ADAPTADOR JS — Página 10: Sector Privado & Mercadotecnia
 * #aquí se conecta con HTML5/CSS: actualiza --p-a y --p-b en .ab-variant-a/b (Test A/B Bayesiano)
 * #aquí se conecta con SQL/Python/API REST: alimentado por BigQuery / GA4 / Snowflake
 */
import { createRng, sampleBeta } from './core_ds.js';

// #aquí va el algoritmo tal: posterior Beta-Binomial Monte Carlo (4,000 muestras)
function runBayes() {
  const kA = Number(document.getElementById('ab-ka')?.value || 180);
  const kB = Number(document.getElementById('ab-kb')?.value || 215);
  const n = 2000;
  const rng = createRng(99);
  let winsB = 0;
  for (let i = 0; i < 4000; i++) {
    if (sampleBeta(1 + kB, 1 + Math.max(1, n - kB), rng) > sampleBeta(1 + kA, 1 + Math.max(1, n - kA), rng)) winsB++;
  }
  const pB = Math.round((winsB / 4000) * 100);
  const pA = 100 - pB;
  document.querySelector('.ab-variant-a')?.style.setProperty('--p-a', String(pA));
  document.querySelector('.ab-variant-b')?.style.setProperty('--p-b', String(pB));
  const title = document.querySelector('.biz-ab-test-card h2');
  if (title) title.textContent = `Test A/B Bayesiano (Probabilidad de Victoria: B = ${pB}%)`;
}

document.getElementById('ab-btn-calc')?.addEventListener('click', runBayes);
