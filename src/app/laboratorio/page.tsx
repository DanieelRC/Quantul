import { Laboratorio } from "./Laboratorio";

export const metadata = { title: "Laboratorio · Quantul" };

export default function LaboratorioPage() {
  return (
    <main className="mx-auto w-full min-w-0 max-w-6xl px-4 py-10 sm:px-6">
      <h1 className="text-4xl font-semibold tracking-tight">Laboratorio</h1>
      <p className="prosa mt-3 text-ink-muted">Arma circuitos de hasta 10 qubits y mira el estado después de cada columna.</p>
      <div className="mt-8">
        <Laboratorio />
      </div>
    </main>
  );
}
