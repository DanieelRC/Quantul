import type { StateVector } from "./types";

export function probabilities(s: StateVector): Float64Array {
  const dim = 1 << s.numQubits;
  const p = new Float64Array(dim);
  for (let i = 0; i < dim; i++) p[i] = s.data[2 * i] ** 2 + s.data[2 * i + 1] ** 2;
  return p;
}

/** Generador mulberry32 con semilla: valores en [0, 1). */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Cadena de bits con el qubit n−1 a la izquierda (como Qiskit). */
export function bitstring(index: number, numQubits: number): string {
  return index.toString(2).padStart(numQubits, "0");
}

/** Conteos de `shots` mediciones de todos los qubits, reproducibles con `seed`. */
export function sampleCounts(s: StateVector, shots: number, seed: number): Record<string, number> {
  const p = probabilities(s);
  const cdf = new Float64Array(p.length);
  let acc = 0;
  for (let i = 0; i < p.length; i++) {
    acc += p[i];
    cdf[i] = acc;
  }
  const rng = createRng(seed);
  const counts: Record<string, number> = {};
  for (let k = 0; k < shots; k++) {
    const r = rng() * acc;
    let lo = 0;
    let hi = cdf.length - 1;
    while (lo < hi) {
      const mid = (lo + hi) >> 1;
      if (cdf[mid] > r) hi = mid;
      else lo = mid + 1;
    }
    // Saltar estados con probabilidad cero que comparten el mismo valor acumulado.
    while (p[lo] === 0 && lo < cdf.length - 1) lo++;
    const key = bitstring(lo, s.numQubits);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** Proyecta el qubit q sobre `result` y renormaliza en sitio; devuelve la probabilidad que tenía ese resultado. */
export function collapseQubit(s: StateVector, q: number, result: 0 | 1): number {
  const bit = 1 << q;
  const dim = 1 << s.numQubits;
  const d = s.data;
  let p1 = 0;
  for (let i = 0; i < dim; i++) if (i & bit) p1 += d[2 * i] ** 2 + d[2 * i + 1] ** 2;
  const keep = result === 1 ? p1 : 1 - p1;
  const k = keep > 0 ? 1 / Math.sqrt(keep) : 0;
  for (let i = 0; i < dim; i++) {
    const match = (i & bit ? 1 : 0) === result;
    d[2 * i] = match ? d[2 * i] * k : 0;
    d[2 * i + 1] = match ? d[2 * i + 1] * k : 0;
  }
  return keep;
}

/** Mide el qubit q: colapsa y renormaliza el estado en sitio. */
export function measureQubit(s: StateVector, q: number, rng: () => number): 0 | 1 {
  const bit = 1 << q;
  const dim = 1 << s.numQubits;
  const d = s.data;
  let p1 = 0;
  for (let i = 0; i < dim; i++) if (i & bit) p1 += d[2 * i] ** 2 + d[2 * i + 1] ** 2;
  const result: 0 | 1 = rng() < p1 ? 1 : 0;
  collapseQubit(s, q, result);
  return result;
}
