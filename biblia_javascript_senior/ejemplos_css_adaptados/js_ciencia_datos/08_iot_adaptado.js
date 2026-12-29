/**
 * ADAPTADOR JS — Página 08: IoT y Telemetría en Tiempo Real
 * #aquí se conecta con HTML5/CSS: actualiza .sensor-reading, --val en .spark-sample y data-anomaly
 * #aquí se conecta con SQL/Python/API REST: sustituir por WebSocket MQTT / Kafka SSE
 */
import { randNormal } from './core_ds.js';

let timer = null;
const tiles = [...document.querySelectorAll('.sensor-tile')];
const buffers = [
  new Float64Array([0.55, 0.60, 0.58, 0.62]),
  new Float64Array([0.45, 0.48, 0.52, 0.98]),
];

// #aquí va el algoritmo tal: desplazamiento en ventana fija Float64Array + alerta de pico
function tickIoT(spike = false) {
  tiles.forEach((tile, idx) => {
    if (tile.dataset.online === 'false') return;
    const buf = buffers[idx];
    if (!buf) return;
    for (let i = 0; i < buf.length - 1; i++) buf[i] = buf[i + 1];
    const next = spike && idx === 1 ? 0.99 : Math.max(0.15, Math.min(0.95, 0.52 + randNormal(0, 0.14)));
    buf[buf.length - 1] = next;

    const samples = [...tile.querySelectorAll('.spark-sample')];
    samples.forEach((s, i) => s.style.setProperty('--val', buf[i].toFixed(2)));
    const read = tile.querySelector('.sensor-reading');
    if (read) read.textContent = idx === 0 ? Math.round(2800 + next * 1200).toLocaleString('es-MX') : `${(90 + next * 65).toFixed(1)}°`;
    tile.dataset.anomaly = next > 0.86 ? 'true' : 'false';
  });
}

document.getElementById('iot-btn-live')?.addEventListener('click', (e) => {
  if (timer) { clearInterval(timer); timer = null; e.currentTarget.textContent = 'Iniciar Telemetría'; }
  else { tickIoT(); timer = setInterval(() => tickIoT(false), 750); e.currentTarget.textContent = 'Pausar Telemetría'; }
});
document.getElementById('iot-btn-spike')?.addEventListener('click', () => tickIoT(true));
