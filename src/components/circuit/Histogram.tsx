"use client";

import { useMemo } from "react";
import { scaleBand, scaleLinear } from "d3-scale";
import { CLASSICAL_COLOR } from "@/lib/theme";
import { sampleCounts } from "@/quantum/measure";
import type { StateVector } from "@/quantum/types";

const W = 360;
const H = 160;
const M = { top: 12, right: 8, bottom: 28, left: 36 };

/** Histograma de `shots` mediciones simuladas (reproducible con `seed`). */
export function Histogram({ state, shots = 1024, seed = 1 }: { state: StateVector; shots?: number; seed?: number }) {
  const entries = useMemo(
    () => Object.entries(sampleCounts(state, shots, seed)).sort(([a], [b]) => a.localeCompare(b)),
    [state, shots, seed],
  );
  const width = Math.max(W, M.left + M.right + entries.length * 22);
  const x = scaleBand<string>().domain(entries.map(([k]) => k)).range([M.left, width - M.right]).padding(0.2);
  const max = Math.max(1, ...entries.map(([, v]) => v));
  const y = scaleLinear().domain([0, max]).nice().range([H - M.bottom, M.top]);
  const ticks = y.ticks(4);
  const rotate = entries.length > 12;

  return (
    <figure className="histogram" aria-label={`Resultados de ${shots} mediciones`}>
      <div className="overflow-x-auto">
        <svg width={width} height={H + (rotate ? 30 : 0)} className="font-serif text-ink-muted">
          {ticks.map((t) => (
            <g key={t}>
              <line x1={M.left} x2={width - M.right} y1={y(t)} y2={y(t)} stroke="var(--line)" />
              <text x={M.left - 6} y={y(t) + 4} textAnchor="end" fontSize="11" fill="currentColor">
                {t}
              </text>
            </g>
          ))}
          {entries.map(([k, v]) => (
            <g key={k}>
              <rect role="img" aria-label={`${k} salió ${v} veces`} x={x(k)} y={y(v)} width={x.bandwidth()} height={H - M.bottom - y(v)} fill={CLASSICAL_COLOR} rx={2}>
                <title>{`${k}: ${v}`}</title>
              </rect>
              <text
                x={(x(k) ?? 0) + x.bandwidth() / 2}
                y={H - M.bottom + 14}
                fontSize="11"
                textAnchor={rotate ? "end" : "middle"}
                fill="currentColor"
                transform={rotate ? `rotate(-50 ${(x(k) ?? 0) + x.bandwidth() / 2} ${H - M.bottom + 14})` : undefined}
              >
                {k}
              </text>
            </g>
          ))}
        </svg>
      </div>
      <figcaption className="text-sm text-ink-muted">
        {shots} mediciones simuladas. Cada barra cuenta cuántas veces salió ese resultado.
      </figcaption>
    </figure>
  );
}
