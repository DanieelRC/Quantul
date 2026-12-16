import type { GateName, Operation } from "@/quantum/types";

export type PaletteGate = Exclude<GateName, "ORACLE">;

export const PALETTE: { gate: PaletteGate; label: string; name: string }[] = [
  { gate: "H", label: "H", name: "Hadamard" },
  { gate: "X", label: "X", name: "Pauli X, negación" },
  { gate: "Y", label: "Y", name: "Pauli Y" },
  { gate: "Z", label: "Z", name: "Pauli Z, cambio de fase" },
  { gate: "S", label: "S", name: "fase de π/2" },
  { gate: "Sdg", label: "S†", name: "fase de −π/2" },
  { gate: "T", label: "T", name: "fase de π/4" },
  { gate: "Tdg", label: "T†", name: "fase de −π/4" },
  { gate: "RX", label: "RX", name: "rotación en x" },
  { gate: "RY", label: "RY", name: "rotación en y" },
  { gate: "RZ", label: "RZ", name: "rotación en z" },
  { gate: "P", label: "P", name: "fase φ" },
  { gate: "U", label: "U", name: "rotación general" },
  { gate: "CNOT", label: "CNOT", name: "X controlada" },
  { gate: "CZ", label: "CZ", name: "Z controlada" },
  { gate: "CCX", label: "CCX", name: "Toffoli" },
  { gate: "SWAP", label: "SWAP", name: "intercambio" },
  { gate: "MEASURE", label: "M", name: "medir" },
];

export const PARAM_NAMES: Partial<Record<GateName, string[]>> = {
  RX: ["θ"], RY: ["θ"], RZ: ["θ"], P: ["φ"], U: ["θ", "φ", "λ"],
};

const DEFAULT_PARAMS: Partial<Record<GateName, number[]>> = {
  RX: [Math.PI / 2], RY: [Math.PI / 2], RZ: [Math.PI / 2], P: [Math.PI / 2], U: [Math.PI / 2, 0, Math.PI],
};

export function gateLabel(gate: GateName): string {
  if (gate === "ORACLE") return "Uf";
  return PALETTE.find((p) => p.gate === gate)?.label ?? gate;
}

/** Operación nueva al soltar `gate` en el qubit `q`: las de varios qubits ocupan q y los siguientes. */
export function newOperation(gate: PaletteGate, q: number, numQubits: number): Operation | string {
  const need = gate === "CCX" ? 3 : gate === "CNOT" || gate === "CZ" || gate === "SWAP" ? 2 : 1;
  if (numQubits < need) return `${gateLabel(gate)} necesita al menos ${need} qubits.`;
  const a = Math.min(q, numQubits - need);
  switch (gate) {
    case "CNOT":
    case "CZ":
      return { gate, targets: [a + 1], controls: [a] };
    case "CCX":
      return { gate, targets: [a + 2], controls: [a, a + 1] };
    case "SWAP":
      return { gate, targets: [a, a + 1] };
    case "MEASURE":
      return { gate, targets: [q] };
    default: {
      const params = DEFAULT_PARAMS[gate];
      return params ? { gate, targets: [q], params: [...params] } : { gate, targets: [q] };
    }
  }
}
