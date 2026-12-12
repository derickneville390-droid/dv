// components/store/visit-tracker.tsx (NEW)
"use client";

import { useEffect, useRef } from "react";
import { trackVisitAction } from "@/lib/store/actions";
import { getDevice, getReferrer, getVisitorId } from "@/lib/visitor";

const STORAGE_KEY = "dv_visit_tracked";

export function VisitTracker() {
  // Backup guard for when storage is blocked; also survives Strict Mode's double effect.
  const sentRef = useRef(false);

  useEffect(() => {
    if (sentRef.current) return;
    sentRef.current = true;

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY) === "1") return;
      // Set the flag BEFORE sending so a repeated effect can never send twice.
      window.sessionStorage.setItem(STORAGE_KEY, "1");
    } catch {
      // Storage is blocked: the ref guard above still limits us to one send.
    }

    trackVisitAction({
      visitorId: getVisitorId(),
      device: getDevice(),
      referrer: getReferrer(),
    }).catch(() => undefined);
  }, []);

  return null;
}