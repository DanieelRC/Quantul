"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { rotateBloch, type Vec3 } from "@/quantum/bloch-ops";

type Anim = { from: Vec3; to: Vec3; axis: Vec3; angle: number; start: number };

/**
 * Anima un vector de Bloch por una cola de rotaciones. `target` es siempre la composición exacta de todo lo
 * pulsado; `shown` interpola el giro en curso. Un giro nuevo termina al instante el que estaba en curso.
 */
export function useRotationQueue(initial: Vec3, opts: { durationMs: number; reduce: boolean }) {
  const [shown, setShown] = useState<Vec3>(initial);
  const [target, setTarget] = useState<Vec3>(initial);
  const [current, setCurrent] = useState<{ axis: Vec3; angle: number } | null>(null);
  const targetRef = useRef<Vec3>(initial);
  const animRef = useRef<Anim | null>(null);
  const frameRef = useRef<number | null>(null);
  const { durationMs, reduce } = opts;

  const stop = useCallback(() => {
    if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    frameRef.current = null;
    animRef.current = null;
  }, []);

  useEffect(() => stop, [stop]);

  const run = useCallback(() => {
    const step = () => {
      const a = animRef.current;
      if (!a) return;
      const t = Math.min(1, (performance.now() - a.start) / durationMs);
      if (t >= 1) {
        setShown(a.to);
        setCurrent(null);
        animRef.current = null;
        frameRef.current = null;
        return;
      }
      setShown(rotateBloch(a.from, a.axis, a.angle * t));
      frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);
  }, [durationMs]);

  const push = useCallback(
    (axis: Vec3, angle: number) => {
      const from = targetRef.current;
      const to = rotateBloch(from, axis, angle);
      targetRef.current = to;
      setTarget(to);
      stop();
      if (reduce || angle === 0) {
        setShown(to);
        setCurrent(null);
        return;
      }
      animRef.current = { from, to, axis, angle, start: performance.now() };
      setShown(from);
      setCurrent({ axis, angle });
      run();
    },
    [reduce, stop, run],
  );

  const reset = useCallback(
    (v: Vec3) => {
      stop();
      targetRef.current = v;
      setTarget(v);
      setShown(v);
      setCurrent(null);
    },
    [stop],
  );

  return { shown, target, current, push, reset };
}
