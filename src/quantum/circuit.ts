import { applyOperation, isSingleGate, PARAM_COUNT } from "./gates";
import { createRng, measureQubit } from "./measure";
import { validateOracle } from "./oracle";
import { createState } from "./state";
import { MAX_QUBITS, type Operation, type StateVector } from "./types";

export const MAX_COLUMNS = 32;

export interface Circuit {
  numQubits: number;
  columns: Operation[][];
}

export type Validation = { ok: true } | { ok: false; error: string };

const isInt = (x: unknown): x is number => typeof x === "number" && Number.isInteger(x);
const isIntArray = (x: unknown): x is number[] => Array.isArray(x) && x.every(isInt);

/** Qubits que toca una operación (objetivos, controles y salida del oráculo). */
export function qubitsOf(op: Operation): number[] {
  const qs = [...op.targets, ...(op.controls ?? [])];
  if (op.gate === "ORACLE" && op.oracle?.kind === "boolean") qs.push(op.oracle.output);
  return qs;
}

function validateOperation(op: unknown, n: number, where: string): string | null {
  if (typeof op !== "object" || op === null) return `${where}: la operación no es válida.`;
  const o = op as Partial<Operation>;
  const gate = o.gate;
  if (typeof gate !== "string") return `${where}: falta el nombre de la compuerta.`;
  if (!isIntArray(o.targets) || o.targets.length === 0) return `${where}: la compuerta ${gate} no tiene qubits objetivo.`;
  if (o.controls !== undefined && !isIntArray(o.controls)) return `${where}: los controles de ${gate} no son válidos.`;
  const targets = o.targets;
  const controls = o.controls ?? [];

  const expect = (t: number, cMin: number, cMax: number): string | null => {
    if (targets.length !== t) return `${where}: ${gate} actúa sobre ${t} qubit(s) objetivo.`;
    if (controls.length < cMin || controls.length > cMax) {
      return cMin === cMax
        ? `${where}: ${gate} necesita ${cMin} control(es).`
        : `${where}: ${gate} necesita entre ${cMin} y ${cMax} controles.`;
    }
    return null;
  };

  let err: string | null = null;
  if (isSingleGate(gate)) {
    err = expect(1, 0, n - 1);
    const count = PARAM_COUNT[gate];
    const params = o.params ?? [];
    if (!err && (!Array.isArray(params) || params.length !== count)) err = `${where}: ${gate} necesita ${count} parámetro(s).`;
    if (!err && params.some((p) => typeof p !== "number" || !Number.isFinite(p))) err = `${where}: un parámetro de ${gate} no es un número.`;
  } else if (gate === "CNOT" || gate === "CZ") err = expect(1, 1, n - 1);
  else if (gate === "CCX") err = expect(1, 2, 2);
  else if (gate === "SWAP") err = expect(2, 0, n - 2);
  else if (gate === "MEASURE") err = expect(1, 0, 0);
  else if (gate === "ORACLE") {
    if (controls.length) err = `${where}: el oráculo no admite controles.`;
    else if (!o.oracle) err = `${where}: falta la definición del oráculo.`;
    else {
      err = validateOracle(o.oracle, targets.length);
      if (err) err = `${where}: ${err}`;
      else if (o.oracle.kind === "boolean" && targets.includes(o.oracle.output)) err = `${where}: la salida del oráculo no puede ser una de sus entradas.`;
    }
  } else err = `${where}: la compuerta ${gate} no existe.`;
  if (err) return err;

  const qs = qubitsOf(o as Operation);
  if (qs.some((q) => q < 0 || q >= n)) return `${where}: ${gate} usa un qubit fuera del circuito (hay ${n}).`;
  if (new Set(qs).size !== qs.length) return `${where}: ${gate} usa el mismo qubit como control y objetivo.`;
  return null;
}

export function validateCircuit(c: Circuit): Validation {
  if (typeof c !== "object" || c === null) return { ok: false, error: "El circuito no es válido." };
  const n = c.numQubits;
  if (!isInt(n) || n < 1 || n > MAX_QUBITS) return { ok: false, error: `El circuito debe tener entre 1 y ${MAX_QUBITS} qubits.` };
  if (!Array.isArray(c.columns)) return { ok: false, error: "El circuito no tiene columnas válidas." };
  if (c.columns.length > MAX_COLUMNS) return { ok: false, error: `El circuito puede tener como máximo ${MAX_COLUMNS} columnas.` };
  for (let col = 0; col < c.columns.length; col++) {
    const ops = c.columns[col];
    if (!Array.isArray(ops)) return { ok: false, error: `La columna ${col + 1} no es válida.` };
    const used = new Set<number>();
    for (const op of ops) {
      const err = validateOperation(op, n, `Columna ${col + 1}`);
      if (err) return { ok: false, error: err };
      for (const q of qubitsOf(op)) {
        if (used.has(q)) return { ok: false, error: `Columna ${col + 1}: dos operaciones usan el qubit ${q}.` };
        used.add(q);
      }
    }
  }
  return { ok: true };
}

/** Ejecuta las columnas [0, upToColumn). Lanza RangeError si el circuito no es válido. */
export function runCircuit(
  c: Circuit,
  opts: { upToColumn?: number; seed?: number } = {},
): { state: StateVector; measured: Record<number, 0 | 1> } {
  const v = validateCircuit(c);
  if (!v.ok) throw new RangeError(v.error);
  const end = Math.max(0, Math.min(opts.upToColumn ?? c.columns.length, c.columns.length));
  const rng = createRng(opts.seed ?? 1);
  const state = createState(c.numQubits);
  const measured: Record<number, 0 | 1> = {};
  for (let col = 0; col < end; col++) {
    for (const op of c.columns[col]) {
      if (op.gate === "MEASURE") measured[op.targets[0]] = measureQubit(state, op.targets[0], rng);
      else applyOperation(state, op);
    }
  }
  return { state, measured };
}
