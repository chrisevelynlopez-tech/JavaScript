/**
 * ADAPTADOR JS — Página 05: Laboratorio ML & Data Drift
 * #aquí se conecta con HTML5/CSS: recalcula --norm-count, data-pct, --shap-mag y data-psi-level
 * #aquí se conecta con SQL/Python/API REST: alimentado por Evidently / Great Expectations / scikit-learn
 */
const slider = document.getElementById('ml-noise-slider');
const readout = document.getElementById('ml-js-metrics');

// #aquí va el algoritmo tal: perturbación controlada de matriz 3×3 y cálculo Macro-F1 / Accuracy
function updateML() {
  const drift = Number(slider?.value ?? 0.12);
  const cells = [...document.querySelectorAll('.confusion-matrix .cm-cell')];
  if (cells.length === 9) {
    const diagA = Math.max(0.5, 0.96 - drift);
    const diagB = Math.max(0.48, 0.93 - drift * 1.1);
    const diagC = Math.max(0.52, 0.97 - drift * 0.9);
    const mat = [
      [diagA, (1 - diagA) * 0.6, (1 - diagA) * 0.4],
      [(1 - diagB) * 0.55, diagB, (1 - diagB) * 0.45],
      [(1 - diagC) * 0.4, (1 - diagC) * 0.6, diagC],
    ].flat();
    let correct = 0;
    cells.forEach((cell, i) => {
      const p = mat[i];
      const count = Math.round(p * 1000);
      if (i % 4 === 0) correct += count;
      cell.style.setProperty('--norm-count', p.toFixed(2));
      cell.dataset.pct = String(Math.round(p * 100));
      cell.textContent = String(count);
    });
    if (readout) readout.textContent = `Accuracy: ${(correct / 3000 * 100).toFixed(1)}% · Drift PSI simulado: ${(drift * 0.85).toFixed(2)}`;
  }

  const psiEl = document.querySelectorAll('.drift-feature')[1];
  if (psiEl) {
    const psi = drift * 0.85;
    psiEl.dataset.psiLevel = psi >= 0.2 ? 'critical' : psi >= 0.1 ? 'warning' : 'stable';
    psiEl.textContent = `ingreso_mensual: PSI ${psi.toFixed(2)} (${psi >= 0.2 ? 'Crítico' : psi >= 0.1 ? 'Alerta' : 'Estable'})`;
  }
}

slider?.addEventListener('input', updateML);
updateML();
