"use client";

import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { SmallCaps } from "@/components/primitives";
import { readSessionTelemetry, telemetryEventName } from "./session";

type FleetTelemetry = {
  answers: number;
  avgLatencyMs: number | null;
  costUsd: number | null;
  cacheHitRate: number | null;
};

const emptyFleet: FleetTelemetry = {
  answers: 0,
  avgLatencyMs: null,
  costUsd: null,
  cacheHitRate: null,
};

function formatLatency(value: number | null) {
  return value === null ? "—" : `${(value / 1000).toFixed(2)} s`;
}

function formatTokens(value: number | null) {
  return value === null ? "—" : new Intl.NumberFormat("en-US").format(value);
}

function formatCost(value: number | null) {
  return value === null ? "—" : `$${value.toFixed(4)}`;
}

function formatCache(value: boolean | number | null) {
  if (value === null) {
    return "—";
  }

  if (typeof value === "boolean") {
    return value ? "HIT" : "MISS";
  }

  return `${Math.round(value * 100)}%`;
}

function subscribeSession(onStoreChange: () => void) {
  window.addEventListener(telemetryEventName, onStoreChange);
  return () => window.removeEventListener(telemetryEventName, onStoreChange);
}

function getSessionSnapshot() {
  return typeof window === "undefined" ? null : readSessionTelemetry();
}

const desktopQuery = "(min-width: 1024px)";

function subscribeDesktop(onStoreChange: () => void) {
  const media = window.matchMedia(desktopQuery);
  media.addEventListener("change", onStoreChange);
  return () => media.removeEventListener("change", onStoreChange);
}

function getDesktopSnapshot() {
  return window.matchMedia(desktopQuery).matches;
}

export function TelemetryLedger() {
  // null = "auto": the default open/collapsed state is expressed in CSS via
  // .telemetry-ledger--auto so server HTML and the first client render match
  // at every viewport. A real boolean only exists after the user toggles.
  const [open, setOpen] = useState<boolean | null>(null);
  const [fleet, setFleet] = useState<FleetTelemetry>(emptyFleet);
  const session = useSyncExternalStore(subscribeSession, getSessionSnapshot, () => null);
  const isDesktop = useSyncExternalStore(subscribeDesktop, getDesktopSnapshot, () => false);
  const effectiveOpen = open ?? isDesktop;
  const [snapshot, setSnapshot] = useState("");

  useEffect(() => {
    let cancelled = false;
    void fetch("/api/telemetry")
      .then((response) => (response.ok ? response.json() : emptyFleet))
      .then((data: FleetTelemetry) => {
        if (!cancelled) {
          setFleet(data);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setFleet(emptyFleet);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const rows = useMemo(() => {
    if (session) {
      return [
        {
          label: "Latency, last reply",
          value: formatLatency(session.lastLatencyMs),
        },
        {
          label: "Tokens, this session",
          value: formatTokens(session.outputTokens),
        },
        {
          label: "Cost, this visit",
          value: formatCost(session.costUsd),
        },
        {
          label: "Retrieval cache",
          value: formatCache(session.cacheHit),
        },
        {
          label: "Vessel",
          value: `${(process.env.NEXT_PUBLIC_GIT_SHA ?? "dev").slice(0, 7)} · ${
            process.env.NEXT_PUBLIC_BUILD_DATE ?? "2026-06-09"
          }`,
        },
      ];
    }

    return [
      {
        label: "Latency, last reply",
        value: formatLatency(fleet.avgLatencyMs),
      },
      {
        label: "Tokens, this session",
        value: formatTokens(null),
      },
      {
        label: "Cost, this visit",
        value: formatCost(fleet.costUsd),
      },
      {
        label: "Retrieval cache",
        value: formatCache(fleet.cacheHitRate),
      },
      {
        label: "Vessel",
        value: `${(process.env.NEXT_PUBLIC_GIT_SHA ?? "dev").slice(0, 7)} · ${
          process.env.NEXT_PUBLIC_BUILD_DATE ?? "2026-06-09"
        }`,
      },
    ];
  }, [fleet, session]);

  const snapshotText = rows.map((row) => `${row.label}: ${row.value}`).join(". ");

  return (
    <div className="telemetry-ledger-shell">
      <button
        type="button"
        className="sr-only sr-only-focusable"
        onClick={() => setSnapshot(snapshotText)}
      >
        Read current telemetry
      </button>
      <button
        type="button"
        className="telemetry-ledger__tab"
        aria-expanded={effectiveOpen}
        onClick={() => setOpen(!effectiveOpen)}
      >
        LEDGER
      </button>
      <aside
        className={`telemetry-ledger ${
          open === null ? "telemetry-ledger--auto" : open ? "telemetry-ledger--open" : ""
        }`}
        aria-hidden="true"
      >
        <SmallCaps as="p">TELEMETRY</SmallCaps>
        {!session ? <p className="telemetry-ledger__sub">FLEET AVERAGE</p> : null}
        <dl>
          {rows.map((row) => (
            <div key={row.label} className="telemetry-ledger__row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </aside>
      {snapshot ? <p className="sr-only">{snapshot}</p> : null}
    </div>
  );
}
