/**
 * MÓDULO CORE 02 — Gestor Dinámico de Temáticas con localStorage
 * #aquí se conecta con HTML5/CSS: actualiza document.documentElement.dataset.theme
 * y sincroniza cualquier <select data-theme-switcher> de la página.
 */

export const THEMES = [
  { id: 'light', label: 'Científico Claro' },
  { id: 'dark', label: 'Laboratorio Oscuro' },
  { id: 'highcontrast', label: 'Alto Contraste AAA' },
  { id: 'cyber', label: 'Observabilidad Neón' },
  { id: 'paper', label: 'Editorial Paper' },
];

const STORAGE_KEY = 'biblia_js_ds_theme';

export function getSavedTheme() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return THEMES.some((t) => t.id === saved) ? saved : 'dark';
  } catch {
    return 'dark';
  }
}

export function applyTheme(themeId) {
  const valid = THEMES.some((t) => t.id === themeId) ? themeId : 'light';
  document.documentElement.dataset.theme = valid;
  try {
    localStorage.setItem(STORAGE_KEY, valid);
  } catch {
    // Modo privado o cuota bloqueada: degradación silenciosa
  }
  document.dispatchEvent(new CustomEvent('ds:themechange', { detail: { theme: valid } }));
  return valid;
}

export function initThemeSwitcher(selector = '[data-theme-switcher]') {
  const current = applyTheme(getSavedTheme());
  const controls = document.querySelectorAll(selector);
  controls.forEach((select) => {
    if (select.tagName === 'SELECT' && select.options.length === 0) {
      for (const t of THEMES) {
        const opt = document.createElement('option');
        opt.value = t.id;
        opt.textContent = t.label;
        select.appendChild(opt);
      }
    }
    select.value = current;
    select.addEventListener('change', (e) => applyTheme(e.target.value));
  });
  return current;
}
