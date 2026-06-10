"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { useEffect, useRef, useState } from "react";
import { useMotion } from "@/components/motion/MotionProvider";

const HEADER_HEIGHT = 56; // keep in sync with .running-head height in globals.css

const plates = [
  { id: "plate-i", title: "Frontispiece", roman: "I", label: "FRONTISPIECE" },
  { id: "plate-ii", title: "The Chart", roman: "II", label: "THE CHART" },
  { id: "plate-iii", title: "Specimen: RoomShare", roman: "III", label: "SPECIMEN" },
  { id: "plate-iv", title: "Specimen: DependencyRadar", roman: "IV", label: "SPECIMEN" },
  { id: "plate-v", title: "Specimen: OPTPal", roman: "V", label: "SPECIMEN" },
  { id: "plate-vi", title: "Specimen Restricted", roman: "VI", label: "RESTRICTED" },
  { id: "plate-vii", title: "The Expedition Log", roman: "VII", label: "THE LOG" },
  { id: "plate-viii", title: "Correspondence", roman: "VIII", label: "CORRESPONDENCE" },
] as const;

type PlateEntry = (typeof plates)[number];

export function RunningHead() {
  const [current, setCurrent] = useState<PlateEntry>(plates[0]);
  const [tocOpen, setTocOpen] = useState(false);
  const [bookmarkHidden, setBookmarkHidden] = useState(false);
  const indexButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const sections = plates
      .map((plate) => document.getElementById(plate.id))
      .filter((node): node is HTMLElement => Boolean(node));
    let frame = 0;

    const updateCurrentPlate = () => {
      frame = 0;
      const marker = window.innerHeight * 0.4;
      let active: HTMLElement | undefined;

      for (let index = sections.length - 1; index >= 0; index -= 1) {
        const section = sections[index];
        const rect = section.getBoundingClientRect();
        if (rect.top <= marker && rect.bottom >= HEADER_HEIGHT) {
          active = section;
          break;
        }
      }

      const plate = plates.find((item) => item.id === active?.id);
      if (plate) {
        setCurrent(plate);
      }
    };

    const scheduleUpdate = () => {
      if (frame) {
        return;
      }
      frame = window.requestAnimationFrame(updateCurrentPlate);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
        const plate = plates.find((item) => item.id === visible?.target.id);
        if (plate) {
          setCurrent(plate);
        }
        scheduleUpdate();
      },
      { rootMargin: "-35% 0px -55% 0px", threshold: [0.1, 0.4, 0.7] },
    );

    sections.forEach((section) => observer.observe(section));
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate);
    scheduleUpdate();
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
    };
  }, []);

  useEffect(() => {
    const readScrollY = () =>
      window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
    let lastY = readScrollY();

    const onScroll = () => {
      if (window.innerWidth >= 768 || tocOpen) {
        setBookmarkHidden(false);
        lastY = readScrollY();
        return;
      }

      const nextY = readScrollY();
      const delta = nextY - lastY;
      if (Math.abs(delta) < 1) {
        return;
      }

      setBookmarkHidden(delta > 0 && nextY > 96);
      lastY = nextY;
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    const syncInitialPosition = window.requestAnimationFrame(() => {
      if (window.innerWidth < 768 && !tocOpen) {
        const nextY = readScrollY();
        setBookmarkHidden(nextY > 96);
        lastY = nextY;
      }
    });

    return () => {
      window.cancelAnimationFrame(syncInitialPosition);
      window.removeEventListener("scroll", onScroll);
    };
  }, [tocOpen]);

  const closeToc = (restoreFocus = true) => {
    setTocOpen(false);
    if (restoreFocus) {
      requestAnimationFrame(() => indexButton.current?.focus());
    }
  };

  return (
    <>
      <header className="running-head">
        <nav className="running-head__nav" aria-label="Main navigation">
          <Link href="#plate-i" className="running-head__title" aria-label="Field Notes from Latent Space">
            <span className="running-head__title-full">Field Notes from Latent Space</span>
            <span className="running-head__title-short">F.N.</span>
          </Link>
          <div className="running-head__right">
            <span className="running-head__plate" aria-live="polite">
              PLATE {current.roman} · {current.label}
            </span>
            <button
              ref={indexButton}
              type="button"
              className="running-head__index"
              aria-haspopup="dialog"
              aria-expanded={tocOpen}
              onClick={() => setTocOpen(true)}
            >
              INDEX
            </button>
          </div>
        </nav>
      </header>

      <TableOfContents open={tocOpen} onClose={closeToc} />

      <nav
        className={`bookmark-bar ${bookmarkHidden ? "bookmark-bar--hidden" : ""}`}
        aria-label="Mobile section navigation"
      >
        <Link href="#chart">⌖<span>Chart</span></Link>
        <Link href="#specimens">⚕<span>Specimens</span></Link>
        <Link href="#log">⚑<span>Log</span></Link>
        <Link href="#correspondence">✉<span>Write</span></Link>
      </nav>
    </>
  );
}

function TableOfContents({
  open,
  onClose,
}: {
  open: boolean;
  onClose: (restoreFocus?: boolean) => void;
}) {
  const dialog = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const { lenis } = useMotion();

  useEffect(() => {
    if (!open) {
      return;
    }

    const node = dialog.current;
    const focusables = () =>
      Array.from(
        node?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const focusTimer = window.setTimeout(() => {
      closeButton.current?.focus({ preventScroll: true });
    }, 0);

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
        return;
      }

      if (event.key !== "Tab") {
        return;
      }

      const items = focusables();
      const firstItem = items[0];
      const lastItem = items[items.length - 1];

      if (event.shiftKey && document.activeElement === firstItem) {
        event.preventDefault();
        lastItem?.focus();
      } else if (!event.shiftKey && document.activeElement === lastItem) {
        event.preventDefault();
        firstItem?.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      window.clearTimeout(focusTimer);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose, open]);

  if (!open) {
    return null;
  }

  const navigateToPlate = (id: string) => {
    const section = document.getElementById(id);
    onClose(false);
    if (section) {
      // Scroll synchronously: deferring this to requestAnimationFrame lets
      // WebKit starve the callback under load, leaving the page unscrolled.
      // Settling focus on the destination first keeps screen-reader context
      // on the chosen plate and stops the unmounting dialog from yanking
      // focus (and scroll) back to <body>.
      section.setAttribute("tabindex", "-1");
      section.focus({ preventScroll: true });
      if (lenis) {
        // Native scrollTo fights Lenis's lerp loop; route through it instead.
        lenis.scrollTo(section.offsetTop, { immediate: true });
      } else {
        window.scrollTo({ top: section.offsetTop, behavior: "auto" });
      }
      history.pushState(null, "", `#${id}`);
    }
  };

  return (
    <div
      ref={dialog}
      className="toc-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Index"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="toc-overlay__sheet">
        <div className="toc-overlay__header">
          <p className="small-caps">INDEX</p>
          <button
            ref={closeButton}
            type="button"
            className="toc-overlay__close"
            onClick={() => onClose()}
            aria-label="Close index"
            autoFocus
          >
            ×
          </button>
        </div>
        <ol className="toc-overlay__list">
          {plates.map((plate, index) => (
            <li key={plate.id} style={{ "--toc-i": index } as CSSProperties}>
              <Link
                href={`#${plate.id}`}
                onClick={(event) => {
                  event.preventDefault();
                  navigateToPlate(plate.id);
                }}
              >
                <span>{plate.title}</span>
                <span className="toc-overlay__leader" aria-hidden="true" />
                <span>{plate.roman}</span>
              </Link>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
