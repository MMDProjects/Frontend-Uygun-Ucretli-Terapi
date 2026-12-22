"use client";

import { useEffect } from "react";

const START_DELAY_MS = 900;
const EDGE_GAP_PX = 16;

// Sayfa açılınca bakım kartını görünür alana kaydırır.
// Ziyaretçi bu arada kendi kaydırmaya başlarsa hiçbir şey yapmaz.
export function ScrollToMaintenance({ targetId }: { targetId: string }) {
  useEffect(() => {
    if (window.location.hash || window.scrollY > 8) return;

    let cancelled = false;
    const cancel = () => {
      cancelled = true;
    };
    const events = ["wheel", "touchstart", "keydown", "mousedown"] as const;
    events.forEach((name) => window.addEventListener(name, cancel, { passive: true, once: true }));

    const timer = window.setTimeout(() => {
      const target = document.getElementById(targetId);
      if (cancelled || !target || window.scrollY > 8) return;

      const rect = target.getBoundingClientRect();
      const header = document.querySelector("header");
      const headerHeight = header ? header.getBoundingClientRect().height : 0;

      // Kart ekrana sığıyorsa üstünü başlığın altına hizala; sığmıyorsa
      // düğmeler görünsün diye altını ekranın altına hizala.
      const alignTop = window.scrollY + rect.top - headerHeight - EDGE_GAP_PX;
      const alignBottom = window.scrollY + rect.bottom - window.innerHeight + EDGE_GAP_PX;
      const top = Math.max(0, Math.max(alignTop, alignBottom));

      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top, behavior: reduceMotion ? "auto" : "smooth" });
    }, START_DELAY_MS);

    return () => {
      window.clearTimeout(timer);
      events.forEach((name) => window.removeEventListener(name, cancel));
    };
  }, [targetId]);

  return null;
}
