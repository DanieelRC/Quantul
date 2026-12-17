"use client";

import { useEffect, useMemo, useState } from "react";
import { Html, Line, OrbitControls } from "@react-three/drei";
import type { ThreeEvent } from "@react-three/fiber";
import { BASIS_COLORS, CLASSICAL_COLOR } from "@/lib/theme";
import { anglesFromBloch, arcPoints, fromThree, toThree, type Vec3 } from "./geometry";

export type BlochVector = { v: Vec3; label?: string };
/** Eje dibujado de −v a v, con la etiqueta en el extremo + (por ejemplo, el eje de medición). */
export type BlochAxis = { v: Vec3; label: string };

const AXIS_COLOR = "#5a6788";
const VECTOR_COLOR = "#ECE8DD";
const HIGHLIGHT = "#8DB4FF";

function circle(plane: "xy" | "xz" | "yz"): Vec3[] {
  return arcPoints(0, 2 * Math.PI, 96, (t) => {
    const a = Math.cos(t);
    const b = Math.sin(t);
    const p: Vec3 = plane === "xy" ? [a, b, 0] : plane === "xz" ? [a, 0, b] : [0, a, b];
    return toThree(p);
  });
}

/** Punto de la esfera unitaria más cercano al rayo del puntero (coordenadas de Three.js). */
function pointOnSphere(e: ThreeEvent<PointerEvent>): Vec3 {
  const o = e.ray.origin;
  const d = e.ray.direction;
  const b = o.x * d.x + o.y * d.y + o.z * d.z;
  const c = o.x * o.x + o.y * o.y + o.z * o.z - 1;
  const disc = b * b - c;
  const t = disc >= 0 ? -b - Math.sqrt(disc) : -b;
  const p: Vec3 = [o.x + t * d.x, o.y + t * d.y, o.z + t * d.z];
  const n = Math.hypot(...p) || 1;
  return [p[0] / n, p[1] / n, p[2] / n];
}

function Label({ position, children, color }: { position: Vec3; children: string; color?: string }) {
  // drei Html deja vacía la primera etiqueta si se monta junto con el Canvas (React 19.3);
  // montarlas un ciclo después lo evita.
  const [listo, setListo] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- necesita un render extra tras montar (ver arriba)
  useEffect(() => setListo(true), []);
  if (!listo) return null;
  return (
    <Html position={position} center style={{ pointerEvents: "none", color: color ?? "#9AA4BC", fontSize: 14, whiteSpace: "nowrap" }}>
      <span>{children}</span>
    </Html>
  );
}

function useResaltado(): string | null {
  const [resalta, setResalta] = useState<string | null>(null);
  useEffect(() => {
    const on = (e: Event) => setResalta((e as CustomEvent<string | null>).detail ?? null);
    window.addEventListener("quantul:resalta", on);
    return () => window.removeEventListener("quantul:resalta", on);
  }, []);
  return resalta;
}

/**
 * Contenido de la escena de la esfera de Bloch (va dentro de un <Canvas>, por ejemplo el de Figura3D).
 * Un vector de longitud menor que 1 se dibuja dentro de la esfera (estado mixto o qubit entrelazado).
 */
export function BlochSphere({ vectors, onDrag, axis }: { vectors: BlochVector[]; onDrag?: (v: Vec3) => void; axis?: BlochAxis }) {
  const [dragging, setDragging] = useState(false);
  const resalta = useResaltado();
  const first = vectors[0]?.v;

  const arcs = useMemo(() => {
    if (!first) return null;
    const { theta, phi } = anglesFromBloch(first);
    const r = 0.35;
    const thetaArc = arcPoints(0, theta, 32, (t) => toThree([r * Math.sin(t) * Math.cos(phi), r * Math.sin(t) * Math.sin(phi), r * Math.cos(t)]));
    const phiArc = arcPoints(0, phi, 32, (t) => toThree([r * Math.cos(t), r * Math.sin(t), 0]));
    const foot = toThree([Math.sin(theta) * Math.cos(phi), Math.sin(theta) * Math.sin(phi), 0]);
    return { thetaArc, phiArc, foot };
  }, [first]);

  return (
    <>
      <ambientLight intensity={0.8} />
      <OrbitControls enabled={!dragging} enablePan={false} minDistance={2.2} maxDistance={6} />

      <mesh>
        <sphereGeometry args={[1, 48, 32]} />
        <meshBasicMaterial color="#8DB4FF" transparent opacity={0.06} depthWrite={false} />
      </mesh>
      <Line points={circle("xy")} color={AXIS_COLOR} lineWidth={1} />
      <Line points={circle("xz")} color={AXIS_COLOR} lineWidth={1} transparent opacity={0.5} />
      <Line points={circle("yz")} color={AXIS_COLOR} lineWidth={1} transparent opacity={0.5} />

      <Line points={[toThree([-1.15, 0, 0]), toThree([1.15, 0, 0])]} color={AXIS_COLOR} lineWidth={1} />
      <Line points={[toThree([0, -1.15, 0]), toThree([0, 1.15, 0])]} color={AXIS_COLOR} lineWidth={1} />
      <Line points={[toThree([0, 0, -1.15]), toThree([0, 0, 1.15])]} color={AXIS_COLOR} lineWidth={1} />

      <Label position={toThree([0, 0, -1.32])} color={BASIS_COLORS.one}>|1⟩</Label>
      <Label position={toThree([1.35, 0, 0])}>|+⟩</Label>
      <Label position={toThree([0, 1.35, 0])}>|+i⟩</Label>
      <Label position={toThree([0, 0, 1.32])} color={BASIS_COLORS.zero}>|0⟩</Label>

      {axis && (
        <>
          <Line
            points={[toThree([-axis.v[0] * 1.2, -axis.v[1] * 1.2, -axis.v[2] * 1.2]), toThree([axis.v[0] * 1.2, axis.v[1] * 1.2, axis.v[2] * 1.2])]}
            color={resalta === "eje" ? HIGHLIGHT : CLASSICAL_COLOR}
            lineWidth={resalta === "eje" ? 4 : 2}
            dashed
            dashSize={0.08}
            gapSize={0.05}
          />
          <Label position={toThree([axis.v[0] * 1.45, axis.v[1] * 1.45, axis.v[2] * 1.45])} color={CLASSICAL_COLOR}>{axis.label}</Label>
        </>
      )}

      {arcs && (
        <>
          <Line points={[toThree([0, 0, 0]), arcs.foot]} color={AXIS_COLOR} lineWidth={1} dashed dashSize={0.05} gapSize={0.04} />
          <Line points={arcs.thetaArc} color={resalta === "theta" ? HIGHLIGHT : AXIS_COLOR} lineWidth={resalta === "theta" ? 3 : 1.5} />
          <Line points={arcs.phiArc} color={resalta === "phi" ? HIGHLIGHT : AXIS_COLOR} lineWidth={resalta === "phi" ? 3 : 1.5} />
          {resalta === "theta" && <Label position={arcs.thetaArc[16]} color={HIGHLIGHT}>θ</Label>}
          {resalta === "phi" && <Label position={arcs.phiArc[16]} color={HIGHLIGHT}>φ</Label>}
        </>
      )}

      {vectors.map(({ v, label }, i) => {
        const tip = toThree(v);
        return (
          <group key={i}>
            <Line points={[[0, 0, 0], tip]} color={VECTOR_COLOR} lineWidth={3} />
            <mesh
              position={tip}
              onPointerDown={
                onDrag && i === 0
                  ? (e) => {
                      e.stopPropagation();
                      (e.target as Element).setPointerCapture(e.pointerId);
                      setDragging(true);
                    }
                  : undefined
              }
              onPointerMove={
                onDrag && i === 0 && dragging
                  ? (e) => {
                      e.stopPropagation();
                      onDrag(fromThree(pointOnSphere(e)));
                    }
                  : undefined
              }
              onPointerUp={
                onDrag && i === 0
                  ? (e) => {
                      (e.target as Element).releasePointerCapture(e.pointerId);
                      setDragging(false);
                    }
                  : undefined
              }
            >
              <sphereGeometry args={[onDrag && i === 0 ? 0.07 : 0.045, 16, 16]} />
              <meshBasicMaterial color={onDrag && i === 0 ? HIGHLIGHT : VECTOR_COLOR} />
            </mesh>
            {label && <Label position={[tip[0] * 1.18, tip[1] * 1.18, tip[2] * 1.18]} color={VECTOR_COLOR}>{label}</Label>}
          </group>
        );
      })}
    </>
  );
}
