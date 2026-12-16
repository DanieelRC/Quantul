"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState, type ReactNode } from "react";
import * as webgl from "@/lib/webgl";
import { usePrefersReducedMotion } from "@/lib/motion";

const Canvas = dynamic(() => import("@react-three/fiber").then((m) => m.Canvas), {
  ssr: false,
  loading: () => <p className="p-4 text-sm text-ink-muted">Cargando figura…</p>,
});

type Modo = "pendiente" | "3d" | "2d";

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
  const [modo, setModo] = useState<Modo>("pendiente");
  const [enPantalla, setEnPantalla] = useState(false);
  const [montada, setMontada] = useState(false);
  const reduce = usePrefersReducedMotion();
  const [pausada, setPausada] = useState(false);

  useEffect(() => {
    setModo(webgl.hasWebGL() ? "3d" : "2d");
  }, []);

  useEffect(() => setPausada(reduce), [reduce]);

  useEffect(() => {
    const el = ref.current;
    if (!el || modo !== "3d") return;
    if (typeof IntersectionObserver === "undefined") {
      setEnPantalla(true);
      setMontada(true);
      return;
    }
    const io = new IntersectionObserver(([entry]) => {
      setEnPantalla(entry.isIntersecting);
      if (entry.isIntersecting) setMontada(true);
    }, { rootMargin: "200px" });
    io.observe(el);
    return () => io.disconnect();
  }, [modo]);

  return (
    <figure ref={ref} className={compacta ? "figura" : "figura my-8"} role="figure" aria-label={descripcion}>
      {modo === "2d" && fallback}
      {modo === "3d" && (
        <>
          <div className={`relative aspect-square w-full rounded-lg bg-surface ${compacta ? "max-w-[16rem]" : "max-w-[28rem]"}`}>
            {montada && (
              <Canvas
                frameloop={enPantalla && !pausada ? "always" : "demand"}
                camera={{ position: [3.1, 1.9, 3.1], fov: 40 }}
                dpr={[1, 2]}
                onCreated={({ gl }) => {
                  gl.domElement.addEventListener("webglcontextlost", (e) => {
                    e.preventDefault();
                    setModo("2d");
                  });
                }}
              >
                {children}
              </Canvas>
            )}
          </div>
          {!compacta && <button
            type="button"
            onClick={() => setPausada((p) => !p)}
            className="mt-2 rounded-md border border-line px-3 py-1 text-sm font-sans text-ink-muted hover:text-ink"
          >
            {pausada ? "Reanudar animación" : "Pausar animación"}
          </button>}
        </>
      )}
      <figcaption className="sr-only">{descripcion}</figcaption>
    </figure>
  );
}
