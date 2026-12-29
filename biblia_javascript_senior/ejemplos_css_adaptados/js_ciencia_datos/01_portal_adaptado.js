/**
 * ADAPTADOR JS DEL PORTAL MAESTRO (index.html)
 * Respeta 100% los estilos CSS puros (body:has(#theme-*:checked), :has([data-severity]), .btn--loading, :target)
 * y los potencia con interactividad real, persistencia localStorage y exportación de datos.
 */
import { initRootThemePersistence, exportCSV } from './core_ds.js';

// #aquí se conecta con HTML5/CSS: persiste el radio button de temática en localStorage sin romper :has()
initRootThemePersistence();

const statusBar = document.getElementById('js-live-status');
const setStatus = (msg) => { if (statusBar) statusBar.textContent = msg; };

// #aquí va el algoritmo tal: botón con estado asíncrono y protección anti doble clic
const btns = [...document.querySelectorAll('#botones .btn')];
const findBtn = (txt) => btns.find((b) => b.textContent.includes(txt));

const trainBtn = findBtn('Entrenar Modelo');
if (trainBtn) {
  trainBtn.addEventListener('click', async () => {
    const prev = trainBtn.textContent;
    trainBtn.disabled = true;
    trainBtn.classList.add('btn--loading');
    trainBtn.setAttribute('aria-busy', 'true');
    trainBtn.textContent = 'Entrenando XGBoost...';
    setStatus('Ejecutando entrenamiento simulado (async/await)...');
    // #aquí se conecta con SQL/Python/API REST: await fetch('/api/train', { method: 'POST' })
    await new Promise((r) => setTimeout(r, 1100));
    const auc = (0.91 + Math.random() * 0.06).toFixed(4);
    const aucEl = document.querySelector('#tarjetas data');
    if (aucEl) { aucEl.value = auc; aucEl.textContent = auc; }
    trainBtn.disabled = false;
    trainBtn.classList.remove('btn--loading');
    trainBtn.removeAttribute('aria-busy');
    trainBtn.textContent = prev;
    setStatus(`Modelo entrenado con éxito · Nuevo AUC-ROC = ${auc}`);
  });
}

const exportBtn = findBtn('Exportar Parquet');
if (exportBtn) {
  exportBtn.addEventListener('click', () => {
    exportCSV('resumen_modelos_ml.csv', [
      { modelo: 'XGBoost Churn v4.2', auc: document.querySelector('#tarjetas data')?.textContent || '0.942', estado: 'production' },
      { modelo: 'LightGBM Fraude', auc: '0.961', estado: 'canary' },
    ]);
    setStatus('Muestra exportada como resumen_modelos_ml.csv (RFC 4180).');
  });
}

// #aquí se conecta con HTML5/CSS: alterna data-severity para disparar el selector CSS .ds-card:has([data-severity="critical"])
const retrainBtn = document.querySelector('#tarjetas .btn--danger');
const driftBadge = document.querySelector('#tarjetas .badge--crit');
if (retrainBtn && driftBadge) {
  retrainBtn.addEventListener('click', () => {
    const isCrit = driftBadge.getAttribute('data-severity') === 'critical';
    if (isCrit) {
      driftBadge.setAttribute('data-severity', 'ok');
      driftBadge.textContent = 'Estable (OK)';
      retrainBtn.textContent = 'Simular Drift';
      setStatus('Alerta de drift resuelta: observa cómo el borde rojo de :has() desaparece automáticamente.');
    } else {
      driftBadge.setAttribute('data-severity', 'critical');
      driftBadge.textContent = 'Alerta Crítica';
      retrainBtn.textContent = 'Reentrenar';
      setStatus('Alerta crítica reactivada: CSS :has([data-severity="critical"]) pinta toda la tarjeta.');
    }
  });
}

// Formularios: mostrar en vivo el valor del Learning Rate, Switch y Umbral
const lrInput = document.getElementById('lr-input');
const rangeInput = document.querySelector('#formularios input[type="range"]');
const earlySwitch = document.querySelector('#formularios .switch__input');

if (lrInput) {
  lrInput.addEventListener('input', () => {
    setStatus(lrInput.validity.valid
      ? `Learning Rate válido: ${lrInput.value}`
      : 'Learning Rate fuera de rango [0.0001, 1.0].');
  });
}
if (rangeInput) {
  rangeInput.addEventListener('input', () => {
    setStatus(`Umbral de decisión τ = ${(Number(rangeInput.value) / 100).toFixed(2)}`);
  });
}
if (earlySwitch) {
  earlySwitch.addEventListener('change', () => {
    setStatus(`Early Stopping: ${earlySwitch.checked ? 'ACTIVADO' : 'DESACTIVADO'}`);
  });
}

// Escape para cerrar el modal :target limpiando el hash
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && location.hash === '#modal-senior') {
    location.hash = '#cerrar';
  }
});
