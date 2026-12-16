export type Complex = { re: number; im: number };
/** Matriz 2×2 en orden [m00, m01, m10, m11]. */
export type Matrix2 = readonly [Complex, Complex, Complex, Complex];
/** Vector de estado: partes real e imaginaria intercaladas, longitud 2^(n+1). */
export interface StateVector {
  numQubits: number;
  data: Float64Array;
}
export const MAX_QUBITS = 10;
export const MAX_DM_QUBITS = 4;

export type SingleGate = "I" | "X" | "Y" | "Z" | "H" | "S" | "Sdg" | "T" | "Tdg" | "RX" | "RY" | "RZ" | "P" | "U";
export type GateName = SingleGate | "CNOT" | "CZ" | "SWAP" | "CCX" | "ORACLE" | "MEASURE";

/** Oráculo: permutación de estados base o función booleana f(x) con |x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩. */
export type OracleSpec =
  | { kind: "permutation"; table: number[] }
  | { kind: "boolean"; truthTable: (0 | 1)[]; output: number };

export interface Operation {
  gate: GateName;
  targets: number[];
  controls?: number[];
  params?: number[];
  oracle?: OracleSpec;
}
