"use client";

import { useEffect } from "react";
import { markVisited } from "@/lib/progress";

export function MarcarVisita({ order }: { order: string }) {
  useEffect(() => markVisited(order), [order]);
  return null;
}
