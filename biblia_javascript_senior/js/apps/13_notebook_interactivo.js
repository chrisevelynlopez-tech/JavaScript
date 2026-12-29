/**
 * APP 13 — Notebook Interactivo en Navegador con Consola Ejecutable y Exportador
 * #aquí se conecta con SQL/Python/API REST: en producción puede hablar con Pyodide (WASM),
 * Jupyter Kernel Gateway o DuckDB-WASM.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import * as dsMath from '../core/ds_math.js';
import { exportJSON, downloadBlob, escapeHTML } from '../core/ui_components.js';

initThemeSwitcher();

const cellsHost = document.getElementById('nb-cells');
const cells = [
  {
    title: 'Celda 1 · Estadística Welford sobre muestra de latencias',
    code: `const datos = [22, 24, 21, 23, 25, 98, 22, 24];\nconst s = ds.summaryStats(datos);\nconsole.log('Media:', s.mean.toFixed(2), '| Mediana:', s.median, '| IQR:', s.iqr);\nreturn s;`,
    output: '',
  },
  {
    title: 'Celda 2 · Similitud coseno y softmax',
    code: `const sim = ds.cosineSimilarity([0.9, 0.2, 0.1], [0.85, 0.25, 0.15]);\nconst p = ds.softmax([2.0, 1.0, 0.1]).map(v => Number(v.toFixed(4)));\nconsole.log('Coseno:', sim.toFixed(5), '| Softmax:', p);\nreturn { sim, p };`,
    output: '',
  },
];

// #aquí va el algoritmo tal: sandbox ligero que captura console.log y devuelve el resultado
function executeCell(code) {
  const logs = [];
  const fakeConsole = {
    log: (...args) => logs.push(args.map((a) => (typeof a === 'object' ? JSON.stringify(a) : String(a))).join(' ')),
    warn: (...args) => logs.push('[WARN] ' + args.join(' ')),
    error: (...args) => logs.push('[ERR ] ' + args.join(' ')),
  };
  try {
    const fn = new Function('ds', 'console', code);
    const result = fn(dsMath, fakeConsole);
    if (result !== undefined) logs.push('→ ' + JSON.stringify(result, null, 2));
    return logs.join('\n') || '(sin salida)';
  } catch (err) {
    return `[Error] ${err.message}`;
  }
}

// #aquí se conecta con HTML5/CSS: renderiza celdas editables .nb-cell y sus salidas en el DOM
function renderCells() {
  cellsHost.innerHTML = cells.map((c, idx) => `
    <article class="nb-cell" data-idx="${idx}">
      <div class="btn-row" style="justify-content:space-between;margin-bottom:0.45rem;">
        <strong>${escapeHTML(c.title)}</strong>
        <button type="button" class="btn btn--primary no-print" data-run="${idx}">Ejecutar ▶</button>
      </div>
      <textarea data-code="${idx}">${escapeHTML(c.code)}</textarea>
      <div class="nb-output" data-out="${idx}">${escapeHTML(c.output || '(pendiente de ejecutar)')}</div>
    </article>
  `).join('');

  cellsHost.querySelectorAll('textarea[data-code]').forEach((ta) => {
    ta.addEventListener('input', () => { cells[Number(ta.dataset.code)].code = ta.value; });
  });
  cellsHost.querySelectorAll('button[data-run]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.run);
      cells[idx].output = executeCell(cells[idx].code);
      cellsHost.querySelector(`[data-out="${idx}"]`).textContent = cells[idx].output;
    });
  });
}

function runAll() {
  cells.forEach((c, idx) => {
    c.output = executeCell(c.code);
    const out = cellsHost.querySelector(`[data-out="${idx}"]`);
    if (out) out.textContent = c.output;
  });
}

document.getElementById('nb-run-all').addEventListener('click', runAll);
document.getElementById('nb-add').addEventListener('click', () => {
  cells.push({ title: `Celda ${cells.length + 1} · Nueva celda`, code: `console.log('Listo:', ds.nearlyEqual(0.1 + 0.2, 0.3));`, output: '' });
  renderCells();
});
document.getElementById('nb-export-json').addEventListener('click', () => exportJSON('notebook_reporte.json', { createdAt: new Date().toISOString(), cells }));
document.getElementById('nb-export-html').addEventListener('click', () => {
  const html = `<!DOCTYPE html><html lang="es"><head><meta charset="UTF-8"><title>Reporte Notebook</title><style>body{font-family:system-ui,sans-serif;max-width:900px;margin:2rem auto;}pre{background:#0f172a;color:#e2e8f0;padding:1rem;border-radius:8px;overflow:auto;}</style></head><body><h1>Reporte Ejecutivo — Notebook JS</h1>${cells.map((c) => `<h2>${escapeHTML(c.title)}</h2><pre>${escapeHTML(c.code)}</pre><h3>Salida</h3><pre>${escapeHTML(c.output)}</pre>`).join('')}</body></html>`;
  downloadBlob('reporte_ejecutivo_notebook.html', html, 'text/html;charset=utf-8;');
});
document.getElementById('nb-print').addEventListener('click', () => window.print());

renderCells();
runAll();
