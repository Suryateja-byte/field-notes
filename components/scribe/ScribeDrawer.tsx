"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { recordSessionTelemetry } from "@/components/telemetry/session";
import { StruckStamp } from "./StruckStamp";

type Source = {
  id: string;
  n: number;
  plate: number;
  slug: string;
  heading: string;
};

type DonePayload = {
  latencyMs: number;
  outputTokens: number;
  costUsd: number;
  cacheHit: boolean;
};

type GuardrailPayload = {
  rule: number;
  label: string;
  message: string;
};

type Entry = {
  question: string;
  sources: Source[];
  answer: string;
  done: DonePayload | null;
  guardrail: GuardrailPayload | null;
  loading: boolean;
  status: "idle" | "offline" | "rate-limited" | "error";
};

const suggestedQuestions = [
  "How does RoomShare's search work?",
  "What guardrails run in production?",
  "Why pgvector over a managed vector DB?",
] as const;

function plateRoman(plate: number) {
  return ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII"][plate] ?? "";
}

function plateHref(plate: number) {
  return `#plate-${["", "i", "ii", "iii", "iv", "v", "vi", "vii", "viii"][plate] ?? "ii"}`;
}

function eventFromBlock(block: string) {
  const event = block.match(/^event:\s*(.+)$/m)?.[1]?.trim();
  const data = block.match(/^data:\s*(.+)$/m)?.[1]?.trim();
  if (!event || !data) {
    return null;
  }

  return { event, data: JSON.parse(data) as unknown };
}

function getSessionId() {
  const key = "field-notes-session-id";
  const existing = sessionStorage.getItem(key);
  if (existing) {
    return existing;
  }

  const next = crypto.randomUUID();
  sessionStorage.setItem(key, next);
  return next;
}

export function ScribeDrawer() {
  const [open, setOpen] = useState(false);
  const [question, setQuestion] = useState("");
  const [entry, setEntry] = useState<Entry | null>(null);
  const [charsTouched, setCharsTouched] = useState(false);
  // SPEC 6.7: the slow line is reserved for first-token waits over 6s;
  // before that the quill dots stand in.
  const [slow, setSlow] = useState(false);
  // Terminal-event announcements for screen readers; the streaming
  // conversation itself is not a live region (it must not flood).
  const [announcement, setAnnouncement] = useState("");
  const button = useRef<HTMLButtonElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const drawer = useRef<HTMLElement>(null);
  const aborter = useRef<AbortController | null>(null);
  const slowTimer = useRef<number | null>(null);

  const clearSlowTimer = useCallback(() => {
    if (slowTimer.current !== null) {
      window.clearTimeout(slowTimer.current);
      slowTimer.current = null;
    }
  }, []);

  useEffect(() => clearSlowTimer, [clearSlowTimer]);

  const close = useCallback(() => {
    clearSlowTimer();
    if (aborter.current) {
      aborter.current.abort();
      aborter.current = null;
      setEntry((current) =>
        current?.loading
          ? {
              ...current,
              loading: false,
              answer: `${current.answer.trim()} — the entry ends here.`.trim(),
            }
          : current,
      );
    }

    setOpen(false);
    requestAnimationFrame(() => button.current?.focus());
  }, [clearSlowTimer]);

  useEffect(() => {
    document.documentElement.toggleAttribute("data-scribe-open", open);
    return () => document.documentElement.removeAttribute("data-scribe-open");
  }, [open]);

  useEffect(() => {
    if (!open) {
      return;
    }

    const focusTimer = window.setTimeout(() => closeButton.current?.focus({ preventScroll: true }), 0);
    const focusables = () =>
      Array.from(
        drawer.current?.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      );

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        close();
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
  }, [open, close]);

  const submit = async (value = question) => {
    const trimmed = value.trim();
    if (trimmed.length < 3) {
      return;
    }

    const controller = new AbortController();
    aborter.current = controller;
    setQuestion("");
    setCharsTouched(false);
    setSlow(false);
    setAnnouncement("");
    clearSlowTimer();
    slowTimer.current = window.setTimeout(() => setSlow(true), 6000);
    setEntry({
      question: trimmed,
      sources: [],
      answer: "",
      done: null,
      guardrail: null,
      loading: true,
      status: "idle",
    });

    try {
      const response = await fetch("/api/marginalia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ question: trimmed, sessionId: getSessionId() }),
        signal: controller.signal,
      });

      // Announcement copy is deliberately distinct from the visible
      // copy-deck lines so screen readers hear a summary while the
      // conversation stays the single visible source of each message.
      if (response.status === 429) {
        clearSlowTimer();
        setEntry((current) => (current ? { ...current, loading: false, status: "rate-limited" } : current));
        setAnnouncement("The scribe is resting; ask again after a few minutes.");
        return;
      }

      if (response.status === 503) {
        clearSlowTimer();
        setEntry((current) => (current ? { ...current, loading: false, status: "offline" } : current));
        setAnnouncement("The scribe is unavailable; printed notes are shown instead.");
        return;
      }

      if (!response.ok || !response.body) {
        clearSlowTimer();
        setEntry((current) => (current ? { ...current, loading: false, status: "error" } : current));
        setAnnouncement("The scribe is unavailable; printed notes are shown instead.");
        return;
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      for (;;) {
        const { value, done } = await reader.read();
        if (done) {
          break;
        }

        buffer += decoder.decode(value, { stream: true });
        const blocks = buffer.split("\n\n");
        buffer = blocks.pop() ?? "";

        for (const block of blocks) {
          const parsed = eventFromBlock(block);
          if (!parsed) {
            continue;
          }

          if (parsed.event === "sources") {
            setEntry((current) =>
              current ? { ...current, sources: parsed.data as Source[], loading: true } : current,
            );
          } else if (parsed.event === "delta") {
            clearSlowTimer();
            setSlow(false);
            const delta = parsed.data as { text: string };
            setEntry((current) =>
              current ? { ...current, answer: `${current.answer}${delta.text}`, loading: true } : current,
            );
          } else if (parsed.event === "guardrail") {
            clearSlowTimer();
            const guardrail = parsed.data as GuardrailPayload;
            setEntry((current) => (current ? { ...current, guardrail, loading: false } : current));
            setAnnouncement(
              `The expedition committee struck this entry under rule ${guardrail.rule}.`,
            );
          } else if (parsed.event === "done") {
            clearSlowTimer();
            const donePayload = parsed.data as DonePayload;
            recordSessionTelemetry(donePayload);
            setEntry((current) =>
              current ? { ...current, done: donePayload, loading: false } : current,
            );
            setAnnouncement("The scribe has finished the entry.");
          }
        }
      }
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        clearSlowTimer();
        setEntry((current) => (current ? { ...current, loading: false, status: "error" } : current));
        setAnnouncement("The scribe is unavailable; printed notes are shown instead.");
      }
    } finally {
      aborter.current = null;
    }
  };

  return (
    <>
      <button
        ref={button}
        type="button"
        className="scribe-affordance"
        aria-label="Ask the Scribe"
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen(true)}
      >
        <span aria-hidden="true">✒</span>
        <span>ASK THE SCRIBE</span>
      </button>

      {open ? (
        <aside
          ref={drawer}
          className="scribe-drawer"
          role="dialog"
          aria-label="Ask the Scribe"
          aria-modal="true"
        >
          <div className="scribe-drawer__header">
            <p className="small-caps">THE SCRIBE</p>
            <button
              ref={closeButton}
              type="button"
              className="scribe-drawer__close"
              onClick={close}
              aria-label="Close Scribe"
            >
              ×
            </button>
          </div>

          <div className="scribe-drawer__conversation" tabIndex={0}>
            {!entry && !question.trim() ? <PrintedFaq /> : null}
            {entry ? (
              <article className="scribe-entry">
                <p className="scribe-entry__question">Q. {entry.question}</p>
                {entry.sources.length ? (
                  <div className="scribe-entry__sources">
                    {entry.sources.map((source) => (
                      <a key={source.id} href={plateHref(source.plate)} className="footnote-ref">
                        †{source.n} Plate {plateRoman(source.plate)} · {source.heading}
                      </a>
                    ))}
                  </div>
                ) : null}
                {entry.guardrail ? <StruckStamp message={entry.guardrail.message} /> : null}
                {entry.answer ? <p className="scribe-entry__answer">{entry.answer}</p> : null}
                {entry.loading && !entry.answer ? (
                  slow ? (
                    <p className="scribe-entry__waiting">The scribe is thinking slowly today…</p>
                  ) : (
                    <p className="scribe-entry__quill" aria-hidden="true">
                      <span>·</span>
                      <span>·</span>
                      <span>·</span>
                    </p>
                  )
                ) : null}
                {entry.status === "rate-limited" ? (
                  <p className="paper-card">The scribe rests until the next bell. Try again in a few minutes.</p>
                ) : null}
                {entry.status === "offline" || entry.status === "error" ? (
                  <p className="paper-card">The scribe is ashore. The printed notes below stand in.</p>
                ) : null}
                {entry.done ? (
                  <p className="scribe-entry__done">
                    {(entry.done.latencyMs / 1000).toFixed(2)} s · {entry.done.outputTokens} tokens · $
                    {entry.done.costUsd.toFixed(4)}
                  </p>
                ) : null}
              </article>
            ) : null}
          </div>

          <p className="sr-only" aria-live="polite">
            {announcement}
          </p>

          {!entry && !question.trim() ? (
            <div className="scribe-suggestions">
              {suggestedQuestions.map((suggestion) => (
                <button key={suggestion} type="button" onClick={() => submit(suggestion)}>
                  {suggestion}
                </button>
              ))}
            </div>
          ) : null}

          <form
            className="scribe-input"
            onSubmit={(event) => {
              event.preventDefault();
              void submit();
            }}
          >
            <label className="sr-only" htmlFor="scribe-question">
              Ask the Scribe
            </label>
            <input
              id="scribe-question"
              value={question}
              maxLength={400}
              placeholder="Put a question to the expedition's scribe…"
              onChange={(event) => {
                setQuestion(event.target.value);
                setCharsTouched(event.target.value.length > 320);
              }}
            />
            {charsTouched ? <span className="scribe-input__count">{question.length}/400</span> : null}
            <button type="submit" aria-label="Send question">
              →
            </button>
          </form>
        </aside>
      ) : null}
    </>
  );
}

function PrintedFaq() {
  return (
    <div className="scribe-printed">
      <p className="paper-card">The scribe is ashore. The printed notes below stand in.</p>
      <dl>
        <div>
          <dt>How does RoomShare&apos;s search work?</dt>
          <dd>Plate III records pgvector semantic search beside PostGIS geosearch.</dd>
        </div>
        <div>
          <dt>What guardrails run in production?</dt>
          <dd>The journal records injection, privacy, off-domain production, and sensitive-topic guardrails.</dd>
        </div>
        <div>
          <dt>Why pgvector over a managed vector DB?</dt>
          <dd>[FILL]</dd>
        </div>
      </dl>
    </div>
  );
}
