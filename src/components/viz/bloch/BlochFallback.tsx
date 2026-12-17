import { BASIS_COLORS, CLASSICAL_COLOR } from "@/lib/theme";
import type { BlochAxis, BlochVector } from "./BlochSphere";

const R = 56;
const C = 70;

function Vista({ titulo, ejes, puntos, eje }: { titulo: string; ejes: [string, string, string, string]; puntos: { x: number; y: number; label?: string }[]; eje?: { x: number; y: number } }) {
  const [derecha, izquierda, arriba, abajo] = ejes;
  return (
    <figure className="flex flex-col items-center">
      <svg width={2 * C} height={2 * C} viewBox={`0 0 ${2 * C} ${2 * C}`} role="img" aria-label={titulo}>
        <circle cx={C} cy={C} r={R} fill="none" stroke="var(--line)" />
        <line x1={C - R} y1={C} x2={C + R} y2={C} stroke="var(--line)" />
        <line x1={C} y1={C - R} x2={C} y2={C + R} stroke="var(--line)" />
        <text x={C + R + 2} y={C + 4} fontSize="10" fill="var(--ink-muted)">{derecha}</text>
        <text x={C - R - 2} y={C + 4} fontSize="10" fill="var(--ink-muted)" textAnchor="end">{izquierda}</text>
        <text x={C} y={C - R - 4} fontSize="10" textAnchor="middle" fill={arriba === "|0⟩" ? BASIS_COLORS.zero : "var(--ink-muted)"}>{arriba}</text>
        <text x={C} y={C + R + 12} fontSize="10" textAnchor="middle" fill={abajo === "|1⟩" ? BASIS_COLORS.one : "var(--ink-muted)"}>{abajo}</text>
        {eje && (eje.x !== 0 || eje.y !== 0) && (
          <line x1={C - eje.x * R} y1={C + eje.y * R} x2={C + eje.x * R} y2={C - eje.y * R} stroke={CLASSICAL_COLOR} strokeWidth={2} strokeDasharray="5 4" />
        )}
        {puntos.map((p, i) => (
          <g key={i}>
            <line x1={C} y1={C} x2={C + p.x * R} y2={C - p.y * R} stroke="var(--ink)" strokeWidth={2.5} />
            <circle cx={C + p.x * R} cy={C - p.y * R} r={3.5} fill="var(--ink)" />
          </g>
        ))}
      </svg>
      <figcaption className="text-sm text-ink-muted">{titulo}</figcaption>
    </figure>
  );
}

/** Alternativa 2D de la esfera de Bloch: proyecciones en los planos x-z y x-y. */
export function BlochFallback({ vectors, axis }: { vectors: BlochVector[]; axis?: BlochAxis }) {
  return (
    <div className="flex flex-wrap gap-6 rounded-lg bg-surface p-4 font-sans">
      <Vista titulo="Vista lateral (x-z)" ejes={["|+⟩", "|−⟩", "|0⟩", "|1⟩"]} puntos={vectors.map(({ v }) => ({ x: v[0], y: v[2] }))} eje={axis && { x: axis.v[0], y: axis.v[2] }} />
      <Vista titulo="Vista superior (x-y)" ejes={["|+⟩", "|−⟩", "|+i⟩", "|−i⟩"]} puntos={vectors.map(({ v }) => ({ x: v[0], y: v[1] }))} eje={axis && { x: axis.v[0], y: axis.v[1] }} />
      {axis && <p className="w-full text-sm text-ink-muted">Eje de medición: {axis.label} (línea punteada)</p>}
    </div>
  );
}
