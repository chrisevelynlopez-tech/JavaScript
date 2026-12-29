<!-- <title>TOMO III — Cookbook Senior de Bloques Reutilizables (HTML5 + CSS3 + JS ES2026+) para Dashboards e Ingeniería en Ciencia de Datos</title> -->
<!-- #aquí se conecta con HTML5/CSS: todos estos bloques están implementados en vivo en src/core/ui-cookbook.js e index.html#cookbook -->

# TOMO III — Cookbook Senior de Bloques Reutilizables (HTML5 + CSS + JS)

> **Nota de Producción:** Cada patrón de este tomo combina **HTML5 semántico**, **CSS3 moderno (Custom Properties + Grid/Flex)** y **JavaScript ES2026+ sin dependencias externas**, siguiendo la **Metáfora de la Cuchara** y trazabilidad explícita hacia Ciencia de Datos. Además, puedes probar todos estos componentes en vivo ejecutando el portal en `index.html#cookbook`.

---

## Receta 1 — Botones con Máquina de Estados (`idle`/`loading`/`success`/`error`), `debounce` y `throttle`

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Hacer doble clic en "Entrenar modelo" o escribir en un filtro de 100,000 filas disparaba 15 peticiones SQL/Python simultáneas y condiciones de carrera. (2) *Pieza:* Máquina de estados finitos (FSM) en botón + limitadores temporales `debounce` y `throttle`. (3) *Composición:* Atributos `data-state`, `aria-busy`, closures con `setTimeout`/`performance.now()`. (4) *Modelo:* $O(1)$ por invocación; evita saturar la red y el Event Loop. (5) *Uso en DS:* Lanzar entrenamientos, exportaciones de datasets y búsquedas en DataFrames.

```html
<!-- #aquí se conecta con HTML5/CSS: botón semántico con estados accesibles -->
<button id="btnTrain" class="ds-btn" data-state="idle" aria-live="polite">
  <span class="ds-btn__label">Ejecutar Pipeline</span>
</button>
```

```css
/* #aquí se conecta con HTML5/CSS: feedback visual determinista por data-state */
.ds-btn {
  padding: 0.65rem 1.2rem;
  border-radius: 8px;
  border: 1px solid var(--border-subtle, #334155);
  background: var(--accent, #2563eb);
  color: #fff;
  font-weight: 600;
  cursor: pointer;
  transition: transform 0.12s ease, opacity 0.15s ease, background 0.2s ease;
}
.ds-btn[data-state="loading"] { opacity: 0.75; cursor: progress; }
.ds-btn[data-state="success"] { background: #16a34a; }
.ds-btn[data-state="error"]   { background: #dc2626; }
```

```js
// <title>Receta 1: Control de estados de botón, debounce y throttle (protección de pipelines e I/O)</title>
// #aquí va el algoritmo de control temporal (debounce con cancelación y throttle por ventana)
export function debounce(fn, waitMs = 250) {
  let timerId = null;
  const debounced = (...args) => {
    clearTimeout(timerId);
    timerId = setTimeout(() => fn(...args), waitMs);
  };
  debounced.cancel = () => clearTimeout(timerId);
  return debounced;
}

export function throttle(fn, intervalMs = 100) {
  let lastRun = 0;
  return (...args) => {
    const now = performance.now();
    if (now - lastRun >= intervalMs) {
      lastRun = now;
      return fn(...args);
    }
  };
}

// #aquí se conecta con HTML5/CSS y con SQL/Python/API REST (fetch hacia endpoint de inferencia/ETL)
export function bindAsyncButton(buttonEl, asyncAction) {
  buttonEl.addEventListener("click", async () => {
    if (buttonEl.dataset.state === "loading") return; // Bloqueo idempotente
    const labelEl = buttonEl.querySelector(".ds-btn__label");
    const originalText = labelEl.textContent;
    buttonEl.dataset.state = "loading";
    buttonEl.setAttribute("aria-busy", "true");
    buttonEl.disabled = true;
    labelEl.textContent = "Procesando...";

    try {
      await asyncAction(); // #aquí se conecta con SQL/Python/API REST (POST /api/pipeline/run)
      buttonEl.dataset.state = "success";
      labelEl.textContent = "Completado ✓";
    } catch (err) {
      buttonEl.dataset.state = "error";
      labelEl.textContent = `Error: ${err.message}`;
    } finally {
      buttonEl.removeAttribute("aria-busy");
      setTimeout(() => {
        buttonEl.dataset.state = "idle";
        buttonEl.disabled = false;
        labelEl.textContent = originalText;
      }, 1500);
    }
  });
}
```

---

## Receta 2 — Tarjetas Reactivas con `Proxy` y `CustomEvent`

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Actualizar manualmente 12 nodos del DOM cada vez que cambia una métrica (`F1`, `RMSE`, `Latencia`) produce desincronización visual. (2) *Pieza:* Estado reactivo interceptado con `Proxy` que propaga cambios solo a los nodos suscritos. (3) *Composición:* Trap `set` + `Reflect.set` + `data-bind="clave"`. (4) *Modelo:* Actualización granular $O(k)$ donde $k$ son los nodos vinculados al campo mutado (sin *Virtual DOM diffing*). (5) *Uso en DS:* KPIs en vivo de MLOps, IoT y métricas de evaluación.

```html
<!-- #aquí se conecta con HTML5/CSS: tarjeta KPI vinculada declarativamente -->
<article id="kpiCard" class="ds-card">
  <h4>Precisión del Modelo (F1)</h4>
  <strong data-bind="f1">0.000</strong>
  <small data-bind="status">Esperando inferencia...</small>
</article>
```

```js
// <title>Receta 2: Estado reactivo minimalista basado en Proxy + Reflect para KPIs científicos</title>
// #aquí va el algoritmo de reactividad por intercepción Proxy (O(1) en lectura/escritura)
export function createReactiveCard(rootEl, initialState) {
  const listeners = new Map();
  // #aquí se conecta con HTML5/CSS: indexación inicial de nodos [data-bind]
  rootEl.querySelectorAll("[data-bind]").forEach((node) => {
    const key = node.dataset.bind;
    if (!listeners.has(key)) listeners.set(key, []);
    listeners.get(key).push(node);
    if (key in initialState) node.textContent = initialState[key];
  });

  return new Proxy(structuredClone(initialState), {
    set(target, prop, value, receiver) {
      const changed = !Object.is(target[prop], value);
      const ok = Reflect.set(target, prop, value, receiver);
      if (ok && changed && listeners.has(prop)) {
        for (const node of listeners.get(prop)) node.textContent = String(value);
        rootEl.dispatchEvent(new CustomEvent("kpi:change", { detail: { prop, value } }));
      }
      return ok;
    }
  });
}
```

---

## Receta 3 — Cambiador Dinámico de Temáticas (`CSS Custom Properties` + `localStorage`)

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Duplicar hojas CSS o sufrir un destello blanco (*FOUC*) al recargar en modo oscuro. (2) *Pieza:* Tokenización en `:root[data-theme]` sincronizada con `localStorage` y `prefers-color-scheme`. (3) *Composición:* Variables CSS (`--bg`, `--surface`, `--text`), `matchMedia` y atributo en `<html>`. (4) *Modelo:* Recálculo de estilos en el motor CSS del navegador en $O(1)$ sin reescribir clases en cada componente. (5) *Uso en DS:* Dashboards de monitoreo 24/7 (NOC/MLOps) donde el modo oscuro reduce fatiga visual.

```js
// <title>Receta 3: Gestor de temas Light/Dark persistente con sincronización de sistema operativo</title>
// #aquí se conecta con HTML5/CSS y localStorage
export function initThemeManager(toggleBtn, storageKey = "ds-portal-theme") {
  const root = document.documentElement;
  const media = window.matchMedia("(prefers-color-scheme: dark)");

  const applyTheme = (theme) => {
    root.dataset.theme = theme;
    localStorage.setItem(storageKey, theme);
    if (toggleBtn) toggleBtn.setAttribute("aria-pressed", String(theme === "dark"));
  };

  const saved = localStorage.getItem(storageKey);
  applyTheme(saved || (media.matches ? "dark" : "light"));

  toggleBtn?.addEventListener("click", () => {
    applyTheme(root.dataset.theme === "dark" ? "light" : "dark");
  });
}
```

---

## Receta 4 — Modales Accesibles (`<dialog>` + Focus Trap + ARIA)

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Crear un `<div class="modal">` manual rompe la navegación por teclado (Tab se escapa al fondo), no bloquea lectores de pantalla y no restaura el foco al cerrar. (2) *Pieza:* Elemento nativo HTML5 `<dialog>` gestionado con `.showModal()`, capa `::backdrop` y restauración explícita de foco. (3) *Composición:* `<dialog>` en el *Top Layer* nativo del navegador + listener de cierre por clic fuera del rectángulo. (4) *Modelo:* Top Layer evita conflictos de `z-index` para siempre. (5) *Uso en DS:* Inspección detallada de registros atípicos (*outliers*), confirmación de borrado de experimentos o exportación.

```html
<!-- #aquí se conecta con HTML5/CSS: diálogo modal nativo en Top Layer -->
<dialog id="detailDialog" class="ds-dialog" aria-labelledby="dialogTitle">
  <header class="ds-dialog__header">
    <h3 id="dialogTitle">Detalle de Registro</h3>
    <button type="button" data-close aria-label="Cerrar modal">✕</button>
  </header>
  <div class="ds-dialog__body"></div>
</dialog>
```

```js
// <title>Receta 4: Controlador de Modal Accesible con restauración de foco</title>
// #aquí se conecta con HTML5/CSS
export function createAccessibleModal(dialogEl) {
  let previousFocus = null;
  const open = (title, htmlContent) => {
    previousFocus = document.activeElement;
    dialogEl.querySelector("#dialogTitle").textContent = title;
    dialogEl.querySelector(".ds-dialog__body").innerHTML = htmlContent;
    dialogEl.showModal();
  };
  const close = () => {
    dialogEl.close();
    previousFocus?.focus();
  };
  dialogEl.querySelector("[data-close]")?.addEventListener("click", close);
  dialogEl.addEventListener("click", (e) => {
    if (e.target === dialogEl) close(); // Clic en ::backdrop
  });
  return { open, close };
}
```

---

## Receta 5 — Pestañas (Tabs) Accesibles según WAI-ARIA

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* `div` clickeables sin `role="tab"` ni soporte de flechas de teclado excluyen a usuarios de teclado y lectores de pantalla. (2) *Pieza:* Patrón WAI-ARIA Tabs (`role="tablist"`, `role="tab"`, `role="tabpanel"`, `aria-selected`, `tabindex`). (3) *Composición:* Delegación de eventos de clic y `keydown` (`ArrowLeft`, `ArrowRight`, `Home`, `End`). (4) *Modelo:* Navegación circular módulo $N$: `(idx + delta + N) % N`. (5) *Uso en DS:* Alternar entre Tabla de Datos, Histograma EDA, Código SQL y Métricas del Modelo.

```js
// <title>Receta 5: Tabs WAI-ARIA con navegación circular por teclado</title>
// #aquí se conecta con HTML5/CSS
export function initAccessibleTabs(containerEl) {
  const tabs = [...containerEl.querySelectorAll('[role="tab"]')];
  const panels = [...containerEl.querySelectorAll('[role="tabpanel"]')];

  const activate = (index) => {
    tabs.forEach((tab, i) => {
      const selected = i === index;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
      panels[i].hidden = !selected;
    });
    tabs[index].focus();
  };

  tabs.forEach((tab, i) => {
    tab.addEventListener("click", () => activate(i));
    tab.addEventListener("keydown", (e) => {
      const n = tabs.length;
      if (e.key === "ArrowRight") activate((i + 1) % n);
      else if (e.key === "ArrowLeft") activate((i - 1 + n) % n);
      else if (e.key === "Home") activate(0);
      else if (e.key === "End") activate(n - 1);
    });
  });
}
```

---

## Receta 6 — Validación de Formularios Robusta (Síncrona + Asíncrona + Anti-XSS)

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Validar solo en el servidor desperdicia viajes de red; insertar mensajes de entrada con `innerHTML` abre brechas XSS. (2) *Pieza:* `Constraint Validation API` (`checkValidity`, `setCustomValidity`) + sanitización con `textContent`. (3) *Composición:* Atributos HTML5 (`min`, `max`, `step`, `pattern`, `required`) + validación JS de reglas estadísticas (ej. $\alpha \in (0, 1)$ o suma de pesos $= 1$). (4) *Uso en DS:* Parámetros de hiperentrenamiento, umbrales ROC y filtros de auditoría.

```js
// <title>Receta 6: Validación científica de formularios con Constraint Validation API</title>
// #aquí va el algoritmo de validación de restricciones de dominio (ej. rango numérico y suma unitaria)
export function validateModelForm(formEl, customRules = {}) {
  const errors = [];
  for (const field of formEl.elements) {
    if (!field.name) continue;
    field.setCustomValidity("");
    if (customRules[field.name]) {
      const msg = customRules[field.name](field.value, formEl);
      if (msg) field.setCustomValidity(msg);
    }
    if (!field.checkValidity()) {
      errors.push({ name: field.name, message: field.validationMessage });
    }
  }
  // #aquí se conecta con HTML5/CSS: reportValidity muestra globos nativos accesibles
  formEl.reportValidity();
  return errors;
}
```

---

## Receta 7 — Tabla Virtual para 100,000+ Filas sin Trabar el DOM

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Renderizar 100,000 `<tr>` con 8 `<td>` crea 900,000 nodos DOM (~1.5 GB de RAM y 12 segundos de congelamiento en *Layout*). (2) *Pieza:* **Viewport Windowing (Tabla Virtual)** que mantiene constantes solo ~25 filas reales en el DOM sin importar si el dataset tiene 1,000 o 1,000,000 de filas. (3) *Composición:* Contenedor con `overflow-y: auto`, un div espaciador de altura total `totalRows * rowHeight`, y una capa posicionada mediante `transform: translateY(...)` (compuesta en GPU sin disparar *Reflow*). (4) *Matemática:* Dado `scrollTop` y altura fija $h$: `start = max(0, floor(scrollTop / h) - overscan)`, `end = min(N, start + visibleCount + 2 * overscan)`. Complejidad de renderizado: **$O(1)$ respecto al tamaño $N$ del dataset**. (5) *Uso en DS:* Exploración fluida de DataFrames masivos en App 02.

```js
// <title>Receta 7: Motor de Tabla Virtual O(1) para 100,000+ registros en DataFrames</title>
// #aquí va el algoritmo de windowing virtual en O(1) por frame de scroll
export function mountVirtualTable(containerEl, { columns, rows, rowHeight = 34, overscan = 6 }) {
  const totalHeight = rows.length * rowHeight;
  containerEl.innerHTML = "";
  containerEl.style.position = "relative";
  containerEl.style.overflowY = "auto";

  const spacer = document.createElement("div");
  spacer.style.height = `${totalHeight}px`;
  spacer.style.position = "relative";

  const viewport = document.createElement("div");
  viewport.style.position = "absolute";
  viewport.style.top = "0";
  viewport.style.left = "0";
  viewport.style.right = "0";
  spacer.appendChild(viewport);
  containerEl.appendChild(spacer);

  let rafPending = false;
  const renderSlice = () => {
    rafPending = false;
    const scrollTop = containerEl.scrollTop;
    const viewH = containerEl.clientHeight || 400;
    const start = Math.max(0, Math.floor(scrollTop / rowHeight) - overscan);
    const visible = Math.ceil(viewH / rowHeight) + overscan * 2;
    const end = Math.min(rows.length, start + visible);

    viewport.style.transform = `translateY(${start * rowHeight}px)`;
    const frag = document.createDocumentFragment();
    for (let i = start; i < end; i++) {
      const rowEl = document.createElement("div");
      rowEl.className = "vtable-row";
      rowEl.style.height = `${rowHeight}px`;
      for (const col of columns) {
        const cell = document.createElement("span");
        cell.className = "vtable-cell";
        cell.textContent = String(rows[i][col] ?? "");
        rowEl.appendChild(cell);
      }
      frag.appendChild(rowEl);
    }
    viewport.replaceChildren(frag);
  };

  // #aquí se conecta con HTML5/CSS: sincronización a 60 FPS mediante requestAnimationFrame
  containerEl.addEventListener("scroll", () => {
    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(renderSlice);
    }
  }, { passive: true });

  renderSlice();
}
```

---

## Receta 8 — Tooltips Dinámicos con Posicionamiento Inteligente

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Un tooltip CSS `:hover` fijo se corta en los bordes de la pantalla o dentro de contenedores con `overflow: hidden`. (2) *Pieza:* Tooltip flotante único en `document.body` que mide `getBoundingClientRect()` y se reposiciona automáticamente (flip top/bottom/left/right). (3) *Modelo:* Clamping geométrico en 2D: $x = \text{clamp}(r_{\text{target}}, 8, W_{\text{view}} - W_{\text{tip}} - 8)$. (4) *Uso en DS:* Inspección de valores exactos en mapas coropléticos, matrices de confusión y nodos DAG.

```js
// <title>Receta 8: Tooltip flotante inteligente con detección de bordes del viewport</title>
// #aquí se conecta con HTML5/CSS
export function createSmartTooltip() {
  const tip = document.createElement("div");
  tip.className = "ds-tooltip";
  tip.role = "tooltip";
  tip.hidden = true;
  document.body.appendChild(tip);

  return {
    show(clientX, clientY, text) {
      tip.textContent = text;
      tip.hidden = false;
      const rect = tip.getBoundingClientRect();
      const x = Math.min(window.innerWidth - rect.width - 10, Math.max(10, clientX + 12));
      const y = (clientY - rect.height - 12 < 8) ? clientY + 18 : clientY - rect.height - 12;
      tip.style.transform = `translate3d(${x}px, ${y}px, 0)`;
    },
    hide() { tip.hidden = true; }
  };
}
```

---

## Receta 9 — Gráficos Canvas DPR-Aware Interactivos con Crosshair

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Un `<canvas width="600" height="300">` se ve borroso en pantallas Retina/4K (`devicePixelRatio = 2`) y no responde al cursor del analista. (2) *Pieza:* Escalado físico de backing-store (`canvas.width = cssW * dpr`) combinado con `ctx.setTransform(dpr, 0, 0, dpr, 0, 0)` y mapeo inverso de coordenadas píxel → espacio de datos. (3) *Matemática:* Transformación afín $x_{\text{data}} = x_{\min} + \frac{x_{\text{px}} - \text{pad}}{W_{\text{plot}}} (x_{\max} - x_{\min})$. (4) *Uso en DS:* Curvas ROC, histogramas interactivos, series IoT y descenso de gradiente.

```js
// <title>Receta 9: Preparación de Canvas 2D nítido (HiDPI / Retina) y mapeo inverso de cursor</title>
// #aquí se conecta con HTML5/CSS y el pipeline gráfico de GPU 2D
export function setupHiDPICanvas(canvas, cssWidth, cssHeight) {
  const dpr = window.devicePixelRatio || 1;
  canvas.style.width = `${cssWidth}px`;
  canvas.style.height = `${cssHeight}px`;
  canvas.width = Math.round(cssWidth * dpr);
  canvas.height = Math.round(cssHeight * dpr);
  const ctx = canvas.getContext("2d");
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, width: cssWidth, height: cssHeight, dpr };
}
```

---

## Receta 10 — Exportación Segura CSV (RFC 4180 + Anti-Inyección) y JSON/NDJSON

* **Metáfora de la Cuchara:** (1) *Problema antiguo:* Unir campos con `row.join(",")` rompe columnas cuando un texto contiene comas, comillas o saltos de línea; además, celdas que empiezan con `=`, `+`, `-`, `@` ejecutan fórmulas maliciosas en Excel (*CSV Formula Injection*). (2) *Pieza:* Serializador compatible RFC 4180 con BOM UTF-8 (`\uFEFF`) para Excel + neutralización de prefijos peligrosos + descarga vía `Blob` y `URL.createObjectURL`. (3) *Uso en DS:* Exportar datasets limpios, reportes de auditoría PII/Fairness y resultados de modelos desde el navegador.

```js
// <title>Receta 10: Exportador RFC 4180 CSV (con BOM UTF-8 y defensa anti-inyección) y JSON</title>
// #aquí va el algoritmo de escape RFC 4180 y neutralización de inyección de fórmulas
export function escapeCsvCell(value) {
  let str = value == null ? "" : String(value);
  if (/^[=+\-@\t\r]/.test(str)) str = `'${str}`; // Neutraliza ejecución de fórmulas en Excel
  if (/[",\r\n]/.test(str)) str = `"${str.replace(/"/g, '""')}"`;
  return str;
}

export function downloadDataFile(filename, content, mimeType = "text/csv;charset=utf-8") {
  const blob = new Blob([mimeType.includes("csv") ? "\uFEFF" + content : content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
```
