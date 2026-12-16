import type { StateVector } from "@/quantum/types";
import { formatKet } from "./format";

export function KetView({ state, maxTerms }: { state: StateVector; maxTerms?: number }) {
  return (
    <p className="ket-view overflow-x-auto overflow-y-hidden whitespace-nowrap py-1 font-serif text-xl" aria-live="polite" aria-label="Estado escrito como ket">
      {formatKet(state, { maxTerms })}
    </p>
  );
}
