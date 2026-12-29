<!-- <title>TOMO II — Diccionario Enciclopédico Completo de JavaScript Moderno (ES2026+, TypedArrays, Workers, Streams, Canvas/WebGL, Big-O y Preguntas Senior)</title> -->
<!-- #aquí se conecta con HTML5/CSS: referencia técnica de todas las APIs y primitivas usadas en src/core/ y src/apps/ -->

# TOMO II — Diccionario Enciclopédico Completo de JavaScript (ES2026+)

> **Protocolo Uniforme ("La Metáfora de la Cuchara"):**
> Cada entrada de este diccionario responde explícitamente:
> **(1) Problema antiguo ("comer sopa con las manos")**, **(2) Qué es la pieza**, **(3) De qué está hecha (bytes, tokens y AST)**, **(4) Matemática, física y modelo computacional interno**, y **(5) Para qué sirve en Ingeniería en Ciencia de Datos**.

---

## 1. Palabras Reservadas Completas (ECMA-262)

1. **Problema antiguo:** Si el lexer permitiera nombrar una variable `if` o `return`, la gramática sería ambigua (`if (if) return return;`) y el parser necesitaría *backtracking* exponencial $O(2^n)$.
2. **Qué son:** Tokens especiales cuyo significado sintáctico está fijado por la especificación.
3. **De qué están hechas:** Identificadores ASCII exactos interceptados en fase léxica como `KeywordToken` antes de convertirse en `Identifier`.
4. **Modelo:** Tabla hash perfecta / trie en el scanner ($O(1)$ por palabra).
5. **Uso en DS:** Estructuran control de flujo, módulos ES de pipelines y clases de modelos.

### Inventario Completo
* **Reservadas siempre (37):** `await` (en módulos/async), `break`, `case`, `catch`, `class`, `const`, `continue`, `debugger`, `default`, `delete`, `do`, `else`, `enum` (futura), `export`, `extends`, `false`, `finally`, `for`, `function`, `if`, `import`, `in`, `instanceof`, `new`, `null`, `return`, `super`, `switch`, `this`, `throw`, `true`, `try`, `typeof`, `var`, `void`, `while`, `with`.
* **Reservadas en Strict Mode (9 — siempre activo en ES Modules y `class`):** `implements`, `interface`, `let`, `package`, `private`, `protected`, `public`, `static`, `yield`.
* **Contextuales (válidas como identificadores fuera de su posición especial):** `as`, `async`, `from`, `get`, `meta`, `of`, `set`, `target`, `accessor`, `using`.

---

## 2. Sistema de Tipos: Primitivos (7) vs Referencias

1. **Problema antiguo:** Copiar un objeto de 100 MB cada vez que se pasa a una función colapsaría la RAM; por otro lado, mutar un número entero compartido entre variables crearía caos matemático.
2. **Qué es:** Separación estricta entre **valores inmutables pasados por valor** (7 primitivos) y **objetos mutables en el Heap pasados por referencia de puntero** (en rigor, *call-by-sharing*).
3. **De qué están hechos:**
   * En V8 se usa **Pointer Tagging (Smi vs HeapObject)**:
     * Entero pequeño (**Smi**, 31 bits con signo en arquitecturas con *pointer compression*): el último bit es `0`, almacenado **directamente en el registro/slot del Stack** sin tocar el Heap.
     * Puntero a **HeapObject** (`string`, `object`, `symbol`, `bigint`, `HeapNumber`): el último bit es `1`.
4. **Los 7 Primitivos y su Física:**
   * `undefined` (ausencia no inicializada), `null` (ausencia intencional; ojo legado de 1995: `typeof null === "object"` porque ambos tenían tag de bits `000`), `boolean` (1 bit lógico), `number` (IEEE-754 64 bits), `bigint` (entero arbitrario), `string` (secuencia inmutable de unidades UTF-16 de 16 bits — cuerdas/slices *ConsString* en V8 para concatenación $O(1)$), `symbol` (identificador único garantizado sin colisión de nombres).
   * **Referencias:** `Object`, `Array`, `Function`, `Date`, `RegExp`, `Error`, `Map`, `Set`, `TypedArray`.
5. **Uso en DS:** Entender *call-by-sharing* evita mutar accidentalmente un DataFrame o matriz original al pasarlo a una función de normalización.

---

## 3. `BigInt` — Enteros de Precisión Arbitraria

1. **Problema antiguo:** `Number` pierde exactitud entera por encima de $2^{53}-1$ (`9007199254740991`), corrompiendo IDs de 64 bits (Snowflake, PostgreSQL `BIGINT`, hashes criptográficos, factoriales $> 20!$).
2. **Qué es:** Tipo primitivo numérico para enteros de longitud arbitraria (`42n` o `BigInt("...")`).
3. **De qué está hecho:** Token `NumericLiteral` terminado en sufijo `n` (`0x6E`). En AST: `Literal` con `bigint`. En memoria: arreglo dinámico de dígitos en base $2^{64}$ (*limbs*) + bit de signo en el Heap.
4. **Matemática y Restricciones:**
   * Aritmética exacta entera: `/` trunca hacia cero (`5n / 2n === 2n`).
   * **No** se puede mezclar con `Number` en `+`, `-`, `*` (`1n + 1` lanza `TypeError`) para impedir pérdida silenciosa de precisión; sí con `<`, `===` (`1n == 1` es `true`, `1n === 1` es `false`).
   * **No** funciona con `Math.*` ni `JSON.stringify` directo (requiere `replacer`).
5. **Uso en DS:** Claves primarias de 64/128 bits en ingestión de Data Warehouses, combinatoria exacta $\binom{n}{k}$, aritmética modular criptográfica.

---

## 4. `ArrayBuffer`, `DataView` y `TypedArrays` (`Float64Array`, `Int32Array`, etc.)

1. **Problema antiguo:** Un `Array` normal de JS (`[1.2, 3.4]`) puede mezclar tipos y tener huecos dispersos (*holey*). Internamente puede almacenar punteros boxed a `HeapNumber` en lugar de memoria contigua, destruyendo la caché L1/L2 de la CPU y haciendo imposible la transferencia directa a WebGL/WebAssembly.
2. **Qué es la pieza:**
   * `ArrayBuffer`: bloque crudo de $N$ bytes contiguos inicializados a `0x00`.
   * **Vistas (`TypedArray` / `DataView`):** ventanas tipadas sobre el mismo `ArrayBuffer` sin copiar memoria.
3. **De qué está hecha y Tabla de Tipos:**
   * **AST:** Llamada constructora `NewExpression` (`new Float64Array(n)`).
   * **Física en RAM:** Memoria contigua alineada a palabra de CPU (8 bytes para `Float64Array`, 4 bytes para `Float32Array`/`Int32Array`).

| Vista Tipada | Bytes/Elem | Rango / Formato | Uso Principal en Ciencia de Datos |
| :--- | :---: | :--- | :--- |
| `Float64Array` | 8 | IEEE-754 double | Matrices, álgebra lineal, Kahan, RK4, series financieras/científicas |
| `Float32Array` | 4 | IEEE-754 single | Tensores Deep Learning, embeddings vectoriales, buffers WebGL/GPU |
| `Float16Array` *(ES2025+)* | 2 | IEEE-754 half | Pesos cuantizados de LLMs y redes neuronales en cliente |
| `Int32Array` | 4 | Entero con signo $[-2^{31}, 2^{31}-1]$ | Conteos, índices de grafos, **`Atomics.wait/notify`** |
| `Uint8Array` | 1 | Byte $[0, 255]$ | Streams binarios, Parquet/Arrow, texto UTF-8 (`TextEncoder`) |
| `Uint8ClampedArray` | 1 | Byte saturado $[0, 255]$ | Píxeles RGBA de `CanvasRenderingContext2D.getImageData` |
| `BigInt64Array` | 8 | Entero 64 bits | IDs de bases de datos y timestamps en nanosegundos |

4. **Matemática / Caché CPU:** Recorrer un `Float64Array` en orden lineal aprovecha **prefetching espacial de línea de caché (64 bytes = 8 doubles por lectura de RAM)**, siendo **5x a 30x más rápido** que un array heterogéneo en operaciones matriciales (implementado en [src/core/linalg.js](../src/core/linalg.js)).
5. **Uso en DS:** Representación de tensores 1D/2D en *row-major order* (`M[i * cols + j]`), buffers circulares IoT $O(1)$ sin basura para el GC, e intercambio *zero-copy* con Web Workers.

---

## 5. Closures (Clausuras) y Ámbito Léxico

1. **Problema antiguo:** Sin clausuras, para que un callback de un evento o timer recordara un contador o modelo entrenado habría que usar variables globales mutables, provocando colisiones de nombres y bugs imposibles de aislar.
2. **Qué es:** La combinación de una función con el **`LexicalEnvironment`** del ámbito donde fue **creada** (no donde se ejecuta).
3. **De qué está hecha:** Cuando V8 detecta que una función interna referencia variables de su padre, promueve esas variables del Stack Frame al Heap en un objeto **`Context`** oculto y adjunta un puntero `[[Environment]]` al objeto función.
4. **Modelo Computacional:** Cálculo Lambda ($\lambda$-calculus) con alcance léxico estático. Complejidad de captura $O(1)$, pero **retiene en el Heap todo el `Context` compartido** mientras viva cualquiera de las funciones hijas.
5. **Uso en DS:** Generadores de funciones parametrizadas (*factory functions* de kernels, scalers `fit/transform`, `debounce`, *memoization*, estado privado encapsulado en módulos).

---

## 6. Prototipos, Cadena `[[Prototype]]` y Clases Modernas

1. **Problema antiguo:** Clonar manualmente todos los métodos en cada una de 100,000 instancias de un registro multiplicaría la memoria por 100,000.
2. **Qué es:** Herencia por **delegación dinámica** de objetos (`Object.getPrototypeOf(obj)` / `[[Prototype]]`) junto con la sintaxis declarativa `class` (ES6+) con campos privados reales `#campo` y `static`.
3. **De qué está hecha:** Puntero interno oculto `[[Prototype]]` en cada objeto (que termina en `Object.prototype` → `null`). La palabra clave `class` crea una `ClassDeclaration` en el AST que produce una función constructora con método no-enumerable en `Clase.prototype`.
4. **Física:** Búsqueda en cadena de longitud $d$: $O(d)$ conceptual, optimizada a **$O(1)$** por Inline Caches de V8 si la cadena de prototipos no se muta (`Object.setPrototypeOf` en caliente destruye el IC). Los campos `#privados` usan un *PrivateSymbol* interno inmutable en tiempo de clase: inaccesibles incluso desde `Reflect` o `Proxy` externos.
5. **Uso en DS:** Modelar estructuras reutilizables (`DataFrame`, `RingBuffer`, `PipelineStage`, `NeuralLayer`) compartiendo métodos sin duplicar memoria por fila o neurona.

---

## 7. Semántica de `this`: Las 5 Reglas de Enlace

1. **Problema antiguo:** Un mismo método compartido en un prototipo necesita saber sobre qué instancia concreta debe operar en cada llamada.
2. **Qué es:** Un parámetro implícito que se resuelve en **tiempo de invocación** (excepto en *Arrow Functions*).
3. **Reglas por orden de precedencia (de mayor a menor):**
   1. **`new f()` (Constructor):** `this` es el objeto recién creado vinculado al `f.prototype`.
   2. **Explícito (`f.call(ctx)`, `f.apply(ctx)`, `f.bind(ctx)`):** `this` es `ctx` (en `bind` queda fijado permanentemente).
   3. **Implícito (`obj.f()`):** `this` es el objeto a la izquierda del punto (`obj`). *Trampa:* extraer `const fn = obj.f; fn()` pierde `obj`.
   4. **Por defecto (`fn()`):** `undefined` en Strict Mode / ES Modules (`window`/`globalThis` en modo descuidado).
   5. **Arrow Function (`() => {}`):** **No tiene `this` propio**; captura léxicamente el `this` del ámbito envolvente (no puede re-vincularse ni con `bind` ni con `new`).
4. **Uso en DS:** Evitar bugs clásicos al pasar métodos de clase como callbacks a `addEventListener`, `map()` o `setTimeout` usando arrow functions o `.bind(this)`.

---

## 8. `Promise`, `async`/`await`, Generadores e `Iterator Helpers`

1. **Problema antiguo (*Callback Hell*):** Anidar lecturas de red, parseo y renderizado en callbacks generaba pirámides ilegibles sin manejo centralizado de errores (`try/catch` no captura callbacks futuros).
2. **Qué son:**
   * **`Promise`:** Máquina de 3 estados irreversibles (`pending` → `fulfilled(v)` | `rejected(e)`). Sus reacciones `.then/.catch/.finally` se encolan en la **Microtask Queue**.
   * **`async`/`await`:** Azúcar sintáctica sobre generadores + promesas: `await` suspende la ejecución de la función async (guardando su stack frame en el Heap) y reanuda el resto como microtarea al resolverse la promesa.
   * **Generadores (`function*` / `yield`):** Corrutinas evaluadas perezosamente bajo demanda (*pull-based*).
   * **`Iterator Helpers` (ES2025+):** Métodos `.map()`, `.filter()`, `.take()`, `.drop()`, `.toArray()` directamente sobre iteradores **sin materializar arrays intermedios en RAM**.
3. **Combinadores de Promesas:**
   * `Promise.all(iter)`: falla rápido si una rechaza (útil para cargas paralelas obligatorias).
   * `Promise.allSettled(iter)`: espera a todas y devuelve `{status, value|reason}` (ideal para consultar 10 microservicios o modelos sin que uno tire el dashboard).
   * `Promise.race(iter)`: resuelve/rechaza con la primera que termine (ideal para timeouts).
   * `Promise.any(iter)`: resuelve con la primera exitosa; rechaza con `AggregateError` solo si todas fallan.
   * `Promise.withResolvers()`: expone `{ promise, resolve, reject }` externamente sin envolver en un constructor.
4. **Uso en DS:** Procesar millones de registros con iteradores perezosos en memoria $O(1)$ y orquestar llamadas concurrentes a APIs de inferencia o chunks de Parquet.

---

## 9. Colecciones Avanzadas (`Map`, `Set`, `WeakMap`, `WeakSet`, `WeakRef`)

1. **Problema antiguo:** Usar objetos `{}` como diccionarios contaminaba con claves heredadas (`"toString"`, `"constructor"`, `"__proto__"`), convertía todas las claves a string y tenía iteración desordenada para enteros.
2. **Qué son y Física Interna:**
   * **`Map`:** Tabla hash determinista con preservación exacta de orden de inserción (algoritmo *Deterministic Hash Tables* en V8). Admite cualquier clave (objetos, funciones, `NaN` tratado como igual a `NaN` vía *SameValueZero*). Búsqueda/inserción promedio **$O(1)$**.
   * **`Set`:** Conjunto de valores únicos en $O(1)$. Desde **ES2025** incluye álgebra formal de conjuntos: `A.union(B)`, `A.intersection(B)`, `A.difference(B)`, `A.symmetricDifference(B)`, `A.isSubsetOf(B)`, `A.isDisjointFrom(B)`.
   * **`WeakMap` / `WeakSet`:** Sus claves (solo objetos o símbolos no registrados) mantienen **referencias débiles**: si no hay otra referencia en el programa, el GC recolecta la clave y su entrada desaparece automáticamente (no son iterables por diseño para evitar exponer el no-determinismo del GC).
   * **`WeakRef` + `FinalizationRegistry`:** Referencia débil explícita a objetos grandes (cachés de tiles/tensores) con hook opcional tras recolección.
3. **Uso en DS:** Tokenizadores BPE y conteos de frecuencias con `Map`, deduplicación de IDs y análisis de cohortes con `Set.intersection()`, cachés de métricas sobre nodos DOM con `WeakMap` sin fugas de RAM.

---

## 10. Metaprogramación: `Proxy` y `Reflect`

1. **Problema antiguo:** En ES5 `Object.defineProperty` solo interceptaba propiedades conocidas de antemano, incapaz de detectar propiedades nuevas, eliminaciones (`delete`) o mutaciones de índices de arrays.
2. **Qué son:**
   * **`Proxy(target, handler)`:** Envoltorio transparente que intercepta **13 operaciones internas fundamentales** (`get`, `set`, `has`, `deleteProperty`, `apply`, `construct`, `ownKeys`, etc.) mediante *traps*.
   * **`Reflect`:** Objeto estático con los 13 métodos que exponen las operaciones por defecto del motor, garantizando propagación correcta de `this` (`receiver`) y retorno booleano limpio en lugar de excepciones silenciosas.
3. **Uso en DS:** Reactividad fina en dashboards (ver **App 02** / **Cookbook Tomo III**), validación de esquemas en runtime, acceso tipo Pandas/NumPy (`df` o tensores con indexación virtual) y *lazy loading* de columnas.

---

## 11. Paralelismo Real: `Web Workers`, `SharedArrayBuffer` y `Atomics`

1. **Problema antiguo:** Al ser el hilo principal un solo bucle de eventos compartiendo tiempo con el pintado a 60 FPS (16.6 ms/frame), entrenar un K-Means o parsear un CSV de 50 MB congela botones, scroll y animaciones.
2. **Qué son:**
   * **`Web Worker`:** Hilo real del Sistema Operativo ejecutando un contexto JS aislado (`DedicatedWorkerGlobalScope`) sin acceso al DOM.
   * **Comunicación:**
     * *Structured Clone* (`postMessage(data)`): copia profunda $O(N)$.
     * *Transferable* (`postMessage(buf, [buf])`): mueve la propiedad del `ArrayBuffer` al worker en **$O(1)$ zero-copy** (el hilo emisor queda con `byteLength === 0`).
     * **`SharedArrayBuffer` (SAB):** Bloque de memoria compartida simultáneamente entre el hilo principal y N workers (requiere cabeceras HTTP de aislamiento COOP/COEP).
     * **`Atomics`:** Instrucciones atómicas de CPU (`Atomics.add`, `compareExchange`, `load`, `store`, `wait`, `notify`) que garantizan consistencia de memoria sin *data races*.
3. **Uso en DS:** Ejecutar entrenamiento de redes neuronales, simulaciones Monte Carlo, índices HNSW vectoriales o procesamiento de señales en hilos paralelos manteniendo la UI a 60 FPS constantes.

---

## 12. Redes y Streaming: `Fetch`, `Streams API` y `WebSockets`

1. **Problema antiguo:** `XMLHttpRequest` descargaba toda la respuesta en RAM antes de entregarla; un dataset NDJSON de 500 MB explotaba la pestaña del navegador.
2. **Qué son:**
   * **`Fetch API` + `AbortController`:** Cliente HTTP basado en Promesas con cancelación cooperativa real de peticiones en vuelo (`controller.abort()`).
   * **`Streams API` (`ReadableStream`, `WritableStream`, `TransformStream`):** Procesamiento por *chunks* binarios (`Uint8Array`) con **control automático de contrapresión (*backpressure*)**: si el parser/modelo es más lento que la red, el consumidor frena la lectura del socket sin saturar la RAM.
   * **`WebSockets` (RFC 6455):** Canal TCP full-duplex persistente con cabecera de trama mínima (2–14 bytes) frente al overhead HTTP por petición.
3. **Uso en DS:** Ingesta de grandes CSV/NDJSON en streaming (uso de `TextDecoderStream`), respuestas token-a-token de LLMs (SSE / ReadableStream) y telemetría IoT/MLOps en tiempo real.

---

## 13. Gráficos Científicos: `Canvas 2D` y `WebGL 2`

1. **Problema antiguo:** Dibujar 100,000 puntos en el DOM con nodos `<div/>` o `<svg><circle/></svg>` crea 100,000 nodos con estilos y árboles de layout, colapsando el navegador.
2. **Qué son:**
   * **`Canvas 2D`:** Lienzo rasterizado inmediato de píxeles. Es vital escalar el buffer interno por `window.devicePixelRatio` (DPR) para nitidez en pantallas Retina/4K. Acceso directo a píxeles vía `ImageData` (`Uint8ClampedArray`).
   * **`WebGL 2`:** API sobre OpenGL ES 3.0 que programa directamente la GPU mediante shaders **GLSL** (*Vertex Shader* + *Fragment Shader*), buffers binarios (`Float32Array` en **VBO/VAO**) y **`drawArraysInstanced`** para renderizar >1,000,000 de puntos a 60 FPS en paralelo sobre miles de núcleos de GPU.
3. **Uso en DS:** Scatter plots masivos, mapas de calor, curvas ROC/PR, osciloscopios IoT en tiempo real y visualizadores de embeddings 2D/3D (UMAP/t-SNE).

---

## 14. Complejidad Algorítmica Big-O en JavaScript (V8)

| Operación / Estructura | Complejidad Promedio | Peor Caso / Nota V8 |
| :--- | :--- | :--- |
| Acceso `TypedArray[i]` | $O(1)$ | Lectura directa de offset sin unboxing |
| `Array.prototype.push` / `pop` | $O(1)$ amortizado | Redimensionamiento geométrico interno |
| `Array.prototype.shift` / `unshift` | $O(n)$ | Desplaza todos los elementos en memoria |
| `Array.prototype.sort` (TimSort) | $O(n \log n)$ | Estable desde ES2019; $O(n)$ en datos casi ordenados |
| `Map` / `Set` (`get`, `has`, `set`) | $O(1)$ | Tabla hash determinista; respeta orden de inserción |
| `Object` lectura con IC Monomórfico | $O(1)$ | Degrada si se mutan shapes o se usa `delete` |
| `JSON.parse` / `JSON.stringify` | $O(n)$ | Síncrono y bloqueante en hilo principal |
| `DOM` lectura de layout tras escritura (*Layout Thrashing*) | $O(\text{árbol DOM})$ | Fuerza recalculo síncrono de geometría |

---

## 15. Banco de Preguntas Técnicas Senior (Con Trampas y Respuestas Exactas)

1. **P: ¿En qué orden imprime el siguiente código y por qué?**
   ```js
   console.log('1');
   setTimeout(() => console.log('2'), 0);
   Promise.resolve().then(() => console.log('3')).then(() => console.log('4'));
   queueMicrotask(() => console.log('5'));
   console.log('6');
   ```
   **R:** `1`, `6`, `3`, `5`, `4`, `2`.
   *Explicación:* `'1'` y `'6'` son síncronos en el Call Stack. Al vaciarse el Stack se drena la **Microtask Queue**: primero se ejecuta el primer `.then` (`'3'`), que encola el segundo `.then` (`'4'`) **después** de `'5'` (que ya estaba encolado por `queueMicrotask`). Solo cuando la cola de microtareas queda vacía avanza el Event Loop a la Macrotask Queue (`setTimeout` → `'2'`).

2. **P: ¿Por qué `[1, 2, 10].sort()` devuelve `[1, 10, 2]` y cómo ordenas un millón de flotantes correctamente?**
   **R:** `Array.prototype.sort()` sin comparador convierte elementos a UTF-16 strings y ordena lexicográficamente. Para un millón de flotantes en Ciencia de Datos usa **`new Float64Array(datos).sort()`**, porque **`TypedArray.prototype.sort()` ordena numéricamente por defecto en C++** (respetando `-0` y `NaN` al final) y es órdenes de magnitud más rápido al evitar llamadas JS por comparación.

3. **P: ¿Qué diferencia hay entre `structuredClone(obj)` y `JSON.parse(JSON.stringify(obj))`?**
   **R:** `JSON` destruye `Date` (lo vuelve string), `Map`, `Set`, `TypedArray`, `RegExp`, `undefined`, `NaN`/`Infinity` (los vuelve `null`), `BigInt` (lanza TypeError) y ciclos (lanza error). **`structuredClone()`** preserva todos ellos (incluidas referencias circulares y `ArrayBuffer`, e incluso soporta `{ transfer: [buf] }` para *zero-copy*), aunque no clona funciones ni símbolos ni prototipos de clase.

4. **P: ¿Cómo evitas que una tabla de 150,000 filas o un stream de 1,000 mensajes/segundo congele el navegador?**
   **R:** Combinando tres técnicas: (1) **Virtualización del DOM** (renderizar solo las ~25 filas visibles en el viewport + reciclaje de nodos), (2) **Procesamiento/Agregación en Web Worker** con `TypedArrays` transferibles o `SharedArrayBuffer`, y (3) **Batching alineado a `requestAnimationFrame`** para no repintar más de una vez cada 16.6 ms.
