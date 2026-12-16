"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import * as webgl from "@/lib/webgl";
import { usePrefersReducedMotion } from "@/lib/motion";

const Canvas = dynamic(() => import("@react-three/fiber").then((m) => m.Canvas), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-ink-muted">Cargando figura…</p>,
});

const noop = () => () => {};

export function Figura3D({
  descripcion,
  fallback,
  children,
  compacta = false,
}: {
  descripcion: string;
  fallback: ReactNode;
  children: ReactNode;
  /** Versión pequeña para vistas con varias figuras: sin botón de pausa (no hay animación propia). */
  compacta?: boolean;
}) {
  const ref = useRef<HTMLElement>(null);
  // null en el servidor y durante la hidratación; después, si hay WebGL.
  const soporta = useSyncExternalStore(noop, () => webgl.hasWebGL(), () => null);
  const [contextoPerdido, setContextoPerdido] = useState(false);
  const modo = soporta === null ? "pendiente" : soporta && !contextoPerdido ? "3d" : "2d";

  const sinIO = typeof IntersectionObserver === "undefined";
  const [enPantalla, setEnPantalla] = useState(false);
  const [montada, setMontada] = useState(false);
  const visible = sinIO || enPantalla;
  const montar = sinIO || montada;

  const reduce = usePrefersReducedMotion();
  const [pausaManual, setPausaManual] = useState<boolean | null>(null);
  const pausada = pausaManual ?? reduce;

  useEffect(() => {
    const el = ref.current;
    if (!el || modo !== "3d" || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setEnPantalla(entry.isIntersecting);
        if (entry.isIntersecting) setMontada(true);
      },
      { rootMargin: "200px" },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [modo]);

  return (
    <figure ref={ref} className={compacta ? "figura" : "figura my-8"} role="figure" aria-label={descripcion}>
      {modo === "2d" && fallback}
      {modo === "3d" && (
        <>
          <div className={`relative aspect-square w-full rounded-lg bg-surface ${compacta ? "max-w-[16rem]" : "max-w-[28rem]"}`}>
            {montar && (
              <Canvas
                frameloop={visible && !pausada ? "always" : "demand"}
                camera={{ position: [3.1, 1.9, 3.1], fov: 40 }}
                dpr={[1, 2]}
                onCreated={({ gl }) => {
                  gl.domElement.addEventListener("webglcontextlost", (e) => {
                    e.preventDefault();
                    setContextoPerdido(true);
                  });
                }}
              >
                {children}
              </Canvas>
            )}
          </div>
          {!compacta && (
            <button
              type="button"
              onClick={() => setPausaManual(!pausada)}
              className="mt-2 rounded-md border border-line px-3 py-1 text-sm font-sans text-ink-muted hover:text-ink"
            >
              {pausada ? "Reanudar animación" : "Pausar animación"}
            </button>
          )}
        </>
      )}
      <figcaption className="sr-only">{descripcion}</figcaption>
    </figure>
  );
}
