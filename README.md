<!-- <title>README Maestro del Repositorio — Biblia Técnica de JavaScript Moderno (ES2026+) y Suite Senior de Ingeniería en Ciencia de Datos</title> -->
<!-- #aquí se conecta con HTML5/CSS: puerta de entrada documental hacia index.html, styles/theme.css y la Enciclopedia en 3 Tomos -->

# Biblia Técnica de JavaScript Moderno (ES2026+) e Ingeniería en Ciencia de Datos Senior

> **Propósito del repositorio:** Constituir una referencia técnica definitiva y autosuficiente del ecosistema JavaScript moderno (**ES2026+**, **DOM**, **Web APIs**, **Async/Workers**, **Canvas 2D/WebGL**, **Fetch/Streams/WebSockets**) unida a una **suite ejecutiva de 13 aplicaciones web reales** orientadas a **Ingeniería en Ciencia de Datos Senior**, **Machine Learning**, **MLOps**, **IoT**, **Seguridad TI** y análisis sectorial (**Salud**, **Privado/Mercadotecnia**, **Público/Demografía**).

---

## Estructura de los 2 Pilares

```text
JavaScript/
├── README.md                                  # Guía maestra del repositorio
├── index.html                                 # Portal Maestro SPA (13 Apps + Cookbook Live)
├── server.mjs                                 # Servidor HTTP cero-dependencias para ES Modules
├── styles/
│   └── theme.css                              # Sistema visual (Light/Dark, CSS Custom Properties, Grid)
├── enciclopedia/                              # PILAR 1 — ENCICLOPEDIA EN 3 TOMOS
│   ├── 00_ENCICLOPEDIA_JS.md                  # Índice maestro, mapa curricular y glosario rápido
│   ├── TOMO_I_HISTORIA_ETIMOLOGIA_Y_MOTOR.md  # Etimología PIE/Latín, historia 1995-2026+, léxico byte-a-byte, IEEE-754 y motor V8/Event Loop
│   ├── TOMO_II_DICCIONARIO_ENCICLOPEDICO.md   # Diccionario completo ES2026+, TypedArrays, Workers, WebGL, Big-O y entrevistas Senior
│   └── TOMO_III_COOKBOOK_SENIOR.md            # 10 bloques HTML5 + CSS + JS comentados para producción
├── src/                                       # PILAR 2 — APLICACIONES EN ES MODULES
│   ├── portal.js                              # Enrutador SPA, gestión de tema, estado y montaje de módulos
│   ├── core/
│   │   ├── math-stats.js                      # Utilidades matemáticas, Kahan sum, estadística y distribuciones
│   │   ├── linalg.js                          # Álgebra lineal sobre Float64Array, coseno, RK4 y Newton-Raphson
│   │   ├── dataframe.js                       # Motor DataFrame en memoria + CSV/JSON
│   │   ├── canvas-charts.js                   # Renderizador Canvas 2D DPR-aware para visualización científica
│   │   └── ui-cookbook.js                     # Implementación viva de los bloques del Tomo III (Tabla Virtual 100k+, Modal, Tabs)
│   └── apps/
│       ├── app01-math-core.js                 # 01. Laboratorio Base Matemático, Vectorial y Estadístico
│       ├── app02-eda-dataframe.js             # 02. Explorador EDA & DataFrames (100k filas virtuales)
│       ├── app03-sql-dag-etl.js               # 03. Constructor SQL/NoSQL & Simulador Grafo DAG ETL
│       ├── app04-mlops-streams.js             # 04. Consola MLOps & Clúster en Tiempo Real (Streams)
│       ├── app05-ml-evaluator.js              # 05. Evaluador ML Interactivo (Umbral, Matriz, ROC-AUC)
│       ├── app06-nn-bpe-vectors.js            # 06. Red Neuronal Forward Pass, BPE & Similitud Coseno
│       ├── app07-math-simulator.js            # 07. Simulador Matemático 2D/3D (Gradiente, RK4, Newton)
│       ├── app08-iot-ringbuffer.js            # 08. Dashboard IoT (Ring Buffer Float64Array & Z-score)
│       ├── app09-salud-cohortes.js            # 09. Sector Salud (Cohortes, Biomarcadores, IC 95%)
│       ├── app10-marketing-bayes.js           # 10. Sector Privado (A/B Testing Bayesiano, Cohortes, Churn)
│       ├── app11-publico-demo.js              # 11. Sector Público (Pirámide Poblacional & Mapa Coroplético)
│       ├── app12-sec-pii-fairness.js          # 12. Seguridad TI, Anonimización PII & Disparate Impact
│       └── app13-notebook-ide.js              # 13. Notebook Interactivo JS/DS & Exportador de Reportes
└── tests/
    └── verify.mjs                             # Verificador de sintaxis, enlaces y pruebas matemáticas
```

---

## Pilar 1: Método Pedagógico ("La Metáfora de la Cuchara")

Cada concepto de la enciclopedia se descompone de manera sistemática en **5 dimensiones**:

1. **El problema antiguo ("comer sopa con las manos"):** Qué limitación técnica, error humano o cuello de botella existía antes de esa pieza.
2. **Qué es la pieza:** Definición exacta y precisa según ECMA-262 / WHATWG / W3C.
3. **De qué está hecha (bytes, tokens léxicos y AST):** Representación en bytes UTF-8/UTF-16, producción léxica, nodos del Árbol de Sintaxis Abstracta (AST) y bytecode/estructuras en memoria.
4. **Su matemática, física y modelo computacional interno:** Complejidad temporal/espacial ($O(1)$, $O(n \log n)$), jerarquía de memoria, aritmética binaria IEEE-754, localidad de caché y comportamiento del motor V8.
5. **Para qué sirve en Ingeniería en Ciencia de Datos:** Aplicaciones reales en ingestión de datos, visualización masiva, inferencia en el borde (*edge ML*), pipelines ETL, monitoreo MLOps y seguridad.

### Índice Directo de la Enciclopedia

- [00_ENCICLOPEDIA_JS.md](./enciclopedia/00_ENCICLOPEDIA_JS.md) — Índice maestro, rutas de estudio y mapa curricular.
- [TOMO_I_HISTORIA_ETIMOLOGIA_Y_MOTOR.md](./enciclopedia/TOMO_I_HISTORIA_ETIMOLOGIA_Y_MOTOR.md) — Etimología PIE/Latín, historia 1995–2026+, desglose léxico byte-a-byte (whitespace, ASI, operadores, coerción, IEEE-754) y arquitectura V8 (Ignition/TurboFan/Heap/Event Loop/GC).
- [TOMO_II_DICCIONARIO_ENCICLOPEDICO.md](./enciclopedia/TOMO_II_DICCIONARIO_ENCICLOPEDICO.md) — Diccionario técnico completo, `BigInt`, `TypedArrays`, closures, prototipos, `this`, asincronía, `Map`/`Set`/`WeakMap`, `Proxy`/`Reflect`, Web Workers + `SharedArrayBuffer`, Fetch/Streams/WebSockets, Canvas 2D/WebGL, Big-O y preguntas Senior.
- [TOMO_III_COOKBOOK_SENIOR.md](./enciclopedia/TOMO_III_COOKBOOK_SENIOR.md) — 10 patrones listos para producción (HTML5 + CSS + JS) totalmente comentados.

---

## Pilar 2: Ejecución del Portal y las 13 Aplicaciones

Los módulos ES (`<script type="module">`) requieren servirse sobre HTTP/HTTPS por política de seguridad CORS del navegador (no sobre `file://`). El repositorio incluye un servidor HTTP cero-dependencias en Node.js (`server.mjs`).

### Arranque rápido

```powershell
# 1. Iniciar el servidor local (Node.js v18+ / v26+)
node server.mjs

# 2. Abrir en el navegador:
# http://localhost:8080/index.html
```

### Verificación técnica automatizada

```powershell
# Verifica sintaxis de todos los módulos JS, referencias HTML/Markdown y ejecuta pruebas unitarias del núcleo matemático
node tests/verify.mjs
```

---

## Convenciones de Trazabilidad en el Código

Todo archivo fuente del Pilar 2 sigue reglas estrictas de documentación para acelerar el aprendizaje y la integración Full-Stack en Ciencia de Datos:

- **Encabezado de propósito real:** Cada página HTML y módulo JS inicia explicando qué es y su uso real en Ciencia de Datos.
- **Marcadores explícitos de arquitectura:**
  - `#aquí va el algoritmo ...` → Núcleo matemático, estadístico o estructura de datos.
  - `#aquí se conecta con HTML5/CSS` → Enlace con el DOM, Canvas 2D, accesibilidad o estilos.
  - `#aquí se conecta con SQL/Python/API REST` → Puntos de integración con backends FastAPI/Flask, motores SQL, DuckDB/PostgreSQL o WebSockets productivos.
