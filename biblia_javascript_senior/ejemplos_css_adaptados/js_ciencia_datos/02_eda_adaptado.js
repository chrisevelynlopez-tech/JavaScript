/**
 * ADAPTADOR JS — Página 02: EDA y DataFrames
 * #aquí se conecta con HTML5/CSS: actualiza variables CSS --freq, --w-min, --w-max, --q1, --q2, --q3, --corr
 * #aquí se conecta con SQL/Python/API REST: sustituye la simulación por fetch('/api/eda')
 */
import { createRng, randNormal, welford, percentile, exportCSV } from './core_ds.js';

let seed = 10;
let rows = [];

// #aquí va el algoritmo tal: generación de muestra + cálculo de histograma, Tukey boxplot y correlación
function refreshEDA() {
  seed++;
  const rng = createRng(seed);
  rows = Array.from({ length: 120 }, (_, i) => {
    const out = i % 23 === 0;
    const ingreso = out ? randNormal(140000, 12000, rng) : randNormal(42000, 11000, rng);
    const edad = Math.max(18, Math.round(randNormal(35, 9, rng)));
    const z = Number(((ingreso - 42000) / 11000).toFixed(2));
    return { id: i, ingreso: Math.round(Math.max(8000, ingreso)), edad, z };
  });

  const ingresos = rows.map((r) => r.ingreso);
  const st = welford(ingresos);
  const q1 = percentile(ingresos, 25), q2 = percentile(ingresos, 50), q3 = percentile(ingresos, 75);
  const minV = Math.min(...ingresos), maxV = Math.max(...ingresos), span = Math.max(1, maxV - minV);

  // Actualizar histograma CSS puro (--freq)
  const bins = [...document.querySelectorAll('.eda-histogram__bin')];
  const counts = new Uint32Array(bins.length);
  for (const v of ingresos) counts[Math.min(bins.length - 1, Math.floor(((v - minV) / span) * bins.length))]++;
  const maxC = Math.max(...counts, 1);
  bins.forEach((b, i) => b.style.setProperty('--freq', (counts[i] / maxC).toFixed(3)));

  // Actualizar Boxplot Tukey CSS puro (--w-min, --w-max, --q1, --q2, --q3)
  const pct = (v) => `${(((v - minV) / span) * 100).toFixed(1)}%`;
  const whisker = document.querySelector('.eda-boxplot__whisker');
  const iqrBox = document.querySelector('.eda-boxplot__iqr');
  const med = document.querySelector('.eda-boxplot__median');
  if (whisker) { whisker.style.setProperty('--w-min', pct(percentile(ingresos, 5))); whisker.style.setProperty('--w-max', pct(percentile(ingresos, 95))); }
  if (iqrBox) { iqrBox.style.setProperty('--q1', pct(q1)); iqrBox.style.setProperty('--q3', pct(q3)); }
  if (med) med.style.setProperty('--q2', pct(q2));

  // Actualizar tabla DataFrame con atributos data-null / data-outlier
  const tbody = document.querySelector('.eda-dataframe tbody');
  if (tbody) {
    tbody.innerHTML = rows.slice(0, 8).map((r, i) => {
      const isOut = Math.abs(r.z) > 2.5;
      if (i === 1) return `<tr><th scope="row">${r.id}</th><td data-null="true"></td><td data-dtype="int">${r.edad}</td><td data-dtype="float">${r.z}</td></tr>`;
      return `<tr><th scope="row">${r.id}</th><td data-dtype="float"${isOut ? ' data-outlier="extreme"' : ''}>${r.ingreso.toFixed(2)}</td><td data-dtype="int">${r.edad}</td><td data-dtype="float"${isOut ? ' data-outlier="extreme"' : ''}>${r.z}</td></tr>`;
    }).join('');
  }

  const msg = document.getElementById('eda-js-info');
  if (msg) msg.textContent = `Semilla #${seed} · Media = $${st.mean.toFixed(0)} · σ = $${st.std.toFixed(0)} · Mediana = $${q2.toFixed(0)} · Outliers (|z|>2.5) = ${rows.filter((r) => Math.abs(r.z) > 2.5).length}`;
}

document.getElementById('eda-btn-regen')?.addEventListener('click', refreshEDA);
document.getElementById('eda-btn-csv')?.addEventListener('click', () => exportCSV('eda_css_js.csv', rows));
refreshEDA();
