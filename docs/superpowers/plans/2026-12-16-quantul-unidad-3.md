# Quantul · Plan 2 de 6, Unidad 3

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Publicar las cinco lecciones de la Unidad 3 (3.1 a 3.5) con sus figuras interactivas propias (medición en cualquier base, compuertas como rotaciones animadas, teleportación con tres esferas, BB84 con espía y circuito junto a su código Qiskit) y la plantilla de lección con figura fija al lado en escritorio.

**Architecture:** La física nueva va en módulos puros de `src/quantum/` (rotaciones de Bloch, protocolos) probados con Vitest y, donde aplica, contra Qiskit. Cada figura nueva vive en `src/components/viz/<nombre>/` y se registra en `lessonComponents`. La plantilla agrega `<Seccion>`, que en escritorio pone la figura en una columna fija a la derecha mediante CSS grid, sin tocar el MDX ya escrito.

**Tech Stack:** el de Plan 1 (Next.js 16.5 export estático, React 19, TypeScript estricto, Tailwind 4, next-mdx-remote, three + R3F + drei, Motion, Zustand, d3-scale, Vitest, Playwright, Qiskit 2.6.3 en `.venv` para referencias).

**Spec:** `docs/superpowers/specs/2026-12-10-quantul-design.md` (exportado del Claude Doc https://claude.ai/artifact/EJMNtSgJThC77kL4ARger5). Fase 2 de «Fases de implementación».

## Global Constraints

- Todo lo de Plan 1 sigue vigente: nombre **Quantul**, todo en español, sitio 100 % estático, orden de qubits de Qiskit, tolerancia **1e-10** contra Qiskit, tema oscuro por defecto, alternativa 2D sin WebGL, `prefers-reduced-motion` respetado y animaciones pausables, controles con teclado y etiqueta accesible, figuras 3D con descripción textual, escena 3D montada al entrar en pantalla.
- Plantilla de cada sección: idea en una frase, figura principal interactiva, ecuación guiada, reto «Pruébalo tú», puente de una línea hacia la siguiente sección.
- En escritorio el texto va en una columna y la figura queda fija a un lado mientras se lee. En celular la figura se apila arriba del texto.
- Cada término de una ecuación guiada se resalta en la figura al pasar el cursor o tocarlo.
- Cada lección de la Unidad 3 reutiliza el simulador; ninguna lección llama al simulador directamente, solo a través de componentes.
- El contenido se contrasta con Nielsen y Chuang. Daniel lo revisa al final, antes del merge a `main` (que despliega en Vercel).
- Sin `Co-Authored-By` ni mención a Claude en ningún commit.
- Notación de compuertas igual a Qiskit: `RX(θ) = exp(−iθX/2)`, `P(φ) = diag(1, e^{iφ})`, `U(θ,φ,λ)` de Qiskit.

## Secciones de las lecciones (propuestas por Claude, aprobadas al revisar este plan)

| Lección | slug | Secciones (`##` del MDX) | Figura principal |
|---|---|---|---|
| 3.1 Qubits y mediciones | `qubits-y-mediciones` | El bit y el qubit · La esfera de Bloch · Medir: la regla de Born · Medir en otras bases · Varios qubits | `<MedicionEnBase>` |
| 3.2 Compuertas cuánticas | `compuertas` | Compuertas como rotaciones · Pauli X, Y y Z · Hadamard · Fases S, T y P · Rotaciones RX, RY, RZ y U · Compuertas de dos qubits · Universalidad | `<RotacionCompuerta>` |
| 3.3 Circuitos cuánticos | `circuitos` | Cómo se lee un circuito · Superposición y producto tensorial · Entrelazamiento y estados de Bell · El estado GHZ · Medición parcial · No clonación | `<Circuito>` (Bell, GHZ) |
| 3.4 Protocolos | `protocolos` | Teleportación · Codificación superdensa · Distribución de claves BB84 | `<Teleportacion>`, `<BB84>` |
| 3.5 Programación cuántica | `programacion` | Del circuito al código · QuantumCircuit, Statevector y Sampler · Simulador y hardware real · Practica | `<CircuitoConCodigo>` |

## Review Focus

1. **Compuerta cuya rotación es nula o cuyo estado está sobre el eje** (I, Z sobre |0⟩, RZ(0), RX(2π)). La animación no produce NaN, no salta y el vector queda donde debe. Lo cubre la Task 2 y la Task 4.
2. **Clics rápidos en compuertas mientras una animación sigue en curso.** El estado final es la composición de todas las compuertas pulsadas, en orden, sin perder ninguna. Lo cubre la Task 4.
3. **BB84 sin bits en común** (n = 0, o ninguna base coincide). La tasa de error se muestra como «sin bits en común», nunca `NaN %`. Lo cubre la Task 5.
4. **Probabilidad de medición con redondeo fuera de [0, 1]** (estado exactamente alineado o anti-alineado con el eje). Se acota a [0, 1] y el histograma nunca recibe una probabilidad negativa. Lo cubre la Task 2.
5. **Lección en escritorio con figura más alta que la ventana, o al cambiar de ancho entre celular y escritorio.** La figura fija no se recorta ni tapa el texto, y en celular queda apilada arriba. Lo cubre la Task 1.

---

## Estructura de archivos

```
src/quantum/bloch-ops.ts                     rotaciones y medición sobre vectores de Bloch (puro)
src/quantum/protocols/teleport.ts            teleportación paso a paso (puro)
src/quantum/protocols/bb84.ts                BB84 con espía opcional (puro)
src/components/lesson/Seccion.tsx            sección con figura fija en escritorio
src/components/lesson/Puente.tsx             línea de puente hacia la siguiente sección
src/components/lesson/Resalta.tsx            término en línea que resalta algo en la figura
src/components/lesson/NavLecciones.tsx       lección anterior / siguiente
src/components/viz/medicion/MedicionEnBase.tsx
src/components/viz/rotacion/RotacionCompuerta.tsx
src/components/viz/rotacion/useRotationQueue.ts
src/components/viz/teleport/Teleportacion.tsx
src/components/viz/bb84/BB84.tsx
src/components/circuit/CircuitoConCodigo.tsx
content/unidad-3/{qubits-y-mediciones,compuertas,circuitos,protocolos,programacion}.mdx
tests/quantum/{bloch-ops,teleport,bb84}.test.ts
tests/viz/{medicion,rotacion,teleport,bb84,codigo}.test.tsx
tests/lesson/plantilla.test.tsx
tests/e2e/unidad-3.spec.ts
tests/reference/circuits.json, expected.json  (+ circuitos de la Unidad 3)
```

Modificados: `src/components/lesson/index.ts`, `src/components/viz/bloch/BlochSphere.tsx` y `BlochFallback.tsx` (eje opcional), `src/content/lessons.ts` (vecinas), `src/app/unidad/[n]/[leccion]/page.tsx`, `src/app/globals.css`, `README.md`.

---

### Task 1: Plantilla de lección v2

**Files:**
- Create: `src/components/lesson/{Seccion,Puente,Resalta,NavLecciones}.tsx`, `tests/lesson/plantilla.test.tsx`, `tests/e2e/unidad-3.spec.ts`
- Modify: `src/components/lesson/index.ts`, `src/content/lessons.ts`, `src/app/unidad/[n]/[leccion]/page.tsx`, `src/app/globals.css`, `tests/content/lessons.test.ts`

**Interfaces:**
- Consumes: `getAllLessons(): LessonMeta[]`, evento `quantul:resalta` (detail: `string | null`) que ya escuchan las figuras.
- Produces:
  - `<Seccion titulo: string; figura?: ReactNode; children>`: renderiza `<section className="seccion">` con un `<h2>` (id = slug del título), la figura en `<div className="seccion-figura">` y los hijos en `<div className="seccion-texto">`. En MDX: `<Seccion titulo="…" figura={<EsferaBloch />}>…</Seccion>`. (No se detecta la figura entre los hijos: en un componente de servidor el tipo de un componente de cliente es una referencia opaca.)
  - `<Puente>{texto}</Puente>`: `<p className="puente">`.
  - `<Resalta id: string>{texto}</Resalta>`: `<button type="button" className="resalta">` que emite `quantul:resalta` con `id` en `mouseenter`, `focus` y `click`, y `null` en `mouseleave` y `blur`.
  - `getAdjacentLessons(unit: number, slug: string): { prev: LessonMeta | null; next: LessonMeta | null }` en `lessons.ts`, por orden del temario sobre todas las unidades publicadas.
  - `<NavLecciones prev next>`: enlaces «Lección anterior: 3.1 Qubits y mediciones» y «Lección siguiente: …», dentro de `<nav aria-label="Navegación entre lecciones">`.
  - `tests/e2e/unidad-3.spec.ts` exporta el helper `revisarLeccion(page, ruta)` y recorre la lista `LECCIONES_U3` (ruta de cada lección) que las Tasks 9–13 van llenando.

- [ ] **Step 1: Write the failing tests** en `tests/lesson/plantilla.test.tsx` y `tests/content/lessons.test.ts`:
  - `Seccion` con `figura={<EsferaBloch />}` y dos párrafos: la esfera queda dentro de `.seccion-figura`, los párrafos dentro de `.seccion-texto`, y hay un `heading` de nivel 2 con el título.
  - `Seccion` sin figura: no renderiza `.seccion-figura` y la sección lleva la clase `seccion--sin-figura`.
  - `Resalta id="theta"`: al hacer hover se recibe un evento con `detail === "theta"`; al salir, `detail === null`; con teclado (focus) también emite `"theta"`.
  - `getAdjacentLessons(3, "qubits-y-mediciones")` con solo la lección 3.1 publicada → `{ prev: null, next: null }`.
- [ ] **Step 2: Run** `npx vitest run tests/lesson/plantilla.test.tsx tests/content/lessons.test.ts`. Expected: FAIL (módulos inexistentes).
- [ ] **Step 3: Implement** los cuatro componentes, `getAdjacentLessons` y el CSS. La rejilla:

```css
@media (min-width: 1024px) {
  .seccion:not(.seccion--sin-figura) {
    display: grid;
    grid-template-columns: minmax(0, 38rem) minmax(0, 1fr);
    column-gap: 3rem;
  }
  .seccion-figura { grid-column: 2; grid-row: 1 / span 2; position: sticky; top: 5rem; align-self: start; max-height: calc(100vh - 6rem); overflow: auto; }
  .seccion-texto { grid-column: 1; grid-row: 1 / span 2; }
}
```

  En celular `.seccion-figura` va primero en el flujo (arriba del texto). La página de lección pasa a `max-w-7xl` y renderiza `<NavLecciones>` al final. Registra `Seccion`, `Puente`, `Resalta` en `lessonComponents`.
- [ ] **Step 4: Reescribe `content/unidad-3/qubits-y-mediciones.mdx`** envolviendo su contenido actual en `<Seccion titulo="La esfera de Bloch">` (el contenido completo llega en la Task 9).
- [ ] **Step 5: Write the e2e** `tests/e2e/unidad-3.spec.ts`: mueve aquí `revisarLeccion` (generalizado a una ruta) y agrega para cada ruta de `LECCIONES_U3`: (a) sin errores de consola, `scrollY` 0, canvas o «Vista lateral (x-z)» visible, KaTeX visible; (b) a 1280×800 la `.seccion-figura` de la primera sección tiene `position: sticky` y su `getBoundingClientRect().left` es mayor que el `right` de `.seccion-texto`; (c) a 375×812 la figura está encima del texto (`figura.bottom <= texto.top + 1`). `tests/e2e/lesson.spec.ts` conserva solo las pruebas de WebGL ausente / contexto perdido usando el helper.
- [ ] **Step 6: Run** `npx vitest run` y `npm run build && npm run e2e`. Expected: todo PASS.
- [ ] **Step 7: Commit** `feat: plantilla con figura fija en escritorio, puente, resaltado en línea y navegación entre lecciones`.

### Task 2: Rotaciones y medición sobre la esfera de Bloch

**Files:**
- Create: `src/quantum/bloch-ops.ts`, `tests/quantum/bloch-ops.test.ts`

**Interfaces:**
- Consumes: `gateMatrix(gate, params)` de `gates.ts`, `blochVector(state, q)` de `density.ts`, `createState`, `applyOperation`.
- Produces:
  - `type Vec3 = [number, number, number]` (reexporta el de `geometry.ts`; muévelo a `bloch-ops.ts` y haz que `geometry.ts` lo reexporte, el simulador no importa de componentes).
  - `gateRotation(m: Matrix2): { axis: Vec3; angle: number }`: eje unitario y ángulo en [0, π] de la rotación SO(3) que la matriz 2×2 unitaria induce en la esfera, ignorando la fase global. Si el ángulo es < 1e-12 devuelve `{ axis: [0, 0, 1], angle: 0 }`.
  - `rotateBloch(v: Vec3, axis: Vec3, angle: number): Vec3` (fórmula de Rodrigues).
  - `probabilityAlong(v: Vec3, axis: Vec3): number` = (1 + v·n̂)/2 acotada a [0, 1]; probabilidad de obtener «+» al medir en la base cuyo estado «+» apunta a `axis`.
  - `sampleAlong(v: Vec3, axis: Vec3, shots: number, seed: number): { mas: number; menos: number }` usando `createRng`.

Algoritmo de `gateRotation` (no lo determinan las pruebas): quita la fase global con `m / sqrt(det m)`, de modo que `m = cos(a/2) I − i sin(a/2)(n·σ)`; entonces `cos(a/2) = Re(m00 + m11)/2`, `n_x sin(a/2) = −Im(m01 + m10)/2`, `n_y sin(a/2) = Re(m10 − m01)/2`, `n_z sin(a/2) = −Im(m00 − m11)/2`. Si `cos(a/2) < 0`, cambia de signo todo (misma rotación) para que el ángulo quede en [0, π].

- [ ] **Step 1: Write the failing tests:**
  - Para cada compuerta de un qubit (`I X Y Z H S Sdg T Tdg`, `RX/RY/RZ(0.7)`, `RX(2π)`, `P(1.1)`, `U(0.3, 1.2, −0.4)`) y cada estado inicial de una lista de seis (|0⟩, |1⟩, |+⟩, |+i⟩, RY(0.9)RZ(2.1)|0⟩, RX(2.5)|0⟩): `rotateBloch(blochVector(ψ), …gateRotation(gateMatrix(g)))` ≈ `blochVector(Uψ)` con `toBeCloseTo(…, 10)` por componente.
  - `gateRotation(gateMatrix("H"))` → eje (1/√2, 0, 1/√2), ángulo π. `gateRotation(gateMatrix("S"))` → eje (0, 0, 1), ángulo π/2. `gateRotation(I)` y `gateRotation(RX(2π))` → ángulo 0, eje (0, 0, 1), sin NaN.
  - `rotateBloch([0, 0, 1], [0, 0, 1], 1.3)` = [0, 0, 1] exactamente (vector sobre el eje).
  - `probabilityAlong([0, 0, 1], [0, 0, 1])` = 1, `probabilityAlong([0, 0, 1], [0, 0, −1])` = 0, `probabilityAlong([1, 0, 0], [0, 0, 1])` = 0.5, y con `v = [0, 0, 1 + 1e-15]` el resultado sigue en [0, 1].
  - `sampleAlong([1, 0, 0], [0, 0, 1], 4000, 7)`: `mas + menos = 4000`, `|mas/4000 − 0.5| < 0.03`, y dos llamadas con la misma semilla dan lo mismo.
- [ ] **Step 2: Run** `npx vitest run tests/quantum/bloch-ops.test.ts`. Expected: FAIL (módulo inexistente).
- [ ] **Step 3: Implement** `bloch-ops.ts` y mueve `Vec3`.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS, suite completa verde.
- [ ] **Step 5: Commit** `feat(quantum): rotaciones de compuertas y medición en cualquier eje sobre la esfera de Bloch`.

### Task 3: Figura «Medir en cualquier base» (3.1)

**Files:**
- Create: `src/components/viz/medicion/MedicionEnBase.tsx`, `tests/viz/medicion.test.tsx`
- Modify: `BlochSphere.tsx`, `BlochFallback.tsx` (prop `axis`), `src/components/lesson/index.ts`

**Interfaces:**
- Consumes: `probabilityAlong`, `sampleAlong`, `blochFromAngles`, `Figura3D`, `BlochSphere`, `BlochFallback`.
- Produces:
  - `BlochSphere` y `BlochFallback` aceptan `axis?: { v: Vec3; label: string }`: dibuja el eje de medición como segmento de −v a v en `CLASSICAL_COLOR`, con la etiqueta en el extremo +.
  - `<MedicionEnBase theta? phi? />` (MDX, va en `figura` de una `<Seccion>`): esfera arrastrable con el estado; grupo de radio «Base de medición» con opciones «Z (|0⟩, |1⟩)», «X (|+⟩, |−⟩)», «Y (|+i⟩, |−i⟩)»; texto «Probabilidad de |0⟩: 75 %» (con el nombre del estado + de la base elegida); botón «Medir 100 veces» que muestra dos barras con `aria-label="|0⟩ salió 74 veces"`. Cada pulsación usa semilla = número de pulsación, para que sea reproducible. Escucha `quantul:resalta` con `"eje"` para engrosar el eje.

- [ ] **Step 1: Write the failing test** (`@testing-library/react`, sin WebGL así que monta la alternativa 2D): con `theta={Math.PI/3}` y base Z aparece «Probabilidad de |0⟩: 75 %»; al elegir la base X aparece «Probabilidad de |+⟩: » seguido del valor de `probabilityAlong(blochFromAngles(π/3, φ), [1,0,0])` redondeado; tras «Medir 100 veces» las dos barras suman 100; los controles se alcanzan con Tab y el grupo de radio tiene nombre accesible.
- [ ] **Step 2: Run** `npx vitest run tests/viz/medicion.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** el eje en `BlochSphere`/`BlochFallback` y el componente; regístralo en `lessonComponents`.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(viz): medición en cualquier base con eje sobre la esfera`.

### Task 4: Figura «Compuertas como rotaciones» (3.2)

**Files:**
- Create: `src/components/viz/rotacion/{RotacionCompuerta.tsx,useRotationQueue.ts}`, `tests/viz/rotacion.test.tsx`
- Modify: `src/components/lesson/index.ts`

**Interfaces:**
- Consumes: `gateRotation`, `rotateBloch`, `gateMatrix`, `BlochSphere` (con `axis`), `usePrefersReducedMotion`.
- Produces:
  - `useRotationQueue(initial: Vec3, opts: { durationMs: number; reduce: boolean }): { shown: Vec3; target: Vec3; current: { axis: Vec3; angle: number } | null; push(axis: Vec3, angle: number): void; reset(v: Vec3): void }`. `target` es siempre la composición exacta de todas las rotaciones pulsadas. `shown` interpola con `rotateBloch(inicio, axis, angle·t)` usando `requestAnimationFrame`; con `reduce` o `angle === 0` salta directo. Si llega un `push` durante una animación, la animación en curso termina al instante (`shown` = su destino) y empieza la nueva.
  - `<RotacionCompuerta theta? phi? compuertas? />` (MDX, va en `figura` de una `<Seccion>`): botones «Aplicar X», «Aplicar Y», «Aplicar Z», «Aplicar H», «Aplicar S», «Aplicar T» y, si `compuertas` incluye rotaciones, un selector RX/RY/RZ con campo «Ángulo θ» y botón «Aplicar rotación»; botón «Volver al estado inicial»; lista ordenada «Compuertas aplicadas»; texto vivo (`aria-live`) «H: giro de 180° alrededor del eje (x + z)/√2». Muestra el eje de la rotación en curso con `axis`. `compuertas` es `string[]`, por defecto todas.

- [ ] **Step 1: Write the failing tests** (hook con `renderHook` y timers falsos de Vitest + `requestAnimationFrame` falso):
  - Con `reduce: true`, `push` de H sobre [0,0,1] deja `shown` = [1,0,0] de inmediato.
  - Con animación de 400 ms, a los 200 ms `shown` está a mitad de giro (para H sobre |0⟩: ángulo de 90° alrededor del eje de H, comparado con `rotateBloch`), y a los 400 ms `shown` = `target`.
  - Tres `push` seguidos sin avanzar el reloj (X, H, S): `target` = composición exacta, y tras 1 200 ms `shown` = `target`.
  - `push` con ángulo 0 (compuerta I o RZ(0) sobre |0⟩): ningún valor de `shown` es NaN y queda igual.
  - Componente: pulsar «Aplicar X» con estado |0⟩ y movimiento reducido emulado deja la descripción del estado en «θ = 1π» y la lista «Compuertas aplicadas» con un elemento «X».
- [ ] **Step 2: Run** `npx vitest run tests/viz/rotacion.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** el hook y el componente; regístralo.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(viz): compuertas como rotaciones animadas sobre la esfera`.

### Task 5: Protocolos en el simulador: teleportación y BB84

**Files:**
- Create: `src/quantum/protocols/{teleport,bb84}.ts`, `tests/quantum/{teleport,bb84}.test.ts`
- Modify: `tests/reference/circuits.json`, `tests/reference/expected.json`

**Interfaces:**
- Consumes: `createState`, `applyOperation`, `measureQubit`, `createRng`, `blochVector`, `cloneState`.
- Produces:
  - `type TeleportStep = { titulo: string; descripcion: string; state: StateVector; blochs: [Vec3, Vec3, Vec3]; medidas: { m0: 0 | 1; m1: 0 | 1 } | null }`.
  - `teleportSteps(theta: number, phi: number, medidas?: { m0: 0 | 1; m1: 0 | 1 }, seed?: number): TeleportStep[]`. Qubits: q0 = estado de Alicia |ψ⟩ = RZ/RY a partir de θ, φ (prepáralo con `U(θ, φ, 0)`), q1 = mitad de Alicia, q2 = Bob. Seis pasos con estos títulos exactos: «Estado inicial», «Par entrelazado entre Alicia y Bob» (H q1, CNOT q1→q2), «Alicia enreda su qubit con su mitad» (CNOT q0→q1), «Hadamard en el qubit de Alicia» (H q0), «Alicia mide y llama a Bob» (mide q0 y q1), «Bob corrige» (X en q2 si m1 = 1, luego Z en q2 si m0 = 1). Si se dan `medidas`, el colapso es a ese resultado (proyecta y renormaliza; los cuatro resultados tienen probabilidad 1/4, así que nunca proyecta sobre norma cero); si no, se mide con `createRng(seed ?? 1)`.
  - `type BB84Ronda = { bitAlicia: 0 | 1; baseAlicia: "+" | "×"; baseEva: "+" | "×" | null; baseBob: "+" | "×"; bitBob: 0 | 1; coincide: boolean }`.
  - `runBB84(opts: { rondas: number; eva: boolean; seed: number }): { rondas: BB84Ronda[]; clave: number; errores: number; tasaError: number | null }`. Cada qubit se simula con un `StateVector` de 1 qubit: preparar (X si bit 1, H si base ×), Eva mide en su base aleatoria y reenvía, Bob mide en su base (H antes de medir si base ×). `clave` = rondas con `coincide`; `tasaError` = errores/clave, o `null` si `clave === 0`.

- [ ] **Step 1: Write the failing tests:**
  - Para seis pares (θ, φ) incluidos los polos (0, 0) y (π, 0), y para los cuatro valores de `medidas`: el `blochs[2]` del último paso ≈ el `blochs[0]` del primero (1e-10), y el último estado tiene norma 1 ± 1e-12.
  - `teleportSteps(...).map(s => s.titulo)` es exactamente la lista de seis títulos.
  - En el paso «Par entrelazado entre Alicia y Bob», los vectores de Bloch de q1 y q2 tienen longitud < 1e-10 (entrelazados al máximo).
  - Mismo `seed` sin `medidas` → mismos resultados.
  - `runBB84({ rondas: 2000, eva: false, seed: 3 })`: `errores === 0`, `|clave/2000 − 0.5| < 0.04`.
  - `runBB84({ rondas: 4000, eva: true, seed: 3 })`: `|tasaError − 0.25| < 0.03`.
  - `runBB84({ rondas: 0, eva: true, seed: 1 }).tasaError === null`.
  - Misma semilla → mismo resultado completo (`toEqual`).
- [ ] **Step 2: Run** `npx vitest run tests/quantum/teleport.test.ts tests/quantum/bb84.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement** ambos módulos. Para el colapso forzado agrega a `measure.ts` `collapseQubit(s: StateVector, q: number, result: 0 | 1): number` (proyecta, renormaliza y devuelve la probabilidad que tenía ese resultado) y haz que `measureQubit` la use.
- [ ] **Step 4: Agrega a `tests/reference/circuits.json`** los circuitos de la Unidad 3 que las lecciones muestran: los cuatro estados de Bell (Φ+, Φ−, Ψ+, Ψ−), GHZ de 3 y de 4 qubits, los cuatro mensajes de codificación superdensa (00, 01, 10, 11, con decodificación), teleportación con medición diferida (correcciones como CNOT q1→q2 y CZ q0→q2) para tres estados `U(θ, φ, 0)` distintos, y SWAP construido con tres CNOT. Regenera con `.venv\Scripts\python tests\reference\generate.py`.
- [ ] **Step 5: Run** `npx vitest run`. Expected: PASS, incluyendo `reference.test.ts` con los nuevos circuitos (1e-10) y la comprobación de que el qubit 2 de cada teleportación diferida tiene el vector de Bloch del estado inicial.
- [ ] **Step 6: Commit** `feat(quantum): teleportación paso a paso, BB84 con espía y referencias de la Unidad 3`.

### Task 6: Figura «Teleportación» (3.4)

**Files:**
- Create: `src/components/viz/teleport/Teleportacion.tsx`, `tests/viz/teleport.test.tsx`
- Modify: `src/components/lesson/index.ts`

**Interfaces:**
- Consumes: `teleportSteps`, `TeleportStep`, `Figura3D`, `BlochSphere`, `BlochFallback`, `formatKet`.
- Produces: `<Teleportacion theta? phi? />` (MDX, va en `figura` de una `<Seccion>`): tres esferas etiquetadas «Qubit de Alicia (q0)», «Mitad de Alicia (q1)», «Qubit de Bob (q2)» (cada una en `Figura3D compacta`, alternativa 2D sin WebGL); título y descripción del paso; ket completo con `formatKet`; botones «Paso anterior» / «Siguiente paso» y «Paso N de 6»; selector «Resultado de la medición» con «Al azar» y los cuatro pares «m0 = 0, m1 = 0», …; botón «Nuevo estado al azar» que cambia θ, φ. En el paso «Alicia mide y llama a Bob» se muestra «Alicia envía: m0 = 1, m1 = 0». El paso «Bob corrige» dice qué compuertas aplicó Bob. Emite/escucha `quantul:resalta` con `"q0" | "q1" | "q2"`.

- [ ] **Step 1: Write the failing test:** avanzar con «Siguiente paso» hasta el 6 con medidas fijas m0 = 1, m1 = 1: aparece «Bob aplica X y luego Z»; con m0 = 0, m1 = 0: «Bob no necesita corregir nada»; las descripciones textuales de las esferas de q0 en el paso 1 y de q2 en el paso 6 dan los mismos θ y φ; «Paso anterior» está deshabilitado en el paso 1.
- [ ] **Step 2: Run** `npx vitest run tests/viz/teleport.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** y regístralo.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(viz): teleportación paso a paso con tres esferas`.

### Task 7: Figura «BB84 con espía» (3.4)

**Files:**
- Create: `src/components/viz/bb84/BB84.tsx`, `tests/viz/bb84.test.tsx`
- Modify: `src/components/lesson/index.ts`

**Interfaces:**
- Consumes: `runBB84`, `BB84Ronda`, `CLASSICAL_COLOR`, `BASIS_COLORS`.
- Produces: `<BB84 />` (MDX, 2D en HTML, va en `figura`): interruptor «Activar a Eva» (`role="switch"`); tabla de 16 rondas con columnas «Bit de Alicia», «Base de Alicia», «Base de Eva» (solo con Eva), «Base de Bob», «Bit de Bob», «¿Se queda?», con las filas descartadas atenuadas y las de error marcadas con texto «error», no solo color; botón «Otra ronda» (nueva semilla); resumen sobre 1 000 rondas con la misma semilla: «Bits en la clave: 497 · Tasa de error: 24,8 %», con coma decimal, o «Tasa de error: sin bits en común» si `tasaError === null`.

- [ ] **Step 1: Write the failing test:** sin Eva el resumen dice «Tasa de error: 0,0 %»; al activar a Eva aparece la columna «Base de Eva» y la tasa está entre 20 % y 30 %; «Otra ronda» cambia las filas; la tabla tiene `caption` y encabezados `th scope="col"`.
- [ ] **Step 2: Run** `npx vitest run tests/viz/bb84.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** y regístralo. Formatea porcentajes con `Intl.NumberFormat("es-MX", { style: "percent", minimumFractionDigits: 1, maximumFractionDigits: 1 })`.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(viz): BB84 con espía y tasa de error`.

### Task 8: Circuito junto a su código Qiskit (3.5)

**Files:**
- Create: `src/components/circuit/CircuitoConCodigo.tsx`, `tests/viz/codigo.test.tsx`
- Modify: `src/components/lesson/index.ts`

**Interfaces:**
- Consumes: `createCircuitStore`, `CircuitEditor` (con `vistas`), `toQiskit`, `decodeCircuit`, `useStore`.
- Produces: `<CircuitoConCodigo inicial: string />` (MDX, va en `figura` de una `<Seccion>`): el editor sin vistas de estado arriba y, debajo, `<figure>` con `<figcaption>Código Qiskit equivalente</figcaption>` y un `<pre><code>` con `toQiskit(circuit)` que se actualiza al editar; botón «Copiar código» que usa `navigator.clipboard.writeText` y muestra «Código copiado» o, si falla, «No se pudo copiar; selecciona el texto a mano».

- [ ] **Step 1: Write the failing test:** con el circuito de Bell, el `code` contiene `qc.h(0)` y `qc.cx(0, 1)`; al colocar una X en q1 por teclado aparece `qc.x(1)`; «Copiar código» con `clipboard.writeText` simulado recibe el mismo texto del `code`, y con `writeText` que rechaza aparece el aviso de error.
- [ ] **Step 2: Run** `npx vitest run tests/viz/codigo.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** y regístralo.
- [ ] **Step 4: Run** `npx vitest run`. Expected: PASS.
- [ ] **Step 5: Commit** `feat(circuit): circuito con su código Qiskit en vivo`.

### Tasks 9 a 13: Contenido de las lecciones

Las cinco tareas tienen la misma forma; cada una produce un MDX en `content/unidad-3/<slug>.mdx` con frontmatter `title`, `order` y `summary`, una `<Seccion>` por fila de la tabla «Secciones de las lecciones», y en cada sección: `<Idea>`, figura, `<EcuacionGuiada>` cuyo paso relevante usa `resalta` con una clave que la figura escucha, `<PruebaloTu>` y `<Puente>` (la última sección de la lección no lleva puente; la navegación entre lecciones lo sustituye). Las secciones de puro texto (por ejemplo «Universalidad», «No clonación», «Simulador y hardware real») usan `<Seccion>` sin figura, con una `<EsferaBloch>` o un `<Circuito>` pequeño si aporta, y deben conservar `<Idea>`, ecuación guiada y reto. Física contrastada con Nielsen y Chuang (cap. 1, 2.2 y 4); si un detalle no se puede verificar ahí, no se incluye.

Cada `<Circuito inicial="…">` se genera con `encodeCircuit` desde un circuito que esté en `tests/reference/circuits.json` (Task 5), para que todo circuito que enseña la Unidad 3 esté comparado contra Qiskit.

Pasos de cada tarea:
- [ ] **Step 1:** agrega la ruta de la lección a `LECCIONES_U3` en `tests/e2e/unidad-3.spec.ts` y a la prueba de `tests/content/lessons.test.ts` que comprueba que `getLessonsOfUnit(3)` tiene los órdenes esperados hasta esa lección.
- [ ] **Step 2: Run** `npx vitest run tests/content/lessons.test.ts`. Expected: FAIL (falta la lección).
- [ ] **Step 3:** escribe el MDX.
- [ ] **Step 4: Run** `npx vitest run && npm run build && npm run e2e`. Expected: PASS, la lección carga sin errores de consola, con figura y KaTeX, y la navegación anterior/siguiente encadena 3.1 → 3.5.
- [ ] **Step 5: Commit** `content: lección <orden> <título>`.

Particularidades por lección:

- **Task 9, 3.1 `qubits-y-mediciones`.** Completa la lección de Plan 1 (conserva su texto actual dentro de «La esfera de Bloch»). «Medir en otras bases» usa `<MedicionEnBase>`, con `resalta="eje"`. «Varios qubits» usa un `<Circuito>` de 2 qubits sin compuertas y otro con H en q0, para ver |00⟩ y la superposición de 4 amplitudes.
- **Task 10, 3.2 `compuertas`.** `<RotacionCompuerta>` en «Compuertas como rotaciones» (todas), «Pauli X, Y y Z» (`compuertas={["X","Y","Z"]}`), «Hadamard», «Fases S, T y P» y «Rotaciones RX, RY, RZ y U». Ecuación guiada de H con HXH = Z. «Compuertas de dos qubits» con `<Circuito>` de CNOT sobre |10⟩ y de SWAP con tres CNOT. «Universalidad» sin figura propia.
- **Task 11, 3.3 `circuitos`.** `<Circuito>` de Bell Φ+ en «Entrelazamiento y estados de Bell» con `PruebaloTu` que pide obtener Ψ−; GHZ de 3 qubits; «Medición parcial» con un Bell y medición en q0 (el histograma muestra solo 00 y 11). «No clonación» con la demostración por linealidad en `EcuacionGuiada`.
- **Task 12, 3.4 `protocolos`.** `<Teleportacion>`, `<Circuito>` de codificación superdensa (mensaje 10) y `<BB84>`. La ecuación guiada de teleportación reescribe el estado de tres qubits en la base de Bell de Alicia (N&C 1.3.7).
- **Task 13, 3.5 `programacion`.** `<CircuitoConCodigo>` con Bell. «QuantumCircuit, Statevector y Sampler» explica el código exportado línea por línea con `EcuacionGuiada` (bloques de código en `tex` vía `\texttt{}`). «Simulador y hardware real» explica por qué la app no ejecuta en hardware (no objetivo del spec) y cómo se haría en IBM Quantum, sin credenciales. «Practica» propone tres retos con `PruebaloTu` que se resuelven en el editor.

### Task 14: Cierre de la unidad

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** actualiza el README (lecciones publicadas, figuras nuevas, cómo regenerar referencias).
- [ ] **Step 2: Run** `npx tsc --noEmit && npm run lint && npx vitest run && rm -rf out && npm run build && npm run e2e`. Expected: todo en verde.
- [ ] **Step 3:** comprueba a mano que el código exportado de cada `<Circuito>` de las lecciones corre en Qiskit: exporta los circuitos de las lecciones 3.3 y 3.4 a `scratchpad`, ejecútalos con `.venv\Scripts\python` y compara el `Statevector` con el simulador (error máximo < 1e-10).
- [ ] **Step 4: Commit** `docs: Unidad 3 publicada`.
- [ ] **Step 5:** Daniel revisa las cinco lecciones (en local o en una vista previa) antes del merge a `main`, que despliega en Vercel.
