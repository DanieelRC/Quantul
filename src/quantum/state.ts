import { MAX_QUBITS, type Complex, type Matrix2, type StateVector } from "./types";

export function assertQubitCount(numQubits: number, max = MAX_QUBITS): void {
  if (!Number.isInteger(numQubits) || numQubits < 1 || numQubits > max) {
    throw new RangeError(`El número de qubits debe ser un entero entre 1 y ${max} (se recibió ${numQubits}).`);
  }
}

/** Estado |0…0⟩ de n qubits. */
export function createState(numQubits: number): StateVector {
  assertQubitCount(numQubits);
  const data = new Float64Array(2 << numQubits);
  data[0] = 1;
  return { numQubits, data };
}

export function amplitude(s: StateVector, index: number): Complex {
  return { re: s.data[2 * index], im: s.data[2 * index + 1] };
}

export function norm(s: StateVector): number {
  let sum = 0;
  for (let i = 0; i < s.data.length; i++) sum += s.data[i] * s.data[i];
  return Math.sqrt(sum);
}

export function cloneState(s: StateVector): StateVector {
  return { numQubits: s.numQubits, data: new Float64Array(s.data) };
}

/**
 * Aplica una matriz 2×2 al qubit `target`, en sitio. Con `controls`, solo actúa en los índices
 * donde todos los qubits de control valen 1. El qubit 0 es el bit menos significativo (Qiskit).
 */
export function applyMatrix2(s: StateVector, m: Matrix2, target: number, controls: number[] = []): void {
  const [m00, m01, m10, m11] = m;
  const bit = 1 << target;
  let mask = 0;
  for (const q of controls) mask |= 1 << q;
  const dim = 1 << s.numQubits;
  const d = s.data;
  for (let i = 0; i < dim; i++) {
    if (i & bit || (i & mask) !== mask) continue;
    const j = i | bit;
    const ar = d[2 * i], ai = d[2 * i + 1];
    const br = d[2 * j], bi = d[2 * j + 1];
    d[2 * i] = m00.re * ar - m00.im * ai + m01.re * br - m01.im * bi;
    d[2 * i + 1] = m00.re * ai + m00.im * ar + m01.re * bi + m01.im * br;
    d[2 * j] = m10.re * ar - m10.im * ai + m11.re * br - m11.im * bi;
    d[2 * j + 1] = m10.re * ai + m10.im * ar + m11.re * bi + m11.im * br;
  }
}
