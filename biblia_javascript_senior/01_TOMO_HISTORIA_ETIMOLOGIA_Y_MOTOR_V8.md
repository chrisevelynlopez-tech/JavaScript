# Tomo I: Historia Total, Etimología (PIE → Latín → Hoy), Desglose Léxico Byte a Byte, IEEE-754 y Motor Interno V8

> **Objetivo:** Dominar JavaScript desde la raíz lingüística de cada palabra hasta el último byte UTF-8, el comportamiento exacto del **parser** (AST, ASI, coerción), la aritmética binaria **IEEE-754** y la mecánica interna del motor **V8** (Call Stack, Heap, Web APIs, Event Loop y Garbage Collector).

---

## 1. Genealogía Lingüística: Del Proto-Indoeuropeo (PIE) y el Latín al JavaScript Moderno

Cada concepto que escribes en JS carga milenios de evolución humana sobre cómo representar tiempo, memoria, orden e instrucción:

| Concepto JS | Raíz PIE (~4500–2500 a.C.) | Evolución al Latín / Griego | Salto conceptual → JavaScript |
|---|---|---|---|
| **Script** | `*skribh-` ("cortar, arañar, trazar incisiones") | *scribere* → *scriptum* ("escrito, guion") | Guion liviano interpretado por un anfitrión (el navegador), distinto de un binario compilado monolítico. |
| **Variable** | `*wer-` ("girar, dar vueltas") | *variare* → *variabilis* ("que cambia") | Etiqueta simbólica ligada a un *binding* en el entorno léxico cuyo valor puede variar en el tiempo. |
| **Function** | `*bheug-` ("disfrutar, usar, desempeñar") | *fungi* → *functio* ("cumplimiento de un deber/oficio") | Ciudadano de primera clase en JS: máquina transformadora $\text{input} \mapsto \text{output}$ que se pasa como valor. |
| **Closure** (*Clausura*) | `*klau-` ("gancho, cerrojo") | *claudere* → *clausura* ("cierre, recinto cerrado") | Función que **encierra** y conserva una referencia viva al entorno léxico donde nació, incluso tras terminar su padre. |
| **Promise** (*Promesa*) | `*pro-` ("delante") + `*meit-` ("enviar, intercambiar") | *promittere* ("enviar hacia adelante, comprometerse") | Contenedor inmutable de un resultado futuro (pendiente, cumplido o rechazado) que evita *callbacks* anidados. |
| **Event** (*Evento*) | `*e-` ("fuera") + `*gʷem-` ("venir, ir") | *evenire* → *eventus* ("lo que sale al encuentro, suceso") | Señal discreta emitida por el usuario, el reloj, la red o un sensor IoT que encola una reacción. |
| **Loop** (*Bucle*) | `*leup-` / germánico *hlup-* ("doblar, lazo") | Inglés medio *loupe* ("ojal, aro cerrado") | Repetición cíclica de control (`for`/`while`) o el **Event Loop** que drena tareas sin bloquear el hilo. |
| **Prototype** (*Prototipo*) | `*pre-` ("primero") + `*teup-` ("golpear, molde") | Griego *prōtos* + *typos* → latín tardío *prototypus* | Molde vivo del cual otro objeto **delega** propiedades faltantes a lo largo de la cadena `[[Prototype]]`. |
| **Asynchronous** | `*n-` (neg.) + `*sūn-` (junto) + `*ghrōn-` (tiempo) | Griego *a-* + *syn-* + *khronos* ("no al mismo tiempo") | Operaciones que se inician ahora y notifican su finalización más tarde sin detener la ejecución principal. |
| **Thread** (*Hilo*) | `*ter-` ("frotar, torcer") | Germánico *þrǣd* ("hebra torcida") | Secuencia independiente de ejecución de instrucciones en CPU (en JS: Main Thread + Web Workers). |
| **Heap** (*Montículo*) | `*keup-` ("arquear, apilar en montón") | Germánico *hēap* ("montón desordenado") | Región de memoria dinámica sin orden estricto LIFO donde viven objetos, arrays, funciones y closures. |
| **Stack** (*Pila*) | `*steg-` ("estaca, apilar ordenado") | Nórdico antiguo *stakkr* ("almiar, pila vertical") | Estructura LIFO (*Last-In, First-Out*) donde V8 apila marcos de ejecución (*Stack Frames*). |
| **Buffer** (*Búfer*) | Onomatopeya germánica *buff-* ("golpe suave, amortiguar") | Inglés *buffer* ("amortiguador") | Bloque contiguo de bytes crudos (`ArrayBuffer`) que amortigua diferencias de velocidad entre E/S y CPU. |

---

## 2. Historia de JavaScript: 1995 → ES2026+

1. **Mayo 1995 — Los 10 días de Brendan Eich (Netscape):**
   - **Problema antiguo ("comer sopa con las manos"):** La web era documentos HTML estáticos; validar un formulario o recalcular una tabla exigía un viaje completo al servidor (CGI) por módems de 28.8 kbps.
   - Eich creó **Mocha** (renombrado **LiveScript**, y en diciembre de 1995 **JavaScript** por marketing hacia Java) combinando:
     - **Funciones de primera clase y closures** de **Scheme** (Lisp).
     - **Herencia por prototipos** de **Self**.
     - **Sintaxis de llaves** familiar de **Java/C**.
2. **1997–1999 — Estandarización ECMAScript (ECMA-262):**
   - ES1 (1997), ES2 (1998), **ES3 (1999)** (`try/catch`, regex, `do-while`, `switch`).
3. **2000–2008 — El cisma ES4 y la era AJAX:**
   - ES4 fue cancelado por exceso de complejidad. En 2005 nació **AJAX** (`XMLHttpRequest`) y en **2008** Google lanzó **Chrome + motor V8** (compilación JIT), multiplicando la velocidad de JS por 10x–50x.
4. **2009 — ES5 y Node.js:**
   - `'use strict'`, `JSON.parse/stringify`, `Object.defineProperty`, `Array.prototype.map/filter/reduce`, `Function.prototype.bind`. Ryan Dahl sacó JS del navegador con **Node.js**.
5. **2015 — La Revolución ES6 (ES2015):**
   - `let`/`const`, arrow functions, clases (azúcar sintáctico sobre prototipos), Promises, módulos ES (`import`/`export`), `Map`/`Set`/`WeakMap`, `Symbol`, `Proxy`/`Reflect`, Generators, `TypedArrays` estandarizados, *destructuring* y *template literals*.
6. **2016–2026+ — Cadencia anual TC39 (ES2016 → ES2026+):**
   - ES2017: **`async`/`await`**, **`SharedArrayBuffer` & `Atomics`**.
   - ES2020: **`BigInt`**, `??` (nullish coalescing), `?.` (optional chaining), `Promise.allSettled`, `globalThis`.
   - ES2021–2023: operadores lógicos de asignación (`??=`, `||=`, `&&=`), `Object.hasOwn`, `Array.prototype.at(-1)`, `structuredClone`, métodos inmutables (`toSorted`, `toReversed`, `with`).
   - ES2024–ES2026+: `Object.groupBy`/`Map.groupBy`, `Promise.withResolvers`, `Set` algebraico (`union`, `intersection`, `difference`), `RegExp /v`, `Iterator Helpers` (`.map()`, `.filter()`, `.take()` perezosos sin crear arrays intermedios), `Temporal` (Stage 3/4 en adopción progresiva), `Array.fromAsync` y `using` (Explicit Resource Management).

---

## 3. Desglose Léxico Byte a Byte del Lenguaje (Metáfora de la Cuchara)

Según ECMA-262, antes de ejecutar una línea, el **Lexer** convierte los code points Unicode en una secuencia de tokens (`InputElementDiv`), y el **Parser** construye el **AST**.

### 3.1 Espacio en blanco (`U+0020`, byte `0x20`) y Tabulación (`U+0009`, `\t`, byte `0x09`)
- **Problema antiguo:** Lenguajes posicionales (Fortran/COBOL) fallaban si un espacio se movía de columna; al contrario, pegar tokens (`returnx`) funde dos palabras en un solo identificador.
- **Qué es:** Separadores léxicos (`WhiteSpace`) que delimitan identificadores, palabras reservadas y literales numéricos.
- **De qué está hecho:** `0x20` (`U+0020`) y `0x09` (`U+0009`). Dentro de literales de cadena (`"..."`, `` `...` ``) **NO** se descartan: preservan su byte literal.
- **Modelo interno:** El lexer usa *maximal munch* (consume el token válido más largo). Por ejemplo, `a+b` tokeniza como `[Ident(a), Punctuator(+), Ident(b)]`, pero `a ++ b` vs `a + + b` cambia radicalmente el AST (post-incremento vs suma unaria).
- **En Ciencia de Datos:** Al parsear archivos **TSV** (`split('\t')`) o normalizar texto en **NLP**, un `U+00A0` (espacio no separable) no siempre es atrapado por regex naive; `\s` en JS incluye `U+0020`, `\t`, `\n`, `\r`, `\u00A0`, `\uFEFF`.

### 3.2 Saltos de línea (`\n` `U+000A`, `\r` `U+000D`, `U+2028`, `U+2029`) y el Peligro de **ASI**
- **Problema antiguo:** Omitir punto y coma debía ser tolerado por la ergonomía "fácil" de JS en 1995, pero creó una trampa gramatical célebre.
- **Qué es (ASI — *Automatic Semicolon Insertion*):** Algoritmo del parser que inserta `;` virtuales cuando encuentra un token inesperado precedido por un `LineTerminator` o ante una palabra reservada *restricted production*.
- **La trampa clásica donde un `\n` ROMPE un `return`:**
```js
// #aquí se ve cómo el salto de línea activa ASI y destruye el retorno
function obtenerMetricas() {
  return      // ← ASI inserta ';' aquí: return;  → devuelve undefined!
  {
    auc: 0.94,
    f1: 0.91
  };
}
// Correcto: abrir '{' en la MISMA línea
function obtenerMetricasOk() {
  return { auc: 0.94, f1: 0.91 };
}
```
- **Otras 3 trampas de ASI:**
  1. Línea que empieza con `[` tras una sentencia sin `;` → se lee como indexación: `const a = 1\n[1,2].forEach(...)` intenta evaluar `1[1,2]`!
  2. Línea que empieza con `(` tras una sentencia sin `;` → se lee como invocación de función (`fn\n(x)`).
  3. `throw\nnew Error()` → SyntaxError (no se permite `LineTerminator` tras `throw`).
- **En Ciencia de Datos:** Evita bugs silenciosos que devuelven `undefined` en funciones estadísticas o de normalización de features.

### 3.3 Comentarios (`//` y `/* ... */`)
- **De qué están hechos:**
  - `//` (`0x2F 0x2F`): comentario de línea hasta el siguiente `LineTerminator`.
  - `/* ... */` (`0x2F 0x2A` ... `0x2A 0x2F`): bloque multi-línea **no anidado**.
- **Modelo interno:** El lexer los descarta en la fase de tokenización (cero costo en runtime). En proyectos Senior se usan para **JSDoc** (tipado estático ligero comprobado por TypeScript `checkJs`) y contratos entre JS ↔ SQL/Python/API REST.

### 3.4 Punto y coma (`;`), Llaves (`{}`) y Delimitadores
- `;` (`U+003B`): Terminador explícito de *Statement* y separador de cláusulas en `for (init; cond; step)`.
- `{ }` (`U+007B`, `U+007D`): **Contexto dual** según el parser:
  - En posición de *Statement*: bloque con **ámbito léxico** (`let`/`const`).
  - En posición de *Expression*: literal de objeto (`{ lr: 0.01 }`).
  - En arrow functions: `x => { x * 2 }` devuelve `undefined` (bloque); para devolver objeto se envuelve en paréntesis: `x => ({ val: x * 2 })`.

### 3.5 Operadores Críticos: `==` vs `===`, `??`, `?.`, `||` y Coerción Implícita
- **`===` (Strict Equality, algoritmo `IsStrictlyEqual`):** Compara **tipo primero** y luego valor. Sin coerción. O(1). Único caso raro: `NaN === NaN` es `false` y `+0 === -0` es `true`. Para `NaN`, usa `Number.isNaN(x)` o `Object.is(x, y)`.
- **`==` (Loose Equality, algoritmo `IsLooselyEqual`):** Ejecuta coerción (`ToPrimitive`, `ToNumber`). Trampas clásicas:
  - `'' == 0` → `true`
  - `null == undefined` → `true` (la única razón por la que a veces se usa `x == null`)
  - `[] == ![]` → `true` (`[]` se convierte a `""` → `0`; `![]` es `false` → `0`).
- **`??` (Nullish Coalescing):** Devuelve el lado derecho **solo si el izquierdo es `null` o `undefined`**.
  - **En Ciencia de Datos es VITAL:** `const umbral = config.umbral || 0.5;` **falla** si `config.umbral === 0` (valor válido!). `config.umbral ?? 0.5` respeta el `0`, `0n`, `""` y `false`.
- **`?.` (Optional Chaining):** Cortocircuita a `undefined` sin lanzar `TypeError` si cualquier eslabón es nullish (`respuesta?.metricas?.roc?.auc ?? NaN`).

### 3.6 IEEE-754 (Binary64): Por Qué `0.1 + 0.2 !== 0.3` y Su Impacto Científico
- **El problema antiguo:** Guardar infinitos números reales $\mathbb{R}$ en solo **64 bits** finitos.
- **De qué está hecho un `Number` de JavaScript (`Float64` IEEE-754):**
  - **1 bit** de signo $s$.
  - **11 bits** de exponente sesgado $e$ (sesgo $1023$).
  - **52 bits** de mantisa/fracción $m$ (53 bits de precisión implícita para números normales).
- **Fórmula matemática exacta:**
  $$(-1)^s \times \left(1 + \sum_{k=1}^{52} b_{52-k} 2^{-k}\right) \times 2^{e - 1023}$$
- **Por qué `0.1 + 0.2 === 0.30000000000000004`:**
  - En base 2, $0.1_{10} = 0.0\overline{0011}_2$ es un **número periódico infinito**. Al redondearse al bit 53, tanto `0.1` como `0.2` sufren un error $\le \frac{1}{2}\text{ulp}$. Al sumarlos, sus residuos se acumulan superando la representación exacta de `0.3`.
- **Rango seguro entero:** `Number.MAX_SAFE_INTEGER` $= 2^{53} - 1 = 9{,}007{,}199{,}254{,}740{,}991$. Más allá, `MAX_SAFE_INTEGER + 1 === MAX_SAFE_INTEGER + 2` es `true`! (¡Usa `BigInt` para IDs de 64 bits de Snowflake/BigQuery!).
- **Impacto directo en Ciencia de Datos y mitigaciones:**
  1. **Comparaciones:** Nunca uses `a === b` en floats; usa `Math.abs(a - b) <= epsilon` (ej. `1e-9` o `Number.EPSILON * Math.max(1, Math.abs(a), Math.abs(b))`).
  2. **Cancelación catastrófica:** Restar dos números casi iguales destruye dígitos significativos. En varianza en una pasada usa el **algoritmo de Welford**, no $\frac{1}{n}\sum x_i^2 - \bar{x}^2$.
  3. **Suma de millones de floats:** Usa **Suma Compensada de Kahan** para reducir el error acumulado de $O(n\varepsilon)$ a $O(\varepsilon)$.
  4. **Softmax / LogSumExp:** Resta `max(x)` antes de `Math.exp(x)` para evitar `Infinity / Infinity = NaN`.
  5. **Finanzas / contabilidad:** Trabaja en centavos enteros (`Int32`/`BigInt`) o decimal escalado.

---

## 4. Arquitectura Interna del Motor V8 y el Runtime del Navegador

```text
┌──────────────────────────────────────────────────────────┐
│                     MOTOR V8 (JS)                        │
│  ┌────────────────────┐      ┌────────────────────────┐  │
│  │    CALL STACK      │      │      MEMORY HEAP       │  │
│  │  (LIFO, 1 hilo)    │      │  (New/Young + Old Gen) │  │
│  │  main()            │      │  Objetos, Arrays,      │  │
│  │  calcularROC()     │─────▶│  Closures, TypedArrays │  │
│  │  sumarKahan()      │      │  (Garbage Collector)   │  │
│  └─────────┬──────────┘      └────────────────────────┘  │
└────────────┼─────────────────────────────────────────────┘
             │ delega I/O / timers / red
             ▼
┌──────────────────────────────────────────────────────────┐
│         WEB APIs (Navegador / libuv en Node.js)          │
│  DOM · fetch() · setTimeout · Web Workers · WebSockets   │
└────────────┬───────────────────────────┬─────────────────┘
             │                           │
             ▼                           ▼
  ┌─────────────────────┐     ┌─────────────────────────┐
  │   MICROTASK QUEUE   │     │     MACROTASK QUEUE     │
  │ (Prioridad ALTA:    │     │ (Task Queue:            │
  │  Promise.then,      │     │  setTimeout, I/O, UI    │
  │  queueMicrotask,    │     │  events, MessageChannel)│
  │  MutationObserver)  │     └───────────┬─────────────┘
  └──────────┬──────────┘                 │
             └────────▶ EVENT LOOP ◀──────┘
         (Regla: vacía TODA la Microtask Queue
          después de cada Macrotask y antes de
          ejecutar el siguiente paint/frame 60Hz)
```

### 4.1 Pipeline de Compilación JIT en V8
1. **Parser → AST** (con *lazy parsing* para funciones aún no llamadas).
2. **Ignition (Intérprete):** Genera **Bytecode** rápido y recopila metadatos de tipos (*Feedback Vector*).
3. **Maglev / TurboFan (Compilador Optimizador):** Convierte funciones "calientes" (*hot functions*) a **código máquina nativo** asumiendo *hidden classes* (*Shapes* / *Maps*) estables. Si cambias la forma de un objeto dinámicamente (ej. `delete obj.x` o mezclar tipos), ocurre **Deoptimización** (caída de velocidad).

### 4.2 Microtask Queue vs Macrotask Queue (Orden Exacto de Salida)
```js
console.log("1. Sincrónico (Call Stack)");
setTimeout(() => console.log("4. Macrotask (setTimeout)"), 0);
Promise.resolve().then(() => console.log("3. Microtask (Promise)"));
console.log("2. Sincrónico (Call Stack)");
// Salida garantizada: 1 → 2 → 3 → 4
```
- **Regla de oro Senior (¡Inanición de UI!):** Una cadena infinita de `Promise.resolve().then(...)` **bloquea el Event Loop y congela el navegador** porque la Microtask Queue nunca se vacía para permitir `requestAnimationFrame` ni el siguiente clic. Para procesar 100,000 filas sin congelar la UI, **cede el control con `requestAnimationFrame`, `setTimeout(0)` o mueve el cálculo a un Web Worker**.

### 4.3 Garbage Collector (GC) — Generational Hypothesis
V8 divide el Heap según la observación empírica de que *"la mayoría de los objetos mueren jóvenes"*:
- **Young Generation (Scavenger / Semi-space Cheney):** Rápido, copia objetos vivos entre *From-space* y *To-space* en pocos milisegundos.
- **Old Generation (Mark-Sweep-Compact):** Marca desde *GC Roots* (globales, stack activo, closures), barre inalcanzables y compacta fragmentación (concurrente e incremental).
- **Fugas de memoria comunes en Ciencia de Datos:**
  1. Arrays globales de telemetría IoT que crecen sin límite → **solución:** Buffer Circular (`Float64Array` de tamaño fijo).
  2. `addEventListener` sin `removeEventListener` (o sin `AbortController`).
  3. Closures que retienen DataFrames completos innecesariamente.
  4. `Map` en lugar de `WeakMap` para cachés indexados por nodos DOM o modelos descartables.

---

## 5. JavaScript (V8) frente a los 5 Lenguajes del Plan de Estudios (Python, R, Julia, Java y Scala)

| Lenguaje | Motor / Runtime | Modelo de Tipos | Concurrencia Principal | Rol en Ciencia de Datos (PDF) |
|---|---|---|---|---|
| **JavaScript (ES2026+)** | V8 (Ignition + Maglev + TurboFan) | Dinámico | Event Loop + Web Workers + `SharedArrayBuffer` | Aplicaciones web interactivas, EDA en navegador, Canvas/WebGL, IoT/Streams |
| **Python** | CPython (+ C/C++ libs NumPy/PyTorch) | Dinámico (+ hints) | `asyncio`, `multiprocessing` (GIL tradicional / free-threaded) | ML, Deep Learning, NLP, ETL, APIs FastAPI |
| **R** | R Runtime (GNU) | Dinámico (vectorizado) | `parallel`, `future` | Bioestadística, inferencia, supervivencia y reportes estadísticos |
| **Julia** | LLVM JIT | Dinámico con *multiple dispatch* | Tareas multi-hilo nativas (`Threads.@threads`) | Métodos numéricos, EDOs (RK4), optimización científica y sistemas no lineales |
| **Java** | JVM (HotSpot JIT) | Estático fuerte | Hilos OS y Virtual Threads (Loom) | Ingeniería de backend empresarial, Kafka/Flink, servicios ML de baja latencia |
| **Scala** | JVM (HotSpot JIT) | Estático + funcional | Akka/ZIO/Futures + ejecución distribuida | **Apache Spark**, manejo de grandes volúmenes de datos y cómputo paralelo |

