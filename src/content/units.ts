export type UnitNumber = 1 | 2 | 3 | 4;

export const UNITS: { n: UnitNumber; title: string }[] = [
  { n: 1, title: "Preliminares de física clásica" },
  { n: 2, title: "Introducción a la mecánica cuántica" },
  { n: 3, title: "Fundamentos de cómputo cuántico" },
  { n: 4, title: "Algoritmos cuánticos y perspectivas" },
];

export function getUnit(n: number) {
  return UNITS.find((u) => u.n === n) ?? null;
}
