export const metadata = { title: "Glosario · Quantul" };

export default function GlosarioPage() {
  return (
    <main className="mx-auto w-full max-w-3xl px-6 py-16">
      <h1 className="text-4xl font-semibold tracking-tight">Glosario</h1>
      <p className="prosa mt-6 text-ink-muted">Aquí estarán los términos de todas las lecciones, cada uno con un enlace a donde se explica.</p>
      <dl className="mt-8" />
    </main>
  );
}
