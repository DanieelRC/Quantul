"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";
import type { LessonMeta } from "@/content/lessons";

type Unidad = { n: number; title: string; lessons: LessonMeta[] };

export function MapaUnidades({ unidades }: { unidades: Unidad[] }) {
  const { visited } = useProgress();
  return (
    <ol className="grid gap-6 sm:grid-cols-2">
      {unidades.map((u) => {
        const vistas = u.lessons.filter((l) => visited.has(l.order)).length;
        return (
          <li key={u.n} className="rounded-xl border border-line bg-surface p-5">
            <Link href={`/unidad/${u.n}/`} className="group block">
              <span className="text-ink-muted">Unidad {u.n}</span>
              <h2 className="text-xl font-semibold group-hover:text-accent">{u.title}</h2>
            </Link>
            {u.lessons.length === 0 ? (
              <p className="mt-3 text-sm text-ink-muted">Próximamente</p>
            ) : (
              <>
                <p className="mt-1 text-sm text-ink-muted" aria-live="polite">
                  {vistas} de {u.lessons.length} lecciones vistas
                </p>
                <ul className="mt-3 space-y-1.5">
                  {u.lessons.map((l) => {
                    const vista = visited.has(l.order);
                    return (
                      <li key={l.slug}>
                        <Link href={`/unidad/${l.unit}/${l.slug}/`} className="flex items-baseline gap-2 hover:text-accent">
                          <span
                            className={`inline-block h-2.5 w-2.5 shrink-0 rounded-full border ${vista ? "border-q-zero bg-q-zero" : "border-ink-muted"}`}
                            aria-hidden="true"
                          />
                          <span className="text-ink-muted">{l.order}</span>
                          <span>{l.title}</span>
                          {vista && <span className="sr-only">(vista)</span>}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
