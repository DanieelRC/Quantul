# Quantul · Plan 1 de 6, base del sitio y simulador

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Dejar publicada en Vercel la base de Quantul (plantilla de lección, navegación, progreso, una lección de muestra) y el simulador cuántico con su editor de circuitos y el laboratorio libre.

**Architecture:** Next.js con exportación estática. Las lecciones son MDX en `content/` y usan componentes de `src/components/lesson/`. El simulador vive en `src/quantum/` como TypeScript puro sin React y el editor en `src/components/circuit/` lo consume a través de un store de Zustand.

**Tech Stack:** Next.js (App Router, `output: 'export'`), React 19, TypeScript estricto, Tailwind CSS, next-mdx-remote con remark-math y rehype-katex, three + @react-three/fiber + @react-three/drei, Mafs, d3-scale, Motion, Zustand, @dnd-kit/core, lz-string, Vitest + Testing Library, Playwright, Python con Qiskit solo para generar valores de referencia.

**Spec:** Diseño de la app didáctica de computación cuántica (Claude Doc, https://claude.ai/artifact/EJMNtSgJThC77kL4ARger5). Exportarlo como Markdown a `docs/superpowers/specs/2026-12-10-quantul-design.md` antes de empezar, para que viaje con este plan.

## Global Constraints

- Nombre de la app en toda la interfaz y el repositorio: **Quantul**.
- Todo el texto de la interfaz y del contenido en español.
- Sitio 100 % estático, sin backend, sin cuentas, sin base de datos. Despliegue en Vercel.
- Vector de estado de hasta **10 qubits** (`MAX_QUBITS = 10`).
- Matriz de densidad de hasta **4 qubits** (`MAX_DM_QUBITS = 4`).
- Orden de qubits igual al de Qiskit. El qubit 0 es el bit menos significativo del índice, y en las cadenas de bits el qubit n−1 va a la izquierda.
- Tolerancia contra los valores de referencia de Qiskit de **1e-10**.
- Tema oscuro por defecto, con tema claro opcional.
- Si no hay WebGL, cada figura 3D muestra su alternativa 2D.
- Se respeta `prefers-reduced-motion` y las animaciones se pueden pausar.
- Todo control funciona con teclado y tiene etiqueta accesible, y las figuras 3D tienen descripción textual.
- Cada escena 3D se monta al entrar en pantalla y se pausa al salir.
- El progreso solo se guarda en `localStorage`.
- Rutas fijas `/`, `/unidad/[n]`, `/unidad/[n]/[leccion]`, `/laboratorio` y `/glosario`.

## Review Focus

1. **Navegador sin WebGL o con el contexto WebGL perdido.** La lección debe mostrar la alternativa 2D y no quedarse en blanco. Lo cubre la Task 4.
2. **Enlace de circuito corrupto, editado a mano o con más de 10 qubits.** El laboratorio debe abrir vacío con un aviso, sin romperse. Lo cubren la Task 13 y la Task 16.
3. **`localStorage` bloqueado** (navegación privada de Safari o almacenamiento lleno). La app debe funcionar igual, solo sin guardar progreso. Lo cubre la Task 5.
4. **Parámetros de rotación vacíos, negativos, mayores que 2π o NaN** escritos en el editor. Los NaN se rechazan y los demás valores se aceptan tal cual. Lo cubren la Task 7 y la Task 14.
5. **Circuitos largos que acumulan error de redondeo.** Tras 1 000 compuertas la norma debe seguir en 1 ± 1e-9. Lo cubre la Task 7.

---

## Estructura de archivos

```
content/unidad-3/qubits-y-mediciones.mdx   lección de muestra (se completa en el Plan 2)
src/app/layout.tsx                         shell, tema, fuentes
src/app/page.tsx                           portada con mapa de unidades y progreso
src/app/unidad/[n]/page.tsx                índice de unidad
src/app/unidad/[n]/[leccion]/page.tsx      lección
src/app/laboratorio/page.tsx               editor libre
src/app/glosario/page.tsx                  vacío con estructura (se llena en el Plan 6)
src/content/lessons.ts                     carga de MDX y frontmatter
src/content/units.ts                       nombres y orden de las 4 unidades
src/lib/theme.ts                           tokens, rueda de fase, colores de base
src/lib/progress.ts                        progreso en localStorage
src/components/lesson/*.tsx                Idea, EcuacionGuiada, PruebaloTu, Termino, Figura2D, Figura3D
src/components/viz/bloch/BlochSphere.tsx   esfera de Bloch 3D y su alternativa 2D
src/quantum/types.ts                       tipos compartidos
src/quantum/complex.ts                     aritmética compleja
src/quantum/state.ts                       vector de estado
src/quantum/gates.ts                       matrices y aplicación de operaciones
src/quantum/oracle.ts                      oráculos
src/quantum/measure.ts                     probabilidades, muestreo, colapso
src/quantum/circuit.ts                     validación y ejecución de circuitos
src/quantum/density.ts                     matriz de densidad, canales, traza parcial
src/quantum/qiskit.ts                      exportador a Python
src/quantum/serialize.ts                   circuito ↔ texto para la URL
src/components/circuit/store.ts            store de Zustand del editor
src/components/circuit/*.tsx               editor y vistas del estado
tests/quantum/*.test.ts                    Vitest del simulador
tests/reference/                           script de Qiskit y fixtures JSON
tests/e2e/*.spec.ts                        Playwright
```

---

## Fase 0 · Base

### Task 1: Proyecto, herramientas y despliegue vacío

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `vitest.config.ts`, `playwright.config.ts`, `src/app/layout.tsx`, `src/app/page.tsx`, `.gitignore`, `README.md`
- Test: `tests/e2e/smoke.spec.ts`

**Interfaces:**
- Produces: scripts `npm run dev`, `npm run build` (genera `out/`), `npm test` (Vitest), `npm run e2e` (Playwright contra `out/` servido en el puerto 4173).

- [ ] **Step 1:** Crear el proyecto Next.js con TypeScript estricto, App Router, Tailwind y `output: 'export'` en `next.config.ts`. Instalar las dependencias del Tech Stack y las de desarrollo `vitest`, `@testing-library/react`, `jsdom` y `@playwright/test`. Configurar Vitest con entorno `jsdom` para `tests/**/*.test.ts(x)`.
- [ ] **Step 2: Write the failing test** `tests/e2e/smoke.spec.ts`

```ts
test('la portada muestra el nombre', async ({ page }) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Quantul');
});
```

- [ ] **Step 3:** Run `npm run build && npm run e2e`. Expected: FAIL porque la portada no tiene el encabezado.
- [ ] **Step 4:** Poner `<h1>Quantul</h1>` en `src/app/page.tsx` y `lang="es"` en `layout.tsx`.
- [ ] **Step 5:** Run `npm run build && npm run e2e`. Expected: PASS.
- [ ] **Step 6:** Crear el repositorio público `DanieelRC/quantul`, conectarlo a Vercel y comprobar que la URL de producción muestra "Quantul".
- [ ] **Step 7: Commit** `git commit -m "chore: proyecto Next.js estático con Vitest y Playwright"`

### Task 2: Dirección visual, tokens y rueda de fase

**Files:**
- Create: `src/lib/theme.ts`, `src/app/globals.css`, `src/components/ThemeToggle.tsx`
- Modify: `tailwind.config.ts`, `src/app/layout.tsx`
- Test: `tests/lib/theme.test.ts`

**Interfaces:**
- Produces: `phaseToColor(phase: number): string` (HSL, fase 0 → tono 0°, una vuelta cada 2π, acepta fases negativas), `BASIS_COLORS: { zero: string; one: string }`, `CLASSICAL_COLOR: string`, tokens de Tailwind `bg`, `surface`, `ink`, `ink-muted`, `accent`.

- [ ] **Step 1:** Invocar la skill `frontend-design` y fijar la dirección visual (tipografía, paleta, espaciado) con el tema oscuro por defecto. Registrar la decisión en el README en un párrafo.
- [ ] **Step 2: Write the failing test**

```ts
test('la fase da la vuelta cada 2π', () => {
  expect(phaseToColor(0)).toBe(phaseToColor(2 * Math.PI));
  expect(phaseToColor(-Math.PI / 2)).toBe(phaseToColor((3 * Math.PI) / 2));
  expect(phaseToColor(Math.PI)).not.toBe(phaseToColor(0));
});
test('|0⟩ y |1⟩ tienen colores distintos', () => {
  expect(BASIS_COLORS.zero).not.toBe(BASIS_COLORS.one);
});
```

- [ ] **Step 3:** Run `npx vitest run tests/lib/theme.test.ts`. Expected: FAIL, módulo inexistente.
- [ ] **Step 4:** Implementar `src/lib/theme.ts`, los tokens en Tailwind y `ThemeToggle` (botón con `aria-label="Cambiar tema"`, guarda la elección con el mismo `try/catch` que la Task 5).
- [ ] **Step 5:** Run the test. Expected: PASS.
- [ ] **Step 6: Commit** `git commit -m "feat: tokens visuales, tema y rueda de fase"`

### Task 3: Contenido MDX, unidades y rutas

**Files:**
- Create: `src/content/units.ts`, `src/content/lessons.ts`, `src/app/unidad/[n]/page.tsx`, `src/app/unidad/[n]/[leccion]/page.tsx`, `src/app/glosario/page.tsx`, `content/unidad-3/qubits-y-mediciones.mdx` (solo frontmatter y un párrafo con una ecuación)
- Test: `tests/content/lessons.test.ts`

**Interfaces:**
- Produces:
  - `UNITS: { n: 1 | 2 | 3 | 4; title: string }[]` con los títulos del temario, que son "Preliminares de física clásica", "Introducción a la mecánica cuántica", "Fundamentos de cómputo cuántico" y "Algoritmos cuánticos y perspectivas".
  - `type LessonMeta = { unit: number; slug: string; order: string; title: string; summary: string }`, donde `order` es el número del temario, por ejemplo `"3.1"`.
  - `getAllLessons(): LessonMeta[]` ordenadas por `order` numérico.
  - `getLesson(unit: number, slug: string): Promise<{ meta: LessonMeta; content: React.ReactElement } | null>`, compilado con `compileMDX` de `next-mdx-remote/rsc`, `remark-math`, `rehype-katex` y el mapa de componentes de la Task 4.
  - `generateStaticParams` en ambas rutas dinámicas.

- [ ] **Step 1: Write the failing test**

```ts
test('lee la lección de muestra', () => {
  const all = getAllLessons();
  expect(all.find(l => l.slug === 'qubits-y-mediciones')).toMatchObject({ unit: 3, order: '3.1' });
});
test('ordena 3.2 antes que 3.10', () => {
  expect(sortByOrder(['3.10', '3.2'])).toEqual(['3.2', '3.10']);
});
test('una lección inexistente devuelve null', async () => {
  expect(await getLesson(3, 'no-existe')).toBeNull();
});
```

- [ ] **Step 2:** Run `npx vitest run tests/content`. Expected: FAIL.
- [ ] **Step 3:** Implementar `units.ts`, `lessons.ts` (exportando también `sortByOrder(orders: string[]): string[]`), las dos páginas y el glosario con su encabezado. Importar `katex/dist/katex.min.css` en `layout.tsx`. Una unidad o lección inexistente llama a `notFound()`.
- [ ] **Step 4:** Run `npx vitest run tests/content`. Expected: PASS. Run `npm run build`. Expected: se genera `out/unidad/3/qubits-y-mediciones/index.html` con la ecuación en KaTeX.
- [ ] **Step 5: Commit** `git commit -m "feat: carga de lecciones MDX y rutas de unidades"`

### Task 4: Componentes de lección y contenedores de figuras

**Files:**
- Create: `src/components/lesson/Idea.tsx`, `EcuacionGuiada.tsx`, `PruebaloTu.tsx`, `Termino.tsx`, `Figura2D.tsx`, `Figura3D.tsx`, `index.ts`, `src/lib/webgl.ts`
- Test: `tests/lesson/components.test.tsx`

**Interfaces:**
- Consumes: el mapa de componentes de `getLesson` (Task 3).
- Produces:
  - `<Idea>{children}</Idea>`
  - `<EcuacionGuiada pasos={{ tex: string; texto: string; resalta?: string }[]} />` revela un paso a la vez con botones "Siguiente paso" y "Paso anterior". Al mostrar un paso con `resalta` emite el evento DOM `quantul:resalta` con `detail = resalta` sobre `window`.
  - `<PruebaloTu pregunta={string} respuesta={string}>{children}</PruebaloTu>` oculta la respuesta tras el botón "Ver respuesta".
  - `<Termino id={string}>{children}</Termino>` enlaza a `/glosario#<id>`.
  - `<Figura3D descripcion={string} fallback={React.ReactNode}>{children}</Figura3D>` monta el `<Canvas>` solo al entrar en pantalla (IntersectionObserver), pausa el render con `frameloop="never"` al salir, muestra `fallback` si `hasWebGL()` es falso o si llega `webglcontextlost`, y expone `descripcion` como `aria-label` del contenedor.
  - `<Figura2D descripcion={string}>{children}</Figura2D>`.
  - `hasWebGL(): boolean` en `src/lib/webgl.ts`.

- [ ] **Step 1: Write the failing tests**

```tsx
test('EcuacionGuiada avanza y emite el resaltado', async () => {
  const spy = vi.fn(); window.addEventListener('quantul:resalta', (e) => spy((e as CustomEvent).detail));
  render(<EcuacionGuiada pasos={[{ tex: 'a', texto: 'uno' }, { tex: 'b', texto: 'dos', resalta: 'theta' }]} />);
  expect(screen.getByText('uno')).toBeVisible();
  await userEvent.click(screen.getByRole('button', { name: 'Siguiente paso' }));
  expect(screen.getByText('dos')).toBeVisible();
  expect(spy).toHaveBeenCalledWith('theta');
});
test('Figura3D sin WebGL muestra la alternativa', () => {
  vi.spyOn(webgl, 'hasWebGL').mockReturnValue(false);
  render(<Figura3D descripcion="Esfera" fallback={<p>plano</p>}><mesh /></Figura3D>);
  expect(screen.getByText('plano')).toBeInTheDocument();
  expect(screen.getByLabelText('Esfera')).toBeInTheDocument();
});
test('PruebaloTu oculta la respuesta hasta pedirla', async () => {
  render(<PruebaloTu pregunta="¿P(0)?" respuesta="1/2" />);
  expect(screen.queryByText('1/2')).toBeNull();
  await userEvent.click(screen.getByRole('button', { name: 'Ver respuesta' }));
  expect(screen.getByText('1/2')).toBeVisible();
});
```

- [ ] **Step 2:** Run `npx vitest run tests/lesson`. Expected: FAIL.
- [ ] **Step 3:** Implementar los componentes. `Figura3D` importa `@react-three/fiber` con `next/dynamic` y `ssr: false`. Con `prefers-reduced-motion` las animaciones de Motion se desactivan.
- [ ] **Step 4:** Run `npx vitest run tests/lesson`. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: componentes de lección y contenedores de figuras"`

### Task 5: Progreso en el navegador y portada

**Files:**
- Create: `src/lib/progress.ts`
- Modify: `src/app/page.tsx`, `src/app/unidad/[n]/[leccion]/page.tsx`
- Test: `tests/lib/progress.test.ts`

**Interfaces:**
- Produces: `markVisited(order: string): void`, `getVisited(): string[]`, `useProgress(): { visited: Set<string>; markVisited: (order: string) => void }`. Clave de almacenamiento `quantul:progreso:v1`.

- [ ] **Step 1: Write the failing tests**

```ts
test('guarda y lee lecciones visitadas', () => {
  markVisited('3.1'); markVisited('3.1');
  expect(getVisited()).toEqual(['3.1']);
});
test('sin localStorage no lanza y devuelve vacío', () => {
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => { throw new Error('bloqueado'); });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => { throw new Error('bloqueado'); });
  expect(() => markVisited('3.1')).not.toThrow();
  expect(getVisited()).toEqual([]);
});
test('un valor corrupto se ignora', () => {
  localStorage.setItem('quantul:progreso:v1', '{no es json');
  expect(getVisited()).toEqual([]);
});
```

- [ ] **Step 2:** Run `npx vitest run tests/lib/progress.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar `progress.ts`. La página de lección marca la visita al montarse. La portada muestra las cuatro unidades de `UNITS` con sus lecciones y un indicador de visitadas.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat: progreso local y mapa de unidades en la portada"`

### Task 6: Esfera de Bloch y lección de muestra publicada

**Files:**
- Create: `src/components/viz/bloch/BlochSphere.tsx`, `src/components/viz/bloch/BlochFallback.tsx`, `src/components/viz/bloch/geometry.ts`
- Modify: `content/unidad-3/qubits-y-mediciones.mdx`
- Test: `tests/viz/bloch.test.ts`, `tests/e2e/lesson.spec.ts`

**Interfaces:**
- Produces:
  - `blochFromAngles(theta: number, phi: number): [number, number, number]` devuelve (sin θ cos φ, sin θ sin φ, cos θ).
  - `anglesFromBloch(v: [number, number, number]): { theta: number; phi: number }`.
  - `<BlochSphere vectors={{ v: [number, number, number]; label?: string }[]} onDrag?: (v) => void />`. Un vector de longitud menor que 1 se dibuja dentro de la esfera (lo usan las Tasks 12 y 15). Ejes etiquetados |0⟩ arriba, |1⟩ abajo, |+⟩ en x, |+i⟩ en y.
  - `<BlochFallback>` proyecta el vector en los planos x-z y x-y con SVG.

- [ ] **Step 1: Write the failing tests**

```ts
test('|+⟩ apunta a x', () => {
  const [x, y, z] = blochFromAngles(Math.PI / 2, 0);
  expect(x).toBeCloseTo(1); expect(y).toBeCloseTo(0); expect(z).toBeCloseTo(0);
});
test('ida y vuelta de ángulos', () => {
  const v = blochFromAngles(1.1, 2.3);
  const { theta, phi } = anglesFromBloch(v);
  expect(theta).toBeCloseTo(1.1); expect(phi).toBeCloseTo(2.3);
});
```

`tests/e2e/lesson.spec.ts`: abre `/unidad/3/qubits-y-mediciones`, falla si hay mensajes de error en consola, espera un `canvas` o el texto de la alternativa 2D, y comprueba que existe un elemento `.katex`. Repetir con el viewport de 390 × 844.

- [ ] **Step 2:** Run both tests. Expected: FAIL.
- [ ] **Step 3:** Implementar la geometría, la esfera con drei (`OrbitControls`, `Line`, `Html` para etiquetas) y su alternativa. En la lección de muestra poner una `<Idea>`, la esfera con un vector fijo, una `<EcuacionGuiada>` de |ψ⟩ = cos(θ/2)|0⟩ + e^{iφ} sin(θ/2)|1⟩ en tres pasos y un `<PruebaloTu>`.
- [ ] **Step 4:** Run `npx vitest run tests/viz && npm run build && npm run e2e`. Expected: PASS.
- [ ] **Step 5:** Desplegar y abrir la lección en un celular real. Expected: la esfera rota con el dedo y el texto queda debajo de la figura.
- [ ] **Step 6: Commit** `git commit -m "feat: esfera de Bloch y lección de muestra"`

---

## Fase 1 · Simulador y editor

### Task 7: Tipos, números complejos y vector de estado

**Files:**
- Create: `src/quantum/types.ts`, `src/quantum/complex.ts`, `src/quantum/state.ts`
- Test: `tests/quantum/state.test.ts`

**Interfaces:**
- Produces, en `types.ts`:

```ts
export type Complex = { re: number; im: number };
export type Matrix2 = readonly [Complex, Complex, Complex, Complex]; // [m00, m01, m10, m11]
export interface StateVector { numQubits: number; data: Float64Array } // re, im intercalados, longitud 2^(n+1)
export const MAX_QUBITS = 10;
export const MAX_DM_QUBITS = 4;
```

- Produces, en `complex.ts`, `c(re, im?)`, `add`, `mul`, `conj`, `abs2`, `expi(theta)`.
- Produces, en `state.ts`, `createState(numQubits: number): StateVector` (todo en |0…0⟩, lanza `RangeError` si `numQubits` no es entero entre 1 y `MAX_QUBITS`), `amplitude(s, index): Complex`, `norm(s): number`, `cloneState(s)`, `applyMatrix2(s, m: Matrix2, target: number, controls?: number[]): void` (en sitio, solo actúa donde todos los bits de control valen 1).

- [ ] **Step 1: Write the failing tests**

```ts
test('estado inicial normalizado', () => {
  const s = createState(3);
  expect(amplitude(s, 0)).toEqual({ re: 1, im: 0 });
  expect(norm(s)).toBe(1);
});
test('X en el qubit 1 de 2 qubits lleva a índice 2 (orden de Qiskit)', () => {
  const s = createState(2); applyMatrix2(s, X, 1);
  expect(amplitude(s, 2).re).toBeCloseTo(1);
});
test('X controlado solo actúa con control en 1', () => {
  const s = createState(2); applyMatrix2(s, X, 1, [0]);
  expect(amplitude(s, 0).re).toBeCloseTo(1);
});
test('rechaza 0 y 11 qubits', () => {
  expect(() => createState(0)).toThrow(RangeError);
  expect(() => createState(11)).toThrow(RangeError);
});
test('la norma se conserva tras 1000 compuertas', () => {
  const s = createState(3);
  for (let i = 0; i < 1000; i++) applyMatrix2(s, i % 2 ? H : T, i % 3);
  expect(Math.abs(norm(s) - 1)).toBeLessThan(1e-9);
});
```

(En estas pruebas `X`, `H` y `T` son matrices definidas localmente en el archivo de prueba, porque `gates.ts` llega en la Task 8.)

- [ ] **Step 2:** Run `npx vitest run tests/quantum/state.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar. `applyMatrix2` recorre los índices con el bit `target` en 0, forma la pareja con `i | (1 << target)` y salta los que no cumplen la máscara de controles.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): vector de estado y aritmética compleja"`

### Task 8: Biblioteca de compuertas

**Files:**
- Create: `src/quantum/gates.ts`
- Test: `tests/quantum/gates.test.ts`

**Interfaces:**
- Consumes: `applyMatrix2`, `Complex`, `Matrix2` (Task 7).
- Produces:

```ts
export type SingleGate = 'I'|'X'|'Y'|'Z'|'H'|'S'|'Sdg'|'T'|'Tdg'|'RX'|'RY'|'RZ'|'P'|'U';
export type GateName = SingleGate | 'CNOT' | 'CZ' | 'SWAP' | 'CCX' | 'ORACLE' | 'MEASURE';
export interface Operation { gate: GateName; targets: number[]; controls?: number[]; params?: number[]; oracle?: OracleSpec }
export const PARAM_COUNT: Record<SingleGate, number>; // RX/RY/RZ/P = 1, U = 3, resto 0
export function gateMatrix(name: SingleGate, params?: number[]): Matrix2; // lanza TypeError si falta un parámetro o es NaN
export function applyOperation(s: StateVector, op: Operation): void; // todo salvo ORACLE y MEASURE
```

`SingleGate`, `GateName` y `Operation` viven en `types.ts` y `gates.ts` los reexporta. `OracleSpec` se declara también en `types.ts` en esta tarea y se implementa en la Task 9. Convenciones de Qiskit que deben respetarse:

- RX(θ) = [[cos θ/2, −i sin θ/2], [−i sin θ/2, cos θ/2]]
- RY(θ) = [[cos θ/2, −sin θ/2], [sin θ/2, cos θ/2]]
- RZ(θ) = diag(e^{−iθ/2}, e^{iθ/2})
- P(φ) = diag(1, e^{iφ})
- U(θ, φ, λ) = [[cos θ/2, −e^{iλ} sin θ/2], [e^{iφ} sin θ/2, e^{i(φ+λ)} cos θ/2]]
- CNOT es X en `targets[0]` con `controls`, CZ es Z en `targets[0]` con `controls`, CCX es X con dos controles, SWAP intercambia `targets[0]` y `targets[1]`.

- [ ] **Step 1: Write the failing tests**

```ts
test.each(ALL_SINGLE_WITH_SAMPLE_PARAMS)('%s es unitaria', (name, params) => {
  expectUnitary(gateMatrix(name, params)); // M·M† = I con tolerancia 1e-12
});
test('H² = I y HXH = Z', () => { /* producto de matrices 2×2 */ });
test('Bell', () => {
  const s = createState(2);
  applyOperation(s, { gate: 'H', targets: [0] });
  applyOperation(s, { gate: 'CNOT', targets: [1], controls: [0] });
  expect(amplitude(s, 0).re).toBeCloseTo(Math.SQRT1_2);
  expect(amplitude(s, 3).re).toBeCloseTo(Math.SQRT1_2);
});
test('GHZ de 3 qubits', () => { /* amplitudes 1/√2 en 000 y 111 */ });
test('tabla de verdad de Toffoli', () => { /* las 8 entradas clásicas */ });
test('SWAP intercambia |01⟩ por |10⟩', () => { /* ... */ });
test('RX acepta 4π y valores negativos', () => {
  expect(() => gateMatrix('RX', [4 * Math.PI])).not.toThrow();
  expect(() => gateMatrix('RX', [-1])).not.toThrow();
});
test('RX con NaN o sin parámetro lanza', () => {
  expect(() => gateMatrix('RX', [NaN])).toThrow(TypeError);
  expect(() => gateMatrix('RX', [])).toThrow(TypeError);
});
```

- [ ] **Step 2:** Run `npx vitest run tests/quantum/gates.test.ts`. Expected: FAIL.
- [ ] **Step 3:** Implementar `gates.ts`.
- [ ] **Step 4:** Run the tests. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): biblioteca de compuertas con convenciones de Qiskit"`

### Task 9: Oráculos

**Files:**
- Create: `src/quantum/oracle.ts`
- Modify: `src/quantum/types.ts`, `src/quantum/gates.ts` (delegar `ORACLE`)
- Test: `tests/quantum/oracle.test.ts`

**Interfaces:**
- Produces:

```ts
export type OracleSpec =
  | { kind: 'permutation'; table: number[] }                 // |x⟩ → |table[x]⟩ sobre los qubits de targets
  | { kind: 'boolean'; truthTable: (0 | 1)[]; output: number }; // |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩, output = qubit y
export function validateOracle(spec: OracleSpec, numInputs: number): string | null; // mensaje en español o null
export function applyOracle(s: StateVector, spec: OracleSpec, inputs: number[]): void;
```

- [ ] **Step 1: Write the failing tests**

```ts
test('Deutsch-Jozsa distingue constante de balanceada', () => {
  expect(runDJ([0, 0, 0, 0])).toBe('constante');  // ayudante local con H, oráculo, H, probabilidad de |00⟩
  expect(runDJ([0, 1, 1, 0])).toBe('balanceada');
});
test('una permutación que no es biyectiva se rechaza', () => {
  expect(validateOracle({ kind: 'permutation', table: [0, 0, 1, 2] }, 2)).toMatch(/permutación/);
});
test('una tabla de verdad de largo incorrecto se rechaza', () => {
  expect(validateOracle({ kind: 'boolean', truthTable: [0, 1, 1], output: 2 }, 2)).not.toBeNull();
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. La permutación construye un nuevo arreglo de amplitudes. El booleano intercambia las amplitudes con el bit `output` en 0 y en 1 donde f(x) = 1.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): oráculos por permutación y por función booleana"`

### Task 10: Medición y muestreo reproducible

**Files:**
- Create: `src/quantum/measure.ts`
- Test: `tests/quantum/measure.test.ts`

**Interfaces:**
- Produces:

```ts
export function probabilities(s: StateVector): Float64Array;
export function createRng(seed: number): () => number; // mulberry32, valores en [0, 1)
export function sampleCounts(s: StateVector, shots: number, seed: number): Record<string, number>; // claves con el qubit n−1 a la izquierda
export function measureQubit(s: StateVector, q: number, rng: () => number): 0 | 1; // colapsa y renormaliza en sitio
export function bitstring(index: number, numQubits: number): string;
```

- [ ] **Step 1: Write the failing tests**

```ts
test('Bell solo produce 00 y 11', () => {
  const counts = sampleCounts(bell(), 1000, 7);
  expect(Object.keys(counts).sort()).toEqual(['00', '11']);
});
test('misma semilla, mismos conteos', () => {
  expect(sampleCounts(bell(), 500, 42)).toEqual(sampleCounts(bell(), 500, 42));
});
test('X en el qubit 0 de 2 da "01"', () => {
  expect(bitstring(1, 2)).toBe('01');
});
test('medir un qubit de Bell colapsa el otro', () => {
  const s = bell(); const r = measureQubit(s, 0, createRng(3));
  expect(probabilities(s)[r === 0 ? 0 : 3]).toBeCloseTo(1);
  expect(norm(s)).toBeCloseTo(1);
});
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. `sampleCounts` usa la distribución acumulada y búsqueda binaria.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): probabilidades, muestreo con semilla y colapso"`

### Task 11: Modelo de circuito y ejecución paso a paso

**Files:**
- Create: `src/quantum/circuit.ts`
- Test: `tests/quantum/circuit.test.ts`

**Interfaces:**
- Consumes: `applyOperation` (Task 8), `applyOracle` y `validateOracle` (Task 9), `measureQubit` y `createRng` (Task 10).
- Produces:

```ts
export const MAX_COLUMNS = 32;
export interface Circuit { numQubits: number; columns: Operation[][] }
export type Validation = { ok: true } | { ok: false; error: string }; // error en español
export function validateCircuit(c: Circuit): Validation;
export function runCircuit(c: Circuit, opts?: { upToColumn?: number; seed?: number }):
  { state: StateVector; measured: Record<number, 0 | 1> };
```

`upToColumn` es exclusivo, así que `0` devuelve el estado inicial y `c.columns.length` el final. `seed` por defecto es 1.

- [ ] **Step 1: Write the failing tests**

```ts
test('upToColumn recorre el circuito', () => {
  const c = { numQubits: 2, columns: [[{ gate: 'H', targets: [0] }], [{ gate: 'CNOT', targets: [1], controls: [0] }]] };
  expect(probabilities(runCircuit(c, { upToColumn: 1 }).state)[1]).toBeCloseTo(0.5);
  expect(probabilities(runCircuit(c).state)[3]).toBeCloseTo(0.5);
});
test.each([
  ['qubit fuera de rango', { numQubits: 2, columns: [[{ gate: 'X', targets: [2] }]] }],
  ['dos operaciones sobre el mismo qubit en una columna', { numQubits: 2, columns: [[{ gate: 'X', targets: [0] }, { gate: 'H', targets: [0] }]] }],
  ['control igual al objetivo', { numQubits: 2, columns: [[{ gate: 'CNOT', targets: [0], controls: [0] }]] }],
  ['más de 10 qubits', { numQubits: 11, columns: [] }],
  ['más de 32 columnas', { numQubits: 1, columns: Array(33).fill([]) }],
  ['parámetro NaN', { numQubits: 1, columns: [[{ gate: 'RX', targets: [0], params: [NaN] }]] }],
])('rechaza %s', (_, c) => {
  expect(validateCircuit(c as Circuit).ok).toBe(false);
});
test('runCircuit lanza con un circuito inválido', () => { /* RangeError con el mensaje de validateCircuit */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): circuitos con validación y ejecución por columnas"`

### Task 12: Matriz de densidad, canales de ruido y vector de Bloch por qubit

**Files:**
- Create: `src/quantum/density.ts`
- Test: `tests/quantum/density.test.ts`

**Interfaces:**
- Produces:

```ts
export interface DensityMatrix { numQubits: number; data: Float64Array } // 2^n × 2^n, re e im intercalados, fila mayor
export type Channel = { kind: 'bitFlip' | 'phaseFlip' | 'depolarizing' | 'amplitudeDamping' | 'phaseDamping'; p: number }; // p en [0, 1]
export function densityFromState(s: StateVector): DensityMatrix; // lanza RangeError si n > MAX_DM_QUBITS
export function applyOperationDM(dm: DensityMatrix, op: Operation): void;
export function applyChannel(dm: DensityMatrix, ch: Channel, target: number): void; // lanza RangeError si p está fuera de [0, 1]
export function trace(dm: DensityMatrix): Complex;
export function purity(dm: DensityMatrix): number;
export function reducedQubit(dm: DensityMatrix, q: number): Matrix2;
export function blochVector(source: StateVector | DensityMatrix, q: number): [number, number, number];
```

Operadores de Kraus (Nielsen y Chuang): bitFlip √(1−p)·I, √p·X · phaseFlip √(1−p)·I, √p·Z · depolarizing √(1−3p/4)·I, √(p/4)·X, √(p/4)·Y, √(p/4)·Z · amplitudeDamping [[1, 0], [0, √(1−p)]], [[0, √p], [0, 0]] · phaseDamping [[1, 0], [0, √(1−p)]], [[0, 0], [0, √p]].

`blochVector` con un `StateVector` calcula la traza parcial directamente desde las amplitudes, sin construir la matriz completa, para funcionar con 10 qubits.

- [ ] **Step 1: Write the failing tests**

```ts
test.each(ALL_CHANNELS)('%s conserva traza 1', (kind) => {
  const dm = densityFromState(plusState()); applyChannel(dm, { kind, p: 0.3 }, 0);
  expect(trace(dm).re).toBeCloseTo(1, 12);
});
test('un qubit de Bell tiene vector de Bloch nulo', () => {
  expect(blochVector(bell(), 0).map(Math.abs).every(v => v < 1e-12)).toBe(true);
});
test('la pureza de un qubit de Bell reducido es 1/2', () => { /* via reducedQubit */ });
test('amortiguamiento total lleva |1⟩ a |0⟩', () => { /* p = 1, vector (0, 0, 1) */ });
test('blochVector funciona con 10 qubits', () => { expect(blochVector(createState(10), 9)).toEqual([0, 0, 1]); });
test('rechaza 5 qubits y p = 1.5', () => { /* RangeError */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar. `applyOperationDM` aplica ρ → UρU† reutilizando `gateMatrix`.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(quantum): matriz de densidad, canales y vector de Bloch por qubit"`

### Task 13: Exportador a Qiskit, serialización y referencia contra Qiskit

**Files:**
- Create: `src/quantum/qiskit.ts`, `src/quantum/serialize.ts`, `tests/reference/circuits.json`, `tests/reference/generate.py`, `tests/reference/requirements.txt`, `tests/reference/expected.json` (generado y versionado)
- Test: `tests/quantum/qiskit.test.ts`, `tests/quantum/serialize.test.ts`, `tests/quantum/reference.test.ts`

**Interfaces:**
- Produces:

```ts
export function toQiskit(c: Circuit): string; // script de Python que construye el QuantumCircuit y calcula Statevector
export function encodeCircuit(c: Circuit): string; // JSON comprimido con lz-string compressToEncodedURIComponent
export function decodeCircuit(text: string): Circuit | null; // null si no descomprime, no es JSON o validateCircuit falla
```

`circuits.json` contiene unos 30 circuitos en el formato `Circuit` que cubren cada compuerta, Bell, GHZ, QFT de 3 qubits, Grover de 2 qubits y Deutsch-Jozsa. `generate.py` lee ese archivo, construye cada circuito con Qiskit y escribe sus amplitudes en `expected.json`. Los oráculos se traducen con `UnitaryGate`.

- [ ] **Step 1: Write the failing tests**

```ts
test('exporta Bell', () => {
  expect(toQiskit(BELL)).toContain('qc.h(0)');
  expect(toQiskit(BELL)).toContain('qc.cx(0, 1)');
});
test('ida y vuelta por la URL', () => { expect(decodeCircuit(encodeCircuit(GHZ3))).toEqual(GHZ3); });
test.each(['', 'basura', encodeURIComponent('{"numQubits":11,"columns":[]}')])('texto inválido %# da null', (t) => {
  expect(decodeCircuit(t)).toBeNull();
});
test.each(REFERENCE_CASES)('coincide con Qiskit: %s', (name, circuit, expected) => {
  const s = runCircuit(circuit).state;
  expected.forEach(([re, im], i) => {
    expect(Math.abs(amplitude(s, i).re - re)).toBeLessThan(1e-10);
    expect(Math.abs(amplitude(s, i).im - im)).toBeLessThan(1e-10);
  });
});
```

- [ ] **Step 2:** Run `npx vitest run tests/quantum`. Expected: FAIL.
- [ ] **Step 3:** Implementar `qiskit.ts` y `serialize.ts`. Instalar Qiskit en un entorno virtual con `pip install -r tests/reference/requirements.txt`, correr `python tests/reference/generate.py` y versionar `expected.json`.
- [ ] **Step 4:** Run `npx vitest run tests/quantum`. Expected: PASS en las tres pruebas.
- [ ] **Step 5:** Ejecutar con Python el texto de `toQiskit` para tres circuitos de `circuits.json` y comparar con `expected.json`. Expected: mismas amplitudes.
- [ ] **Step 6: Commit** `git commit -m "feat(quantum): exportador a Qiskit, enlaces y referencia contra Qiskit"`

### Task 14: Store del editor

**Files:**
- Create: `src/components/circuit/store.ts`
- Test: `tests/circuit/store.test.ts`

**Interfaces:**
- Consumes: `Circuit`, `Operation`, `validateCircuit`, `runCircuit`, `decodeCircuit`, `encodeCircuit`.
- Produces `createCircuitStore(initial?: Circuit)`, una fábrica de Zustand para que cada `<Circuito>` de una lección tenga su propio estado, con:
  - `circuit`, `step` (columna visible, entre 0 y el número de columnas), `error: string | null`
  - `placeGate(op: Operation, column: number): void`
  - `removeGate(column: number, qubit: number): void`
  - `moveGate(from: { column: number; qubit: number }, to: { column: number; qubit: number }): void`
  - `setParam(column: number, qubit: number, index: number, value: number): void`
  - `setQubits(n: number): void`
  - `setStep(step: number): void`
  - `loadFromUrl(text: string): void`
  - `state(): StateVector`, memorizado por `circuit` y `step`

Cada acción que dejaría un circuito inválido no lo modifica y deja el motivo en `error`.

- [ ] **Step 1: Write the failing tests**

```ts
test('colocar H y CNOT arma Bell', () => { /* placeGate dos veces y probabilities(state()) */ });
test('un parámetro NaN no se aplica y deja error', () => {
  const store = createCircuitStore(RX_CIRCUIT); // RX(0.5) en q0
  store.getState().setParam(0, 0, 0, NaN);
  expect(store.getState().circuit.columns[0][0].params).toEqual([0.5]);
  expect(store.getState().error).not.toBeNull();
});
test('quitar qubits elimina las compuertas que quedan fuera', () => { /* setQubits(1) sobre Bell */ });
test('loadFromUrl con texto corrupto deja el circuito vacío y un aviso', () => { /* error contiene "enlace" */ });
test('step se ajusta si se borran columnas', () => { /* ... */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(circuit): store del editor con validación"`

### Task 15: Vistas del estado

**Files:**
- Create: `src/components/circuit/KetView.tsx`, `AmplitudeBars.tsx`, `QubitSpheres.tsx`, `Histogram.tsx`, `src/components/circuit/format.ts`
- Test: `tests/circuit/format.test.ts`, `tests/circuit/views.test.tsx`

**Interfaces:**
- Consumes: `phaseToColor`, `BASIS_COLORS` (Task 2), `BlochSphere` (Task 6), `blochVector` (Task 12), `sampleCounts` (Task 10).
- Produces:
  - `formatKet(s: StateVector, opts?: { maxTerms?: number }): string`, que omite amplitudes con módulo menor que 1e-9, escribe fracciones comunes como `1/√2` y agrega `+ …` si pasa de `maxTerms` (por defecto 8).
  - `<KetView state />`, `<AmplitudeBars state />` (altura = probabilidad, color = fase), `<QubitSpheres state />` (una esfera por qubit, con alternativa 2D), `<Histogram state shots={1024} seed />` (SVG con d3-scale).

- [ ] **Step 1: Write the failing tests**

```ts
test('formatKet de Bell', () => { expect(formatKet(bell())).toBe('1/√2 |00⟩ + 1/√2 |11⟩'); });
test('formatKet con fase', () => { expect(formatKet(minusState())).toBe('1/√2 |0⟩ − 1/√2 |1⟩'); });
test('formatKet corta en maxTerms', () => { expect(formatKet(uniform(4), { maxTerms: 3 })).toMatch(/\+ …$/); });
test('AmplitudeBars tiene una barra por estado base con etiqueta accesible', () => { /* 4 barras con aria-label "|01⟩, probabilidad 0" */ });
```

- [ ] **Step 2:** Run. Expected: FAIL.
- [ ] **Step 3:** Implementar.
- [ ] **Step 4:** Run. Expected: PASS.
- [ ] **Step 5: Commit** `git commit -m "feat(circuit): vistas de ket, amplitudes, esferas e histograma"`

### Task 16: Editor de circuitos, laboratorio y componente `<Circuito>`

**Files:**
- Create: `src/components/circuit/CircuitEditor.tsx`, `GatePalette.tsx`, `CircuitGrid.tsx`, `StepControl.tsx`, `ParamSlider.tsx`, `src/components/lesson/Circuito.tsx`, `src/app/laboratorio/page.tsx`
- Modify: `src/components/lesson/index.ts`
- Test: `tests/e2e/laboratorio.spec.ts`

**Interfaces:**
- Consumes: `createCircuitStore` (Task 14), las vistas (Task 15), `encodeCircuit` y `toQiskit` (Task 13).
- Produces:
  - `<CircuitEditor store maxQubits={10} />`
  - `<Circuito inicial={string} />` para MDX, donde `inicial` es un texto de `encodeCircuit`
  - `/laboratorio`, que lee el circuito de `?c=` al cargar y actualiza la URL con `history.replaceState` en cada cambio
  - Botones "Copiar enlace" y "Exportar a Qiskit" (descarga `circuito.py`)

Requisitos de interacción: se arrastra con ratón y con dedo, y con teclado se elige compuerta en la paleta con flechas y Enter, se mueve el cursor de la cuadrícula con flechas, Enter coloca y Supr borra. Con 10 qubits o 32 columnas la cuadrícula se desplaza dentro de su contenedor, nunca la página entera.

- [ ] **Step 1: Write the failing tests** en `tests/e2e/laboratorio.spec.ts`

```ts
test('Bell solo con teclado', async ({ page }) => { /* H en q0 col 0, CNOT q0→q1 col 1; la vista ket dice 1/√2 |00⟩ + 1/√2 |11⟩ */ });
test('GHZ de 3 qubits', async ({ page }) => { /* ... */ });
test('Grover de 2 qubits encuentra |11⟩ con probabilidad 1', async ({ page }) => { /* cargando ?c= con el circuito de circuits.json */ });
test('enlace corrupto abre vacío con aviso', async ({ page }) => {
  await page.goto('/laboratorio?c=basura');
  await expect(page.getByRole('status')).toContainText('enlace');
});
test('el paso a paso muestra el estado intermedio', async ({ page }) => { /* StepControl en 1 tras Bell muestra 1/√2 |00⟩ + 1/√2 |01⟩ */ });
test('en celular la cuadrícula de 10 qubits se desplaza sin mover la página', async ({ page }) => { /* viewport 390 × 844, scrollWidth del body igual al ancho */ });
```

- [ ] **Step 2:** Run `npm run build && npm run e2e`. Expected: FAIL.
- [ ] **Step 3:** Implementar con `@dnd-kit/core` (`PointerSensor`, `TouchSensor`, `KeyboardSensor`). Los avisos del store se muestran en un elemento con `role="status"`. Agregar un `<Circuito>` con Bell a la lección de muestra.
- [ ] **Step 4:** Run `npm test && npm run build && npm run e2e`. Expected: PASS en todo.
- [ ] **Step 5:** Desplegar. Abrir `/laboratorio` en el celular, armar Bell con el dedo, copiar el enlace y abrirlo en otro navegador. Expected: el mismo circuito.
- [ ] **Step 6: Commit** `git commit -m "feat: editor de circuitos y laboratorio libre"`

---

## Planes siguientes

Cada plan se escribe cuando el anterior está terminado, usando el simulador y los componentes de este plan.

| Plan | Fase del diseño | Contenido |
| --- | --- | --- |
| 2 | Unidad 3 | Lecciones 3.1 a 3.5, esfera arrastrable, rotaciones animadas, teleportación, BB84 y exportación a Qiskit en lección |
| 3 | Unidad 4 | Lecciones 4.1 a 4.6, algoritmos de oráculo, QFT, Shor, Grover, variacionales, ruido y plataformas |
| 4 | Unidad 2 | Lecciones 2.1 a 2.5, fotoeléctrico, Stern-Gerlach, postulados, oscilador, CHSH |
| 5 | Unidad 1 | Lecciones 1.1 a 1.3 de física clásica |
| 6 | Pulido | Glosario, accesibilidad, rendimiento (Lighthouse ≥ 90) y README de portafolio |
