import { Idea } from "./Idea";
import { EcuacionGuiada } from "./EcuacionGuiada";
import { PruebaloTu } from "./PruebaloTu";
import { Termino } from "./Termino";
import { Figura2D } from "./Figura2D";
import { Figura3D } from "./Figura3D";
import { EsferaBloch } from "@/components/viz/bloch/EsferaBloch";
import { Circuito } from "./Circuito";
import { Seccion } from "./Seccion";
import { Puente } from "./Puente";
import { Resalta } from "./Resalta";
import { MedicionEnBase } from "@/components/viz/medicion/MedicionEnBase";
import { RotacionCompuerta } from "@/components/viz/rotacion/RotacionCompuerta";
import { Teleportacion } from "@/components/viz/teleport/Teleportacion";
import { BB84 } from "@/components/viz/bb84/BB84";
import { CircuitoConCodigo } from "@/components/circuit/CircuitoConCodigo";

export { Idea, EcuacionGuiada, PruebaloTu, Termino, Figura2D, Figura3D, Circuito, Seccion, Puente, Resalta };

/** Mapa de componentes disponibles en las lecciones MDX. */
export const lessonComponents = {
  Idea, EcuacionGuiada, PruebaloTu, Termino, Figura2D, Figura3D, EsferaBloch, Circuito, Seccion, Puente, Resalta, MedicionEnBase, RotacionCompuerta, Teleportacion, BB84, CircuitoConCodigo,
};
