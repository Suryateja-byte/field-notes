"use client";

import { useRef, useState } from "react";

export function ChartSurveyNote() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  return (
    <div className="chart-survey">
      <button
        ref={button}
        type="button"
        className="chart-survey__button"
        aria-expanded={open}
        aria-controls="chart-survey-note"
        onClick={() => setOpen((current) => !current)}
      >
        How this chart is surveyed
      </button>
      {open ? (
        <div id="chart-survey-note" className="paper-card chart-survey__note">
          <p>
            Each point begins with the specimen or islet description used for retrieval. The
            build script embeds those texts into a deterministic local vector space, reduces
            them with seeded UMAP into two dimensions, then applies the declared label
            nudges. The committed map records a source hash so content changes can be
            detected without calling an external provider in CI.
          </p>
          <p>Positions surveyed by machine; labels nudged by hand.</p>
        </div>
      ) : null}
    </div>
  );
}
