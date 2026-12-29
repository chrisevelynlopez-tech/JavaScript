# Tomo II: Diccionario Enciclopédico Completo de JavaScript (ES2026+)

> **Objetivo:** Referencia total y sin lagunas de todas las palabras reservadas, tipos de datos, `BigInt`, `TypedArrays`, closures, prototipos/clases, `this`, asincronía, colecciones, metaprogramación, paralelismo real, redes/streams, gráficos Canvas 2D/WebGL, complejidad Big-O y preguntas técnicas de nivel Senior.

---

## 1. Todas las Palabras Reservadas y Contextuales de ECMAScript

### 1.1 Keywords Estrictas (ECMA-262)
- **Declaración y ámbito:** `var` (función, hoisting + `undefined`), `let` (bloque, TDZ), `const` (bloque, TDZ, binding inmutable — *ojo:* el contenido del objeto sigue siendo mutable salvo `Object.freeze`).
- **Control de flujo:** `if`, `else`, `switch`, `case`, `default`, `for`, `while`, `do`, `break`, `continue`, `return`, `throw`, `try`, `catch`, `finally`, `with` (prohibida en strict mode).
- **Funciones, clases y módulos:** `function`, `class`, `extends`, `super`, `new`, `this`, `import`, `export`, `void`, `typeof`, `instanceof`, `in`, `delete`, `debugger`.
- **Futuras reservadas en strict mode:** `enum` (reservada), `implements`, `interface`, `package`, `private`, `protected`, `public`, `static`.
- **Contextuales (válidas según posición AST):** `async`, `await`, `yield`, `of`, `from`, `as`, `get`, `set`, `using` (Explicit Resource Management ES2025/2026), `accessor`, `target` (`new.target`), `meta` (`import.meta`).

> **Nota sobre TDZ (*Temporal Dead Zone*):** Entre el inicio del bloque y la línea donde se declara `let x` o `const x`, el binding ya existe en el entorno léxico pero en estado `<uninitialized>`. Leerlo lanza `ReferenceError` (evita bugs silenciosos de `var`).

---

## 2. Tipos de Datos: Primitivos (Valor) vs Referencias (Objeto)

JavaScript es dinámicamente tipado con **8 tipos fundamentales**:

### 2.1 Los 7 Tipos Primitivos (Inmutables, pasados por valor)
| Tipo | Bytes / Representación | Caso borde famoso | Uso en Ciencia de Datos |
|---|---|---|---|
| `undefined` | Singleton interno | Variable declarada sin valor / propiedad ausente | Missing estructural (columna faltante en JSON) |
| `null` | Singleton interno | `typeof null === 'object'` (bug histórico de 1995 en bit-tag `000`) | Ausencia explícita de dato (`SQL NULL`) |
| `boolean` | Bit lógico (`true`/`false`) | `Boolean("0") === true`, `Boolean([]) === true` | Máscaras booleanas de filtrado |
| `number` | 64 bits IEEE-754 | `NaN !== NaN`, `typeof NaN === 'number'`, `1/0 === Infinity` | Métricas, probabilidades, coordenadas |
| `bigint` | Precisión arbitraria | No se mezcla con `number` (`1n + 1` lanza `TypeError`) | IDs de 64/128 bits (BigQuery, Snowflake), criptografía, combinatoria exacta |
| `string` | Secuencia UTF-16 | Un emoji `"🚀".length === 2` (par subrogado) | Texto NLP, SQL, CSV, UUIDs |
| `symbol` | Identidad única global/local | No aparece en `for..in` ni `JSON.stringify` | Protocolos internos (`Symbol.iterator`, `Symbol.dispose`) |

### 2.2 Tipo Referencia (`object`)
Arrays, objetos planos, funciones, `Date`, `RegExp`, `Map`, `Set`, `ArrayBuffer`, `TypedArrays`, `Promise`, `Error`. Se almacenan en el **Memory Heap** y se pasan por referencia (la copia superficial `{ ...a }` comparte objetos anidados; para copia profunda segura usa **`structuredClone(obj)`** — que soporta referencias circulares, `Map`, `Set`, `Date`, `TypedArrays`).

---

## 3. `BigInt` y `TypedArrays` (`Float64Array`, `Int32Array`, `ArrayBuffer`)

### Metáfora de la Cuchara: Tensores y Matrices Sin Sobrecarga del GC
- **Problema antiguo:** Un `Array` normal de JS (`[1.2, 3.4, ...]`) puede mezclar strings y objetos; V8 debe envolver elementos (*boxing*), guardar punteros y verificar tipos. Con 10 millones de floats, un array común consume **80–160+ MB** y sufre pausas del GC.
- **Qué es:**
  - `ArrayBuffer(n)`: bloque contiguo de exactamente $n$ bytes crudos en memoria.
  - **Vistas tipadas (*TypedArray*):** `Float64Array` (8 bytes/elem), `Float32Array` (4 bytes/elem, ideal WebGL/ML), `Int32Array` (4 bytes/elem), `Uint8Array` (1 byte/elem, píxeles Canvas/archivos binarios), `BigInt64Array` (8 bytes/elem).
  - `DataView`: lectura/escritura con control explícito de *endianness* (Little-Endian vs Big-Endian) para parsear **Parquet, Arrow, WAV, NIfTI o protocolos binarios IoT**.
- **Matemática y física:** Dirección de memoria $O(1)$ exacta: $\text{addr}(i) = \text{base} + i \cdot \text{BYTES\_PER\_ELEMENT}$. Cero boxing, **amigable con caché L1/L2 del CPU** (localidad espacial) y transferible con **costo cero (*Zero-Copy Transferable*)** entre Main Thread y Web Workers (`worker.postMessage(buf, [buf])`).
- **En Ciencia de Datos:** Representación de tensores, matrices fila-mayor (*row-major*: `M[r * cols + c]`), buffers circulares de sensores IoT y pesos de redes neuronales.

---

## 4. Closures, Prototipos, Clases y el Enlace Dinámico de `this`

### 4.1 Closures (Clausuras)
- **Problema antiguo:** Mantener estado privado (ej. acumulador de varianza de Welford o contador de tokens) sin contaminar variables globales.
- **Qué es:** Par `(función, [[Environment]])`. Cuando una función interna sobrevive a su función externa, V8 eleva las variables capturadas del *Stack* al *Heap* (*heap-allocated context*).
- **Uso en Ciencia de Datos:** Generadores de estado (debounce, memoización, pipelines `createScaler(mean, std)`, iteradores estadísticos online).
- **Trampa clásica:** `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i))` imprime `3, 3, 3` porque `var` comparte un único binding. Con `let i` cada iteración crea un binding léxico nuevo (`0, 1, 2`).

### 4.2 Prototipos y Clases ES6+
- Todo objeto tiene un enlace interno `[[Prototype]]` (inspeccionable con `Object.getPrototypeOf(obj)`).
- Al leer `obj.metodo()`, el motor camina la cadena hasta hallar la propiedad o llegar a `null`.
- Las **`class`** de ES6+ son azúcar limpio sobre prototipos, con **campos privados reales (`#estado`)**, métodos estáticos (`static`) y validación fuerte (no se pueden invocar sin `new`).

### 4.3 Las 4 (+1) Reglas de `this`
1. **Invocación de método (`obj.fn()`):** `this === obj` (lo que está a la izquierda del punto).
2. **Invocación simple (`fn()`):** `this === undefined` en strict mode / módulos ES (o `globalThis` en modo sloppy).
3. **Explícita (`call`, `apply`, `bind`):** `fn.call(ctx, a, b)`, `fn.apply(ctx, [a, b])`, `const bound = fn.bind(ctx)`.
4. **Constructor (`new Fn()`):** `this` es la instancia recién creada.
5. **Arrow Function (`() => {}`):** **No tiene `this` propio**; hereda léxicamente el `this` del ámbito envolvente (y tampoco tiene `arguments` ni sirve como constructor).

---

## 5. Asincronía Moderna: `Promise`, `async`/`await`, Generators y `AbortController`

### 5.1 Máquina de Estados de una `Promise`
`pending` → (una sola transición irreversible) → `fulfilled(valor)` **o** `rejected(motivo)`.
- **Combinadores esenciales en pipelines de datos:**
  - `Promise.all([p1, p2])`: falla rápido (*fail-fast*) si una rechaza. Útil cuando todas las fuentes SQL/API son obligatorias.
  - `Promise.allSettled([p1, p2])`: espera todas y devuelve `{ status, value | reason }`. **Oro en MLOps/ETL** para consultas paralelas donde un nodo caído no debe tirar todo el dashboard.
  - `Promise.race([p1, timeout])`: gana la primera en terminar (cumplir o rechazar).
  - `Promise.any([mirror1, mirror2])`: gana la primera en **cumplirse**.
  - `Promise.withResolvers()` (ES2024): expone `{ promise, resolve, reject }` limpiamente para flujos de eventos y WebSockets.

### 5.2 `async`/`await`
Azúcar sintáctico sobre Promesas + generadores internos. **Trampa Senior:** hacer `await` dentro de un `for` en serie cuando las llamadas son independientes multiplica la latencia total por $N$. Usa `Promise.all` (o un pool de concurrencia limitada, ej. máximo 5 peticiones simultáneas).

### 5.3 Generators (`function*`, `yield`) y `async function*`
- **Qué son:** Funciones pausables/reanudables que implementan el protocolo **Iterator** (`{ value, done }`).
- **En Ciencia de Datos:** **Evaluación perezosa (*lazy evaluation*)** — leer datasets masivos por lotes (*mini-batches*) en streaming sin cargar 5 GB en la RAM del navegador. Complementados por los **Iterator Helpers** ES2025 (`iter.filter(...).map(...).take(100)`).

### 5.4 Cancelación (`AbortController`)
Toda petición `fetch(url, { signal })` o listener (`el.addEventListener('scroll', fn, { signal })`) debe aceptar un `AbortSignal` para evitar *race conditions* en búsquedas interactivas y fugas de memoria al desmontar vistas.

---

## 6. Colecciones Especializadas y Metaprogramación

### 6.1 `Map`, `Set`, `WeakMap`, `WeakSet`
- **`Map`:** Claves de **cualquier tipo** (incluso objetos/tuplas referencia), mantiene orden de inserción, `.size` en $O(1)$, sin colisiones con `Object.prototype` (`constructor`, `toString`).
- **`Set`:** Conjunto matemático único en $O(1)$ promedio. ES2025 añade `.union()`, `.intersection()`, `.difference()`, `.symmetricDifference()`, `.isSubsetOf()`.
- **`WeakMap` / `WeakSet`:** Claves **débilmente referenciadas** (solo objetos o símbolos no registrados). Cuando el objeto muere, la entrada desaparece automáticamente del GC → cero memory leaks en cachés por nodo DOM o instancia de modelo.

### 6.2 `Proxy` y `Reflect`
Permiten interceptar operaciones fundamentales (`get`, `set`, `has`, `deleteProperty`, `apply`).
- **En Ciencia de Datos:** Reactividad ligera (actualizar gráficas automáticamente cuando muta un parámetro de simulación), validación de rangos en hiperparámetros (`learningRate` debe ser `(0, 1]`), o vistas virtuales de matrices/dataframes.

---

## 7. Paralelismo Real: Web Workers, `SharedArrayBuffer` y `Atomics`

- **Problema antiguo:** JS es *single-threaded* en el Main Thread; entrenar un modelo K-Means o procesar 1M de filas bloqueaba la interfaz (0 FPS, navegador "no responde").
- **Web Workers (`new Worker('worker.js', { type: 'module' })`):** Hilo real del sistema operativo aislado (sin acceso al DOM). Comunicación por:
  1. `postMessage(datos)` (Structured Clone Algorithm — copia $O(N)$).
  2. **Transferables:** `postMessage(buffer, [buffer])` (cambio de dueño en $O(1)$ sin copiar).
- **`SharedArrayBuffer` + `Atomics`:** Memoria compartida real entre hilos (requiere cabeceras HTTP de aislamiento cross-origin: `COOP: same-origin` y `COEP: require-corp`). `Atomics.add`, `Atomics.compareExchange`, `Atomics.wait`/`notify` garantizan operaciones libres de condiciones de carrera (*race conditions*).

---

## 8. Redes, Streaming y Gráficos: Fetch, Streams API, WebSockets, Canvas 2D y WebGL

- **Fetch + `ReadableStream`:** Consumo incremental de respuestas HTTP chunk-a-chunk (NDJSON, CSV de millones de líneas, **Server-Sent Events / streaming de tokens LLM**) mediante `res.body.getReader()`.
- **WebSockets (`wss://`):** Canal bidireccional *full-duplex* persistente de baja latencia (telemetría IoT, cotizaciones financieras, monitoreo de GPUs).
- **Canvas 2D (Modo Inmediato):** Rasterización directa por píxeles; escala correctamente en pantallas Retina usando `devicePixelRatio` (`canvas.width = cssW * dpr; ctx.scale(dpr, dpr)`). Capaz de dibujar **50,000+ puntos** a 60 FPS donde SVG (nodos DOM) colapsa a ~3,000 nodos.
- **WebGL / WebGPU:** Shaders GLSL/WGSL ejecutados masivamente en paralelo en la GPU (nubes de puntos 3D, UMAP/t-SNE con millones de embeddings, inferencia de redes neuronales en cliente).

---

## 9. Tabla Maestra de Complejidad Big-O en JavaScript (V8)

| Operación / Estructura | Tiempo Promedio | Espacio | Nota Senior V8 |
|---|---|---|---|
| `arr[i]` / `typedArr[i]` | $O(1)$ | $O(1)$ | `TypedArray` evita unboxing |
| `arr.push()` / `arr.pop()` | $O(1)$ amortizado | $O(1)$ | Ideal para colas LIFO / stacks |
| `arr.shift()` / `arr.unshift()` | $O(n)$ | $O(1)$ | Reindexa todo el array; usa índice de lectura o ring buffer |
| `arr.includes()` / `indexOf()` | $O(n)$ | $O(1)$ | Para búsquedas repetidas convierte a `Set` |
| `arr.sort()` (TimSort) | $O(n \log n)$ | $O(n)$ | **¡Ojo!** Sin comparador ordena como strings (`[10, 2].sort()` → `[10, 2]`)! Usa `(a, b) => a - b` |
| `Map.get/set/has` / `Set.has` | $O(1)$ | $O(n)$ | Mucho más rápido y seguro que objetos dinámicos como diccionario |
| `Object.keys(obj)` / `{ ...obj }` | $O(n)$ | $O(n)$ | Evita `{ ...acc, [k]: v }` dentro de `reduce` (convierte $O(n)$ en **$O(n^2)$**!) |
| `JSON.parse` / `structuredClone` | $O(n)$ | $O(n)$ | Bloquea el Main Thread si $n$ es grande (mueve a Worker) |
| Ring Buffer (`Float64Array`) | $O(1)$ escritura/lectura | $O(k)$ fija | Cero asignaciones GC en streaming IoT |

---

## 10. Banco de Preguntas Técnicas Senior (Con Respuesta Exacta)

1. **¿Qué imprime `0.1 + 0.2 === 0.3` y cómo se valida en Ciencia de Datos?** `false` (`0.30000000000000004`). Representación binaria periódica IEEE-754 Binary64; se compara con tolerancia relativa/absoluta (`Math.abs(a - b) <= eps`) o se suma con Kahan/Welford.
2. **¿Por qué `for (let i=0; ...)` difiere de `for (var i=0; ...)` en callbacks asíncronos?** `var` crea un único binding de función; `let` crea un entorno léxico fresco por iteración.
3. **¿Microtask o Macrotask: cuál congela la pantalla antes?** Un bucle infinito de Microtasks (`Promise.then`), porque el Event Loop las vacía por completo antes de renderizar el siguiente frame.
4. **¿Por qué `[...acc, item]` dentro de `.reduce()` es un antipatrón Senior?** Complejidad cuadrática $O(n^2)$ en tiempo y basura de memoria por copiar el array acumulado en cada paso.
5. **¿Cuándo usar `Canvas` en vez de `SVG` en visualización de datos?** SVG cuando requieres interactividad accesible por nodo y $< 1{,}000\text{–}2{,}000$ elementos; Canvas/WebGL para $> 5{,}000$ puntos, heatmaps densos o streaming a 60 FPS.
6. **¿Cómo evitas condiciones de carrera al filtrar una tabla remota mientras el usuario escribe?** `debounce` + `AbortController` cancelando la petición previa (o verificando un `requestId` incremental antes de pintar).
7. **¿Por qué `Map.groupBy` es mejor que un objeto plano para agrupar categorías arbitrarias?** Evita colisiones de prototipo (`"constructor"`, `"__proto__"`) y conserva el tipo original de la clave.
8. **¿Cómo transfieres un `Float64Array` de 50 MB a un Web Worker sin copiarlo?** `worker.postMessage(arr.buffer, [arr.buffer])` — transfiere la propiedad del bloque de memoria (*neutered* en el hilo emisor) en $O(1)$.
9. **¿Qué causa deoptimización en V8?** Cambiar tipos de propiedad dinámicamente, usar `delete obj.prop` (rompe la *Hidden Class*), o mezclar enteros y floats/objetos dentro de un array caliente.
10. **¿Por qué `umbral || 0.5` falla en evaluadores de ML?** Porque `0` es *falsy*; el operador correcto es `umbral ?? 0.5`.
11. **¿Cómo se complementan JS, Python, R, Julia, Java y Scala en una arquitectura de Ciencia de Datos real?** Scala/Java procesan Big Data y streaming (Spark/Kafka/Flink), Python/Julia/R entrenan modelos y validan estadística/EDOs, y JavaScript (ES2026+) sirve las aplicaciones interactivas, tableros MLOps, notebooks y visualizaciones en tiempo real.
