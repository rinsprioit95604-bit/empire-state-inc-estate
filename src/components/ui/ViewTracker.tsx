"use client";

import { useEffect } from "react";
import { track } from "@/lib/analytics";

/** Fires a page-level event (e.g. Meta ViewContent for service and landing pages). */
export function ViewTracker({ event, params }: { event: string; params?: Record<string, unknown> }) {
  const key = JSON.stringify(params ?? {});
  useEffect(() => {
    track(event, JSON.parse(key));
  }, [event, key]);
  return null;
}
