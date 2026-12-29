/**
 * MÓDULO CORE 03 — Componentes UI Senior Reutilizables
 * Debounce, Throttle, Tabs ARIA, Modal accesible, Tooltips dinámicos,
 * Canvas HiDPI y Exportación CSV (RFC 4180) / JSON.
 */

// #aquí va el algoritmo tal: debounce con cancelación
export function debounce(fn, delay = 250) {
  let timer = null;
  const debounced = (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), delay);
  };
  debounced.cancel = () => clearTimeout(timer);
  return debounced;
}

// #aquí va el algoritmo tal: throttle de ventana fija
export function throttle(fn, interval = 100) {
  let last = 0;
  return (...args) => {
    const now = performance.now();
    if (now - last >= interval) {
      last = now;
      fn(...args);
    }
  };
}

// #aquí se conecta con HTML5/CSS: escalado nítido HiDPI (devicePixelRatio) para Canvas 2D
export function setupHiDPICanvas(canvas, width, height) {
  const dpr = window.devicePixelRatio || 1;
  const w = Math.max(100, Math.round(width));
  const h = Math.max(80, Math.round(height));
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const ctx = canvas.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: w, height: h };
}

export function getCSSVar(name, fallback = '#888') {
  const val = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  return val || fallback;
}

// #aquí se conecta con HTML5/CSS: Tabs accesibles con navegación por teclado (ArrowLeft/ArrowRight)
export function initTabs(container) {
  if (!container) return;
  const tabs = [...container.querySelectorAll('[role="tab"]')];
  const panels = tabs.map((t) => document.getElementById(t.getAttribute('aria-controls')));

  const activate = (idx) => {
    tabs.forEach((tab, i) => {
      const selected = i === idx;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (panels[i]) panels[i].hidden = !selected;
    });
    tabs[idx]?.focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => activate(i));
    tab.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight') { e.preventDefault(); activate((i + 1) % tabs.length); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); activate((i - 1 + tabs.length) % tabs.length); }
      if (e.key === 'Home') { e.preventDefault(); activate(0); }
      if (e.key === 'End') { e.preventDefault(); activate(tabs.length - 1); }
    });
  });
}

// #aquí se conecta con HTML5/CSS: Modal accesible (Escape, backdrop y restauración de foco)
export function bindModal({ openButtons, backdrop, closeButtons }) {
  if (!backdrop) return;
  let lastTrigger = null;

  const open = (trigger) => {
    lastTrigger = trigger || document.activeElement;
    backdrop.hidden = false;
    const focusable = backdrop.querySelector('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
    focusable?.focus();
  };

  const close = () => {
    backdrop.hidden = true;
    lastTrigger?.focus?.();
  };

  openButtons.forEach((btn) => btn.addEventListener('click', () => open(btn)));
  closeButtons.forEach((btn) => btn.addEventListener('click', close));
  backdrop.addEventListener('click', (e) => { if (e.target === backdrop) close(); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !backdrop.hidden) close(); });
  return { open, close };
}

// #aquí se conecta con HTML5/CSS: tooltips dinámicos reposicionados en viewport
export function initTooltips() {
  let tip = document.querySelector('.ds-tooltip');
  if (!tip) {
    tip = document.createElement('div');
    tip.className = 'ds-tooltip';
    tip.hidden = true;
    tip.setAttribute('role', 'tooltip');
    document.body.appendChild(tip);
  }

  const show = (el) => {
    const text = el.getAttribute('data-tooltip');
    if (!text) return;
    tip.textContent = text;
    tip.hidden = false;
    const rect = el.getBoundingClientRect();
    const tipRect = tip.getBoundingClientRect();
    const left = Math.max(8, Math.min(window.innerWidth - tipRect.width - 8, rect.left));
    const top = rect.bottom + 8 + tipRect.height > window.innerHeight ? rect.top - tipRect.height - 8 : rect.bottom + 8;
    tip.style.left = `${left}px`;
    tip.style.top = `${Math.max(8, top)}px`;
  };

  const hide = () => { tip.hidden = true; };

  document.addEventListener('pointerover', (e) => {
    const target = e.target.closest?.('[data-tooltip]');
    if (target) show(target);
  });
  document.addEventListener('pointerout', (e) => {
    if (e.target.closest?.('[data-tooltip]')) hide();
  });
  document.addEventListener('focusin', (e) => {
    const target = e.target.closest?.('[data-tooltip]');
    if (target) show(target);
  });
  document.addEventListener('focusout', hide);
}

// #aquí va el algoritmo tal: exportación CSV RFC 4180 con BOM UTF-8
export function exportCSV(filename, rows, columns) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const cols = columns || (rows[0] ? Object.keys(rows[0]) : []);
  const lines = [cols.map(esc).join(',')];
  for (let i = 0; i < rows.length; i++) {
    lines.push(cols.map((c) => esc(rows[i][c])).join(','));
  }
  downloadBlob(filename, '\uFEFF' + lines.join('\n'), 'text/csv;charset=utf-8;');
}

export function exportJSON(filename, data) {
  downloadBlob(filename, JSON.stringify(data, null, 2), 'application/json;charset=utf-8;');
}

export function downloadBlob(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function escapeHTML(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}
