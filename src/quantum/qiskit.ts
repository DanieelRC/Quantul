import type { Circuit } from "./circuit";
import type { Operation, SingleGate } from "./types";

const METHOD: Record<SingleGate, string> = {
  I: "id", X: "x", Y: "y", Z: "z", H: "h", S: "s", Sdg: "sdg", T: "t", Tdg: "tdg",
  RX: "rx", RY: "ry", RZ: "rz", P: "p", U: "u",
};
const CLASS: Record<SingleGate, string> = {
  I: "IGate", X: "XGate", Y: "YGate", Z: "ZGate", H: "HGate", S: "SGate", Sdg: "SdgGate", T: "TGate", Tdg: "TdgGate",
  RX: "RXGate", RY: "RYGate", RZ: "RZGate", P: "PhaseGate", U: "UGate",
};

const num = (x: number) => String(x);
const list = (xs: number[]) => `[${xs.join(", ")}]`;

/** Script de Python que construye el circuito en Qiskit y calcula su Statevector (o muestrea si mide). */
export function toQiskit(c: Circuit): string {
  const lines: string[] = [];
  const classes = new Set<string>();
  let usesPerm = false;
  let usesBool = false;
  const hasMeasure = c.columns.some((col) => col.some((op) => op.gate === "MEASURE"));

  const controlled = (cls: string, args: string, controls: number[], qubits: number[]) => {
    classes.add(cls);
    lines.push(`qc.append(${cls}(${args}).control(${controls.length}), ${list([...controls, ...qubits])})`);
  };

  const emit = (op: Operation) => {
    const ctrls = op.controls ?? [];
    const t = op.targets;
    switch (op.gate) {
      case "MEASURE":
        lines.push(`qc.measure(${t[0]}, ${t[0]})`);
        return;
      case "ORACLE": {
        const o = op.oracle!;
        if (o.kind === "permutation") {
          usesPerm = true;
          lines.push(`qc.append(oraculo_permutacion(${list(o.table)}), ${list(t)})`);
        } else {
          usesBool = true;
          lines.push(`qc.append(oraculo_booleano(${list(o.truthTable)}), ${list([...t, o.output])})`);
        }
        return;
      }
      case "SWAP":
        if (ctrls.length === 0) lines.push(`qc.swap(${t[0]}, ${t[1]})`);
        else controlled("SwapGate", "", ctrls, t);
        return;
      case "CZ":
        if (ctrls.length === 1) lines.push(`qc.cz(${ctrls[0]}, ${t[0]})`);
        else controlled("ZGate", "", ctrls, t);
        return;
      case "CNOT":
      case "CCX":
        emit({ gate: "X", targets: t, controls: ctrls });
        return;
      default: {
        const g = op.gate as SingleGate;
        const params = (op.params ?? []).map(num);
        if (g === "X" && ctrls.length === 1) lines.push(`qc.cx(${ctrls[0]}, ${t[0]})`);
        else if (g === "X" && ctrls.length === 2) lines.push(`qc.ccx(${ctrls[0]}, ${ctrls[1]}, ${t[0]})`);
        else if (g === "X" && ctrls.length > 2) lines.push(`qc.mcx(${list(ctrls)}, ${t[0]})`);
        else if (ctrls.length === 0) lines.push(`qc.${METHOD[g]}(${[...params, String(t[0])].join(", ")})`);
        else controlled(CLASS[g], params.join(", "), ctrls, t);
      }
    }
  };

  c.columns.forEach((col, i) => {
    if (col.length === 0) return;
    lines.push(`# Columna ${i + 1}`);
    col.forEach(emit);
  });

  const header = [
    "# Circuito exportado desde Quantul",
    "import sys",
    "import numpy as np",
    "from qiskit import QuantumCircuit",
  ];
  if (classes.size) header.push(`from qiskit.circuit.library import ${[...classes].sort().join(", ")}`);
  if (usesPerm || usesBool) header.push("from qiskit.circuit.library import UnitaryGate");
  header.push(hasMeasure ? "from qiskit.primitives import StatevectorSampler" : "from qiskit.quantum_info import Statevector");

  const helpers: string[] = [];
  if (usesPerm) {
    helpers.push(
      "",
      "def oraculo_permutacion(tabla):",
      '    """|x⟩ → |tabla[x]⟩ sobre los qubits indicados."""',
      "    n = len(tabla)",
      "    u = np.zeros((n, n))",
      "    for x, y in enumerate(tabla):",
      "        u[y, x] = 1",
      '    return UnitaryGate(u, label="Oráculo")',
    );
  }
  if (usesBool) {
    helpers.push(
      "",
      "def oraculo_booleano(tabla):",
      '    """|x⟩|y⟩ → |x⟩|y ⊕ f(x)⟩; el último qubit es y."""',
      "    k = len(tabla)",
      "    u = np.zeros((2 * k, 2 * k))",
      "    for x in range(k):",
      "        for y in (0, 1):",
      "            u[x + (y ^ tabla[x]) * k, x + y * k] = 1",
      '    return UnitaryGate(u, label="Oráculo")',
    );
  }

  const n = c.numQubits;
  const body = ["", "# Para que el dibujo del circuito se vea bien también en la consola de Windows", 'sys.stdout.reconfigure(encoding="utf-8")', "", hasMeasure ? `qc = QuantumCircuit(${n}, ${n})` : `qc = QuantumCircuit(${n})`, ...lines, "", "print(qc.draw())"];
  const tail = hasMeasure
    ? ["resultado = StatevectorSampler().run([qc], shots=1024).result()", "print(resultado[0].data.c.get_counts())"]
    : ["estado = Statevector(qc)", "print(estado)"];
  return [...header, ...helpers, ...body, ...tail, ""].join("\n");
}
