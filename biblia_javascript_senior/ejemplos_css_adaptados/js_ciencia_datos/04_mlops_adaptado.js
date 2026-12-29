/**
 * ADAPTADOR JS — Página 04: Cómputo Paralelo, Nube y MLOps
 * #aquí se conecta con HTML5/CSS: actualiza --gpu-pct, --mem-ratio y data-load en los workers GPU
 * #aquí se conecta con SQL/Python/API REST: sustituir por Prometheus / Grafana WebSocket
 */
let timer = null;
const gauge = document.querySelector('.gpu-donut-gauge');
const workers = [...document.querySelectorAll('.worker-node')];

// #aquí va el algoritmo tal: muestreo periódico de carga GPU y estado saturado/idle
function tickMLOps() {
  let sum = 0;
  workers.forEach((node) => {
    const pct = Math.round(10 + Math.random() * 88);
    sum += pct;
    const fill = node.querySelector('.worker-mem-bar__fill');
    const txt = node.querySelector('div');
    if (fill) fill.style.setProperty('--mem-ratio', (pct / 100).toFixed(2));
    if (txt) txt.textContent = `VRAM: ${pct}%`;
    if (pct >= 85) node.dataset.load = 'saturated';
    else if (pct <= 25) node.dataset.load = 'idle';
    else delete node.dataset.load;
  });
  const avg = Math.round(sum / Math.max(1, workers.length));
  if (gauge) {
    gauge.style.setProperty('--gpu-pct', String(avg));
    gauge.textContent = `${avg}%`;
  }
}

document.getElementById('mlops-btn-toggle')?.addEventListener('click', (e) => {
  if (timer) {
    clearInterval(timer); timer = null;
    e.currentTarget.textContent = 'Iniciar Monitoreo en Vivo';
  } else {
    tickMLOps();
    timer = setInterval(tickMLOps, 900);
    e.currentTarget.textContent = 'Pausar Monitoreo';
  }
});
