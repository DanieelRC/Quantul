"use client";

import { useEffect, useRef, type KeyboardEvent } from "react";
import { useDraggable, useDroppable } from "@dnd-kit/core";
import { MAX_COLUMNS, qubitsOf, type Circuit } from "@/quantum/circuit";
import type { Operation } from "@/quantum/types";
import { gateLabel } from "./gates-ui";
import type { Cell } from "./store";

type Role = "target" | "control" | "swap" | "oracle" | "oracle-out" | "measure";
type CellInfo = { op: Operation; role: Role; up: boolean; down: boolean };

export const CELL = 48;

function cellInfo(op: Operation, q: number): CellInfo {
  const qs = qubitsOf(op);
  const min = Math.min(...qs);
  const max = Math.max(...qs);
  let role: Role = "target";
  if (op.controls?.includes(q)) role = "control";
  else if (op.gate === "SWAP") role = "swap";
  else if (op.gate === "MEASURE") role = "measure";
  else if (op.gate === "ORACLE") role = op.oracle?.kind === "boolean" && op.oracle.output === q ? "oracle-out" : "oracle";
  return { op, role, up: q > min, down: q < max };
}

function describe(info: CellInfo | undefined): string {
  if (!info) return "vacía";
  const g = gateLabel(info.op.gate);
  switch (info.role) {
    case "control":
      return `control de ${g}`;
    case "swap":
      return "SWAP";
    case "measure":
      return "medición";
    case "oracle-out":
      return "salida del oráculo";
    case "oracle":
      return "oráculo";
    default:
      return info.op.controls?.length ? `objetivo de ${g}` : g;
  }
}

function Glyph({ info }: { info: CellInfo }) {
  const { op, role } = info;
  if (role === "control") return <span className="h-3.5 w-3.5 rounded-full bg-ink" />;
  if (role === "swap") return <span className="text-2xl leading-none text-ink">×</span>;
  if (role === "target" && (op.gate === "CNOT" || op.gate === "CCX" || (op.gate === "X" && op.controls?.length))) {
    return <span className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-ink bg-bg text-xl leading-none">+</span>;
  }
  if (role === "target" && op.gate === "CZ") return <span className="h-3.5 w-3.5 rounded-full bg-ink" />;
  const label = role === "measure" ? "M" : role === "oracle" || role === "oracle-out" ? (role === "oracle-out" ? "y" : "Uf") : gateLabel(op.gate);
  const classical = role === "measure";
  return (
    <span
      className={`flex h-9 min-w-9 items-center justify-center rounded-md border px-1 font-serif text-sm ${
        classical ? "border-q-classical bg-surface-2 text-q-classical" : "border-accent bg-surface-2 text-ink"
      }`}
    >
      {label}
    </span>
  );
}

function GridCell({ id, column, qubit, info, cursor, selected, onClick, idPrefix }: {
  id: string; column: number; qubit: number; info?: CellInfo; cursor: boolean; selected: boolean; onClick: () => void; idPrefix: string;
}) {
  const { setNodeRef: dropRef, isOver } = useDroppable({ id: `${idPrefix}-cell-${column}-${qubit}`, data: { column, qubit } });
  const { setNodeRef: dragRef, listeners, isDragging } = useDraggable({
    id: `${idPrefix}-op-${column}-${qubit}`,
    data: { kind: "move", from: { column, qubit } },
    disabled: !info,
  });
  return (
    <div
      ref={dropRef}
      id={id}
      role="gridcell"
      aria-label={`q${qubit}, columna ${column + 1}, ${describe(info)}`}
      aria-selected={selected}
      onClick={onClick}
      className={`relative flex shrink-0 cursor-pointer items-center justify-center ${isOver ? "bg-accent/20" : ""} ${
        cursor ? "outline-2 -outline-offset-2 outline-accent" : ""
      }`}
      style={{ width: CELL, height: CELL }}
    >
      <span aria-hidden="true" className="absolute inset-x-0 top-1/2 h-px bg-line" />
      {info?.up && <span aria-hidden="true" className="absolute left-1/2 top-0 h-1/2 w-0.5 -translate-x-1/2 bg-ink" />}
      {info?.down && <span aria-hidden="true" className="absolute bottom-0 left-1/2 h-1/2 w-0.5 -translate-x-1/2 bg-ink" />}
      {info && (
        <span
          ref={dragRef}
          {...listeners}
          aria-hidden="true"
          className={`relative z-10 flex touch-none items-center justify-center ${selected ? "rounded-md ring-2 ring-accent" : ""} ${isDragging ? "opacity-40" : ""}`}
        >
          <Glyph info={info} />
        </span>
      )}
    </div>
  );
}

export function visibleColumns(c: Circuit): number {
  return Math.min(MAX_COLUMNS, Math.max(8, c.columns.length + 2));
}

export function CircuitGrid({ circuit, cursor, selected, step, onCursor, onActivate, onDelete, onEscape, idPrefix }: {
  circuit: Circuit;
  cursor: Cell;
  selected: Cell | null;
  step: number;
  onCursor: (c: Cell) => void;
  onActivate: (c: Cell) => void;
  onDelete: (c: Cell) => void;
  onEscape: () => void;
  idPrefix: string;
}) {
  const cols = visibleColumns(circuit);
  const n = circuit.numQubits;
  const cellId = (c: number, q: number) => `${idPrefix}-c${c}-q${q}`;

  const infos = new Map<string, CellInfo>();
  circuit.columns.forEach((col, c) => col.forEach((op) => qubitsOf(op).forEach((q) => infos.set(`${c}:${q}`, cellInfo(op, q)))));
  // Las celdas entre un control y su objetivo llevan la línea vertical aunque no sean parte de la compuerta.
  const passes = new Set<string>();
  circuit.columns.forEach((col, c) =>
    col.forEach((op) => {
      const qs = qubitsOf(op);
      for (let q = Math.min(...qs) + 1; q < Math.max(...qs); q++) if (!qs.includes(q)) passes.add(`${c}:${q}`);
    }),
  );

  const gridRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    // Solo se sigue al cursor mientras se navega con teclado: al cargar, la página no debe moverse.
    if (document.activeElement !== gridRef.current) return;
    document.getElementById(cellId(cursor.column, cursor.qubit))?.scrollIntoView({ block: "nearest", inline: "nearest" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cursor.column, cursor.qubit]);

  function onKeyDown(e: KeyboardEvent) {
    const move = (dc: number, dq: number) =>
      onCursor({ column: Math.max(0, Math.min(cols - 1, cursor.column + dc)), qubit: Math.max(0, Math.min(n - 1, cursor.qubit + dq)) });
    const keys: Record<string, () => void> = {
      ArrowRight: () => move(1, 0),
      ArrowLeft: () => move(-1, 0),
      ArrowDown: () => move(0, 1),
      ArrowUp: () => move(0, -1),
      Home: () => onCursor({ column: 0, qubit: cursor.qubit }),
      End: () => onCursor({ column: cols - 1, qubit: cursor.qubit }),
      Enter: () => onActivate(cursor),
      " ": () => onActivate(cursor),
      Delete: () => onDelete(cursor),
      Backspace: () => onDelete(cursor),
      Escape: onEscape,
    };
    const fn = keys[e.key];
    if (fn) {
      e.preventDefault();
      fn();
    }
  }

  return (
    <div className="max-h-[32rem] overflow-auto rounded-lg border border-line bg-surface">
      <div
        ref={gridRef}
        role="grid"
        aria-label="Circuito"
        aria-rowcount={n}
        aria-colcount={cols}
        tabIndex={0}
        aria-activedescendant={cellId(cursor.column, cursor.qubit)}
        onKeyDown={onKeyDown}
        className="relative inline-block min-w-full p-2 focus-visible:outline-2 focus-visible:outline-accent"
      >
        {/* Sombra sobre las columnas que el paso a paso todavía no aplica */}
        {step < circuit.columns.length && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-2 top-2 bg-bg/50"
            style={{ left: 8 + 40 + step * CELL, width: (cols - step) * CELL }}
          />
        )}
        {Array.from({ length: n }, (_, q) => (
          <div role="row" key={q} className="flex items-center">
            <span className="w-10 shrink-0 pr-2 text-right font-serif text-sm text-ink-muted">q{q}</span>
            {Array.from({ length: cols }, (_, c) => {
              const info = infos.get(`${c}:${q}`);
              const pass = passes.has(`${c}:${q}`);
              return (
                <div key={c} className="relative">
                  {pass && <span aria-hidden="true" className="absolute inset-y-0 left-1/2 z-0 w-0.5 -translate-x-1/2 bg-ink" />}
                  <GridCell
                    id={cellId(c, q)}
                    idPrefix={idPrefix}
                    column={c}
                    qubit={q}
                    info={info}
                    cursor={cursor.column === c && cursor.qubit === q}
                    selected={!!selected && !!info && selected.column === c && qubitsOf(info.op).includes(selected.qubit)}
                    onClick={() => {
                      onCursor({ column: c, qubit: q });
                      onActivate({ column: c, qubit: q });
                    }}
                  />
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}
