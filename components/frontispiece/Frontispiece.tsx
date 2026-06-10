"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { PlateNumber, Rule } from "@/components/primitives";
import { EASE, gsap, prefersReducedMotion } from "@/lib/motion";

const MASTHEAD = "FIELD NOTES FROM LATENT SPACE";

// SPEC 6.1 (SplitText by words), done at runtime: the server ships the
// masthead as one plain text block so it registers as the page's largest
// LCP candidate at first paint; splitting it into per-word inline-block
// masks in JSX would demote it to per-word crumbs and hand LCP to the
// lede's late font-swap repaint.
function splitMastheadWords(heading: HTMLElement) {
  const words = (heading.textContent ?? "").trim().split(/\s+/);
  heading.textContent = "";
  words.forEach((word, index) => {
    const mask = document.createElement("span");
    mask.className = "masthead__mask";
    const inner = document.createElement("span");
    inner.className = "masthead__word";
    inner.textContent = word;
    mask.appendChild(inner);
    heading.appendChild(mask);
    if (index < words.length - 1) {
      heading.appendChild(document.createTextNode(" "));
    }
  });
}

export function Frontispiece() {
  const root = useRef<HTMLElement>(null);

  // SPEC 6.1 hero entrance: server HTML is the complete, visible page —
  // hidden FROM states are applied only after hydration, so JS-off and
  // crawler views stay intact. Runs once per load, total ≤ 1.4s.
  useEffect(() => {
    const section = root.current;
    if (!section) {
      return;
    }

    if (prefersReducedMotion()) {
      // SPEC 6.1: the orchestration is replaced by one 250ms section fade.
      const fade = gsap.from(section, {
        opacity: 0,
        duration: 0.25,
        ease: "none",
        clearProps: "opacity",
      });
      return () => {
        fade.kill();
      };
    }

    // Wait (briefly) for the display face before applying any FROM states:
    // the masthead is the LCP element by design (SPEC 6.1) — if the entrance
    // clips it before IM Fell swaps in, the font repaint never registers and
    // LCP slides to the lede's post-fade repaint. Building the timeline only
    // after fonts settle also avoids animating mid font-swap. Racing a short
    // timeout keeps the entrance prompt if fonts stall.
    const ctx = gsap.context(() => {}, section);
    let cancelled = false;
    void Promise.race([
      document.fonts.ready,
      new Promise((resolve) => window.setTimeout(resolve, 1500)),
    ]).then(() => {
      if (cancelled) {
        return;
      }
      const heading = section.querySelector<HTMLElement>(".masthead");
      if (heading) {
        splitMastheadWords(heading);
      }
      ctx.add(() => {
        const tl = gsap.timeline();
        tl.fromTo(
          ".frontispiece__flourish",
          { clipPath: "inset(0 100% 0 0)" },
          { clipPath: "inset(0 0% 0 0)", duration: 0.8, ease: "power2.inOut", clearProps: "clipPath" },
          0,
        );
        tl.from(
          ".masthead__word",
          { yPercent: 110, duration: 0.9, ease: EASE.hero, stagger: 0.06, clearProps: "transform" },
          0.2,
        );
        tl.from(
          "[data-hero-rise], .frontispiece__inner > .rule-primitive",
          {
            y: 24,
            opacity: 0,
            duration: 0.6,
            ease: EASE.out,
            stagger: 0.09,
            clearProps: "transform,opacity",
          },
          0.6,
        );
        tl.from(
          ".frontispiece__scroll",
          { opacity: 0, duration: 0.35, ease: EASE.out, clearProps: "opacity" },
          1.05,
        );
      });
    });

    return () => {
      cancelled = true;
      ctx.revert();
      const heading = section.querySelector<HTMLElement>(".masthead");
      if (heading && heading.querySelector(".masthead__mask")) {
        heading.textContent = MASTHEAD;
      }
    };
  }, []);

  return (
    <section
      ref={root}
      id="plate-i"
      className="journal-plate frontispiece"
      aria-labelledby="plate-i-title"
    >
      <div className="frontispiece__inner">
        <PlateNumber plate={1} label="FRONTISPIECE" className="mx-auto" />
        <Image
          src="/engravings/motifs/flourish.svg"
          alt=""
          width={220}
          height={40}
          priority
          className="frontispiece__flourish"
        />
        <h1 id="plate-i-title" className="masthead mx-auto mt-8" aria-label={MASTHEAD}>
          {MASTHEAD}
        </h1>
        <p className="small-caps mt-8" data-hero-rise>
          SURYA KONDA · AI ENGINEER
        </p>
        <p className="small-caps mt-2" data-hero-rise>
          DALLAS–FORT WORTH, TEXAS · MMXXVI
        </p>
        <Rule fleuron className="mx-auto my-8 w-full max-w-sm" />
        <p className="frontispiece__lede" data-hero-rise>
          A naturalist&apos;s record of machine-learning systems observed in production:
          their anatomy, their habitats, and their failure modes.
        </p>
        <div className="frontispiece__ctas" data-hero-rise>
          <Link href="#chart" className="button no-underline">
            Begin the expedition
          </Link>
          <span className="button button--static">Read the expedition report</span>
        </div>
        <div className="frontispiece__scroll" aria-hidden="true">
          <span>⌖</span>
          <span className="small-caps">SCROLL</span>
        </div>
      </div>
    </section>
  );
}
