/**
 * ADAPTADOR JS — Página 12: Seguridad TI, Privacidad PII y Ética IA
 * #aquí se conecta con HTML5/CSS: actualiza data-role, --di-pos en .fairness-indicator y data-bias-alert
 * #aquí se conecta con SQL/Python/API REST: aplicar antes de enviar logs a servicios externos
 */
const main = document.querySelector('main[data-role]');
const indicator = document.querySelector('.fairness-indicator');
const biasCard = document.querySelector('[data-bias-alert]');
const diSlider = document.getElementById('sec-di-slider');

// #aquí va el algoritmo tal: evaluación de regla de los cuatro quintos (Disparate Impact ∈ [0.80, 1.25])
function updateDI() {
  const di = Number(diSlider?.value ?? 0.71);
  const pos = Math.max(5, Math.min(95, Math.round(((di - 0.4) / 1.0) * 100)));
  indicator?.style.setProperty('--di-pos', `${pos}%`);
  const ok = di >= 0.8 && di <= 1.25;
  if (biasCard) {
    biasCard.dataset.biasAlert = ok ? 'ok' : 'violated';
    const h2 = biasCard.querySelector('h2');
    const p = biasCard.querySelector('p');
    if (h2) h2.textContent = `Auditoría de Equidad (Disparate Impact = ${di.toFixed(2)})`;
    if (p) p.textContent = ok
      ? 'Dentro de la banda verde [0.80, 1.25]. Equidad aprobada.'
      : 'Fuera de la banda verde [0.80, 1.25]. Requiere mitigación de sesgo.';
  }
}

document.getElementById('sec-btn-role')?.addEventListener('click', (e) => {
  if (!main) return;
  const isAuditor = main.dataset.role === 'dpo-auditor';
  main.dataset.role = isAuditor ? 'analyst' : 'dpo-auditor';
  e.currentTarget.textContent = isAuditor ? 'Cambiar a Rol Auditor DPO' : 'Cambiar a Rol Analista';
});
diSlider?.addEventListener('input', updateDI);
updateDI();
