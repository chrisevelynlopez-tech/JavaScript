/**
 * ADAPTADOR JS — Página 11: Sector Público y Demografía
 * #aquí se conecta con HTML5/CSS: actualiza --pct en pirámide y data-quantile en SVG coroplético
 * #aquí se conecta con SQL/Python/API REST: conectado en producción a API INEGI / PostGIS
 */
const data = {
  '2020': { m: [0.85, 0.95, 0.72, 0.38], f: [0.82, 0.94, 0.76, 0.44], q: [1, 3, 5, 4] },
  '2035': { m: [0.68, 0.80, 0.84, 0.62], f: [0.65, 0.78, 0.86, 0.69], q: [2, 4, 5, 3] },
  '2050': { m: [0.52, 0.64, 0.78, 0.88], f: [0.49, 0.62, 0.81, 0.95], q: [3, 5, 4, 2] },
};

// #aquí va el algoritmo tal: actualización demográfica por escenario censal
document.getElementById('pub-year')?.addEventListener('change', (e) => {
  const sc = data[e.target.value];
  if (!sc) return;
  document.querySelectorAll('.pyramid-bar-male').forEach((el, i) => el.style.setProperty('--pct', String(sc.m[i])));
  document.querySelectorAll('.pyramid-bar-female').forEach((el, i) => el.style.setProperty('--pct', String(sc.f[i])));
  document.querySelectorAll('.choropleth-region').forEach((el, i) => { el.dataset.quantile = String(sc.q[i]); });
});
