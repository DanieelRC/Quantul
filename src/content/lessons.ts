import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { ReactElement } from "react";

export type LessonMeta = { unit: number; slug: string; order: string; title: string; summary: string };

const CONTENT_DIR = path.join(process.cwd(), "content");
const SLUG_RE = /^[a-z0-9-]+$/;

function compareOrder(a: string, b: string): number {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0);
    if (d !== 0) return d;
  }
  return 0;
}

/** Ordena números del temario ("3.2" antes que "3.10"). */
export function sortByOrder(orders: string[]): string[] {
  return [...orders].sort(compareOrder);
}

function lessonPath(unit: number, slug: string): string {
  return path.join(CONTENT_DIR, `unidad-${unit}`, `${slug}.mdx`);
}

function readMeta(unit: number, slug: string, raw: string): LessonMeta {
  const { data } = matter(raw);
  return {
    unit,
    slug,
    order: String(data.order),
    title: String(data.title),
    summary: String(data.summary ?? ""),
  };
}

export function getAllLessons(): LessonMeta[] {
  if (!fs.existsSync(CONTENT_DIR)) return [];
  const lessons: LessonMeta[] = [];
  for (const dir of fs.readdirSync(CONTENT_DIR)) {
    const m = /^unidad-(\d+)$/.exec(dir);
    if (!m) continue;
    const unit = Number(m[1]);
    for (const file of fs.readdirSync(path.join(CONTENT_DIR, dir))) {
      if (!file.endsWith(".mdx")) continue;
      const slug = file.slice(0, -4);
      lessons.push(readMeta(unit, slug, fs.readFileSync(path.join(CONTENT_DIR, dir, file), "utf8")));
    }
  }
  return lessons.sort((a, b) => compareOrder(a.order, b.order));
}

export function getLessonsOfUnit(unit: number): LessonMeta[] {
  return getAllLessons().filter((l) => l.unit === unit);
}

export async function getLesson(
  unit: number,
  slug: string,
): Promise<{ meta: LessonMeta; content: ReactElement } | null> {
  if (!Number.isInteger(unit) || !SLUG_RE.test(slug)) return null;
  const file = lessonPath(unit, slug);
  if (!fs.existsSync(file)) return null;
  const raw = fs.readFileSync(file, "utf8");
  const [{ compileMDX }, { default: remarkMath }, { default: rehypeKatex }, { lessonComponents }] = await Promise.all([
    import("next-mdx-remote/rsc"),
    import("remark-math"),
    import("rehype-katex"),
    import("@/components/lesson"),
  ]);
  const { content } = await compileMDX({
    source: raw,
    components: lessonComponents,
    options: {
      parseFrontmatter: true,
      // El contenido es propio del repositorio: se permiten expresiones como pasos={[...]}.
      blockJS: false,
      mdxOptions: { remarkPlugins: [remarkMath], rehypePlugins: [rehypeKatex] },
    },
  });
  return { meta: readMeta(unit, slug, raw), content };
}

/** Lección anterior y siguiente en el orden del temario, entre todas las publicadas. */
export function getAdjacentLessons(unit: number, slug: string): { prev: LessonMeta | null; next: LessonMeta | null } {
  const all = getAllLessons();
  const i = all.findIndex((l) => l.unit === unit && l.slug === slug);
  if (i < 0) return { prev: null, next: null };
  return { prev: all[i - 1] ?? null, next: all[i + 1] ?? null };
}
