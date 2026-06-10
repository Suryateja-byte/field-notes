"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import { gsap, prefersReducedMotion } from "@/lib/motion";

// SPEC 6.2/6.3: the expedition route draws itself as the chart crosses the
// viewport (scrub, no pinning). The dashed route is revealed through a white
// mask path (.chart-route-draw) so the dash pattern survives the draw; the
// server-rendered mask is fully open, keeping the route visible without JS
// and under reduced motion.
export function useRouteDraw(
  container: RefObject<HTMLElement | null>,
  { hazardLabels = false }: { hazardLabels?: boolean } = {},
) {
  useEffect(() => {
    const node = container.current;
    if (!node || prefersReducedMotion()) {
      return;
    }

    const drawPath = node.querySelector<SVGPathElement>(".chart-route-draw");
    const length = drawPath?.getTotalLength() ?? 0;
    // Hidden surfaces (display: none at this breakpoint) measure 0 — skip;
    // their mask stays open so the route is simply visible.
    if (!drawPath || length === 0) {
      return;
    }

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: node,
          start: "top 70%",
          end: "bottom 60%",
          scrub: 0.5,
        },
      });
      tl.fromTo(
        drawPath,
        { strokeDasharray: length, strokeDashoffset: length },
        { strokeDashoffset: 0, duration: 1 },
        0,
      );
      if (hazardLabels) {
        // SPEC 6.2: hazard labels fade in at 60% of the route draw.
        tl.fromTo(".chart-hazard-label", { opacity: 0 }, { opacity: 1, duration: 0.25 }, 0.6);
      }
    }, node);

    return () => ctx.revert();
  }, [container, hazardLabels]);
}
