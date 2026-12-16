"use client";

export function StepControl({ step, total, onChange, idPrefix }: { step: number; total: number; onChange: (s: number) => void; idPrefix: string }) {
  const btn = "rounded-md border border-line px-2.5 py-1 text-sm disabled:opacity-40 hover:border-accent";
  return (
    <div className="flex flex-wrap items-center gap-3">
      <label htmlFor={`${idPrefix}-paso`} className="text-sm text-ink-muted">
        Paso
      </label>
      <input
        id={`${idPrefix}-paso`}
        type="range"
        min={0}
        max={total}
        step={1}
        value={step}
        aria-valuetext={`${step} de ${total} columnas aplicadas`}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-40 accent-[var(--accent)]"
        disabled={total === 0}
      />
      <button type="button" className={btn} onClick={() => onChange(step - 1)} disabled={step === 0}>
        Paso anterior
      </button>
      <button type="button" className={btn} onClick={() => onChange(step + 1)} disabled={step >= total}>
        Paso siguiente
      </button>
      <span className="text-sm text-ink-muted">
        {step === total ? "Estado final" : `Estado después de ${step} de ${total} columnas`}
      </span>
    </div>
  );
}
