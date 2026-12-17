import { test, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import * as webgl from "@/lib/webgl";
import { Seccion, Resalta, Puente } from "@/components/lesson";
import { EsferaBloch } from "@/components/viz/bloch/EsferaBloch";

test("Seccion pone la figura en su columna y el texto en la suya", () => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
  const { container } = render(
    <Seccion titulo="La esfera de Bloch" figura={<EsferaBloch />}>
      <p>uno</p>
      <p>dos</p>
    </Seccion>,
  );
  expect(screen.getByRole("heading", { level: 2, name: "La esfera de Bloch" })).toHaveAttribute("id", "la-esfera-de-bloch");
  const figura = container.querySelector(".seccion-figura")!;
  const texto = container.querySelector(".seccion-texto")!;
  expect(figura.textContent).toContain("Vista lateral (x-z)");
  expect(texto.textContent).toContain("uno");
  expect(texto.textContent).toContain("dos");
  expect(figura.textContent).not.toContain("uno");
});

test("Seccion sin figura no deja columna vacía", () => {
  const { container } = render(
    <Seccion titulo="Universalidad">
      <p>texto</p>
    </Seccion>,
  );
  expect(container.querySelector(".seccion-figura")).toBeNull();
  expect(container.querySelector("section")).toHaveClass("seccion--sin-figura");
});

test("Resalta emite el término con ratón y con teclado", () => {
  const spy = vi.fn();
  const h = (e: Event) => spy((e as CustomEvent).detail);
  window.addEventListener("quantul:resalta", h);
  render(<Resalta id="theta">el ángulo θ</Resalta>);
  const b = screen.getByRole("button", { name: "el ángulo θ" });
  fireEvent.mouseEnter(b);
  expect(spy).toHaveBeenLastCalledWith("theta");
  fireEvent.mouseLeave(b);
  expect(spy).toHaveBeenLastCalledWith(null);
  fireEvent.focus(b);
  expect(spy).toHaveBeenLastCalledWith("theta");
  fireEvent.blur(b);
  expect(spy).toHaveBeenLastCalledWith(null);
  window.removeEventListener("quantul:resalta", h);
});

test("Puente es un párrafo con su clase", () => {
  const { container } = render(<Puente>Ahora, a medir.</Puente>);
  expect(container.querySelector("p.puente")).toHaveTextContent("Ahora, a medir.");
});
