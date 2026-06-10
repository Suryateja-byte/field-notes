"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/motion";
import type { SpecimenFrontmatter } from "@/lib/content";

type AnatomyItem = SpecimenFrontmatter["anatomy"][number];
type Diagram = NonNullable<SpecimenFrontmatter["diagram"]>;

type ExplodedDiagramProps = {
  title: string;
  diagram: Diagram;
  anatomy: AnatomyItem[];
};

const labelPositions = [
  { x: 188, y: 258, tx: 92, ty: 210 },
  { x: 850, y: 444, tx: 1018, ty: 360 },
  { x: 298, y: 930, tx: 116, ty: 1018 },
  { x: 760, y: 1206, tx: 1012, ty: 1288 },
] as const;

function webpFor(src: string) {
  return src.replace(/\.avif$/, ".webp");
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

export function ExplodedDiagram({ title, diagram, anatomy }: ExplodedDiagramProps) {
  const root = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(1);

  useEffect(() => {
    if (prefersReducedMotion()) {
      return;
    }

    // Cache the viewport height and refresh it only on resize: reading
    // window.innerHeight per scroll event makes the explode progress jump
    // on mobile while the browser URL bar collapses/expands.
    let viewport = document.documentElement.clientHeight || 1;

    const update = () => {
      const node = root.current;
      if (!node) {
        return;
      }

      const rect = node.getBoundingClientRect();
      const next = clamp((viewport * 0.78 - rect.top) / (viewport * 0.72), 0, 1);
      setProgress(next);
    };

    const onResize = () => {
      viewport = document.documentElement.clientHeight || 1;
      update();
    };

    const frame = window.requestAnimationFrame(update);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", onResize);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  const partProgress = clamp(progress / 0.55, 0, 1);
  const labelProgress = clamp((progress - 0.45) / 0.35, 0, 1);

  return (
    <div ref={root} className="exploded-diagram" data-testid="exploded-diagram">
      <picture className="exploded-diagram__flat">
        <source srcSet={diagram.exploded} type="image/avif" />
        <source srcSet={webpFor(diagram.exploded)} type="image/webp" />
        <img
          src={webpFor(diagram.exploded)}
          alt={`Exploded engraving of ${title}: ${anatomy.map((item) => item.part).join(", ")}`}
          width="1200"
          height="1600"
          loading="lazy"
        />
      </picture>

      <div className="exploded-diagram__parts" aria-hidden="true">
        {diagram.parts.map((src, index) => {
          const item = anatomy[index];
          const dx = item?.dx ?? 0;
          const dy = item?.dy ?? 0;
          const rot = item?.rot ?? 0;
          const transform = `translate(${(1 - partProgress) * -dx}px, ${
            (1 - partProgress) * -dy
          }px) rotate(${(1 - partProgress) * -rot}deg)`;

          return (
            <picture
              key={src}
              className="exploded-diagram__part"
              style={{
                transform,
              }}
            >
              <source srcSet={src} type="image/avif" />
              <source srcSet={webpFor(src)} type="image/webp" />
              <img src={webpFor(src)} alt="" width="1200" height="1600" loading="lazy" />
            </picture>
          );
        })}
      </div>

      <svg className="exploded-diagram__callouts" viewBox="0 0 1200 1600" aria-hidden="true">
        {anatomy.map((item, index) => {
          const position = labelPositions[index] ?? labelPositions[0];
          return (
            <g
              key={item.key}
              className="exploded-diagram__callout"
              style={{ opacity: labelProgress }}
              data-anatomy-label={item.key}
            >
              <path d={`M${position.x} ${position.y} L${position.tx} ${position.ty}`} />
              <circle cx={position.tx} cy={position.ty} r="22" />
              <text x={position.tx} y={position.ty + 8} textAnchor="middle">
                {item.key}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
