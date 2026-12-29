/**
 * ADAPTADOR JS — Página 13: Notebooks Multi-Kernel & Reportes PDF
 * #aquí se conecta con HTML5/CSS: añade ejecución JS en vivo y exportación Print/JSON sobre .notebook-doc
 * #aquí se conecta con SQL/Python/API REST: integrable con Pyodide (WASM) o Jupyter Kernel Gateway
 */
import { welford } from './core_ds.js';

// #aquí va el algoritmo tal: evaluación interactiva de celda JS en navegador
document.getElementById('nb-btn-run')?.addEventListener('click', () => {
  const code = document.getElementById('nb-js-code')?.value || '';
  const out = document.getElementById('nb-js-out');
  const logs = [];
  const c = { log: (...a) => logs.push(a.join(' ')) };
  try {
    const res = new Function('welford', 'console', code)(welford, c);
    if (res !== undefined) logs.push('→ ' + JSON.stringify(res));
    if (out) out.textContent = logs.join('\n') || '(sin salida)';
  } catch (err) {
    if (out) out.textContent = `[Error] ${err.message}`;
  }
});

document.getElementById('nb-btn-print')?.addEventListener('click', () => window.print());
