/**
 * NÚCLEO COMPARTIDO PARA LA BIBLIA UNIFICADA (HTML5 + CSS OKLCH + JS ES2026+)
 * #aquí va el algoritmo tal: utilidades matemáticas, estadísticas y persistencia de tema
 * #aquí se conecta con HTML5/CSS: sincroniza los radio inputs #theme-* (body:has(...:checked))
 * #aquí se conecta con SQL/Python/API REST: fuente única para cálculos en cliente
 */

export const THEME_KEY = 'biblia_css_js_theme';

export function initRootThemePersistence() {
  const radios = [...document.querySelectorAll('input[name="theme"]')];
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved) {
      const target = document.getElementById(saved);
      if (target) target.checked = true;
    }
  } catch { /* modo privado */ }

  radios.forEach((r) => {
    r.addEventListener('change', () => {
      if (r.checked) {
        try { localStorage.setItem(THEME_KEY, r.id); } catch { /* noop */ }
      }
    });
  });
}

export function createRng(seed = 42) {
  let s = seed >>> 0;
  return () => {
    s += 0x6d2b79f5;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function randNormal(mu = 0, sigma = 1, rng = Math.random) {
  let u1 = 0, u2 = 0;
  while (u1 === 0) u1 = rng();
  while (u2 === 0) u2 = rng();
  return mu + sigma * Math.sqrt(-2 * Math.log(u1)) * Math.cos(2 * Math.PI * u2);
}

export function welford(arr) {
  let n = 0, mean = 0, m2 = 0;
  for (const x of arr) {
    if (!Number.isFinite(x)) continue;
    n++;
    const d = x - mean;
    mean += d / n;
    m2 += d * (x - mean);
  }
  return { n, mean, std: n > 1 ? Math.sqrt(m2 / (n - 1)) : 0 };
}

export function percentile(arr, p) {
  const sorted = arr.filter(Number.isFinite).sort((a, b) => a - b);
  if (!sorted.length) return NaN;
  const idx = (Math.max(0, Math.min(100, p)) / 100) * (sorted.length - 1);
  const lo = Math.floor(idx), hi = Math.ceil(idx);
  return lo === hi ? sorted[lo] : sorted[lo] + (sorted[hi] - sorted[lo]) * (idx - lo);
}

export function sampleGamma(a, rng = Math.random) {
  if (a < 1) return sampleGamma(a + 1, rng) * Math.pow(Math.max(rng(), 1e-12), 1 / a);
  const d = a - 1 / 3, c = 1 / Math.sqrt(9 * d);
  while (true) {
    let x, v;
    do { x = randNormal(0, 1, rng); v = 1 + c * x; } while (v <= 0);
    v = v * v * v;
    const u = rng();
    if (u < 1 - 0.0331 * x ** 4) return d * v;
    if (Math.log(Math.max(u, 1e-12)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

export const sampleBeta = (a, b, rng = Math.random) => {
  const x = sampleGamma(a, rng);
  return x / (x + sampleGamma(b, rng));
};

export function exportCSV(filename, rows) {
  if (!rows.length) return;
  const cols = Object.keys(rows[0]);
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const csv = '\uFEFF' + [cols.join(','), ...rows.map((r) => cols.map((c) => esc(r[c])).join(','))].join('\n');
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = filename; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
