import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

// SPEC §7: all motion goes through this module — components never import
// gsap directly. Registration is guarded so server imports stay inert.
if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
}

export { gsap, ScrollTrigger };

export const EASE = {
  out: "power3.out",
  hero: "power4.out",
  inOut: "power3.inOut",
  micro: "power2.out",
  pop: "back.out(1.4)",
} as const;

export const DUR = {
  micro: 0.15,
  ui: 0.25,
  reveal: 0.6,
  section: 0.9,
  hero: 1.4,
} as const;

export const prefersReducedMotion = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function easeOutPower2(t: number) {
  return 1 - (1 - t) * (1 - t);
}

// SPEC §7 rule 2: Lenis runs only on fine-pointer, non-touch devices and
// never under reduced motion.
export const lenisEligible = () =>
  typeof window !== "undefined" &&
  !prefersReducedMotion() &&
  window.matchMedia("(pointer: fine)").matches &&
  navigator.maxTouchPoints === 0;

type LenisLike = {
  scrollTo: (target: number, options?: { immediate?: boolean }) => void;
};

// SPEC 6.2 glide (1.1s, power3.inOut). A GSAP tween writes the position
// through Lenis frame-by-frame: letting Lenis tween it itself dies mid-flight
// on WebKit (it mistakes its own scroll events for an interruption), while
// per-frame immediate writes are deterministic everywhere. User input
// (wheel/touch) cancels the glide.
export function glideTo(lenis: LenisLike, targetY: number) {
  const state = { y: window.scrollY };
  const tween = gsap.to(state, {
    y: targetY,
    duration: 1.1,
    ease: EASE.inOut,
    onUpdate: () => lenis.scrollTo(state.y, { immediate: true }),
  });
  const cancel = () => tween.kill();
  window.addEventListener("wheel", cancel, { once: true, passive: true });
  window.addEventListener("touchstart", cancel, { once: true, passive: true });
  tween.then(() => {
    window.removeEventListener("wheel", cancel);
    window.removeEventListener("touchstart", cancel);
  });
}
