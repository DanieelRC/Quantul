import { createStore, type StoreApi } from "zustand/vanilla";
import { MAX_COLUMNS, qubitsOf, runCircuit, validateCircuit, type Circuit } from "@/quantum/circuit";
import { decodeCircuit } from "@/quantum/serialize";
import { createState } from "@/quantum/state";
import { MAX_QUBITS, type Operation, type StateVector } from "@/quantum/types";

export type Cell = { column: number; qubit: number };

export interface CircuitStore {
  circuit: Circuit;
  /** Columna visible: se muestra el estado tras las columnas [0, step). */
  step: number;
  error: string | null;
  placeGate: (op: Operation, column: number) => void;
  removeGate: (column: number, qubit: number) => void;
  moveGate: (from: Cell, to: Cell) => void;
  /** Reemplaza la operación que toca `qubit` en `column` por `op` (por ejemplo, para cambiar su control). */
  updateGate: (column: number, qubit: number, op: Operation) => void;
  setParam: (column: number, qubit: number, index: number, value: number) => void;
  setQubits: (n: number) => void;
  setStep: (step: number) => void;
  loadFromUrl: (text: string) => void;
  clearError: () => void;
  state: () => StateVector;
}

const EMPTY: Circuit = { numQubits: 2, columns: [] };

const cloneOp = (op: Operation): Operation => JSON.parse(JSON.stringify(op));
const cloneCircuit = (c: Circuit): Circuit => JSON.parse(JSON.stringify(c));

function trimEnd(columns: Operation[][]): Operation[][] {
  let end = columns.length;
  while (end > 0 && columns[end - 1].length === 0) end--;
  return columns.slice(0, end);
}

function shiftOp(op: Operation, d: number): Operation {
  const o = cloneOp(op);
  o.targets = o.targets.map((q) => q + d);
  if (o.controls) o.controls = o.controls.map((q) => q + d);
  if (o.oracle?.kind === "boolean") o.oracle.output += d;
  return o;
}

/** Inserta `op` en la columna, quitando lo que ocupe sus qubits (rellena columnas vacías si hace falta). */
function withOp(c: Circuit, op: Operation, column: number): Circuit {
  const next = cloneCircuit(c);
  while (next.columns.length <= column && next.columns.length <= MAX_COLUMNS) next.columns.push([]);
  if (column < 0 || column >= next.columns.length) return next;
  const qs = new Set(qubitsOf(op));
  next.columns[column] = next.columns[column].filter((o) => !qubitsOf(o).some((q) => qs.has(q)));
  next.columns[column].push(cloneOp(op));
  return next;
}

/** Fábrica de stores: cada editor (de una lección o del laboratorio) tiene el suyo. */
export function createCircuitStore(initial: Circuit = EMPTY): StoreApi<CircuitStore> {
  let cache: { circuit: Circuit; step: number; state: StateVector } | null = null;

  return createStore<CircuitStore>()((set, get) => {
    /** Aplica un circuito candidato si es válido; si no, deja el motivo en `error`. */
    const commit = (candidate: Circuit) => {
      const c = { ...candidate, columns: trimEnd(candidate.columns) };
      const v = validateCircuit(c);
      if (!v.ok) {
        set({ error: v.error });
        return;
      }
      const { step, circuit } = get();
      const atEnd = step >= circuit.columns.length;
      set({ circuit: c, step: atEnd ? c.columns.length : Math.min(step, c.columns.length), error: null });
    };

    const findOp = (column: number, qubit: number): Operation | undefined =>
      get().circuit.columns[column]?.find((o) => qubitsOf(o).includes(qubit));

    const start = validateCircuit(initial).ok ? cloneCircuit(initial) : cloneCircuit(EMPTY);

    return {
      circuit: start,
      step: start.columns.length,
      error: null,

      placeGate: (op, column) => {
        if (!Number.isInteger(column) || column < 0 || column >= MAX_COLUMNS) {
          set({ error: `Solo hay ${MAX_COLUMNS} columnas disponibles.` });
          return;
        }
        commit(withOp(get().circuit, op, column));
      },

      removeGate: (column, qubit) => {
        const op = findOp(column, qubit);
        if (!op) return;
        const next = cloneCircuit(get().circuit);
        next.columns[column] = next.columns[column].filter((o) => !qubitsOf(o).includes(qubit));
        commit(next);
      },

      moveGate: (from, to) => {
        const op = findOp(from.column, from.qubit);
        if (!op) return;
        if (to.column < 0 || to.column >= MAX_COLUMNS) {
          set({ error: `Solo hay ${MAX_COLUMNS} columnas disponibles.` });
          return;
        }
        const moved = shiftOp(op, to.qubit - from.qubit);
        const without = cloneCircuit(get().circuit);
        without.columns[from.column] = without.columns[from.column].filter((o) => !qubitsOf(o).includes(from.qubit));
        commit(withOp(without, moved, to.column));
      },

      updateGate: (column, qubit, op) => {
        if (!findOp(column, qubit)) return;
        const without = cloneCircuit(get().circuit);
        without.columns[column] = without.columns[column].filter((o) => !qubitsOf(o).includes(qubit));
        commit(withOp(without, op, column));
      },

      setParam: (column, qubit, index, value) => {
        if (typeof value !== "number" || Number.isNaN(value) || !Number.isFinite(value)) {
          set({ error: "El parámetro debe ser un número." });
          return;
        }
        const op = findOp(column, qubit);
        if (!op || !op.params || index < 0 || index >= op.params.length) return;
        const next = cloneCircuit(get().circuit);
        const target = next.columns[column].find((o) => qubitsOf(o).includes(qubit))!;
        target.params![index] = value;
        commit(next);
      },

      setQubits: (n) => {
        if (!Number.isInteger(n) || n < 1 || n > MAX_QUBITS) {
          set({ error: `El circuito puede tener entre 1 y ${MAX_QUBITS} qubits.` });
          return;
        }
        const c = get().circuit;
        commit({
          numQubits: n,
          columns: c.columns.map((col) => col.filter((o) => qubitsOf(o).every((q) => q < n))),
        });
      },

      setStep: (step) => {
        const len = get().circuit.columns.length;
        set({ step: Math.max(0, Math.min(Number.isFinite(step) ? Math.round(step) : len, len)) });
      },

      loadFromUrl: (text) => {
        const c = decodeCircuit(text);
        if (!c) {
          set({
            circuit: cloneCircuit(EMPTY),
            step: 0,
            error: "No se pudo abrir el circuito del enlace: está incompleto o no es válido. Empieza uno nuevo aquí.",
          });
          return;
        }
        set({ circuit: c, step: c.columns.length, error: null });
      },

      clearError: () => set({ error: null }),

      state: () => {
        const { circuit, step } = get();
        if (cache && cache.circuit === circuit && cache.step === step) return cache.state;
        let state: StateVector;
        try {
          state = runCircuit(circuit, { upToColumn: step }).state;
        } catch {
          state = createState(circuit.numQubits);
        }
        cache = { circuit, step, state };
        return state;
      },
    };
  });
}
