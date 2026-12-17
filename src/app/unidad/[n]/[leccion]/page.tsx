import Link from "next/link";
import { notFound } from "next/navigation";
import { getAdjacentLessons, getAllLessons, getLesson } from "@/content/lessons";
import { getUnit } from "@/content/units";
import { MarcarVisita } from "@/components/MarcarVisita";
import { NavLecciones } from "@/components/lesson/NavLecciones";

export const dynamicParams = false;

export function generateStaticParams() {
  return getAllLessons().map((l) => ({ n: String(l.unit), leccion: l.slug }));
}

export default async function LessonPage({ params }: PageProps<"/unidad/[n]/[leccion]">) {
  const { n, leccion } = await params;
  const lesson = await getLesson(Number(n), leccion);
  if (!lesson) notFound();
  const unit = getUnit(lesson.meta.unit);
  return (
    <main className="mx-auto w-full max-w-7xl px-6 py-12">
      <Link href={`/unidad/${lesson.meta.unit}/`} className="text-ink-muted hover:text-ink">
        Unidad {lesson.meta.unit} · {unit?.title}
      </Link>
      <h1 className="mt-2 text-4xl font-semibold tracking-tight">
        <span className="mr-3 text-ink-muted">{lesson.meta.order}</span>{lesson.meta.title}
      </h1>
      <MarcarVisita order={lesson.meta.order} />
      <article className="leccion mt-8">{lesson.content}</article>
      <NavLecciones {...getAdjacentLessons(lesson.meta.unit, lesson.meta.slug)} />
    </main>
  );
}
