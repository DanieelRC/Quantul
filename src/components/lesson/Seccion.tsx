import type { ReactNode } from "react";

/** Convierte un título en un id de ancla ("La esfera de Bloch" → "la-esfera-de-bloch"). */
export function slugify(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** Sección de lección: en escritorio la figura queda fija a la derecha; en celular va arriba del texto. */
export function Seccion({ titulo, figura, children }: { titulo: string; figura?: ReactNode; children: ReactNode }) {
  const id = slugify(titulo);
  return (
    <section className={figura ? "seccion" : "seccion seccion--sin-figura"} aria-labelledby={id}>
      <h2 id={id} className="seccion-titulo">{titulo}</h2>
      {figura ? <div className="seccion-figura not-prose">{figura}</div> : null}
      <div className="seccion-texto prosa">{children}</div>
    </section>
  );
}
