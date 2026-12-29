<!-- <title>00_ENCICLOPEDIA_JS.md — Índice Maestro de la Enciclopedia Técnica de JavaScript ES2026+ para Ingeniería en Ciencia de Datos Senior</title> -->
<!-- #aquí se conecta con HTML5/CSS: sirve como mapa documental paralelo al Portal Maestro index.html -->

# 00 — Índice Maestro de la Enciclopedia JavaScript (ES2026+)

Bienvenido al índice central del **Pilar 1**. Esta enciclopedia ha sido diseñada bajo un principio único: **un ingeniero senior no memoriza recetas mágicas; comprende la máquina desde el bit hasta el navegador y el modelo estadístico**.

> **Regla de Oro de la Enciclopedia — La Metáfora de la Cuchara:**
> Cada concepto se explica en exactamente cinco actos:
> 1. **El problema antiguo ("comer sopa con las manos")**
> 2. **Qué es la pieza**
> 3. **De qué está hecha (bytes, tokens léxicos y AST)**
> 4. **Su matemática, física y modelo computacional interno**
> 5. **Para qué sirve en Ingeniería en Ciencia de Datos**

---

## Mapa de Contenidos por Tomo

### [Tomo I — Historia, Etimología y Motor Interno](./TOMO_I_HISTORIA_ETIMOLOGIA_Y_MOTOR.md)
1. **Genealogía Lingüística (PIE → Latín/Griego → Computación)**
   - `script`, `variable`, `function`, `closure`, `promise`, `event`, `loop`, `prototype`, `asynchronous`, `thread`, `heap`, `stack`, `buffer`.
2. **Línea del Tiempo Evolutiva (1995 – ES2026+)**
   - Mocha → LiveScript → JavaScript (Netscape 2.0, Brendan Eich) → ECMA-262 → ES3 → ES5 → ES6 (2015) → ES2020–ES2026+.
3. **Anatomía Léxica Byte a Byte**
   - Tabla UTF-8 / UTF-16, espacios (`U+0020`, `U+00A0`, `U+FEFF`), tabulaciones (`\t`), saltos de línea (`LF`, `CRLF`, `LS`, `PS`).
   - **ASI (Inserción Automática de Punto y Coma):** reglas formales de ECMA-262, *restricted productions* (`return`, `throw`, `break`, `continue`, `++`), trampas con `[` y `(`.
   - Comentarios (`//`, `/* */`), delimitadores (`;`, `{ }`), operadores (`==` vs `===`, `Object.is`, `??`, `?.`, `+`, `**`, bit a bit).
   - Coerción implícita (`ToPrimitive`, `ToNumber`, `ToString`, `ToBoolean`) y matriz de casos límite.
4. **Aritmética IEEE-754 (Binary64) y Computación Científica**
   - Anatomía de los 64 bits (1 signo, 11 exponente, 52 mantisa), por qué `0.1 + 0.2 !== 0.3`.
   - `Number.EPSILON`, `MAX_SAFE_INTEGER`, `-0`, `NaN`, subnormales, cancelación catastrófica y **Suma Compensada de Kahan**.
5. **Arquitectura Interna del Motor V8 y del Runtime**
   - Pipeline: Parser → AST → Ignition (Bytecode) → Sparkplug → Maglev → TurboFan (JIT, Hidden Classes/Shapes, Inline Caching, Deoptimization).
   - Call Stack vs Memory Heap (New Space / Old Space) vs Web APIs.
   - Event Loop: Macrotask Queue vs Microtask Queue, `requestAnimationFrame`, renderizado y fases del tick.
   - Garbage Collector (Orinoco, hipótesis generacional, marcado tricolor, fugas comunes en Ciencia de Datos).

### [Tomo II — Diccionario Enciclopédico Completo](./TOMO_II_DICCIONARIO_ENCICLOPEDICO.md)
1. **Palabras Reservadas y Taxonomía Léxica** (ECMA-262 completas, contextuales y modo estricto).
2. **Sistema de Tipos**: 7 Primitivos (`undefined`, `null`, `boolean`, `number`, `bigint`, `string`, `symbol`) + Objetos de Referencia.
3. **`BigInt` y Precisión Arbitraria** para criptografía, IDs de 64/128 bits y combinatoria.
4. **`ArrayBuffer`, `DataView` y `TypedArrays`** (`Float64Array`, `Float32Array`, `Int32Array`, `Uint8Array`, `Uint8ClampedArray`) para tensores, matrices y zero-copy.
5. **Closures, Ámbito Léxico y Entornos (`LexicalEnvironment`)**.
6. **Prototipos, Cadena `[[Prototype]]` y Clases Modernas** (`#private`, `static`, `super`, composición vs herencia).
7. **Semántica de `this`**: las 5 reglas de enlace (Default, Implicit, Explicit, `new`, Léxico).
8. **Programación Asíncrona y Generadores**: `Promise` (combinadores `all`, `allSettled`, `race`, `any`, `withResolvers`, `try`), `async`/`await`, `function*`, `Symbol.iterator`, `Symbol.asyncIterator` e `Iterator Helpers`.
9. **Colecciones Avanzadas**: `Map`, `Set` (operaciones matemáticas ES2025+: `union`, `intersection`, `difference`, `symmetricDifference`), `WeakMap`, `WeakSet`, `WeakRef`, `FinalizationRegistry`.
10. **Metaprogramación**: `Proxy`, `Reflect`, Descriptores de Propiedades y *Well-Known Symbols*.
11. **Paralelismo Real**: `Web Workers`, `Structured Clone`, `Transferable`, `SharedArrayBuffer` y `Atomics` (buffers circulares *lock-free*).
12. **Redes y Flujos de Datos**: `Fetch API`, `AbortController`, `ReadableStream` / `TransformStream` / `WritableStream`, *backpressure*, `WebSockets` y `SSE`.
13. **Gráficos de Alto Rendimiento**: `Canvas 2D` (DPR, `ImageData`) y `WebGL 2` (Pipeline GLSL, VAO/VBO, Instanced Drawing).
14. **Tablas de Complejidad Big-O** y **Banco de Preguntas Técnicas Senior**.

### [Tomo III — Cookbook Senior de Bloques Reutilizables (HTML5 + CSS + JS)](./TOMO_III_COOKBOOK_SENIOR.md)
1. Botones con Máquina de Estados (`idle`/`loading`/`success`/`error`), `debounce` y `throttle`.
2. Tarjetas Reactivas basadas en `Proxy` y eventos personalizados (`CustomEvent`).
3. Cambiador Dinámico de Temáticas (`CSS Custom Properties` + `localStorage` + anti-FOUC).
4. Modales Accesibles (`<dialog>`, *focus trap*, restauración de foco y ARIA).
5. Pestañas (Tabs) Accesibles con navegación completa por teclado (WAI-ARIA).
6. Validación de Formularios (Constraint Validation API + validación asíncrona + sanitización anti-XSS).
7. **Tablas Virtuales para 100,000+ filas** (reciclaje de nodos DOM y búsqueda binaria de desplazamiento).
8. Tooltips Dinámicos con reposicionamiento inteligente según viewport.
9. Gráficos Canvas/SVG Interactivos (DPR-aware, crosshair, hit-testing, pan/zoom).
10. Exportación Robusta CSV (RFC 4180, BOM UTF-8, mitigación de *CSV Injection*) y JSON/NDJSON.

---

## Matriz Curricular: Ciencia de Datos Senior ↔ JavaScript y Pilar 2

| Área / Materia / Sector | Fundamento Teórico en Enciclopedia | Implementación Ejecutable (Pilar 2) | Puente Backend (SQL/Python/API) |
| :--- | :--- | :--- | :--- |
| **Fundamentos Matemáticos y Álgebra Lineal** | Tomo I (IEEE-754, Kahan) + Tomo II (`Float64Array`) | [App 01](../src/apps/app01-math-core.js), [App 07](../src/apps/app07-math-simulator.js), [linalg.js](../src/core/linalg.js) | NumPy, SciPy, BLAS/LAPACK |
| **Estadística, Probabilidad y EDA** | Tomo II (`TypedArrays`, `Map`/`Set`, Big-O) | [App 02](../src/apps/app02-eda-dataframe.js), [math-stats.js](../src/core/math-stats.js), [dataframe.js](../src/core/dataframe.js) | Pandas, Polars, DuckDB-WASM |
| **Bases de Datos, SQL/NoSQL y ETL** | Tomo II (Generators, Iterators, Streams) | [App 03](../src/apps/app03-sql-dag-etl.js) | PostgreSQL, MongoDB, Apache Airflow |
| **MLOps, Streaming y Sistemas Distribuidos** | Tomo I (Event Loop) + Tomo II (`ReadableStream`, Workers) | [App 04](../src/apps/app04-mlops-streams.js) | FastAPI, Kafka, Prometheus, Triton |
| **Machine Learning Clásico y Evaluación** | Tomo II (`Float64Array`, Canvas 2D) | [App 05](../src/apps/app05-ml-evaluator.js) | scikit-learn, XGBoost, MLflow |
| **Deep Learning, NLP y Búsqueda Vectorial** | Tomo II (`Float32Array`, `Map`, Similitud Coseno) | [App 06](../src/apps/app06-nn-bpe-vectors.js) | PyTorch, HuggingFace, pgvector / Qdrant |
| **IoT, Señales y Series de Tiempo** | Tomo II (`SharedArrayBuffer`, Ring Buffer, `Atomics`) | [App 08](../src/apps/app08-iot-ringbuffer.js) | MQTT, WebSockets, TimescaleDB |
| **Sector Salud y Bioestadística** | Tomo I (Estabilidad numérica) + Tomo II (Canvas 2D) | [App 09](../src/apps/app09-salud-cohortes.js) | HL7 FHIR, R/lifelines, RedCap API |
| **Sector Privado y Mercadotecnia** | Tomo II (Simulación Monte Carlo, Closures) | [App 10](../src/apps/app10-marketing-bayes.js) | PyMC, BigQuery, Amplitude/Segment |
| **Sector Público y Demografía** | Tomo II (SVG/Canvas, Escalas Cuantiles) | [App 11](../src/apps/app11-publico-demo.js) | PostGIS, GeoJSON, INEGI/Census APIs |
| **Seguridad TI, Privacidad PII y Ética IA** | Tomo II (WebCrypto API, RegExp, Auditoría) | [App 12](../src/apps/app12-sec-pii-fairness.js) | Fairlearn, Presidio, OAuth2/JWT |
| **Comunicación Técnica y Reproducibilidad** | Tomo III (UI Cookbook, Exportación CSV/HTML) | [App 13](../src/apps/app13-notebook-ide.js) | Jupyter, Observable, Quarto |

---

## Guía Rápida de Lectura Según Tu Objetivo

- **Si vienes de Python/R/SQL:** Empieza por el **Tomo I** (secciones de coerción, IEEE-754 y Event Loop) para eliminar los malentendidos más costosos entre ejecución bloqueante y asincronía cooperativa.
- **Si preparas entrevistas Senior / Staff:** Estudia el **Tomo I (Motor V8)** y la sección final del **Tomo II (Big-O y Preguntas Senior)**.
- **Si necesitas construir dashboards o herramientas internas hoy mismo:** Salta al **Tomo III** y abre `index.html#cookbook` y las aplicaciones del **Pilar 2**.
