import { createState } from "../state";
import { applyOperation } from "../gates";
import { createRng, measureQubit } from "../measure";

export type Base = "+" | "×";

export type BB84Ronda = {
  bitAlicia: 0 | 1;
  baseAlicia: Base;
  baseEva: Base | null;
  baseBob: Base;
  bitBob: 0 | 1;
  coincide: boolean;
};

/** Prepara un qubit con `bit` en `base` y lo mide en `medida`, con el simulador. */
function enviar(bit: 0 | 1, base: Base, medida: Base, rng: () => number): 0 | 1 {
  const s = createState(1);
  if (bit === 1) applyOperation(s, { gate: "X", targets: [0] });
  if (base === "×") applyOperation(s, { gate: "H", targets: [0] });
  if (medida === "×") applyOperation(s, { gate: "H", targets: [0] });
  return measureQubit(s, 0, rng);
}

/** BB84: Alicia envía bits en bases al azar, Eva (opcional) intercepta y reenvía, Bob mide en bases al azar. */
export function runBB84(opts: { rondas: number; eva: boolean; seed: number }): {
  rondas: BB84Ronda[];
  clave: number;
  errores: number;
  tasaError: number | null;
} {
  const rng = createRng(opts.seed);
  const bit = (): 0 | 1 => (rng() < 0.5 ? 0 : 1);
  const base = (): Base => (rng() < 0.5 ? "+" : "×");
  const rondas: BB84Ronda[] = [];
  let clave = 0;
  let errores = 0;
  for (let i = 0; i < opts.rondas; i++) {
    const bitAlicia = bit();
    const baseAlicia = base();
    const baseEva = opts.eva ? base() : null;
    const baseBob = base();
    let enviado = bitAlicia;
    let baseEnviada = baseAlicia;
    if (baseEva) {
      enviado = enviar(bitAlicia, baseAlicia, baseEva, rng);
      baseEnviada = baseEva;
    }
    const bitBob = enviar(enviado, baseEnviada, baseBob, rng);
    const coincide = baseAlicia === baseBob;
    if (coincide) {
      clave++;
      if (bitBob !== bitAlicia) errores++;
    }
    rondas.push({ bitAlicia, baseAlicia, baseEva, baseBob, bitBob, coincide });
  }
  return { rondas, clave, errores, tasaError: clave === 0 ? null : errores / clave };
}
