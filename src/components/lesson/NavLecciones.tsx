import Link from "next/link";
import type { LessonMeta } from "@/content/lessons";

const href = (l: LessonMeta) => `/unidad/${l.unit}/${l.slug}/`;

/** Enlaces a la lección anterior y a la siguiente. */
export function NavLecciones({ prev, next }: { prev: LessonMeta | null; next: LessonMeta | null }) {
  if (!prev && !next) return null;
  return (
    <nav aria-label="Navegación entre lecciones" className="mt-16 grid gap-4 border-t border-line pt-8 sm:grid-cols-2">
      {prev ? (
        <Link href={href(prev)} className="rounded-lg border border-line p-4 hover:border-accent">
          <span className="block text-sm text-ink-muted">Lección anterior</span>
          <span className="font-semibold">{prev.order} {prev.title}</span>
        </Link>
      ) : <span />}
      {next ? (
        <Link href={href(next)} className="rounded-lg border border-line p-4 text-right hover:border-accent">
          <span className="block text-sm text-ink-muted">Lección siguiente</span>
          <span className="font-semibold">{next.order} {next.title}</span>
        </Link>
      ) : null}
    </nav>
  );
}
