# Biblia Técnica & Proyecto Completo de JavaScript Moderno (ES2026+) para Ingeniería en Ciencia de Datos Senior

> **Nota sobre la ubicación:** Este proyecto convive en `biblia_javascript_senior/` para conservar intacta la Biblia de CSS existente en la raíz del repositorio.

Fuente de consulta definitiva (sin necesidad de buscar en Google) alineada al **plan oficial UNITEC de Ingeniería en Ciencia de Datos** (4 años / 12 cuatrimestres y 3 años / 10 cuatrimestres, **6 diplomados**, **5 lenguajes oficiales: Python, R, Julia, Java y Scala**, y los **5 sectores productivos** del PDF). Cubre **historia y etimología (PIE → Latín → 1995 → ES2026+)**, **motor interno V8 y Event Loop**, **diccionario enciclopédico completo**, **Cookbook Senior reutilizable** y **13 aplicaciones web ejecutables** con ES Modules puros (sin frameworks ni dependencias externas).

---

## Pilar 1 — Enciclopedia Completa en 3 Tomos (+ Índice Maestro)

| Documento | Contenido |
|---|---|
| [`00_ENCICLOPEDIA_JS.md`](./00_ENCICLOPEDIA_JS.md) | Índice maestro, mapa curricular de Ciencia de Datos, metodología de la "cuchara" y guía rápida de navegación. |
| [`01_TOMO_HISTORIA_ETIMOLOGIA_Y_MOTOR_V8.md`](./01_TOMO_HISTORIA_ETIMOLOGIA_Y_MOTOR_V8.md) | Etimología PIE → Latín → Web (`script`, `variable`, `function`, `closure`, `promise`, `event`, `loop`, `prototype`, `asynchronous`, `thread`, `heap`, `stack`, `buffer`), historia 1995 → ES2026+, desglose léxico byte a byte (`U+0020`, `\t`, saltos de línea, ASI, comentarios, operadores `==`/`===`/`??`/`?.`, coerción, IEEE-754) y arquitectura V8 (Call Stack, Heap, Web APIs, Microtasks vs Macrotasks, GC). |
| [`02_TOMO_DICCIONARIO_COMPLETO_JS.md`](./02_TOMO_DICCIONARIO_COMPLETO_JS.md) | Diccionario enciclopédico de palabras reservadas, primitivos y referencias, `BigInt`, `TypedArrays` (`Float64Array`, `Int32Array`), closures, prototipos/clases, `this`, Promises/`async`/`await`/Generators, `Map`/`Set`/`WeakMap`, `Proxy`/`Reflect`, Web Workers/`SharedArrayBuffer`, Fetch/Streams/WebSockets, Canvas 2D/WebGL, Big-O y preguntas técnicas Senior. |
| [`03_TOMO_COOKBOOK_BLOQUES_Y_UI_SENIOR.md`](./03_TOMO_COOKBOOK_BLOQUES_Y_UI_SENIOR.md) | Cookbook Senior anotado (HTML5 + CSS + JS): botones con estados/debounce, tarjetas reactivas, temáticas dinámicas con `localStorage`, modales accesibles, tabs ARIA, validación de formularios, tabla virtual para 100,000+ filas, tooltips dinámicos, gráficos Canvas/SVG interactivos y exportación CSV/JSON. |

---

## Pilar 2 — Portal Maestro y 13 Aplicaciones de Ciencia de Datos Senior

> **Cómo ejecutar los ES Modules localmente (evitar CORS de `file://`):**
> Desde la carpeta `biblia_javascript_senior/` ejecuta cualquiera de estos servidores estáticos:
> - Python: `python -m http.server 8080` → abre `http://localhost:8080/index.html`
> - Node: `npx --yes serve .`

| # | Aplicación | Módulo JS (ES Module) | Dominio / Sector / Materia Cubierta |
|---|---|---|---|
| 00 | [`index.html`](./index.html) | [`js/apps/portal_cookbook.js`](./js/apps/portal_cookbook.js) | Portal Maestro, 5 temáticas con `localStorage`, Cookbook vivo (debounce, 100k filas virtuales, modal, tabs, validación, Canvas, CSV/JSON). |
| 01 | [`01_utilidades_matematicas.html`](./apps/01_utilidades_matematicas.html) | [`js/core/ds_math.js`](./js/core/ds_math.js) | Álgebra lineal, vectores, matrices, estadística descriptiva, normal/CDF y precisión IEEE-754. |
| 02 | [`02_eda_dataframes.html`](./apps/02_eda_dataframes.html) | [`js/apps/02_eda_dataframes.js`](./js/apps/02_eda_dataframes.js) | EDA y DataFrames interactivos: filtros, ordenamiento, percentiles, outliers IQR/Z-score e histograma Canvas. |
| 03 | [`03_etl_sql_nosql.html`](./apps/03_etl_sql_nosql.html) | [`js/apps/03_etl_sql_nosql.js`](./js/apps/03_etl_sql_nosql.js) | Constructor de consultas SQL/NoSQL y simulador DAG ETL con orden topológico (Kahn). |
| 04 | [`04_mlops_streaming.html`](./apps/04_mlops_streaming.html) | [`js/apps/04_mlops_streaming.js`](./js/apps/04_mlops_streaming.js) | Consola MLOps / clúster en tiempo real simulado con `ReadableStream` y timers. |
| 05 | [`05_evaluador_ml_roc.html`](./apps/05_evaluador_ml_roc.html) | [`js/apps/05_ml_evaluator.js`](./js/apps/05_ml_evaluator.js) | Evaluador ML interactivo: umbral dinámico → Matriz de Confusión, Precision, Recall, F1 y curva ROC-AUC. |
| 06 | [`06_redes_neuronales_bpe.html`](./apps/06_redes_neuronales_bpe.html) | [`js/apps/06_dl_nlp_embeddings.js`](./js/apps/06_dl_nlp_embeddings.js) | Red Neuronal (forward pass interactivo), tokenizador BPE simplificado y similitud coseno en embeddings. |
| 07 | [`07_simulador_matematico.html`](./apps/07_simulador_matematico.html) | [`js/apps/07_math_simulator.js`](./js/apps/07_math_simulator.js) | Transformaciones lineales 2D/3D, Descenso de Gradiente paso a paso, Newton-Raphson y Runge-Kutta 4 (RK4). |
| 08 | [`08_iot_buffer_anomalias.html`](./apps/08_iot_buffer_anomalias.html) | [`js/apps/08_iot_anomaly.js`](./js/apps/08_iot_anomaly.js) | Dashboard IoT en tiempo real con Buffer Circular `Float64Array` y Z-score móvil. |
| 09 | [`09_sector_salud_cohortes.html`](./apps/09_sector_salud_cohortes.html) | [`js/apps/09_salud_bioestadistica.js`](./js/apps/09_salud_bioestadistica.js) | Sector Salud: cohortes, biomarcadores, supervivencia y Forest Plot IC 95% en Canvas. |
| 10 | [`10_sector_privado_ab_bayes.html`](./apps/10_sector_privado_ab_bayes.html) | [`js/apps/10_privado_ab_bayesiano.js`](./js/apps/10_privado_ab_bayesiano.js) | Sector Privado y Mercadotecnia: A/B Testing Bayesiano (Beta-Binomial), cohortes de retención y Churn. |
| 11 | [`11_sector_publico_demografia.html`](./apps/11_sector_publico_demografia.html) | [`js/apps/11_publico_demografia.js`](./js/apps/11_publico_demografia.js) | Sector Público y Demografía: pirámide poblacional y mapa coroplético interactivo por cuantiles. |
| 12 | [`12_seguridad_pii_equidad.html`](./apps/12_seguridad_pii_equidad.html) | [`js/apps/12_seguridad_pii_equidad.js`](./js/apps/12_seguridad_pii_equidad.js) | Seguridad TI, anonimización PII en cliente (SHA-256 Web Crypto) y auditoría Disparate Impact. |
| 13 | [`13_notebook_interactivo.html`](./apps/13_notebook_interactivo.html) | [`js/apps/13_notebook_interactivo.js`](./js/apps/13_notebook_interactivo.js) | Notebook interactivo ejecutable en navegador con consola y exportador de reporte HTML/JSON/Print. |

---

## Subir a GitHub como un Nuevo Repositorio Independiente

```powershell
cd C:\Users\chris\Documents\GIT\CSS\biblia_javascript_senior
git init -b main
git add .
git commit -m "feat: Biblia tecnica JavaScript ES2026+ y 13 apps de Ciencia de Datos"
git remote add origin https://github.com/TU_USUARIO/biblia-javascript-ciencia-datos.git
git push -u origin main
```

*(O con GitHub CLI: `gh repo create biblia-javascript-ciencia-datos --public --source=. --remote=origin --push`).*
