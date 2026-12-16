import { UNITS } from "@/content/units";
import { getLessonsOfUnit } from "@/content/lessons";
import { MapaUnidades } from "@/components/MapaUnidades";

export default function Home() {
  const unidades = UNITS.map((u) => ({ ...u, lessons: getLessonsOfUnit(u.n) }));
  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <h1 className="text-5xl font-semibold tracking-tight">Quantul</h1>
      <p className="prosa mt-4 text-ink-muted">
        Computación cuántica desde la física clásica hasta los algoritmos, con figuras que puedes girar y circuitos que corren en tu navegador.
      </p>
      <div className="mt-12">
        <MapaUnidades unidades={unidades} />
      </div>
    </main>
  );
}
