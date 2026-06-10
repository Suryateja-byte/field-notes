"use client";

import Lenis from "lenis";
import { useEffect, useSyncExternalStore } from "react";
import type { ReactNode } from "react";
import { gsap, ScrollTrigger, lenisEligible } from "@/lib/motion";

// Lenis is an app-wide singleton living outside React; consumers read it
// through useSyncExternalStore so availability updates flow as subscriptions
// rather than setState-in-effect.
let lenisInstance: Lenis | null = null;
const listeners = new Set<() => void>();

function publishLenis(next: Lenis | null) {
  lenisInstance = next;
  listeners.forEach((listener) => listener());
}

function subscribeLenis(onStoreChange: () => void) {
  listeners.add(onStoreChange);
  return () => {
    listeners.delete(onStoreChange);
  };
}

const getLenis = () => lenisInstance;
const getServerLenis = () => null;

export function useMotion() {
  const lenis = useSyncExternalStore(subscribeLenis, getLenis, getServerLenis);
  return { lenis };
}

// SPEC §7 rule 3: the one provider every ScrollTrigger lives under — it
// refreshes measurements once fonts settle and kills all triggers on unmount.
export function MotionProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    let cancelled = false;
    void document.fonts.ready.then(() => {
      if (!cancelled) {
        ScrollTrigger.refresh();
      }
    });

    if (!lenisEligible()) {
      return () => {
        cancelled = true;
        ScrollTrigger.killAll();
      };
    }

    // No `anchors` option: it preventDefaults in-page links without updating
    // the URL hash. Island links handle their own Lenis scroll (SPEC 6.2).
    const instance = new Lenis({ duration: 1.1 });
    instance.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => instance.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    publishLenis(instance);

    return () => {
      cancelled = true;
      gsap.ticker.remove(tick);
      instance.destroy();
      publishLenis(null);
      ScrollTrigger.killAll();
    };
  }, []);

  return <>{children}</>;
}
