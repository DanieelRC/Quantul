import type { ReactNode } from "react";

export function Idea({ children }: { children: ReactNode }) {
  return (
    <aside className="idea my-8 border-l-4 border-accent bg-surface px-5 py-4 text-lg" aria-label="Idea central">
      {children}
    </aside>
  );
}
