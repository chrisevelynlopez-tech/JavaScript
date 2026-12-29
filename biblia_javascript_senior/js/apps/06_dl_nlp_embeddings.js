/**
 * APP 06 — Red Neuronal (Forward Pass), Tokenizador BPE y Similitud Coseno en Embeddings
 * #aquí se conecta con SQL/Python/API REST: en producción los embeddings vienen de
 * pgvector / Qdrant / Sentence-Transformers y el tokenizer de tiktoken/HuggingFace.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';
import { cosineSimilarity, softmax } from '../core/ds_math.js';
import { setupHiDPICanvas, getCSSVar, escapeHTML } from '../core/ui_components.js';

initThemeSwitcher();

// ---- 1. Forward pass MLP 2 -> 3 -> 2 ----
let W1, b1, W2, b2;
function initWeights() {
  const rand = () => Number(((Math.random() - 0.5) * 2.2).toFixed(2));
  W1 = Array.from({ length: 3 }, () => [rand(), rand()]);
  b1 = [rand() * 0.4, rand() * 0.4, rand() * 0.4];
  W2 = Array.from({ length: 2 }, () => [rand(), rand(), rand()]);
  b2 = [rand() * 0.3, rand() * 0.3];
}
initWeights();

const tanh = Math.tanh;
const x1El = document.getElementById('nn-x1');
const x2El = document.getElementById('nn-x2');
const nnCanvas = document.getElementById('nn-canvas');

function forwardAndDraw() {
  const x = [Number(x1El.value), Number(x2El.value)];
  document.getElementById('nn-x1-v').textContent = x[0].toFixed(1);
  document.getElementById('nn-x2-v').textContent = x[1].toFixed(1);

  // #aquí va el algoritmo tal: z1 = W1·x + b1, a1 = tanh(z1), logits = W2·a1 + b2, p = softmax(logits)
  const a1 = W1.map((row, i) => tanh(row[0] * x[0] + row[1] * x[1] + b1[i]));
  const logits = W2.map((row, i) => row[0] * a1[0] + row[1] * a1[1] + row[2] * a1[2] + b2[i]);
  const probs = softmax(logits);

  const w = nnCanvas.parentElement.clientWidth - 2;
  const h = 240;
  const { ctx } = setupHiDPICanvas(nnCanvas, w, h);
  ctx.clearRect(0, 0, w, h);

  const layers = [
    { vals: x, labels: ['x₁', 'x₂'], x: w * 0.16 },
    { vals: a1, labels: ['h₁', 'h₂', 'h₃'], x: w * 0.5 },
    { vals: probs, labels: ['P(C₀)', 'P(C₁)'], x: w * 0.84 },
  ];
  const nodePos = layers.map((L) => L.vals.map((_, idx) => ({
    x: L.x,
    y: (h / (L.vals.length + 1)) * (idx + 1),
  })));

  // Conexiones
  const drawEdge = (p1, p2, wt) => {
    ctx.strokeStyle = wt >= 0 ? getCSSVar('--ok', '#34d399') : getCSSVar('--danger', '#f87171');
    ctx.lineWidth = Math.min(4, 0.7 + Math.abs(wt) * 1.6);
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.stroke();
    ctx.globalAlpha = 1;
  };
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) drawEdge(nodePos[0][j], nodePos[1][i], W1[i][j]);
  for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) drawEdge(nodePos[1][j], nodePos[2][i], W2[i][j]);

  // Neuronas
  layers.forEach((L, li) => {
    L.vals.forEach((v, ni) => {
      const p = nodePos[li][ni];
      ctx.fillStyle = getCSSVar('--bg-elev', '#111827');
      ctx.strokeStyle = getCSSVar('--accent', '#38bdf8');
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = getCSSVar('--text', '#fff');
      ctx.font = '11px ui-monospace, monospace';
      ctx.textAlign = 'center';
      ctx.fillText(v.toFixed(2), p.x, p.y + 4);
      ctx.fillStyle = getCSSVar('--text-muted', '#94a3b8');
      ctx.fillText(L.labels[ni], p.x, p.y - 26);
    });
  });

  document.getElementById('nn-out').textContent =
    `h = [${a1.map((v) => v.toFixed(3)).join(', ')}]\nlogits = [${logits.map((v) => v.toFixed(3)).join(', ')}]\nsoftmax = [C₀: ${(probs[0] * 100).toFixed(1)}%, C₁: ${(probs[1] * 100).toFixed(1)}%]`;
}

// ---- 2. Tokenizador BPE simplificado ----
const bpeInput = document.getElementById('bpe-input');
const bpeMerges = document.getElementById('bpe-merges');

// #aquí va el algoritmo tal: Byte-Pair Encoding iterativo por frecuencia de pares adyacentes
function runBPE(text, merges) {
  let tokens = [...text.replaceAll(' ', '▁')];
  const applied = [];
  for (let m = 0; m < merges; m++) {
    const counts = new Map();
    for (let i = 0; i < tokens.length - 1; i++) {
      const pair = `${tokens[i]}\u0000${tokens[i + 1]}`;
      counts.set(pair, (counts.get(pair) || 0) + 1);
    }
    let bestPair = null, bestFreq = 1;
    for (const [pair, freq] of counts) {
      if (freq > bestFreq) { bestFreq = freq; bestPair = pair; }
    }
    if (!bestPair) break;
    const [a, b] = bestPair.split('\u0000');
    const merged = a + b;
    applied.push(`${a}+${b}→${merged}(${bestFreq})`);
    const next = [];
    for (let i = 0; i < tokens.length; i++) {
      if (i < tokens.length - 1 && tokens[i] === a && tokens[i + 1] === b) {
        next.push(merged);
        i++;
      } else {
        next.push(tokens[i]);
      }
    }
    tokens = next;
  }
  return { tokens, applied };
}

// #aquí se conecta con HTML5/CSS: renderiza tokens .token-chip y estadísticas BPE en el DOM
function updateBPE() {
  const merges = Number(bpeMerges.value);
  document.getElementById('bpe-m-v').textContent = String(merges);
  const { tokens, applied } = runBPE(bpeInput.value, merges);
  document.getElementById('bpe-tokens').innerHTML = tokens.map((t) => `<span class="token-chip">${escapeHTML(t)}</span>`).join('');
  document.getElementById('bpe-stats').textContent =
    `${tokens.length} tokens resultantes · Fusiones aplicadas: ${applied.length} ${applied.length ? '· Última: ' + applied.at(-1) : ''}`;
}

// ---- 3. Búsqueda de similitud coseno ----
const embeddings = [
  { term: 'SQL', domain: 'Datos', vec: new Float64Array([0.92, 0.85, 0.15, 0.2]) },
  { term: 'PostgreSQL', domain: 'Datos', vec: new Float64Array([0.95, 0.88, 0.12, 0.18]) },
  { term: 'ETL / DAG', domain: 'Datos', vec: new Float64Array([0.84, 0.78, 0.35, 0.25]) },
  { term: 'Transformer', domain: 'DL / NLP', vec: new Float64Array([0.18, 0.25, 0.96, 0.88]) },
  { term: 'Tokenizador BPE', domain: 'DL / NLP', vec: new Float64Array([0.22, 0.19, 0.94, 0.82]) },
  { term: 'XGBoost', domain: 'ML Clásico', vec: new Float64Array([0.55, 0.62, 0.68, 0.41]) },
  { term: 'Kaplan-Meier', domain: 'Bioestadística', vec: new Float64Array([0.31, 0.22, 0.25, 0.92]) },
  { term: 'A/B Bayesiano', domain: 'Estadística', vec: new Float64Array([0.44, 0.38, 0.42, 0.86]) },
];

const qSelect = document.getElementById('emb-query');
embeddings.forEach((e, i) => {
  const opt = document.createElement('option');
  opt.value = String(i);
  opt.textContent = `${e.term} (${e.domain})`;
  qSelect.appendChild(opt);
});

function updateEmb() {
  const q = embeddings[Number(qSelect.value)];
  const ranked = embeddings
    .map((e) => ({ ...e, sim: cosineSimilarity(q.vec, e.vec) }))
    .sort((a, b) => b.sim - a.sim);
  document.querySelector('#emb-table tbody').innerHTML = ranked
    .map((r) => `<tr><td><strong>${r.term}</strong></td><td>${r.domain}</td><td class="num">${r.sim.toFixed(4)}</td></tr>`)
    .join('');
}

[x1El, x2El].forEach((el) => el.addEventListener('input', forwardAndDraw));
document.getElementById('nn-rand').addEventListener('click', () => { initWeights(); forwardAndDraw(); });
[bpeInput, bpeMerges].forEach((el) => el.addEventListener('input', updateBPE));
qSelect.addEventListener('change', updateEmb);
window.addEventListener('resize', forwardAndDraw);
document.addEventListener('ds:themechange', forwardAndDraw);
forwardAndDraw(); updateBPE(); updateEmb();
