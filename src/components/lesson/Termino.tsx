import Link from "next/link";
import type { ReactNode } from "react";

export function Termino({ id, children }: { id: string; children: ReactNode }) {
  return (
    <Link href={`/glosario#${id}`} className="underline decoration-dotted decoration-ink-muted underline-offset-4 hover:text-accent">
      {children}
    </Link>
  );
}
