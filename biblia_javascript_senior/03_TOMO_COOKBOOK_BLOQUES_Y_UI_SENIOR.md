# Tomo III: Cookbook Senior de Bloques Reutilizables (HTML5 + CSS + JS Comentados)

> **Objetivo:** Bloques listos para producción —anotados con `#aquí va el algoritmo tal`, `#aquí se conecta con HTML5/CSS` y `#aquí se conecta con SQL/Python/API REST`— implementados y ejecutables en vivo dentro de [`index.html`](./index.html) y [`js/core/`](./js/core/).

---

## Receta 1 — Debounce, Throttle y Botón con Estados Asíncronos

- **Problema antiguo:** Cada pulsación de tecla en un buscador de 100k filas disparaba una consulta SQL/API distinta, saturando red y generando *race conditions*.
- **Algoritmo:** `debounce` reinicia el temporizador en cada llamada y solo ejecuta al estabilizarse tras `delay` ms; `throttle` garantiza ejecución máxima una vez por ventana (ideal para `scroll`/`resize`).

```js
// #aquí va el algoritmo tal: debounce con soporte de cancelación
export function debounce(fn, delay = 250) {
  let timerId = null;
  const wrapped = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), delay);
  };
  wrapped.cancel = () => clearTimeout(timerId);
  return wrapped;
}

// #aquí se conecta con HTML5/CSS: botón con estado aria-busy y protección contra doble clic
async function ejecutarConEstado(buttonEl, asyncTask) {
  const textoOriginal = buttonEl.textContent;
  buttonEl.disabled = true;
  buttonEl.setAttribute('aria-busy', 'true');
  buttonEl.classList.add('is-loading');
  try {
    // #aquí se conecta con SQL/Python/API REST: await fetch('/api/entrenar', { method: 'POST' })
    return await asyncTask();
  } finally {
    buttonEl.disabled = false;
    buttonEl.removeAttribute('aria-busy');
    buttonEl.classList.remove('is-loading');
    buttonEl.textContent = textoOriginal;
  }
}
```

---

## Receta 2 — Cambiador Dinámico de Temáticas con `localStorage`

- **Problema antiguo:** Perder la preferencia visual (modo oscuro de monitoreo Nocturno o Alto Contraste AAA) cada vez que se recarga el dashboard.
- **Conexión:** Escribe `data-theme` en `document.documentElement` y persiste la clave en `localStorage` dentro de `try/catch` (previene fallos en modo incógnito restringido). Implementación viva en [`js/core/theme_manager.js`](./js/core/theme_manager.js).

```js
const KEY = 'ds_js_theme';
export function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  try { localStorage.setItem(KEY, theme); } catch { /* cuota o privacidad */ }
}
```

---

## Receta 3 — Tarjetas Reactivas con `data-*` y Propiedades CSS

- **Patrón:** En lugar de manipular `.style.borderColor` manualmente desde JS, actualiza **estado semántico** (`card.dataset.severity = 'critical'`) y deja que CSS decida el color perceptual `oklch(...)`, garantizando separación total entre lógica analítica y presentación.

---

## Receta 4 — Modal Accesible (ARIA + Escape + Restauración de Foco)

- **Requisitos Senior:** `role="dialog"`, `aria-modal="true"`, cierre con tecla `Escape` o clic en *backdrop*, bloqueo de scroll del fondo y **devolver el foco** al botón que abrió el modal al cerrarlo (uso nativo de `<dialog>` o wrapper accesible).

---

## Receta 5 — Tabs Accesibles (`role="tablist"`, Flechas Izquierda/Derecha)

- **Algoritmo:** Mantiene `aria-selected`, `tabindex="0" / "-1"` (*roving tabindex*) y atributo `hidden` en los paneles inactivos. Soporta navegación completa con teclado (`ArrowLeft`, `ArrowRight`, `Home`, `End`).

---

## Receta 6 — Validación de Formularios en Tiempo Real (Constraint Validation API)

- Combina validación HTML5 nativa (`required`, `min`, `max`, `step`, `pattern`) con `input.setCustomValidity(...)` para reglas científicas cruzadas (ej. `umbralMin < umbralMax`, `alpha > 0 && alpha < 1`).

---

## Receta 7 — Tabla Virtual para 100,000+ Filas Sin Trabar el DOM

- **Problema antiguo:** Renderizar `100,000` elementos `<tr>` crea ~800,000 nodos DOM, consume cientos de MB y bloquea el navegador durante varios segundos.
- **Algoritmo ($O(\text{viewport})$ nodos DOM):**
  1. Contenedor scrollable con un espaciador interno de altura exacta $H_{\text{total}} = N \cdot h_{\text{fila}}$.
  2. Dado `scrollTop`, solo se calcula el rango visible:
     $$\text{start} = \max\left(0,\; \left\lfloor \frac{\text{scrollTop}}{h_{\text{fila}}} \right\rfloor - \text{overscan}\right)$$
     $$\text{end} = \min\left(N,\; \text{start} + \left\lceil \frac{H_{\text{viewport}}}{h_{\text{fila}}} \right\rceil + 2 \cdot \text{overscan}\right)$$
  3. Se posiciona el bloque de ~30 filas visibles con `transform: translateY(start * rowHeight)` (directo en GPU Compositor).
  4. Resultado: **60 FPS constantes con 100,000 o 1,000,000 de registros** (ver implementación viva en [`js/core/virtual_table.js`](./js/core/virtual_table.js)).

---

## Receta 8 — Tooltips Dinámicos con Reposicionamiento en Viewport

- Calcula `getBoundingClientRect()` del elemento ancla y del tooltip, evitando que se corte en los bordes derecho/inferior de la ventana. Se actualiza con `pointerenter`/`focus` y se oculta con `pointerleave`/`blur`/`Escape`.

---

## Receta 9 — Gráficos Interactivos Canvas 2D (HiDPI + Hit-Testing)

- **Escalado nítido Retina (`devicePixelRatio`):**
  ```js
  export function setupHiDPICanvas(canvas, width, height) {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    const ctx = canvas.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    return ctx;
  }
  ```
- **Hit-Testing:** Escucha `mousemove` sobre el canvas, transforma `(clientX - rect.left)` a coordenadas de datos $(x, y)$ mediante la función lineal inversa, resalta el punto/barra más cercano y actualiza el tooltip dinámico.

---

## Receta 10 — Exportación Segura a CSV y JSON en el Cliente

- **Regla de oro RFC 4180 para CSV:** Si un campo contiene `,`, `"`, `\n` o `\r`, **envuélvelo en comillas dobles y duplica cada `"` interna**. Incluye BOM UTF-8 (`\uFEFF`) para que Excel abra acentos y `ñ` correctamente.
- Usa `new Blob([content], { type })`, `URL.createObjectURL(blob)` y revoca la URL con `URL.revokeObjectURL(url)` tras el clic sintético para no filtrar memoria.

```js
// #aquí va el algoritmo tal: serializador RFC 4180 + descarga sin fugas
export function exportCSV(filename, rows, columns) {
  const esc = (v) => {
    const s = v == null ? '' : String(v);
    return /[",\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s;
  };
  const header = columns.map(esc).join(',');
  const body = rows.map((r) => columns.map((c) => esc(r[c])).join(',')).join('\n');
  const blob = new Blob(['\uFEFF' + header + '\n' + body], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
```
