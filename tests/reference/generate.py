"""Genera tests/reference/expected.json con Qiskit a partir de tests/reference/circuits.json.

Construye cada circuito directamente con Qiskit (sin usar el exportador de Quantul) y guarda las
amplitudes del Statevector final, en el orden de Qiskit (qubit 0 = bit menos significativo).

Uso:  python tests/reference/generate.py
"""

import json
from pathlib import Path

import numpy as np
from qiskit import QuantumCircuit
from qiskit.circuit.library import (
    HGate, IGate, PhaseGate, RXGate, RYGate, RZGate, SdgGate, SGate, SwapGate, TdgGate, TGate,
    UGate, UnitaryGate, XGate, YGate, ZGate,
)
from qiskit.quantum_info import Statevector

HERE = Path(__file__).parent

SINGLE = {
    "I": IGate, "X": XGate, "Y": YGate, "Z": ZGate, "H": HGate, "S": SGate, "Sdg": SdgGate,
    "T": TGate, "Tdg": TdgGate, "RX": RXGate, "RY": RYGate, "RZ": RZGate, "P": PhaseGate, "U": UGate,
}


def permutation_gate(table):
    n = len(table)
    u = np.zeros((n, n))
    for x, y in enumerate(table):
        u[y, x] = 1
    return UnitaryGate(u)


def boolean_gate(truth):
    k = len(truth)
    u = np.zeros((2 * k, 2 * k))
    for x in range(k):
        for y in (0, 1):
            u[x + (y ^ truth[x]) * k, x + y * k] = 1
    return UnitaryGate(u)


def build(circuit):
    qc = QuantumCircuit(circuit["numQubits"])
    for column in circuit["columns"]:
        for op in column:
            gate = op["gate"]
            targets = op["targets"]
            controls = op.get("controls", [])
            params = op.get("params", [])
            if gate in SINGLE:
                g = SINGLE[gate](*params)
                if controls:
                    qc.append(g.control(len(controls)), controls + targets)
                else:
                    qc.append(g, targets)
            elif gate in ("CNOT", "CCX"):
                qc.append(XGate().control(len(controls)), controls + targets)
            elif gate == "CZ":
                qc.append(ZGate().control(len(controls)), controls + targets)
            elif gate == "SWAP":
                g = SwapGate()
                qc.append(g.control(len(controls)) if controls else g, controls + targets)
            elif gate == "ORACLE":
                o = op["oracle"]
                if o["kind"] == "permutation":
                    qc.append(permutation_gate(o["table"]), targets)
                else:
                    qc.append(boolean_gate(o["truthTable"]), targets + [o["output"]])
            else:
                raise ValueError(f"Compuerta sin referencia: {gate}")
    return qc


def main():
    cases = json.loads((HERE / "circuits.json").read_text(encoding="utf-8"))
    expected = {}
    for case in cases:
        state = Statevector(build(case["circuit"]))
        expected[case["name"]] = [[float(a.real), float(a.imag)] for a in state.data]
    (HERE / "expected.json").write_text(json.dumps(expected, ensure_ascii=False, indent=1) + "\n", encoding="utf-8")
    print(f"{len(expected)} circuitos escritos en expected.json")


if __name__ == "__main__":
    main()
