import { bitstring } from "@/quantum/measure";
import type { StateVector } from "@/quantum/types";

const EPS = 1e-9;

function gcd(a: number, b: number): number {
  return b === 0 ? a : gcd(b, a % b);
}
const sqrtStr = (k: number) => (Number.isInteger(Math.sqrt(k)) ? String(Math.sqrt(k)) : `√${k}`);

/** Magnitud como fracción común (1/√2, √3/2, 1/4…) o decimal con 3 cifras. */
export function formatMagnitude(m: number): string {
  if (Math.abs(m - 1) < EPS) return "1";
  const m2 = m * m;
  for (let k = 2; k <= 1024; k++) if (Math.abs(m2 - 1 / k) < EPS) return `1/${sqrtStr(k)}`;
  for (let q = 2; q <= 16; q++) {
    for (let p = 1; p < q; p++) {
      if (gcd(p, q) === 1 && Math.abs(m2 - p / q) < EPS) return `${sqrtStr(p)}/${sqrtStr(q)}`;
    }
  }
  return String(Number(m.toFixed(3)));
}

/** Probabilidad con hasta 3 decimales ("0" si es despreciable). */
export function formatProbability(p: number): string {
  return p < EPS ? "0" : String(Number(p.toFixed(3)));
}

/** Ángulo como fracción de π (π/4, 3π/4) o decimal. Recibe valores positivos. */
function formatAngle(a: number): string {
  const x = a / Math.PI;
  for (let d = 1; d <= 16; d++) {
    const n = Math.round(x * d);
    if (n !== 0 && Math.abs(x * d - n) < 1e-9) {
      const g = gcd(n, d);
      const num = n / g === 1 ? "π" : `${n / g}π`;
      return d / g === 1 ? num : `${num}/${d / g}`;
    }
  }
  return a.toFixed(3);
}

/** Coeficiente sin signo y su signo. */
function formatAmplitude(re: number, im: number): { negative: boolean; body: string } {
  const mag = formatMagnitude(Math.hypot(re, im));
  const a = Math.atan2(im, re);
  const near = (x: number) => Math.abs(a - x) < 1e-9;
  const imag = (s: string) => (s === "1" ? "i" : s.startsWith("1/") ? `i${s.slice(1)}` : `${s}·i`);
  if (near(0)) return { negative: false, body: mag };
  if (near(Math.PI) || near(-Math.PI)) return { negative: true, body: mag };
  if (near(Math.PI / 2)) return { negative: false, body: imag(mag) };
  if (near(-Math.PI / 2)) return { negative: true, body: imag(mag) };
  const phase = a > 0 ? `e^(i${formatAngle(a)})` : `e^(−i${formatAngle(-a)})`;
  return { negative: false, body: mag === "1" ? phase : `${mag}·${phase}` };
}

/** Estado escrito como suma de kets, por ejemplo "1/√2 |00⟩ + 1/√2 |11⟩". */
export function formatKet(s: StateVector, opts: { maxTerms?: number } = {}): string {
  const maxTerms = opts.maxTerms ?? 8;
  const dim = 1 << s.numQubits;
  const parts: string[] = [];
  let count = 0;
  for (let i = 0; i < dim; i++) {
    const re = s.data[2 * i];
    const im = s.data[2 * i + 1];
    if (Math.hypot(re, im) < EPS) continue;
    count++;
    if (count > maxTerms) {
      parts.push(" + …");
      break;
    }
    const { negative, body } = formatAmplitude(re, im);
    const term = `${body === "1" ? "" : body + " "}|${bitstring(i, s.numQubits)}⟩`;
    if (parts.length === 0) parts.push(negative ? `−${term}` : term);
    else parts.push(negative ? ` − ${term}` : ` + ${term}`);
  }
  return parts.join("") || "0";
}
