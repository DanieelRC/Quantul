"use client";

import { useId, useState } from "react";
import { useStore } from "zustand";
import type { StoreApi } from "zustand/vanilla";
import { DndContext, MouseSensor, TouchSensor, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { qubitsOf } from "@/quantum/circuit";
import { encodeCircuit } from "@/quantum/serialize";
import { toQiskit } from "@/quantum/qiskit";
import { MAX_QUBITS, type Operation } from "@/quantum/types";
import { CircuitGrid } from "./CircuitGrid";
import { GatePalette } from "./GatePalette";
import { StepControl } from "./StepControl";
import { ParamSlider } from "./ParamSlider";
import { KetView } from "./KetView";
import { AmplitudeBars } from "./AmplitudeBars";
import { Histogram } from "./Histogram";
import { QubitSpheres } from "./QubitSpheres";
import { gateLabel, newOperation, PARAM_NAMES, type PaletteGate } from "./gates-ui";
import type { Cell, CircuitStore } from "./store";

function QubitSelect({ label, value, numQubits, onChange }: { label: string; value: number; numQubits: number; onChange: (q: number) => void }) {
  return (
    <label className="flex items-center gap-2 text-sm">
      {label}
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} className="rounded-md border border-line bg-bg px-2 py-1">
        {Array.from({ length: numQubits }, (_, q) => (
          <option key={q} value={q}>
            q{q}
          </option>
        ))}
      </select>
    </label>
  );
}

export function CircuitEditor({ store, maxQubits = MAX_QUBITS, vistas = true }: { store: StoreApi<CircuitStore>; maxQubits?: number; vistas?: boolean }) {
  const idPrefix = useId().replace(/:/g, "");
  const circuit = useStore(store, (s) => s.circuit);
  const step = useStore(store, (s) => s.step);
  const error = useStore(store, (s) => s.error);
  const state = useStore(store, (s) => s.state)();
  const actions = store.getState();

  const [active, setActive] = useState<PaletteGate | null>(null);
  const [cursor, setCursor] = useState<Cell>({ column: 0, qubit: 0 });
  const [selected, setSelected] = useState<Cell | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(MouseSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
  );

  const opAt = (c: Cell): Operation | undefined => circuit.columns[c.column]?.find((o) => qubitsOf(o).includes(c.qubit));
  const selectedOp = selected ? opAt(selected) : undefined;

  function place(gate: PaletteGate, c: Cell) {
    const op = newOperation(gate, c.qubit, circuit.numQubits);
    if (typeof op === "string") {
      store.setState({ error: op });
      return;
    }
    actions.placeGate(op, c.column);
    if (!store.getState().error) setSelected(op.params ? { column: c.column, qubit: c.qubit } : null);
  }

  function activate(c: Cell) {
    setInfo(null);
    if (active) place(active, c);
    else setSelected(opAt(c) ? c : null);
  }

  function onDragEnd(e: DragEndEvent) {
    const to = e.over?.data.current as Cell | undefined;
    const data = e.active.data.current as { kind: "new"; gate: PaletteGate } | { kind: "move"; from: Cell } | undefined;
    if (!to || !data) return;
    setInfo(null);
    if (data.kind === "new") place(data.gate, to);
    else {
      actions.moveGate(data.from, to);
      if (!store.getState().error) setSelected(to);
    }
  }

  async function copyLink() {
    const url = `${window.location.origin}/laboratorio/?c=${encodeCircuit(circuit)}`;
    try {
      await navigator.clipboard.writeText(url);
      setInfo("Enlace copiado. Quien lo abra verá este mismo circuito.");
    } catch {
      setInfo(`No se pudo copiar automáticamente. Este es el enlace: ${url}`);
    }
  }

  function exportQiskit() {
    const blob = new Blob([toQiskit(circuit)], { type: "text/x-python" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "circuito.py";
    a.click();
    URL.revokeObjectURL(a.href);
    setInfo("Se descargó circuito.py. Ábrelo con Python y Qiskit instalado.");
  }

  const message = error ?? info;
  const btn = "rounded-md border border-line px-3 py-1.5 text-sm hover:border-accent disabled:opacity-40";

  return (
    <div className="circuit-editor flex min-w-0 flex-col gap-5 font-sans">
      <DndContext sensors={sensors} onDragEnd={onDragEnd}>
        <div className="flex flex-wrap items-center gap-3">
          <span className="text-sm text-ink-muted" aria-live="polite">
            {circuit.numQubits} {circuit.numQubits === 1 ? "qubit" : "qubits"}
          </span>
          <button type="button" className={btn} onClick={() => actions.setQubits(circuit.numQubits - 1)} disabled={circuit.numQubits <= 1}>
            Quitar qubit
          </button>
          <button type="button" className={btn} onClick={() => actions.setQubits(circuit.numQubits + 1)} disabled={circuit.numQubits >= maxQubits}>
            Agregar qubit
          </button>
          <span className="ml-auto flex flex-wrap gap-2">
            <button type="button" className={btn} onClick={copyLink}>
              Copiar enlace
            </button>
            <button type="button" className={btn} onClick={exportQiskit}>
              Exportar a Qiskit
            </button>
          </span>
        </div>

        <div>
          <GatePalette active={active} onChange={setActive} idPrefix={idPrefix} />
          <p className="mt-1 text-sm text-ink-muted">
            {active
              ? `Toca una celda para poner ${gateLabel(active)}, o arrastra la compuerta. Escape suelta la selección.`
              : "Elige una compuerta y toca una celda, o arrástrala al circuito. Con teclado: flechas y Enter en la paleta y en el circuito, Supr para borrar."}
          </p>
        </div>

        <CircuitGrid
          circuit={circuit}
          cursor={cursor}
          selected={selected}
          step={step}
          idPrefix={idPrefix}
          onCursor={setCursor}
          onActivate={activate}
          onDelete={(c) => {
            actions.removeGate(c.column, c.qubit);
            setSelected(null);
          }}
          onEscape={() => {
            setActive(null);
            setSelected(null);
          }}
        />
      </DndContext>

      <p role="status" aria-live="polite" aria-label="Avisos del editor" className={`min-h-6 text-sm ${error ? "text-q-one" : "text-ink-muted"}`}>
        {message}
        {message && (
          <button
            type="button"
            className="ml-3 underline"
            onClick={() => {
              actions.clearError();
              setInfo(null);
            }}
          >
            Cerrar aviso
          </button>
        )}
      </p>

      {selected && selectedOp && (
        <section className="rounded-lg border border-line p-4" aria-label={`Compuerta ${gateLabel(selectedOp.gate)} seleccionada`}>
          <div className="flex flex-wrap items-center gap-4">
            <span className="font-serif text-lg">{gateLabel(selectedOp.gate)}</span>
            <span className="text-sm text-ink-muted">columna {selected.column + 1}</span>
            {(selectedOp.gate === "CNOT" || selectedOp.gate === "CZ") && (
              <>
                <QubitSelect label="Control" value={selectedOp.controls![0]} numQubits={circuit.numQubits}
                  onChange={(q) => actions.updateGate(selected.column, selected.qubit, { ...selectedOp, controls: [q] })} />
                <QubitSelect label="Objetivo" value={selectedOp.targets[0]} numQubits={circuit.numQubits}
                  onChange={(q) => { actions.updateGate(selected.column, selected.qubit, { ...selectedOp, targets: [q] }); setSelected({ column: selected.column, qubit: q }); }} />
              </>
            )}
            {selectedOp.gate === "SWAP" && (
              <>
                <QubitSelect label="Qubit A" value={selectedOp.targets[0]} numQubits={circuit.numQubits}
                  onChange={(q) => { actions.updateGate(selected.column, selected.qubit, { ...selectedOp, targets: [q, selectedOp.targets[1]] }); setSelected({ column: selected.column, qubit: q }); }} />
                <QubitSelect label="Qubit B" value={selectedOp.targets[1]} numQubits={circuit.numQubits}
                  onChange={(q) => { actions.updateGate(selected.column, selected.qubit, { ...selectedOp, targets: [selectedOp.targets[0], q] }); setSelected({ column: selected.column, qubit: q }); }} />
              </>
            )}
            <button type="button" className={`${btn} ml-auto`} onClick={() => { actions.removeGate(selected.column, selected.qubit); setSelected(null); }}>
              Borrar compuerta
            </button>
          </div>
          {selectedOp.params && (
            <div className="mt-3 flex flex-col gap-2">
              {selectedOp.params.map((v, i) => (
                <ParamSlider
                  key={`${selected.column}-${selected.qubit}-${i}-${v}`}
                  id={`${idPrefix}-p${i}`}
                  label={PARAM_NAMES[selectedOp.gate]?.[i] ?? `p${i + 1}`}
                  value={v}
                  onCommit={(x) => actions.setParam(selected.column, selected.qubit, i, x)}
                />
              ))}
            </div>
          )}
        </section>
      )}

      <StepControl step={step} total={circuit.columns.length} onChange={actions.setStep} idPrefix={idPrefix} />

      {vistas && (
        <div className="flex min-w-0 flex-col gap-6">
          <KetView state={state} />
          <div className="grid min-w-0 gap-6 lg:grid-cols-2">
            <div className="min-w-0">
              <AmplitudeBars state={state} />
            </div>
            <div className="min-w-0">
              <Histogram state={state} shots={1024} seed={1} />
            </div>
          </div>
          <QubitSpheres state={state} />
        </div>
      )}
    </div>
  );
}
