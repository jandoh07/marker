"use client";

import { useEffect, useState } from "react";

const MOBILE_BREAKPOINT = 768;

/**
 * Same idea as shadcn's default `useIsMobile`, but takes a server-computed
 * initial value (see lib/get-is-mobile-from-user-agent.ts) so the very
 * first client render already matches reality instead of guessing
 * "desktop" and then flashing/reflowing once JS loads and matchMedia runs.
 */
export function useIsMobile(initialValue: boolean = false) {
  const [isMobile, setIsMobile] = useState(initialValue);

  useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);

    function onChange() {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    }

    mql.addEventListener("change", onChange);
    // Reconcile immediately in case the user-agent guess was wrong
    // (e.g. a tablet, or a desktop window resized narrow).
    onChange();

    return () => mql.removeEventListener("change", onChange);
  }, []);

  return isMobile;
}
