import { phaseToColor } from "@/lib/theme";
import { bitstring, probabilities } from "@/quantum/measure";
import type { StateVector } from "@/quantum/types";
import { formatProbability } from "./format";

const HEIGHT = 120;

/** Una barra por estado base: altura = probabilidad, color = fase de la amplitud. */
export function AmplitudeBars({ state }: { state: StateVector }) {
  const p = probabilities(state);
  const n = state.numQubits;
  const showLabels = n <= 5;
  return (
    <figure className="amplitude-bars" aria-label="Probabilidad y fase de cada estado base">
      <div className="overflow-x-auto pb-1">
        <div className="flex items-end gap-px" style={{ height: HEIGHT, minWidth: p.length * (n <= 5 ? 28 : 6) }}>
          {Array.from(p, (prob, i) => {
            const phase = Math.atan2(state.data[2 * i + 1], state.data[2 * i]);
            const label = `|${bitstring(i, n)}⟩, probabilidad ${formatProbability(prob)}`;
            return (
              <div key={i} className="flex h-full flex-1 flex-col justify-end" title={label}>
                <div
                  role="img"
                  aria-label={label}
                  className="w-full rounded-t-sm"
                  style={{
                    height: `${Math.max(prob * 100, prob > 1e-9 ? 1 : 0)}%`,
                    background: prob > 1e-9 ? phaseToColor(phase) : "transparent",
                  }}
                />
              </div>
            );
          })}
        </div>
        {showLabels && (
          <div className="mt-1 flex gap-px font-serif text-xs text-ink-muted" aria-hidden="true" style={{ minWidth: p.length * 28 }}>
            {Array.from(p, (_, i) => (
              <span key={i} className="flex-1 text-center">
                {bitstring(i, n)}
              </span>
            ))}
          </div>
        )}
      </div>
      <figcaption className="mt-2 flex items-center gap-2 text-sm text-ink-muted">
        <span
          aria-hidden="true"
          className="inline-block h-3 w-16 rounded-full"
          style={{ background: `linear-gradient(to right, ${[0, 1, 2, 3, 4, 5, 6].map((k) => phaseToColor((k * Math.PI) / 3)).join(", ")})` }}
        />
        Altura: probabilidad. Color: fase, de 0 a 2π.
      </figcaption>
    </figure>
  );
}
