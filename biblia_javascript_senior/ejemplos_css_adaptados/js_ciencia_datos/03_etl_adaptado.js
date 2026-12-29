/**
 * ADAPTADOR JS — Página 03: Pipelines ETL, SQL & NoSQL
 * #aquí se conecta con HTML5/CSS: actualiza data-run="success|running|upstream_failed" en .dag-node
 * #aquí se conecta con SQL/Python/API REST: reemplaza la simulación por Airflow / Dagster REST API
 */
const nodes = [...document.querySelectorAll('.dag-node')];
const statusEl = document.querySelector('[data-status]');

// #aquí va el algoritmo tal: máquina de estados secuencial del DAG ETL
document.getElementById('etl-btn-run')?.addEventListener('click', async (e) => {
  const btn = e.currentTarget;
  btn.disabled = true;
  if (statusEl) { statusEl.dataset.status = 'warning'; statusEl.textContent = 'Ejecutando DAG...'; }
  nodes.forEach((n) => { n.dataset.run = 'upstream_failed'; });
  for (const node of nodes) {
    node.dataset.run = 'running';
    await new Promise((r) => setTimeout(r, 600));
    node.dataset.run = 'success';
  }
  if (statusEl) { statusEl.dataset.status = 'healthy'; statusEl.textContent = 'DAG Completado ✓'; }
  btn.disabled = false;
});
