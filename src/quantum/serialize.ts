import { compressToEncodedURIComponent, decompressFromEncodedURIComponent } from "lz-string";
import { validateCircuit, type Circuit } from "./circuit";

/** Circuito → texto corto apto para la URL (JSON comprimido con lz-string). */
export function encodeCircuit(c: Circuit): string {
  return compressToEncodedURIComponent(JSON.stringify(c));
}

/** Texto de la URL → circuito, o null si no descomprime, no es JSON o el circuito no es válido. */
export function decodeCircuit(text: string): Circuit | null {
  if (!text) return null;
  let json: string | null;
  try {
    json = decompressFromEncodedURIComponent(text);
  } catch {
    return null;
  }
  if (!json) return null;
  let data: unknown;
  try {
    data = JSON.parse(json);
  } catch {
    return null;
  }
  const c = data as Circuit;
  return validateCircuit(c).ok ? c : null;
}
