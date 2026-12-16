// Dirección visual "Pizarra nocturna": colores con significado fijo en toda la app.

const TAU = 2 * Math.PI;

/** Color de una fase en la rueda: fase 0 → tono 0°, una vuelta completa cada 2π. */
export function phaseToColor(phase: number): string {
  const p = ((phase % TAU) + TAU) % TAU;
  const hue = (Math.round((p / TAU) * 3600) / 10) % 360;
  return `hsl(${hue} 75% 62%)`;
}

/** Par fijo de colores para |0⟩ y |1⟩ (legibles sobre fondo oscuro y claro). */
export const BASIS_COLORS = { zero: "#4FD1C5", one: "#F5A524" } as const;

/** Color de lo clásico (bits medidos, cables clásicos). */
export const CLASSICAL_COLOR = "#A7A9AE";

export type Theme = "oscuro" | "claro";
export const THEME_STORAGE_KEY = "quantul:tema";

export function readStoredTheme(): Theme | null {
  try {
    const v = localStorage.getItem(THEME_STORAGE_KEY);
    return v === "claro" || v === "oscuro" ? v : null;
  } catch {
    return null;
  }
}

export function storeTheme(theme: Theme): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Sin almacenamiento: el tema solo dura esta visita.
  }
}

/** Script que aplica el tema guardado antes del primer pintado. */
export const THEME_INIT_SCRIPT = `try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");if(t==="claro")document.documentElement.dataset.theme="claro"}catch(e){}`;
