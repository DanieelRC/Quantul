import { test, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import * as webgl from "@/lib/webgl";
import { EcuacionGuiada, Figura3D, PruebaloTu, Termino, Idea } from "@/components/lesson";

test("EcuacionGuiada avanza y emite el resaltado", async () => {
  const spy = vi.fn();
  window.addEventListener("quantul:resalta", (e) => spy((e as CustomEvent).detail));
  render(<EcuacionGuiada pasos={[{ tex: "a", texto: "uno" }, { tex: "b", texto: "dos", resalta: "theta" }]} />);
  expect(screen.getByText("uno")).toBeVisible();
  await userEvent.click(screen.getByRole("button", { name: "Siguiente paso" }));
  expect(screen.getByText("dos")).toBeVisible();
  expect(spy).toHaveBeenCalledWith("theta");
});

test("EcuacionGuiada vuelve al paso anterior", async () => {
  render(<EcuacionGuiada pasos={[{ tex: "a", texto: "uno" }, { tex: "b", texto: "dos" }]} />);
  expect(screen.getByRole("button", { name: "Paso anterior" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Siguiente paso" }));
  expect(screen.getByRole("button", { name: "Siguiente paso" })).toBeDisabled();
  await userEvent.click(screen.getByRole("button", { name: "Paso anterior" }));
  expect(screen.queryByText("dos")).toBeNull();
});

test("Figura3D sin WebGL muestra la alternativa", () => {
  vi.spyOn(webgl, "hasWebGL").mockReturnValue(false);
  render(
    <Figura3D descripcion="Esfera" fallback={<p>plano</p>}>
      <mesh />
    </Figura3D>,
  );
  expect(screen.getByText("plano")).toBeInTheDocument();
  expect(screen.getByLabelText("Esfera")).toBeInTheDocument();
});

test("PruebaloTu oculta la respuesta hasta pedirla", async () => {
  render(<PruebaloTu pregunta="¿P(0)?" respuesta="1/2" />);
  expect(screen.queryByText("1/2")).toBeNull();
  await userEvent.click(screen.getByRole("button", { name: "Ver respuesta" }));
  expect(screen.getByText("1/2")).toBeVisible();
});

test("Termino enlaza al glosario", () => {
  render(<Termino id="qubit">qubit</Termino>);
  expect(screen.getByRole("link", { name: "qubit" })).toHaveAttribute("href", expect.stringMatching(/^\/glosario\/?#qubit$/));
});

test("Idea muestra su contenido", () => {
  render(<Idea>Un qubit es una flecha.</Idea>);
  expect(screen.getByText("Un qubit es una flecha.")).toBeInTheDocument();
});
