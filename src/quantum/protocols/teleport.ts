import type { StateVector } from "../types";
import type { Vec3 } from "../bloch-ops";
import { createState, cloneState } from "../state";
import { applyOperation } from "../gates";
import { collapseQubit, createRng, measureQubit } from "../measure";
import { blochVector } from "../density";

export type Medidas = { m0: 0 | 1; m1: 0 | 1 };

export type TeleportStep = {
  titulo: string;
  descripcion: string;
  state: StateVector;
  blochs: [Vec3, Vec3, Vec3];
  medidas: Medidas | null;
};

function correccion({ m0, m1 }: Medidas): string {
  if (m0 === 0 && m1 === 0) return "Bob no necesita corregir nada: su qubit ya está en |ψ⟩.";
  if (m0 === 1 && m1 === 1) return "Bob aplica X y luego Z, y su qubit queda en |ψ⟩.";
  return m1 === 1 ? "Bob aplica X, y su qubit queda en |ψ⟩." : "Bob aplica Z, y su qubit queda en |ψ⟩.";
}

/**
 * Teleportación en seis pasos. q0 = |ψ⟩ = U(θ, φ, 0)|0⟩ de Alicia, q1 = mitad de Alicia, q2 = Bob.
 * Con `medidas` el colapso se fuerza a ese resultado (los cuatro tienen probabilidad 1/4); sin ellas se sortea con `seed`.
 */
export function teleportSteps(theta: number, phi: number, medidas?: Medidas, seed = 1): TeleportStep[] {
  const s = createState(3);
  const pasos: TeleportStep[] = [];
  let m: Medidas | null = null;
  const snap = (titulo: string, descripcion: string) => {
    const state = cloneState(s);
    pasos.push({ titulo, descripcion, state, blochs: [blochVector(state, 0), blochVector(state, 1), blochVector(state, 2)], medidas: m });
  };

  applyOperation(s, { gate: "U", targets: [0], params: [theta, phi, 0] });
  snap("Estado inicial", "Alicia tiene un qubit en un estado |ψ⟩ que no conoce. Los otros dos qubits empiezan en |0⟩.");

  applyOperation(s, { gate: "H", targets: [1] });
  applyOperation(s, { gate: "CNOT", controls: [1], targets: [2] });
  snap("Par entrelazado entre Alicia y Bob", "Con H y CNOT, q1 y q2 forman el estado de Bell |Φ+⟩. Alicia se queda q1 y Bob se lleva q2. Cada mitad por separado queda en el centro de su esfera.");

  applyOperation(s, { gate: "CNOT", controls: [0], targets: [1] });
  snap("Alicia enreda su qubit con su mitad", "Una CNOT de q0 a q1 enlaza el estado de Alicia con el par entrelazado.");

  applyOperation(s, { gate: "H", targets: [0] });
  snap("Hadamard en el qubit de Alicia", "Tras la H, el estado de los tres qubits se puede escribir como cuatro términos: en cada uno, el qubit de Bob es |ψ⟩ con una corrección distinta.");

  if (medidas) {
    collapseQubit(s, 0, medidas.m0);
    collapseQubit(s, 1, medidas.m1);
    m = { ...medidas };
  } else {
    const rng = createRng(seed);
    const m0 = measureQubit(s, 0, rng);
    const m1 = measureQubit(s, 1, rng);
    m = { m0, m1 };
  }
  snap("Alicia mide y llama a Bob", `Alicia mide sus dos qubits y le envía a Bob dos bits clásicos: m0 = ${m.m0}, m1 = ${m.m1}.`);

  if (m.m1 === 1) applyOperation(s, { gate: "X", targets: [2] });
  if (m.m0 === 1) applyOperation(s, { gate: "Z", targets: [2] });
  snap("Bob corrige", correccion(m));
  return pasos;
}
