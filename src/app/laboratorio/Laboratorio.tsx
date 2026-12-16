"use client";

import { useEffect, useState } from "react";
import { useIsClient } from "@/lib/client";
import { CircuitEditor } from "@/components/circuit/CircuitEditor";
import { createCircuitStore } from "@/components/circuit/store";
import { encodeCircuit } from "@/quantum/serialize";

export function Laboratorio() {
  const [store] = useState(() => createCircuitStore());
  const listo = useIsClient();

  useEffect(() => {
    const c = new URLSearchParams(window.location.search).get("c");
    if (c !== null) store.getState().loadFromUrl(c);
    // Cada cambio del circuito queda en la URL, para compartirla o recargar sin perderlo.
    return store.subscribe((s, prev) => {
      if (s.circuit === prev.circuit) return;
      const url = new URL(window.location.href);
      if (s.circuit.columns.length === 0 && s.circuit.numQubits === 2) url.searchParams.delete("c");
      else url.searchParams.set("c", encodeCircuit(s.circuit));
      window.history.replaceState(null, "", url);
    });
  }, [store]);

  return listo ? <CircuitEditor store={store} maxQubits={10} /> : <p className="text-ink-muted">Cargando laboratorio…</p>;
}
