import { c } from "./complex";
import { applyOperation, gateMatrix, isSingleGate } from "./gates";
import { createState } from "./state";
import { MAX_DM_QUBITS, type Complex, type Matrix2, type Operation, type StateVector } from "./types";

/** Matriz de densidad 2^n × 2^n, re e im intercalados, por filas. */
export interface DensityMatrix {
  numQubits: number;
  data: Float64Array;
}

export type Channel = {
  kind: "bitFlip" | "phaseFlip" | "depolarizing" | "amplitudeDamping" | "phaseDamping";
  p: number;
};

export function densityFromState(s: StateVector): DensityMatrix {
  if (s.numQubits > MAX_DM_QUBITS) {
    throw new RangeError(`La matriz de densidad admite como máximo ${MAX_DM_QUBITS} qubits.`);
  }
  const dim = 1 << s.numQubits;
  const a = s.data;
  const d = new Float64Array(2 * dim * dim);
  for (let r = 0; r < dim; r++) {
    for (let k = 0; k < dim; k++) {
      // ρ[r,k] = ψ_r · conj(ψ_k)
      const ar = a[2 * r], ai = a[2 * r + 1], br = a[2 * k], bi = a[2 * k + 1];
      const idx = 2 * (r * dim + k);
      d[idx] = ar * br + ai * bi;
      d[idx + 1] = ai * br - ar * bi;
    }
  }
  return { numQubits: s.numQubits, data: d };
}

/** ρ → MρM† con M = m sobre `target` controlada por `controls` (m puede no ser unitaria: Kraus). */
function applyMatrix2DM(dm: DensityMatrix, m: Matrix2, target: number, controls: number[] = []): void {
  const [m00, m01, m10, m11] = m;
  const dim = 1 << dm.numQubits;
  const bit = 1 << target;
  let mask = 0;
  for (const q of controls) mask |= 1 << q;
  const d = dm.data;
  // Izquierda: filas (i, j) de cada columna.
  for (let i = 0; i < dim; i++) {
    if (i & bit || (i & mask) !== mask) continue;
    const j = i | bit;
    for (let col = 0; col < dim; col++) {
      const pi = 2 * (i * dim + col), pj = 2 * (j * dim + col);
      const ar = d[pi], ai = d[pi + 1], br = d[pj], bi = d[pj + 1];
      d[pi] = m00.re * ar - m00.im * ai + m01.re * br - m01.im * bi;
      d[pi + 1] = m00.re * ai + m00.im * ar + m01.re * bi + m01.im * br;
      d[pj] = m10.re * ar - m10.im * ai + m11.re * br - m11.im * bi;
      d[pj + 1] = m10.re * ai + m10.im * ar + m11.re * bi + m11.im * br;
    }
  }
  // Derecha: columnas (i, j) de cada fila, multiplicando por M†.
  for (let i = 0; i < dim; i++) {
    if (i & bit || (i & mask) !== mask) continue;
    const j = i | bit;
    for (let row = 0; row < dim; row++) {
      const pi = 2 * (row * dim + i), pj = 2 * (row * dim + j);
      const ar = d[pi], ai = d[pi + 1], br = d[pj], bi = d[pj + 1];
      // x · conj(m) = (xr + i xi)(mr − i mi)
      d[pi] = ar * m00.re + ai * m00.im + br * m01.re + bi * m01.im;
      d[pi + 1] = ai * m00.re - ar * m00.im + bi * m01.re - br * m01.im;
      d[pj] = ar * m10.re + ai * m10.im + br * m11.re + bi * m11.im;
      d[pj + 1] = ai * m10.re - ar * m10.im + bi * m11.re - br * m11.im;
    }
  }
}

/** Mapa de estados base de una operación que permuta la base (SWAP, oráculos). */
function basisPermutation(numQubits: number, op: Operation): Int32Array {
  const dim = 1 << numQubits;
  const perm = new Int32Array(dim);
  for (let i = 0; i < dim; i++) {
    const s = createState(numQubits);
    s.data[0] = 0;
    s.data[2 * i] = 1;
    applyOperation(s, op);
    let to = 0;
    for (let k = 0; k < dim; k++) if (Math.abs(s.data[2 * k] - 1) < 1e-12) to = k;
    perm[i] = to;
  }
  return perm;
}

/** ρ → UρU† para cualquier operación del circuito. MEASURE es una medición sin registrar (desfasa). */
export function applyOperationDM(dm: DensityMatrix, op: Operation): void {
  const controls = op.controls ?? [];
  const dim = 1 << dm.numQubits;
  switch (op.gate) {
    case "CNOT":
    case "CCX":
      applyMatrix2DM(dm, gateMatrix("X"), op.targets[0], controls);
      return;
    case "CZ":
      applyMatrix2DM(dm, gateMatrix("Z"), op.targets[0], controls);
      return;
    case "SWAP":
    case "ORACLE": {
      const perm = basisPermutation(dm.numQubits, op);
      const src = new Float64Array(dm.data);
      for (let r = 0; r < dim; r++) {
        for (let k = 0; k < dim; k++) {
          const to = 2 * (perm[r] * dim + perm[k]);
          dm.data[to] = src[2 * (r * dim + k)];
          dm.data[to + 1] = src[2 * (r * dim + k) + 1];
        }
      }
      return;
    }
    case "MEASURE": {
      const bit = 1 << op.targets[0];
      for (let r = 0; r < dim; r++) {
        for (let k = 0; k < dim; k++) {
          if ((r & bit) !== (k & bit)) {
            dm.data[2 * (r * dim + k)] = 0;
            dm.data[2 * (r * dim + k) + 1] = 0;
          }
        }
      }
      return;
    }
    default:
      if (!isSingleGate(op.gate)) throw new TypeError(`Compuerta desconocida: ${op.gate}`);
      applyMatrix2DM(dm, gateMatrix(op.gate, op.params), op.targets[0], controls);
  }
}

function krausOperators(ch: Channel): Matrix2[] {
  const p = ch.p;
  const z = c(0);
  const k = (a: number) => Math.sqrt(a);
  switch (ch.kind) {
    case "bitFlip":
      return [[c(k(1 - p)), z, z, c(k(1 - p))], [z, c(k(p)), c(k(p)), z]];
    case "phaseFlip":
      return [[c(k(1 - p)), z, z, c(k(1 - p))], [c(k(p)), z, z, c(-k(p))]];
    case "depolarizing": {
      const a = k(1 - (3 * p) / 4);
      const b = k(p / 4);
      return [
        [c(a), z, z, c(a)],
        [z, c(b), c(b), z],
        [z, c(0, -b), c(0, b), z],
        [c(b), z, z, c(-b)],
      ];
    }
    case "amplitudeDamping":
      return [[c(1), z, z, c(k(1 - p))], [z, c(k(p)), z, z]];
    case "phaseDamping":
      return [[c(1), z, z, c(k(1 - p))], [z, z, z, c(k(p))]];
    default:
      throw new TypeError("Canal de ruido desconocido.");
  }
}

/** ρ → Σ K ρ K† sobre el qubit `target`. Lanza RangeError si p no está en [0, 1]. */
export function applyChannel(dm: DensityMatrix, ch: Channel, target: number): void {
  if (typeof ch.p !== "number" || !(ch.p >= 0 && ch.p <= 1)) {
    throw new RangeError("La probabilidad del canal debe estar entre 0 y 1.");
  }
  const acc = new Float64Array(dm.data.length);
  for (const K of krausOperators(ch)) {
    const part: DensityMatrix = { numQubits: dm.numQubits, data: new Float64Array(dm.data) };
    applyMatrix2DM(part, K, target);
    for (let i = 0; i < acc.length; i++) acc[i] += part.data[i];
  }
  dm.data.set(acc);
}

export function trace(dm: DensityMatrix): Complex {
  const dim = 1 << dm.numQubits;
  let re = 0, im = 0;
  for (let i = 0; i < dim; i++) {
    re += dm.data[2 * (i * dim + i)];
    im += dm.data[2 * (i * dim + i) + 1];
  }
  return { re, im };
}

/** Tr(ρ²); para ρ hermítica es la suma de |ρ_ij|². */
export function purity(dm: DensityMatrix): number {
  let s = 0;
  for (let i = 0; i < dm.data.length; i++) s += dm.data[i] * dm.data[i];
  return s;
}

/** Matriz 2×2 del qubit q tras trazar el resto. */
export function reducedQubit(dm: DensityMatrix, q: number): Matrix2 {
  const dim = 1 << dm.numQubits;
  const bit = 1 << q;
  const out = [c(0), c(0), c(0), c(0)];
  for (let i = 0; i < dim; i++) {
    if (i & bit) continue;
    const j = i | bit;
    const pairs: [number, number, number][] = [[0, i, i], [1, i, j], [2, j, i], [3, j, j]];
    for (const [slot, r, k] of pairs) {
      out[slot].re += dm.data[2 * (r * dim + k)];
      out[slot].im += dm.data[2 * (r * dim + k) + 1];
    }
  }
  return out as unknown as Matrix2;
}

function reducedFromState(s: StateVector, q: number): Matrix2 {
  const dim = 1 << s.numQubits;
  const bit = 1 << q;
  const a = s.data;
  let p0 = 0, p1 = 0, re01 = 0, im01 = 0;
  for (let i = 0; i < dim; i++) {
    if (i & bit) continue;
    const j = i | bit;
    const ar = a[2 * i], ai = a[2 * i + 1], br = a[2 * j], bi = a[2 * j + 1];
    p0 += ar * ar + ai * ai;
    p1 += br * br + bi * bi;
    // ρ01 += ψ_i · conj(ψ_j)
    re01 += ar * br + ai * bi;
    im01 += ai * br - ar * bi;
  }
  return [c(p0), c(re01, im01), c(re01, -im01), c(p1)];
}

/** Vector de Bloch (x, y, z) del qubit q. Longitud < 1 si está mezclado o entrelazado. */
export function blochVector(source: StateVector | DensityMatrix, q: number): [number, number, number] {
  const dim = 1 << source.numQubits;
  const isDM = source.data.length === 2 * dim * dim; // un vector de estado mide 2·dim
  const r = isDM ? reducedQubit(source as DensityMatrix, q) : reducedFromState(source as StateVector, q);
  // ρ = (I + xX + yY + zZ)/2 → ρ01 = (x − iy)/2. Sumar 0 quita los −0.
  return [2 * r[1].re + 0, -2 * r[1].im + 0, r[0].re - r[3].re + 0];
}
