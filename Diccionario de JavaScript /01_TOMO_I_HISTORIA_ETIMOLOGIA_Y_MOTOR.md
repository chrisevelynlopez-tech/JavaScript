<!-- <title>TOMO I — Historia, Etimología Lingüística, Anatomía Léxica Byte a Byte, IEEE-754 y Motor Interno V8 / Event Loop en JavaScript (ES2026+)</title> -->
<!-- #aquí se conecta con HTML5/CSS: base teórica de ejecución sobre la que operan index.html y todos los módulos ES del Pilar 2 -->

# TOMO I — Historia, Etimología y Motor Interno de JavaScript

> **La Metáfora de la Cuchara (Protocolo de Estudio):**
> Para comprender cualquier pieza sin memorizar dogmas, cada sección responde cinco preguntas invariables:
> **(1) El problema antiguo ("comer sopa con las manos")**, **(2) Qué es la pieza**, **(3) De qué está hecha (bytes, tokens léxicos y AST)**, **(4) Su matemática, física y modelo computacional interno**, y **(5) Para qué sirve en Ingeniería en Ciencia de Datos**.

---

## Capítulo 1 — Genealogía Lingüística: Del Proto-Indoeuropeo (PIE) a la Especificación ECMA-262

Un ingeniero senior entiende las palabras técnicas no como etiquetas arbitrarias, sino como **fósiles semánticos** que revelan el modelo mental de quienes diseñaron la computación.

### 1.1 La Pieza del Lenguaje Técnico (Metáfora de la Cuchara)
1. **El problema antiguo ("comer sopa con las manos"):** Sin vocabulario compartido y preciso, describir un estado de memoria o un mecanismo de concurrencia obligaría a explicar cada circuito eléctrico desde cero en cada conversación técnica.
2. **Qué es la pieza:** La terminología fundacional de JavaScript y de los sistemas de ejecución modernos.
3. **De qué está hecha:** Raíces reconstructivas del **Proto-Indoeuropeo (PIE)** (~4500–2500 a. C.), transmitidas por el **Latín** y el **Griego Antiguo**, adoptadas en el **Inglés Técnico** (siglos XIX–XX) y formalizadas como tokens ASCII (`U+0041`–`U+007A`) en gramáticas libres de contexto.
4. **Modelo computacional:** Cada término encapsula una abstracción matemática (pila LIFO, grafo de referencias, autómata de estados, cola FIFO).
5. **Uso en Ciencia de Datos:** Permite leer documentación de bajo nivel (ECMA-262, V8, WebAssembly, DuckDB, Arrow) y diagnosticar cuellos de botella con precisión quirúrgica.

### 1.2 Árbol Etimológico Completo de los 13 Conceptos Fundamentales

| Término JS | Raíz PIE (Proto-Indoeuropeo) | Puente Latín / Griego | Significado Original | Significado Técnico en JavaScript / V8 |
| :--- | :--- | :--- | :--- | :--- |
| **`script`** | `*skreybh-` ("cortar, rayar sobre tablilla") | Latín *scribere* → *scriptum* ("lo escrito") | Incisión lineal en cera o piedra | Programa fuente interpretado/compilado JIT como unidad de evaluación síncrona clásica (distinta de `module`). |
| **`variable`** | `*wer-` ("girar, doblar, cambiar") | Latín *varius* → *variabilis* ("que cambia") | Que alterna colores o direcciones | Identificador léxico en un `EnvironmentRecord` cuya ligadura (*binding*) apunta a un valor o celda de memoria mutable (`let`/`var`) o inmutable en enlace (`const`). |
| **`function`** | `*bheug-` ("gozar, hacer uso de, cumplir") | Latín *fungi* → *functio* ("cumplimiento de un deber") | Desempeño de un oficio | Objeto callable de primera clase (`[[Call]]`, `[[Construct]]`) que implementa un mapeo $f: X \to Y$ con entorno léxico adjunto. |
| **`closure`** | `*klāu-` ("gancho, clavija para cerrar") | Latín *claudere* → *clausura* ("cierre, recinto cerrado") | Recinto que retiene algo dentro | Par `(Función, LexicalEnvironment)`: capacidad de una función interna de retener referencias vivas a variables de su ámbito padre tras retornar este. |
| **`promise`** | `*meith-` ("intercambiar, enviar") | Latín *pro-* ("adelante") + *mittere* ("enviar") → *promittere* | Enviar palabra por adelantado | Contenedor monádico de estado (`pending` → `fulfilled` \| `rejected`) que representa el resultado eventual de una operación asíncrona. |
| **`event`** | `*gʷem-` ("venir, dar un paso") | Latín *ex-* ("fuera") + *venire* → *eventus* ("lo que sale al encuentro") | Suceso que ocurre externamente | Señal discreta emitida por el host (DOM, red, timer) que encola un callback en la *Task Queue* del Event Loop. |
| **`loop`** | Germánico/PIE `*leubh-` / `*kloup-` ("doblar, lazo") | Inglés medio *loupe* ("ojal o curva cerrada") | Trayectoria que vuelve al origen | Estructura iterativa (`for`, `while`) o ciclo infinito del runtime (**Event Loop**) que drena colas de tareas indefinidamente. |
| **`prototype`** | `*per-` ("primero") + `*teup-` ("golpear, moldear") | Griego *prōtos* ("primero") + *typos* ("molde, impronta") → *prōtotypon* | Molde original del cual se acuñan copias | Objeto delegado en la cadena `[[Prototype]]` al que un objeto hereda propiedades y métodos por búsqueda dinámica. |
| **`asynchronous`** | `*ne-` ("no") + `*sem-` ("junto") + `*gʰer-` ("tiempo") | Griego *a-* ("sin") + *syn-* ("junto") + *chronos* ("tiempo") | No coincidente en el mismo instante | Modelo de ejecución no bloqueante donde el lanzamiento de una operación se desacopla temporalmente de la recepción de su resultado. |
| **`thread`** | `*terh₁-` ("frotar, torcer fibras") | Inglés antiguo *þrǣd* ("hilo hilado") | Filamento continuo único | Unidad mínima de ejecución planificada por el SO (con su propio PC y Call Stack). JS en el hilo principal es *single-threaded*; los Web Workers crean hilos reales del SO. |
| **`heap`** | `*keup-` ("arquear, amontonar") | Inglés antiguo *hēap* ("montículo, multitud") | Pila desordenada de objetos | Región de memoria dinámica no contigua gestionada por el Garbage Collector donde se alojan objetos, closures y buffers. |
| **`stack`** | `*steg-` ("palo, poste vertical") | Nórdico antiguo *stakkr* ("almiar apilado") | Estructura apilada verticalmente | Estructura LIFO (**Call Stack**) que apila *Execution Contexts* y *stack frames* con latencia $O(1)$ de empuje/desapilado. |
| **`buffer`** | Onomatopeya / Francés antiguo *buffe* ("golpe, amortiguador") | Inglés *buff* → *buffer* ("amortiguador de choque") | Cojín entre dos sistemas a distinta velocidad | Bloque contiguo de memoria binaria (`ArrayBuffer`) que desacopla tasas distintas entre productor (disco/red/sensor) y consumidor (CPU/GPU). |

---

## Capítulo 2 — Historia Técnica de JavaScript (1995 – ES2026+)

1. **El problema antiguo:** En 1995 la Web era estática (HTML 2.0 + CGI en servidor). Cada validación de formulario requería un viaje completo por módem de 14.4 kbps hacia el servidor.
2. **Qué es la pieza:** La evolución del lenguaje desde un script de pegamento de 10 días hasta un estándar multiparadigma compilado con JIT capaz de ejecutar WebGL, WebGPU, WebAssembly y ciencia de datos en tiempo real.
3. **De qué está hecha:** Especificaciones sucesivas **ECMA-262** mantenidas por el comité **TC39** mediante un proceso de 5 etapas (*Stage 0 Strawperson* → *Stage 4 Finished*).
4. **Dinámica histórica:**

| Año / Versión | Hito Técnico Clave | Impacto en Ingeniería y Ciencia de Datos |
| :--- | :--- | :--- |
| **1995 (Mayo)** | **Brendan Eich** crea **Mocha** en 10 días en Netscape; renombrado a **LiveScript** (sept.) y **JavaScript** (dic.) en Netscape Navigator 2.0. | Nace con funciones de primera clase (inspiradas en Scheme), prototipos (Self) y sintaxis familiar tipo C/Java. |
| **1997–1999 (ES1–ES3)** | Estandarización **ECMA-262**. ES3 introduce `try/catch`, `RegExp`, `do-while`, `switch`. | Primer lenguaje universal en todos los navegadores; llega `XMLHttpRequest` (IE5), base de AJAX. |
| **2008–2009 (V8 & ES5)** | Google lanza **V8** (compilación JIT a código máquina nativo) y Ryan Dahl lanza **Node.js**. ES5 añade `strict mode`, `JSON`, `Array.prototype.map/filter/reduce`, `Object.defineProperty`. | JS rompe el navegador: pasa a servidores y alcanza rendimientos cercanos a C en bucles numéricos. |
| **2015 (ES6 / ES2015)** | La mayor reforma: `let`/`const`, `class`, `Arrow Functions`, `Promise`, `Map`/`Set`, `Symbol`, `Proxy`, `Reflect`, **ES Modules (`import`/`export`)**, **TypedArrays (`ArrayBuffer`, `Float64Array`)** integrados a ECMA-262. | Convierte a JS en un lenguaje apto para ingeniería de gran escala y cómputo numérico con buffers tipados. |
| **2017 (ES8)** | `async`/`await`, `SharedArrayBuffer`, `Atomics`. | Paralelismo real con memoria compartida y asincronía legible linealmente. |
| **2020–2022 (ES11–ES13)** | `BigInt`, `?.` (optional chaining), `??` (nullish coalescing), `Promise.allSettled`, Top-Level `await`, campos `#privados`, `Array.prototype.at`, `structuredClone`. | Manejo seguro de datos sucios (`null`/`undefined`), enteros de 64+ bits y clonación profunda nativa. |
| **2023–2026+ (ES2023–ES2026+)** | `Array` inmutables (`toSorted`, `toReversed`, `with`), `Object.groupBy`, `Promise.withResolvers`, métodos matemáticos de `Set` (`union`, `intersection`, `difference`), `Iterator Helpers` (`.map/.filter/.take` perezosos), `RegExp /v`, `Error.isError`, `Float16Array`, `Temporal` API y `using` (Explicit Resource Management). | Pipelines perezosos de millones de registros sin asignar arrays intermedios, precisión `float16` para pesos de IA, manejo determinista de recursos y fechas exactas. |

5. **Uso en Ciencia de Datos:** Con `Float16Array`/`Float32Array`/`Float64Array`, `Iterator Helpers` y `WebGPU`/`Workers`, JavaScript ES2026+ ejecuta inferencia, ETL en el cliente y visualización interactiva de cientos de miles de puntos sin backend adicional.

---

## Capítulo 3 — Anatomía Léxica Byte a Byte (Lexer, Tokens y ASI)

### 3.1 La Cadena Completa de Transformación: Del Archivo UTF-8 al AST

1. **El problema antiguo:** Si una CPU leyera texto crudo carácter por carácter cada vez que ejecuta una línea, un bucle de 1,000,000 iteraciones gastaría 99% del tiempo re-leyendo letras e identificando palabras.
2. **Qué es la pieza:** El **Análisis Léxico (*Scanner/Tokenizer*)** y el **Análisis Sintáctico (*Parser*)**, que convierten un flujo de bytes en una secuencia discreta de **Tokens** y luego en un **AST (*Abstract Syntax Tree*)**.
3. **De qué está hecha (Bytes → Code Points → Tokens → AST):**

Tomemos una línea real de Ciencia de Datos:
```js
const mu = 0.5; // media
```

**Desglose exacto en bytes UTF-8 (hexadecimal) y unidades UTF-16:**

| Índice | Carácter | UTF-8 (Hex) | Unicode | Categoría Léxica (ECMA-262) | Token Producido |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `0..4` | `const` | `63 6F 6E 73 74` | `U+0063..U+0074` | `Keyword` (Palabra reservada) | `Token(CONST)` |
| `5` | ` ` | `20` | `U+0020` | `WhiteSpace` (`<SP>`) | *Descartado como separador* |
| `6..7` | `mu` | `6D 75` | `U+006D U+0075` | `IdentifierName` | `Token(IDENT, "mu")` |
| `8` | ` ` | `20` | `U+0020` | `WhiteSpace` | *Descartado* |
| `9` | `=` | `3D` | `U+003D` | `Punctuator` | `Token(ASSIGN)` |
| `10` | ` ` | `20` | `U+0020` | `WhiteSpace` | *Descartado* |
| `11..13` | `0.5` | `30 2E 35` | `U+0030 U+002E U+0035` | `NumericLiteral` | `Token(NUMBER, 0.5)` |
| `14` | `;` | `3B` | `U+003B` | `Punctuator` | `Token(SEMICOLON)` |
| `15` | ` ` | `20` | `U+0020` | `WhiteSpace` | *Descartado* |
| `16..23` | `// media` | `2F 2F 20 6D 65 64 69 61` | `U+002F...` | `SingleLineComment` | *Descartado (equivalente a `WhiteSpace`)* |

**AST resultante (formato ESTree simplificado):**
```json
{
  "type": "VariableDeclaration",
  "kind": "const",
  "declarations": [
    {
      "type": "VariableDeclarator",
      "id": { "type": "Identifier", "name": "mu" },
      "init": { "type": "Literal", "value": 0.5 }
    }
  ]
}
```

### 3.2 Espacios en Blanco, Tabulaciones y Saltos de Línea

* **Problema antiguo:** Lenguajes como Fortran de tarjetas perforadas dependían de columnas físicas exactas (columnas 1-5 etiquetas, columna 6 continuación).
* **Qué es:** Caracteres invisibles que separan tokens adyacentes para evitar ambigüedad (`constx` vs `const x`).
* **Bytes exactos reconocidos por ECMA-262:**
  * **WhiteSpace:**
    * `<TAB>` (`\t`): `U+0009` (`0x09`)
    * `<VT>` (`\v`): `U+000B` (`0x0B`)
    * `<FF>` (`\f`): `U+000C` (`0x0C`)
    * `<SP>` (espacio normal): `U+0020` (`0x20`)
    * `<NBSP>` (espacio duro): `U+00A0` (`0xC2 0xA0` en UTF-8) — **Trampa frecuente al copiar código de páginas web o PDFs; en JS es válido como whitespace, pero en regex/CSV sin normalizar causa bugs silenciosos.**
    * `<ZWNBSP>` / BOM: `U+FEFF` (`0xEF 0xBB 0xBF` en UTF-8)
    * Cualquier carácter Unicode categoría `Zs` (Space_Separator).
  * **LineTerminator (Saltos de línea — SÍ afectan la semántica por ASI y comentarios `//`):**
    * `<LF>` (`\n`): `U+000A` (`0x0A`) — estándar Unix/macOS/Web.
    * `<CR>` (`\r`): `U+000D` (`0x0D`) — en Windows aparece como `<CR><LF>` (`0x0D 0x0A`).
    * `<LS>` (Line Separator): `U+2028` (`0xE2 0x80 0xA8`).
    * `<PS>` (Paragraph Separator): `U+2029` (`0xE2 0x80 0xA9`).
* **Física y Modelo:** El lexer implementa una máquina de estados finitos determinista (DFA) de complejidad $O(N)$ respecto al número de bytes del archivo fuente.
* **Uso en Ciencia de Datos:** Al parsear archivos CSV/NDJSON con `Uint8Array`, distinguir `0x0A` vs `0x0D 0x0A` y detectar el BOM `0xEF 0xBB 0xBF` evita columnas corruptas como `"\uFEFFid"` en lugar de `"id"`.

### 3.3 Comentarios (`//` y `/* */`), Punto y Coma (`;`) y Llaves (`{ }`)

* **Comentarios:**
  * `// ...` (`0x2F 0x2F` hasta el siguiente `LineTerminator`): el lexer ignora todo hasta fin de línea.
  * `/* ... */` (`0x2F 0x2A` ... `0x2A 0x2F`): **¡Ojo!** Si un comentario multilínea contiene un `LineTerminator`, para efectos de ASI **equivale a un salto de línea**, NO a un espacio simple. No son anidables.
* **Punto y coma (`;` — `0x3B`):** Terminador explícito de sentencias (*Statement*). Separa instrucciones secuenciales sin depender de indentación.
* **Llaves (`{` `0x7B`, `}` `0x7D`):** Tienen **doble naturaleza sintáctica** en la gramática JS (ambigüedad clásica):
  1. **BlockStatement:** `{ let x = 1; }` — crea un bloque con nuevo `LexicalEnvironment` para `let`/`const`.
  2. **ObjectLiteral:** `const obj = { a: 1 };` — expresión que crea una instancia en el Heap.
  * *Trampa clásica:* `const f = () => { a: 1 };` devuelve `undefined` porque `{` tras `=>` se parsea como cuerpo de función con etiqueta `a:` y sentencia `1;`, **no** como objeto literal. Solución: envolver en paréntesis `() => ({ a: 1 })`.

### 3.4 Inserción Automática de Punto y Coma (ASI) — Reglas y Trampas Mortales

1. **Problema antiguo:** En C/Java olvidar un `;` detiene la compilación con error sintáctico. Para hacer JS amigable en scripts breves en 1995, Brendan Eich añadió reglas de recuperación en el parser.
2. **Qué es:** Un algoritmo determinista de la gramática ECMA-262 (NO es "poner `;` al final de cada línea") que inserta un punto y coma virtual solo cuando encuentra un token ilegal, llega al final del flujo o topa con una **producción restringida**.
3. **Las 3 Reglas de Oro de ASI:**
   * **Regla 1 (Token ilegal separado por salto de línea):** Si al leer de izquierda a derecha aparece un token que no cabe en la gramática actual, se inserta `;` antes de él **siempre que** haya al menos un `LineTerminator` entre el token previo y el actual (o el token actual sea `}`).
   * **Regla 2 (Fin de entrada):** Al llegar a `EOF` y no poder completar la sentencia.
   * **Regla 3 (Producciones Restringidas — `[no LineTerminator here]`):** La gramática prohíbe un salto de línea justo después de:
     * `return`
     * `throw`
     * `break` (antes de etiqueta)
     * `continue` (antes de etiqueta)
     * `expr` antes de `++` / `--` postfijos
     * parámetros antes de `=>`
     * `async` antes de `function`
     * `yield` antes de expresión

**Ejemplo donde un salto de línea ROMPE un `return`:**
```js
function calcularMedia(arr) {
  return
    arr.reduce((a, b) => a + b, 0) / arr.length;
}
// Lo que el parser genera realmente por Regla 3:
// return;            <-- ¡Retorna undefined inmediatamente!
// arr.reduce(...)    <-- Código muerto (unreachable code)
```

**Ejemplo opuesto donde ASI NO inserta `;` y FUSIONA dos líneas (trampa con `[` y `(`):**
```js
const datos = [10, 20, 30]
[0, 1].forEach(i => console.log(datos[i]))
// El parser ve: [10, 20, 30][0, 1].forEach(...)
// Por operador coma (0, 1) evalúa 1 → [10, 20, 30][1] = 20 → TypeError: 20.forEach is not a function!
```
*Lo mismo ocurre si una línea empieza con `(`, `` ` ``, `/`, `+`, `-` sin `;` previo.* **Regla Senior:** Usa `;` explícitos consistentemente o linting estricto (`semi: "always"`).

### 3.5 Operadores Críticos (`==` vs `===`, `Object.is`, `??`, `?.`) y Coerción Implícita

1. **Problema antiguo:** Comparar texto llegado de un `<input>` HTML (`"42"`) contra un número (`42`) sin parseo previo llevó a diseñar `==` con coerción abstracta en 1995.
2. **Qué son:**
   * **`==` (Abstract Equality Comparison):** Si los tipos difieren, ejecuta conversiones implícitas (`ToNumber`, `ToPrimitive`) antes de comparar. No es transitiva (`"0" == 0` y `0 == ""` son `true`, pero `"0" == ""` es `false`).
   * **`===` (Strict Equality Comparison):** Complejidad $O(1)$ en tipos distintos: si `Type(x) !== Type(y)`, devuelve `false` sin coerción. Excepciones IEEE-754: `NaN === NaN` es `false`, y `+0 === -0` es `true`.
   * **`Object.is(x, y)` (SameValue):** Igual que `===`, pero **corrige las dos anomalías IEEE-754**: `Object.is(NaN, NaN) === true` y `Object.is(+0, -0) === false`.
   * **`??` (Nullish Coalescing):** Solo cae al valor por defecto si el izquierdo es `null` o `undefined`. A diferencia de `||`, **preserva el `0`, `""`, `false` y `NaN`** (vital en Ciencia de Datos donde `temperatura = 0` es un dato válido, no un valor faltante).
   * **`?.` (Optional Chaining):** Cortocircuita a `undefined` si el receptor es `null` o `undefined` (evita `TypeError` al navegar JSON anidados de APIs).

**Tabla de Coerción Implícita (Operaciones Abstractas `ToPrimitive` / `ToNumber` / `ToBoolean`):**

* **Valores *Falsy* (únicos 8 valores que `ToBoolean` convierte a `false`):** `false`, `0`, `-0`, `0n`, `""`, `null`, `undefined`, `NaN` (y en navegadores el objeto legado `document.all`). Todo lo demás (incluidos `[]`, `{}`, `"0"`, `"false"`) es *Truthy*.
* **Trampas clásicas explicadas por la especificación:**
  * `[] + []` → `"" + ""` → `""` (`ToPrimitive([])` llama `toString()` → `""`)
  * `[] + {}` → `"" + "[object Object]"` → `"[object Object]"`
  * `{}` al inicio de línea `+ []` → `{}` se parsea como bloque vacío, `+ []` como `+""` → `0`
  * `Number(null)` → `0`, pero `Number(undefined)` → `NaN`
  * `"5" - 2` → `3` (`-` siempre fuerza `ToNumber`), mientras `"5" + 2` → `"52"` (`+` concatena si algún operando tras `ToPrimitive` es string).

---

## Capítulo 4 — Física Binaria IEEE-754 (Binary64) y Computación Científica

### 4.1 La Metáfora de la Cuchara
1. **El problema antiguo:** Las fracciones decimales infinitas ($1/3$, $\pi$) o fracciones exactas en base 10 ($0.1$) no caben en memoria finita usando punto fijo sin sacrificar o bien rango astronómico ($10^{308}$) o bien resolución microscópica ($10^{-308}$).
2. **Qué es la pieza:** Todos los valores `Number` en JavaScript (excepto enteros optimizados internamente como *Smi* en V8, cuya semántica observable sigue siendo la misma) son números de punto flotante **IEEE 754 de doble precisión (64 bits / Binary64)**.
3. **De qué está hecha (Mapa Exacto de los 64 Bits):**

```text
[ Bit 63 ] [ Bits 62 .. 52 (11 bits) ] [ Bits 51 .. 0 (52 bits) ]
   Signo           Exponente (E)             Mantisa / Fracción (M)
```

4. **Matemática interna:**
   Para números normalizados ($0 < E < 2047$):
   $$V = (-1)^S \times \left(1 + \sum_{i=1}^{52} b_{52-i} \cdot 2^{-i}\right) \times 2^{E - 1023}$$
   * **Por qué `0.1 + 0.2 !== 0.3`:**
     En base 2, $0.1_{10} = 0.00011001100110011\ldots_2$ es **periódico infinito** (exactamente igual que $1/3 = 0.3333\ldots$ en base 10). Al truncarse y redondearse al bit 53 (*round-to-nearest, ties-to-even*):
     * `0.1` en Binary64 vale realmente `0.1000000000000000055511151231257827021181583404541015625`
     * `0.2` vale `0.200000000000000011102230246251565404236316680908203125`
     * Su suma redondeada es `0.3000000000000000444089209850062616169452667236328125` $\neq$ `0.299999999999999988897769753748434595763683319091796875` (`0.3`).
   * **Límites críticos:**
     * `Number.MAX_SAFE_INTEGER` = $2^{53} - 1 = 9,007,199,254,740,991$. Más allá de este entero, la distancia entre representables consecutivos es $\ge 2$ (`9007199254740992 === 9007199254740993` es **`true`**).
     * `Number.EPSILON` = $2^{-52} \approx 2.220446049250313 \times 10^{-16}$ (diferencia entre `1` y el siguiente flotante representable).

5. **Impacto en Ingeniería en Ciencia de Datos y Soluciones:**
   * **Pérdida de IDs:** IDs de 64 bits de SQL/Snowflake/Twitter se corrompen al pasar por `JSON.parse` a `Number`. **Solución:** serializarlos como `string` o usar `BigInt`.
   * **Cancelación Catastrófica en Varianza:** La fórmula ingenua $\text{Var}(X) = \frac{1}{n}\sum x_i^2 - \bar{x}^2$ puede producir **varianzas negativas** cuando la media es grande ($10^9$) y la dispersión pequeña ($0.01$). **Solución:** Usar el **Algoritmo en una pasada de Welford** y la **Suma Compensada de Kahan** (implementados en [src/core/math-stats.js](../src/core/math-stats.js)).
   * **Comparación científica:** Usar tolerancia relativa y absoluta (`Math.abs(a - b) <= eps * Math.max(1, Math.abs(a), Math.abs(b))`).

---

## Capítulo 5 — Arquitectura Interna del Motor V8 y el Runtime del Navegador

### 5.1 Pipeline de Compilación JIT en V8 (Ignition → TurboFan)

1. **El problema antiguo:** Un intérprete puro traduce cada instrucción cada vez que pasa por un bucle (lento: ~10–100x más lento que C). Un compilador Ahead-Of-Time puro tarda segundos antes de arrancar una web.
2. **Qué es:** Un **compilador JIT (*Just-In-Time*) multinivel adaptativo** que arranca rápido interpretando y optimiza en caliente lo que se ejecuta miles de veces.
3. **De qué está hecho (Etapas de V8):**
   * **Scanner + Parser (Lazy/Eager):** Genera el AST (posponiendo funciones no invocadas mediante *pre-parsing*).
   * **Ignition:** Compila el AST a **Bytecode** compacto de máquina virtual basada en registros (arranque instantáneo, baja RAM).
   * **Sparkplug:** Compilador no optimizante ultrarrápido de bytecode a código máquina directo.
   * **Maglev:** Compilador JIT intermedio basado en SSA para rendimiento equilibrado.
   * **TurboFan:** Compilador optimizador especulativo de alto nivel. Usa perfilamiento (*Feedback Vector*) para asumir tipos estables.
4. **Física interna — Hidden Classes (*Maps/Shapes*) e Inline Caching (IC):**
   * Como JS es dinámico, los objetos no tienen una tabla de offsets fija en compilación como en C++. V8 asigna en runtime una **Hidden Class (`Map`)** a cada objeto según el orden en que se añaden sus propiedades.
   * Si creas `{ x: 1, y: 2 }` y `{ x: 3, y: 4 }`, comparten la misma `Shape`; acceder a `p.x` se compila a una sola instrucción de lectura en offset fijo (**IC Monomórfico**, ~1 ciclo).
   * Si mezclas órdenes `{ y: 2, x: 1 }` o agregas propiedades dinámicamente (`delete obj.x`), el IC pasa a **Polimórfico** o **Megamórfico**, y si cambias el tipo esperado (`x` pasa de `number` a `string`), TurboFan dispara un **Bailout (Deoptimización)** regresando a Ignition.
5. **Uso en Ciencia de Datos:** Al construir millones de filas o registros en un DataFrame o simulación, inicializa siempre todas las propiedades en el mismo orden en un constructor/clase (o mejor aún, usa columnas homogéneas en `Float64Array` para evitar objetos en el Heap).

### 5.2 Call Stack, Memory Heap, Web APIs y Event Loop

```text
+-----------------------------------------------------------------------+
|                       MOTOR V8 (Hilo Principal)                       |
|  +-----------------------+       +---------------------------------+  |
|  |      CALL STACK       |       |           MEMORY HEAP           |  |
|  | [frame: calcularROC ] |       |  New Space (Scavenger, 1-16MB)  |  |
|  | [frame: normalizar  ] |       |  Old Space (Mark-Sweep-Compact) |  |
|  | [frame: main()      ] |       |  Large Object Space (Buffers)   |  |
|  +-----------+-----------+       +---------------------------------+  |
+--------------|--------------------------------------------------------+
               | delega I/O / Timers / DOM
               v
+-----------------------------------------------------------------------+
|                 WEB APIs / RUNTIME (Blink / libuv)                    |
|   fetch(), setTimeout(), DOM Events, WebCrypto, WebWorkers, Canvas    |
+--------------+-------------------------------+------------------------+
               | resuelve Promise              | dispara evento/timer
               v                               v
+-----------------------------+   +-------------------------------------+
|      MICROTASK QUEUE        |   |         MACROTASK QUEUE             |
| (Promise.then, await,       |   | (setTimeout, MessageChannel,        |
|  queueMicrotask, MutationO) |   |  click/input events, I/O callbacks) |
+--------------+--------------+   +------------------+------------------+
               |                                     |
               +-------------> EVENT LOOP <----------+
```

**Algoritmo Exacto de Cada Tick del Event Loop (Especificación HTML WHATWG):**
1. Toma **UNA** macrotarea más antigua de la *Macrotask Queue* y la ejecuta hasta vaciar el *Call Stack*.
2. **Drena TODA la *Microtask Queue*** (FIFO): si una microtarea encola otra microtarea, **todas** se ejecutan antes de pasar al siguiente paso (¡un bucle infinito de `Promise.resolve().then(...)` congela la UI por inanición!).
3. Si han pasado ~16.6 ms (en pantallas de 60 Hz) y el navegador decide repintar:
   * Ejecuta callbacks de `requestAnimationFrame` (`rAF`).
   * Ejecuta Recalculate Style → Layout → Paint → Composite (GPU).
4. Si sobra tiempo en el frame, ejecuta callbacks de `requestIdleCallback`.
5. Regresa al paso 1.

### 5.3 Garbage Collector (Orinoco) y Fugas de Memoria en Ciencia de Datos

* **Hipótesis Generacional:** La mayoría de los objetos mueren jóvenes (vectores temporales, eventos, iteradores).
* **New Space (Young Generation):** Dividido en *From-Space* y *To-Space* (algoritmo de Cheney *Scavenger*). Copia solo los objetos vivos de *From* a *To* en $O(\text{vivos})$, liberando los muertos de golpe en <1 ms.
* **Old Space:** Objetos que sobreviven 2 recolecciones pasan aquí. Usa **Mark-Sweep-Compact** concurrente/incremental con **marcado tricolor** (Blanco = no visitado, Gris = en cola por explorar hijos, Negro = visitado completo) y *write barriers*.
* **4 Fugas Típicas en Dashboards de Ciencia de Datos:**
  1. Buffers/Arrays históricos sin acotar en streams IoT/MLOps (solución: **Ring Buffer de tamaño fijo** en `Float64Array`, implementado en App 08).
  2. Listeners de `window`/`document` o `setInterval` no limpiados al desmontar una vista SPA.
  3. Closures que capturan accidentalmente un DataFrame entero de 50 MB solo para leer `df.length`.
  4. Caches infinitas en `Map` en lugar de usar `WeakMap` o políticas LRU.
