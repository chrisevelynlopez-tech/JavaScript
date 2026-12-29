/**
 * ADAPTADOR JS — Página 06: Deep Learning & NLP
 * #aquí se conecta con HTML5/CSS: actualiza --act en .nn-neuron y --attn en .attention-weight
 * #aquí se conecta con SQL/Python/API REST: sustituye por tensores de PyTorch / HuggingFace
 */
const neurons = [...document.querySelectorAll('.nn-neuron')];
const attnCells = [...document.querySelectorAll('.attention-weight')];

// #aquí va el algoritmo tal: forward pass simplificado + softmax sobre filas de atención 4×4
function forwardPulse() {
  neurons.forEach((n) => n.style.setProperty('--act', (0.15 + Math.random() * 0.85).toFixed(2)));
  for (let r = 0; r < 4; r++) {
    const raw = [Math.random() * 3, Math.random() * 3, Math.random() * 3, Math.random() * 3];
    const m = Math.max(...raw);
    const exps = raw.map((v) => Math.exp(v - m));
    const s = exps.reduce((a, b) => a + b, 0);
    exps.forEach((e, c) => {
      const cell = attnCells[r * 4 + c];
      if (cell) cell.style.setProperty('--attn', (e / s).toFixed(2));
    });
  }
}

document.getElementById('dl-btn-forward')?.addEventListener('click', forwardPulse);
