"use client";

import { useSyncExternalStore } from "react";
import { storeTheme, type Theme } from "@/lib/theme";

const EVENT = "quantul:tema";
const subscribe = (cb: () => void) => {
  window.addEventListener(EVENT, cb);
  return () => window.removeEventListener(EVENT, cb);
};
const current = (): Theme => (document.documentElement.dataset.theme === "claro" ? "claro" : "oscuro");

export function ThemeToggle() {
  // El script inicial del layout ya aplicó el tema guardado al <html>; aquí solo se lee.
  const theme = useSyncExternalStore(subscribe, current, () => "oscuro" as Theme);

  function toggle() {
    const next: Theme = theme === "oscuro" ? "claro" : "oscuro";
    storeTheme(next);
    if (next === "claro") document.documentElement.dataset.theme = "claro";
    else delete document.documentElement.dataset.theme;
    window.dispatchEvent(new Event(EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label="Cambiar tema"
      title={theme === "oscuro" ? "Usar tema claro" : "Usar tema oscuro"}
      className="rounded-md p-2 text-ink-muted hover:text-ink focus-visible:outline-2 focus-visible:outline-accent"
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8">
        {theme === "oscuro" ? (
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8 8 0 1 0 10.5 10.5Z" />
        ) : (
          <>
            <circle cx="12" cy="12" r="4" />
            <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
          </>
        )}
      </svg>
    </button>
  );
}
