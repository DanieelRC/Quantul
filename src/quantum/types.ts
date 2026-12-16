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
