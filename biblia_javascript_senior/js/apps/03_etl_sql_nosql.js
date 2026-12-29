/**
 * APP 03 — Constructor SQL/NoSQL y Simulador DAG ETL
 * #aquí se conecta con SQL/Python/API REST: envía el AST/query parametrizada
 * a tu endpoint seguro (nunca interpolar strings sin sanear en producción).
 */
import { initThemeSwitcher } from '../core/theme_manager.js';

initThemeSwitcher();

const tableEl = document.getElementById('q-table');
const groupEl = document.getElementById('q-group');
const aggEl = document.getElementById('q-agg');
const minEl = document.getElementById('q-min');
const limitEl = document.getElementById('q-limit');

function buildQueries() {
  const table = tableEl.value;
  const group = groupEl.value;
  const agg = aggEl.value;
  const minVal = Number(minEl.value) || 0;
  const limit = Math.max(1, Math.min(500, Number(limitEl.value) || 25));

  const sqlExpr = agg === 'COUNT' ? 'COUNT(*)' : `${agg}(monto)`;
  document.getElementById('sql-out').textContent =
`SELECT ${group},
\t${sqlExpr} AS metrica
FROM ${table}
WHERE monto > ${minVal}
GROUP BY ${group}
ORDER BY metrica DESC
LIMIT ${limit};`;

  const mongoAcc = agg === 'COUNT' ? { $sum: 1 } : { [`$${agg.toLowerCase()}`]: '$monto' };
  const pipeline = [
    { $match: { monto: { $gt: minVal } } },
    { $group: { _id: `$${group}`, metrica: mongoAcc } },
    { $sort: { metrica: -1 } },
    { $limit: limit },
  ];
  document.getElementById('nosql-out').textContent =
    `db.${table}.aggregate(${JSON.stringify(pipeline, null, 2)})`;
}

[tableEl, groupEl, aggEl, minEl, limitEl].forEach((el) => el.addEventListener('input', buildQueries));
buildQueries();

// #aquí va el algoritmo tal: ordenamiento topológico de Kahn O(V + E)
const dagNodes = [
  { id: 'extract_sql', label: '1. Extract SQL', deps: [] },
  { id: 'extract_api', label: '2. Extract REST', deps: [] },
  { id: 'clean_nulls', label: '3. Limpieza / PII', deps: ['extract_sql', 'extract_api'] },
  { id: 'feature_eng', label: '4. Feature Store', deps: ['clean_nulls'] },
  { id: 'train_ml', label: '5. Train XGBoost', deps: ['feature_eng'] },
  { id: 'publish_bi', label: '6. Publicar Gold BI', deps: ['feature_eng', 'train_ml'] },
];

function topoSort(nodes) {
  const indeg = new Map(nodes.map((n) => [n.id, n.deps.length]));
  const adj = new Map(nodes.map((n) => [n.id, []]));
  for (const n of nodes) {
    for (const d of n.deps) adj.get(d)?.push(n.id);
  }
  const queue = [...indeg.entries()].filter(([, deg]) => deg === 0).map(([id]) => id);
  const order = [];
  while (queue.length) {
    const id = queue.shift();
    order.push(id);
    for (const next of adj.get(id) || []) {
      indeg.set(next, indeg.get(next) - 1);
      if (indeg.get(next) === 0) queue.push(next);
    }
  }
  if (order.length !== nodes.length) throw new Error('Ciclo detectado en el DAG');
  return order;
}

const dagHost = document.getElementById('dag-host');
const dagLog = document.getElementById('dag-log');

// #aquí se conecta con HTML5/CSS: actualiza nodos .dag-node[data-state] y bloques <pre> de salida
function renderNodes(states = {}) {
  dagHost.innerHTML = dagNodes.map((n) => {
    const st = states[n.id] || 'idle';
    return `<div class="dag-node" data-state="${st}"><strong>${n.label}</strong><div class="muted">${st.toUpperCase()}</div></div>`;
  }).join('');
}

document.getElementById('btn-run-dag').addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  const order = topoSort(dagNodes);
  const states = {};
  dagLog.textContent = `Orden topológico válido (Kahn): ${order.join(' → ')}\n`;
  renderNodes(states);

  for (const id of order) {
    states[id] = 'running';
    renderNodes(states);
    dagLog.textContent += `[RUN] ${id} ...\n`;
    await new Promise((r) => setTimeout(r, 420));
    states[id] = 'done';
    renderNodes(states);
    dagLog.textContent += `[OK ] ${id} completado\n`;
  }
  dagLog.textContent += 'Pipeline ETL finalizado sin errores.';
  btn.disabled = false;
});

renderNodes();
