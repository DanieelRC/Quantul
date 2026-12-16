"use client";

import { useState } from "react";
import { CircuitEditor } from "@/components/circuit/CircuitEditor";
import { createCircuitStore } from "@/components/circuit/store";
import { decodeCircuit } from "@/quantum/serialize";

/** Editor de circuitos incrustado en una lección; `inicial` es un texto de encodeCircuit. */
export function Circuito({ inicial }: { inicial: string }) {
  const [store] = useState(() => {
    const c = decodeCircuit(inicial);
    const s = createCircuitStore(c ?? undefined);
    if (!c) s.setState({ error: "El circuito de esta lección no se pudo cargar." });
    return s;
  });
  return (
    <section className="not-prose my-10 rounded-xl border border-line p-4 sm:p-5" aria-label="Circuito interactivo">
      <CircuitEditor store={store} />
    </section>
  );
}
