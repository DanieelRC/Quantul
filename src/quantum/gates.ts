import { c, expi, mul } from "./complex";
import { applyMatrix2 } from "./state";
import type { Matrix2, Operation, SingleGate, StateVector } from "./types";

export type { SingleGate, GateName, Operation } from "./types";

export const SINGLE_GATES: readonly SingleGate[] = ["I", "X", "Y", "Z", "H", "S", "Sdg", "T", "Tdg", "RX", "RY", "RZ", "P", "U"];

export const PARAM_COUNT: Record<SingleGate, number> = {
  I: 0, X: 0, Y: 0, Z: 0, H: 0, S: 0, Sdg: 0, T: 0, Tdg: 0, RX: 1, RY: 1, RZ: 1, P: 1, U: 3,
};

export function isSingleGate(name: string): name is SingleGate {
  return (SINGLE_GATES as readonly string[]).includes(name);
}

const s2 = Math.SQRT1_2;
const FIXED: Partial<Record<SingleGate, Matrix2>> = {
  I: [c(1), c(0), c(0), c(1)],
  X: [c(0), c(1), c(1), c(0)],
  Y: [c(0), c(0, -1), c(0, 1), c(0)],
  Z: [c(1), c(0), c(0), c(-1)],
  H: [c(s2), c(s2), c(s2), c(-s2)],
  S: [c(1), c(0), c(0), c(0, 1)],
  Sdg: [c(1), c(0), c(0), c(0, -1)],
  T: [c(1), c(0), c(0), c(s2, s2)],
  Tdg: [c(1), c(0), c(0), c(s2, -s2)],
};

/** Matriz 2×2 de una compuerta de un qubit, con las convenciones de Qiskit. Lanza TypeError si faltan parámetros o alguno es NaN. */
export function gateMatrix(name: SingleGate, params: number[] = []): Matrix2 {
  const n = PARAM_COUNT[name];
  if (n === undefined) throw new TypeError(`Compuerta desconocida: ${name}`);
  if (params.length < n) throw new TypeError(`La compuerta ${name} necesita ${n} parámetro(s).`);
  for (let i = 0; i < n; i++) {
    if (typeof params[i] !== "number" || Number.isNaN(params[i]) || !Number.isFinite(params[i])) {
      throw new TypeError(`El parámetro ${i + 1} de ${name} no es un número válido.`);
    }
  }
  const fixed = FIXED[name];
  if (fixed) return fixed;
  const [a, b, l] = params;
  const ch = Math.cos(a / 2);
  const sh = Math.sin(a / 2);
  switch (name) {
    case "RX":
      return [c(ch), c(0, -sh), c(0, -sh), c(ch)];
    case "RY":
      return [c(ch), c(-sh), c(sh), c(ch)];
    case "RZ":
      return [expi(-a / 2), c(0), c(0), expi(a / 2)];
    case "P":
      return [c(1), c(0), c(0), expi(a)];
    case "U":
      return [c(ch), mul(expi(l), c(-sh)), mul(expi(b), c(sh)), mul(expi(b + l), c(ch))];
    default:
      throw new TypeError(`Compuerta desconocida: ${name}`);
  }
}

/** Intercambia los qubits a y b en sitio (con controles opcionales). */
function applySwap(s: StateVector, a: number, b: number, controls: number[]): void {
  const ba = 1 << a;
  const bb = 1 << b;
  let mask = 0;
  for (const q of controls) mask |= 1 << q;
  const d = s.data;
  const dim = 1 << s.numQubits;
  for (let i = 0; i < dim; i++) {
    // i tiene a = 1 y b = 0; su pareja j tiene a = 0 y b = 1.
    if (!(i & ba) || i & bb || (i & mask) !== mask) continue;
    const j = (i & ~ba) | bb;
    const re = d[2 * i], im = d[2 * i + 1];
    d[2 * i] = d[2 * j];
    d[2 * i + 1] = d[2 * j + 1];
    d[2 * j] = re;
    d[2 * j + 1] = im;
  }
}

let oracleHandler: ((s: StateVector, op: Operation) => void) | null = null;
/** Lo registra oracle.ts para que applyOperation delegue ORACLE sin dependencia circular. */
export function registerOracleHandler(fn: (s: StateVector, op: Operation) => void): void {
  oracleHandler = fn;
}

/** Aplica una operación al vector de estado, en sitio. MEASURE se ejecuta en runCircuit. */
export function applyOperation(s: StateVector, op: Operation): void {
  const controls = op.controls ?? [];
  switch (op.gate) {
    case "CNOT":
      applyMatrix2(s, gateMatrix("X"), op.targets[0], controls);
      return;
    case "CZ":
      applyMatrix2(s, gateMatrix("Z"), op.targets[0], controls);
      return;
    case "CCX":
      applyMatrix2(s, gateMatrix("X"), op.targets[0], controls);
      return;
    case "SWAP":
      applySwap(s, op.targets[0], op.targets[1], controls);
      return;
    case "ORACLE":
      if (!oracleHandler) throw new Error("Los oráculos no están disponibles: importa @/quantum/oracle.");
      oracleHandler(s, op);
      return;
    case "MEASURE":
      throw new Error("MEASURE se aplica con runCircuit o measureQubit.");
    default:
      applyMatrix2(s, gateMatrix(op.gate, op.params), op.targets[0], controls);
  }
}
