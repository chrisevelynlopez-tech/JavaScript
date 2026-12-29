/**
 * MÓDULO CORE 01 — Utilidades Matemáticas, Álgebra Vectorial y Estadística (JS Puro)
 * Propósito real: motor numérico reutilizable en Ciencia de Datos sin librerías externas.
 *
 * #aquí se conecta con SQL/Python/API REST:
 * En producción, los vectores/matrices suelen provenir de Apache Arrow, JSON o FastAPI/NumPy.
 */

// #aquí va el algoritmo tal: PRNG determinista Mulberry32 para reproducibilidad científica
export function createSeededRandom(seed = 42) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// #aquí va el algoritmo tal: transformación Box-Muller para muestreo Normal(mu, sigma)
export function randomNormal(mu = 0, sigma = 1, rng = Math.random) {
  let u1 = 0;
  let u2 = 0;
  while (u1 === 0) u1 = rng();
  while (u2 === 0) u2 = rng();
  const z0 = Math.sqrt(-2.0 * Math.log(u1)) * Math.cos(2.0 * Math.PI * u2);
  return mu + z0 * sigma;
}

// #aquí va el algoritmo tal: Suma Compensada de Kahan (mitiga deriva IEEE-754)
export function kahanSum(values) {
  let sum = 0;
  let comp = 0;
  for (let i = 0; i < values.length; i++) {
    const y = values[i] - comp;
    const t = sum + y;
    comp = (t - sum) - y;
    sum = t;
  }
  return sum;
}

// #aquí va el algoritmo tal: Algoritmo en una pasada de Welford (media y varianza numéricamente estables)
export function welfordStats(values) {
  let n = 0;
  let mean = 0;
  let m2 = 0;
  let min = Infinity;
  let max = -Infinity;
  for (let i = 0; i < values.length; i++) {
    const x = values[i];
    if (!Number.isFinite(x)) continue;
    n++;
    if (x < min) min = x;
    if (x > max) max = x;
    const delta = x - mean;
    mean += delta / n;
    const delta2 = x - mean;
    m2 += delta * delta2;
  }
  const variancePop = n > 0 ? m2 / n : NaN;
  const varianceSample = n > 1 ? m2 / (n - 1) : NaN;
  return {
    n,
    mean: n > 0 ? mean : NaN,
    variancePop,
    varianceSample,
    stdPop: Math.sqrt(variancePop),
    stdSample: Math.sqrt(varianceSample),
    min: n > 0 ? min : NaN,
    max: n > 0 ? max : NaN,
  };
}

// #aquí va el algoritmo tal: percentil por interpolación lineal (método estándar NumPy/R type 7)
export function percentile(values, p) {
  const clean = values.filter(Number.isFinite).sort((a, b) => a - b);
  if (clean.length === 0) return NaN;
  const clamped = Math.max(0, Math.min(100, p));
  const idx = (clamped / 100) * (clean.length - 1);
  const lo = Math.floor(idx);
  const hi = Math.ceil(idx);
  if (lo === hi) return clean[lo];
  return clean[lo] + (clean[hi] - clean[lo]) * (idx - lo);
}

export function summaryStats(values) {
  const base = welfordStats(values);
  const q1 = percentile(values, 25);
  const median = percentile(values, 50);
  const q3 = percentile(values, 75);
  const iqr = q3 - q1;
  return {
    ...base,
    q1,
    median,
    q3,
    iqr,
    lowerFence: q1 - 1.5 * iqr,
    upperFence: q3 + 1.5 * iqr,
  };
}

// #aquí va el algoritmo tal: correlación de Pearson (r ∈ [-1, 1])
export function pearsonCorr(xs, ys) {
  const n = Math.min(xs.length, ys.length);
  if (n < 2) return NaN;
  let sx = 0, sy = 0;
  for (let i = 0; i < n; i++) { sx += xs[i]; sy += ys[i]; }
  const mx = sx / n;
  const my = sy / n;
  let num = 0, dx2 = 0, dy2 = 0;
  for (let i = 0; i < n; i++) {
    const dx = xs[i] - mx;
    const dy = ys[i] - my;
    num += dx * dy;
    dx2 += dx * dx;
    dy2 += dy * dy;
  }
  const den = Math.sqrt(dx2 * dy2);
  return den === 0 ? 0 : num / den;
}

// Álgebra vectorial en Float64Array o arrays numéricos
export function dot(a, b) {
  let acc = 0;
  for (let i = 0; i < a.length; i++) acc += a[i] * b[i];
  return acc;
}

export function normL2(a) {
  let acc = 0;
  for (let i = 0; i < a.length; i++) acc += a[i] * a[i];
  return Math.sqrt(acc);
}

export function cosineSimilarity(a, b) {
  const denom = normL2(a) * normL2(b);
  return denom === 0 ? 0 : dot(a, b) / denom;
}

export function matMul(A, B) {
  const m = A.length;
  const k = A[0].length;
  const n = B[0].length;
  const out = Array.from({ length: m }, () => new Float64Array(n));
  for (let i = 0; i < m; i++) {
    for (let p = 0; p < k; p++) {
      const aip = A[i][p];
      for (let j = 0; j < n; j++) out[i][j] += aip * B[p][j];
    }
  }
  return out;
}

// #aquí va el algoritmo tal: función sigmoide y softmax numéricamente estable
export const sigmoid = (x) => (x >= 0 ? 1 / (1 + Math.exp(-x)) : Math.exp(x) / (1 + Math.exp(x)));

export function softmax(logits) {
  const maxVal = Math.max(...logits);
  const exps = logits.map((v) => Math.exp(v - maxVal));
  const sum = kahanSum(exps);
  return exps.map((e) => e / sum);
}

// #aquí va el algoritmo tal: aproximación erf (Abramowitz & Stegun 7.1.26) y CDF Normal estándar
export function erf(x) {
  const sign = x < 0 ? -1 : 1;
  const ax = Math.abs(x);
  const t = 1 / (1 + 0.3275911 * ax);
  const y = 1 - (((((1.061405429 * t - 1.453152027) * t) + 1.421413741) * t - 0.284496736) * t + 0.254829592) * t * Math.exp(-ax * ax);
  return sign * y;
}

export const normalCDF = (x, mu = 0, sigma = 1) => 0.5 * (1 + erf((x - mu) / (sigma * Math.SQRT2)));
export const normalPDF = (x, mu = 0, sigma = 1) =>
  Math.exp(-0.5 * ((x - mu) / sigma) ** 2) / (sigma * Math.sqrt(2 * Math.PI));

// Comparación segura IEEE-754
export function nearlyEqual(a, b, relTol = 1e-9, absTol = 1e-12) {
  return Math.abs(a - b) <= Math.max(absTol, relTol * Math.max(Math.abs(a), Math.abs(b)));
}

// #aquí va el algoritmo tal: muestreo Gamma (Marsaglia-Tsang) y Beta para A/B testing Bayesiano
export function sampleGamma(alpha, rng = Math.random) {
  if (alpha < 1) {
    return sampleGamma(alpha + 1, rng) * Math.pow(Math.max(rng(), 1e-12), 1 / alpha);
  }
  const d = alpha - 1 / 3;
  const c = 1 / Math.sqrt(9 * d);
  while (true) {
    let x, v;
    do {
      x = randomNormal(0, 1, rng);
      v = 1 + c * x;
    } while (v <= 0);
    v = v * v * v;
    const u = rng();
    if (u < 1 - 0.0331 * x * x * x * x) return d * v;
    if (Math.log(Math.max(u, 1e-12)) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
  }
}

export function sampleBeta(a, b, rng = Math.random) {
  const ga = sampleGamma(a, rng);
  const gb = sampleGamma(b, rng);
  return ga / (ga + gb);
}
