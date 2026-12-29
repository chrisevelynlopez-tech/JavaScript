/**
 * ADAPTADOR JS — Página 07: Matemáticas, Vectores 3D y Optimización
 * #aquí se conecta con HTML5/CSS: mueve .gd-particle (--px, --py) y rota .math-matrix
 * #aquí se conecta con SQL/Python/API REST: análogo a NumPy / Julia DifferentialEquations
 */
const particle = document.querySelector('.gd-particle');
const matrixSpans = [...document.querySelectorAll('.math-matrix span')];
let step = 0;

// #aquí va el algoritmo tal: rotación 2D θ sobre matriz 3×3 homogénea + trayectoria de descenso hacia (50%, 50%)
function stepGD() {
  step++;
  const px = 50 + 30 * Math.pow(0.72, step) * Math.cos(step * 0.9);
  const py = 50 + 28 * Math.pow(0.72, step) * Math.sin(step * 0.9);
  if (particle) {
    particle.style.setProperty('--px', `${px.toFixed(1)}%`);
    particle.style.setProperty('--py', `${py.toFixed(1)}%`);
  }
  const info = document.getElementById('math-js-info');
  if (info) info.textContent = `Iteración ${step} · Partícula en (${px.toFixed(1)}%, ${py.toFixed(1)}%)`;
}

function rotateMatrix() {
  const deg = Number(document.getElementById('math-angle')?.value || 30);
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad).toFixed(2), s = Math.sin(rad).toFixed(2);
  if (matrixSpans.length === 9) {
    [c, (-Number(s)).toFixed(2), '0.00', s, c, '0.00', '0.00', '0.00', '1.00'].forEach((v, i) => {
      matrixSpans[i].textContent = v;
    });
  }
}

document.getElementById('math-btn-gd')?.addEventListener('click', stepGD);
document.getElementById('math-btn-reset')?.addEventListener('click', () => {
  step = 0;
  if (particle) { particle.style.setProperty('--px', '65%'); particle.style.setProperty('--py', '42%'); }
  const info = document.getElementById('math-js-info');
  if (info) info.textContent = 'Posición reiniciada (65%, 42%).';
});
document.getElementById('math-angle')?.addEventListener('input', rotateMatrix);
