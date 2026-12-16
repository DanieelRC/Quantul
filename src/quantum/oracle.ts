import type { OracleSpec, StateVector } from "./types";

export type { OracleSpec } from "./types";

/** Mensaje de error en español si el oráculo no es válido para `numInputs` qubits, o null. */
export function validateOracle(spec: OracleSpec, numInputs: number): string | null {
  const size = 1 << numInputs;
  if (spec.kind === "permutation") {
    const t = spec.table;
    if (!Array.isArray(t) || t.length !== size) return `La permutación debe tener ${size} entradas, una por cada valor de los qubits.`;
    const seen = new Set<number>();
    for (const v of t) {
      if (!Number.isInteger(v) || v < 0 || v >= size) return `La permutación solo puede usar valores entre 0 y ${size - 1}.`;
      seen.add(v);
    }
    if (seen.size !== size) return "La tabla no es una permutación: repite valores y deja otros sin usar.";
    return null;
  }
  if (spec.kind === "boolean") {
    const t = spec.truthTable;
    if (!Array.isArray(t) || t.length !== size) return `La tabla de verdad debe tener ${size} valores, uno por cada entrada.`;
    if (t.some((v) => v !== 0 && v !== 1)) return "La tabla de verdad solo puede contener 0 y 1.";
    if (!Number.isInteger(spec.output) || spec.output < 0) return "El qubit de salida del oráculo no es válido.";
    return null;
  }
  return "Tipo de oráculo desconocido.";
}

/** Valor de los qubits `inputs` dentro del índice i (inputs[j] es el bit j del valor). */
function subvalue(i: number, inputs: number[]): number {
  let x = 0;
  for (let j = 0; j < inputs.length; j++) if (i & (1 << inputs[j])) x |= 1 << j;
  return x;
}

/** Aplica el oráculo en sitio. Para "boolean", `inputs` son los qubits de x y `spec.output` el qubit y. */
export function applyOracle(s: StateVector, spec: OracleSpec, inputs: number[]): void {
  const dim = 1 << s.numQubits;
  const d = s.data;
  if (spec.kind === "permutation") {
    let mask = 0;
    for (const q of inputs) mask |= 1 << q;
    const out = new Float64Array(d.length);
    for (let i = 0; i < dim; i++) {
      const y = spec.table[subvalue(i, inputs)];
      let j = i & ~mask;
      for (let k = 0; k < inputs.length; k++) if (y & (1 << k)) j |= 1 << inputs[k];
      out[2 * j] = d[2 * i];
      out[2 * j + 1] = d[2 * i + 1];
    }
    d.set(out);
    return;
  }
  const bit = 1 << spec.output;
  for (let i = 0; i < dim; i++) {
    if (i & bit || spec.truthTable[subvalue(i, inputs)] !== 1) continue;
    const j = i | bit;
    const re = d[2 * i], im = d[2 * i + 1];
    d[2 * i] = d[2 * j];
    d[2 * i + 1] = d[2 * j + 1];
    d[2 * j] = re;
    d[2 * j + 1] = im;
  }
}
