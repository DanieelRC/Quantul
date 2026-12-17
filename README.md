# Quantul

App didáctica de computación cuántica en español: lecciones con figuras 2D y 3D manipulables, ecuaciones guiadas paso a paso y un simulador de circuitos propio que corre en el navegador.

## Comandos

- `npm run dev` servidor de desarrollo
- `npm run build` genera el sitio estático en `out/`
- `npm test` pruebas de Vitest
- `npm run e2e` pruebas de Playwright contra `out/` en el puerto 4173 (corre `npm run build` antes)

## Lecciones publicadas

Unidad 3, Fundamentos de cómputo cuántico:

- 3.1 Qubits y mediciones: esfera de Bloch arrastrable y medición en las bases Z, X e Y con histograma.
- 3.2 Compuertas cuánticas: cada compuerta de un qubit como un giro animado de la esfera alrededor de su eje.
- 3.3 Circuitos cuánticos: estados de Bell y GHZ, medición parcial y no clonación, en el editor de circuitos.
- 3.4 Protocolos cuánticos: teleportación paso a paso con tres esferas, codificación superdensa y BB84 con espía.
- 3.5 Programación cuántica: el circuito junto a su código Qiskit, que se actualiza al editar.

Cada lección es un MDX en `content/unidad-<n>/` dividido en `<Seccion titulo="…" figura={…}>`: en escritorio la figura queda fija a la derecha del texto y en celular va arriba. Cada sección lleva `<Idea>`, `<EcuacionGuiada>`, `<PruebaloTu>` y un `<Puente>` hacia la siguiente; `<Resalta id="…">` resalta en la figura la parte que nombra el texto. Todo circuito que muestran las lecciones está en `tests/reference/circuits.json` y se compara contra Qiskit.

## Simulador

`src/quantum/` es TypeScript puro, sin React: vector de estado de hasta 10 qubits, matriz de densidad de hasta 4, compuertas con las convenciones de Qiskit (el qubit 0 es el bit menos significativo), oráculos, medición con semilla, canales de ruido, exportador a Qiskit y enlaces comprimidos. `bloch-ops.ts` traduce cada compuerta de un qubit a un giro de la esfera, y `protocols/` contiene la teleportación y BB84 sobre el mismo simulador.

Los resultados se comparan contra Qiskit con tolerancia 1e-10. Para regenerar los valores de referencia:

```
python -m venv .venv
.venv/Scripts/python -m pip install -r tests/reference/requirements.txt
.venv/Scripts/python tests/reference/generate.py
```

`scripts/fix-segments.mjs` corre después de `next build`: en Windows, Next 16.5 exporta los archivos de prefetch como carpetas y este paso los deja con el nombre que espera el navegador. En Linux no cambia nada.

## Dirección visual

"Pizarra nocturna": fondo azul marino profundo (#121A2E) con texto marfil (#ECE8DD) y tema claro opcional. Las lecciones se leen en Literata, una serif diseñada para lectura larga, y la interfaz usa Instrument Sans. El color siempre significa lo mismo: la fase de una amplitud usa una rueda de color continua (fase 0 en rojo, una vuelta cada 2π), |0⟩ es turquesa (#4FD1C5), |1⟩ es ámbar (#F5A524) y lo clásico es gris (#A7A9AE). El acento azul (#8DB4FF) se reserva para lo que se puede tocar. Las tres propuestas originales están en `docs/design/direcciones-visuales.html`.
