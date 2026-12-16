import Link from "next/link";
import { notFound } from "next/navigation";
import { UNITS, getUnit } from "@/content/units";
import { getLessonsOfUnit } from "@/content/lessons";

export const dynamicParams = false;

export function generateStaticParams() {
  return UNITS.map((u) => ({ n: String(u.n) }));
}

export default async function UnitPage({ params }: PageProps<"/unidad/[n]">) {
  const { n } = await params;
  const unit = getUnit(Number(n));
  if (!unit) notFound();
  const lessons = getLessonsOfUnit(unit.n);
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <p className="text-ink-muted">Unidad {unit.n}</p>
      <h1 className="mt-1 text-4xl font-semibold tracking-tight">{unit.title}</h1>
      {lessons.length === 0 ? (
        <p className="prosa mt-8 text-ink-muted">Las lecciones de esta unidad todavía no están publicadas.</p>
      ) : (
        <ol className="mt-8 space-y-4">
          {lessons.map((l) => (
            <li key={l.slug}>
              <Link href={`/unidad/${l.unit}/${l.slug}/`} className="group block rounded-lg border border-line p-4 hover:border-accent">
                <span className="text-ink-muted">{l.order}</span>{" "}
                <span className="font-semibold group-hover:text-accent">{l.title}</span>
                <p className="prosa mt-1 text-ink-muted">{l.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </main>
  );
}
