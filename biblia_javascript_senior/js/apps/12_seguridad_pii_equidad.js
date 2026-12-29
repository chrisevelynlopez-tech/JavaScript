/**
 * APP 12 — Anonimización PII (Web Crypto SHA-256) y Auditoría de Equidad (Disparate Impact)
 * #aquí se conecta con SQL/Python/API REST: aplicar antes de enviar logs a servicios externos o LLMs.
 */
import { initThemeSwitcher } from '../core/theme_manager.js';

initThemeSwitcher();

// #aquí va el algoritmo tal: digest SHA-256 nativo en navegador (crypto.subtle)
async function sha256Hex(text) {
  const buf = new TextEncoder().encode(text);
  const hash = await crypto.subtle.digest('SHA-256', buf);
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function runPII() {
  const raw = document.getElementById('pii-input').value;
  const masked = raw
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[EMAIL_REDACTADO]')
    .replace(/\b\d{2,3}[-\s]?\d{4}[-\s]?\d{4}\b/g, '[TEL_REDACTADO]')
    .replace(/\b[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]\d\b/gi, '[CURP_REDACTADA]');
  const digest = crypto?.subtle ? await sha256Hex(raw) : 'crypto.subtle requiere contexto seguro (HTTPS/localhost)';
  document.getElementById('pii-out').textContent = `Texto saneado:\n${masked}\n\nSHA-256 (pseudonimización):\n${digest}`;
}

// #aquí se conecta con HTML5/CSS: muestra métricas de equidad y badge APROBADO / SESGO
function runEquity() {
  const priv = Math.max(1, Number(document.getElementById('eq-priv').value));
  const prot = Math.max(0, Number(document.getElementById('eq-prot').value));
  const di = prot / priv;
  const spd = (prot - priv) / 100; // Statistical Parity Difference
  const pass = di >= 0.8 && di <= 1.25;
  document.getElementById('eq-kpis').innerHTML = `
    <div class="kpi"><div class="kpi__label">Disparate Impact</div><div class="kpi__val">${di.toFixed(3)}</div></div>
    <div class="kpi"><div class="kpi__label">Estado (≥0.80)</div><div class="kpi__val">${pass ? '<span class="badge badge--ok">APROBADO</span>' : '<span class="badge badge--crit">SESGO</span>'}</div></div>
    <div class="kpi"><div class="kpi__label">SPD (Δ tasa)</div><div class="kpi__val">${spd.toFixed(3)}</div></div>
  `;
}

document.getElementById('btn-pii').addEventListener('click', runPII);
['eq-priv', 'eq-prot'].forEach((id) => document.getElementById(id).addEventListener('input', runEquity));
runPII();
runEquity();
