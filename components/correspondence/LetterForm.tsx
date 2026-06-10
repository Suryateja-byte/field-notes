"use client";

import Image from "next/image";
import type { FormEvent } from "react";
import { useEffect, useRef, useState } from "react";

type Fields = {
  name: string;
  email: string;
  letter: string;
  ship_name: string;
};

type Errors = Partial<Record<keyof Pick<Fields, "name" | "email" | "letter">, string>>;

function validate(fields: Fields) {
  const errors: Errors = {};

  if (fields.name.trim().length < 2 || fields.name.trim().length > 80) {
    errors.name = "Add your name so the letter can be addressed.";
  }

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(fields.email.trim())) {
    errors.email = "Add your address so a reply can find you.";
  }

  if (fields.letter.trim().length < 10 || fields.letter.trim().length > 2000) {
    errors.letter = "Add a letter between 10 and 2000 characters.";
  }

  return errors;
}

export function LetterForm() {
  const startedAt = useRef<HTMLInputElement>(null);
  const [fieldErrors, setFieldErrors] = useState<Errors>({});
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formError, setFormError] = useState("");
  const [letterLength, setLetterLength] = useState(0);

  useEffect(() => {
    if (startedAt.current) {
      startedAt.current.value = String(Date.now());
    }
  }, []);

  const visibleError = (field: keyof Errors) => fieldErrors[field];

  const blurField = (field: keyof Errors, value: string) => {
    const sample: Fields = {
      name: field === "name" ? value : "OK",
      email: field === "email" ? value : "ok@example.test",
      letter: field === "letter" ? value : "Long enough.",
      ship_name: "",
    };
    const nextError = validate(sample)[field];
    setFieldErrors((current) => ({ ...current, [field]: nextError }));
  };

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const submittedFields: Fields = {
      name: String(data.get("name") ?? ""),
      email: String(data.get("email") ?? ""),
      letter: String(data.get("letter") ?? ""),
      ship_name: String(data.get("ship_name") ?? ""),
    };
    const submitErrors = validate(submittedFields);
    setFieldErrors(submitErrors);

    if (Object.keys(submitErrors).length) {
      return;
    }

    setSubmitting(true);
    setFormError("");

    const response = await fetch("/api/correspond", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...submittedFields, startedAt: Number(startedAt.current?.value ?? 0) }),
    }).catch(() => null);

    setSubmitting(false);

    if (response?.ok) {
      setSuccess(true);
      return;
    }

    setFormError("The letter did not send. Write directly: deverakondasuryatheja@gmail.com.");
  };

  if (success) {
    return (
      <div className="letter-form letter-form--success">
        <p>Posted. Expect a reply within two days.</p>
        <Image
          src="/engravings/motifs/postmark.svg"
          alt=""
          width={160}
          height={160}
          className="letter-form__postmark"
        />
      </div>
    );
  }

  return (
    <form className="letter-form" onSubmit={submit} noValidate>
      <input
        className="letter-form__trap"
        name="ship_name"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
      />
      <input ref={startedAt} type="hidden" name="startedAt" />

      <fieldset className="letter-form__fields" disabled={submitting}>
        <div className="letter-form__field">
          <label htmlFor="letter-name">Your name</label>
          <input
            id="letter-name"
            name="name"
            minLength={2}
            maxLength={80}
            autoComplete="name"
            aria-invalid={Boolean(visibleError("name"))}
            aria-describedby={visibleError("name") ? "letter-name-error" : undefined}
            onBlur={(event) => blurField("name", event.currentTarget.value)}
            onInput={() => setFormError("")}
            required
          />
          {visibleError("name") ? <p id="letter-name-error">{visibleError("name")}</p> : null}
        </div>

        <div className="letter-form__field">
          <label htmlFor="letter-email">Your address</label>
          <input
            id="letter-email"
            name="email"
            type="email"
            autoComplete="email"
            aria-invalid={Boolean(visibleError("email"))}
            aria-describedby={visibleError("email") ? "letter-email-error" : undefined}
            onBlur={(event) => blurField("email", event.currentTarget.value)}
            onInput={() => setFormError("")}
            required
          />
          {visibleError("email") ? <p id="letter-email-error">{visibleError("email")}</p> : null}
        </div>

        <div className="letter-form__field">
          <label htmlFor="letter-body">Your letter</label>
          <textarea
            id="letter-body"
            name="letter"
            minLength={10}
            maxLength={2000}
            rows={7}
            aria-invalid={Boolean(visibleError("letter"))}
            aria-describedby={visibleError("letter") ? "letter-body-error" : undefined}
            onBlur={(event) => blurField("letter", event.currentTarget.value)}
            onInput={(event) => {
              setFormError("");
              setLetterLength(event.currentTarget.value.length);
            }}
            required
          />
          {visibleError("letter") ? <p id="letter-body-error">{visibleError("letter")}</p> : null}
          {letterLength > 1800 ? (
            <span className="letter-form__count">{letterLength}/2000</span>
          ) : null}
        </div>
      </fieldset>

      {formError ? <p className="letter-form__error">{formError}</p> : null}

      <button type="submit" className="wax-seal-button" disabled={submitting}>
        <span className={`wax-seal-button__seal ${submitting ? "wax-seal-button__seal--sending" : ""}`}>
          <Image src="/engravings/motifs/wax-seal.svg" alt="" width={64} height={64} />
        </span>
        <span>Seal and send</span>
      </button>
    </form>
  );
}
