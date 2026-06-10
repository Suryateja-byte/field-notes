import { Resend } from "resend";

export type CorrespondenceLetter = {
  name: string;
  email: string;
  letter: string;
};

export type CorrespondencePayload = {
  from: string;
  to: string;
  replyTo: string;
  subject: string;
  text: string;
};

function isConfigured(value: string | undefined) {
  return Boolean(value && value.trim() && !value.includes("[FILL"));
}

export function buildCorrespondencePayload(letter: CorrespondenceLetter): CorrespondencePayload {
  const to = process.env.CONTACT_TO_EMAIL ?? "[FILL email]";
  const from = process.env.CONTACT_FROM_EMAIL ?? "[FILL verified sender]";

  return {
    from,
    to,
    replyTo: letter.email,
    subject: `Field notes correspondence from ${letter.name}`,
    text: [
      `From: ${letter.name} <${letter.email}>`,
      "",
      letter.letter,
    ].join("\n"),
  };
}

export async function sendCorrespondenceLetter(letter: CorrespondenceLetter) {
  const payload = buildCorrespondencePayload(letter);

  if (
    isConfigured(process.env.RESEND_API_KEY) &&
    isConfigured(process.env.CONTACT_TO_EMAIL) &&
    isConfigured(process.env.CONTACT_FROM_EMAIL)
  ) {
    const resend = new Resend(process.env.RESEND_API_KEY);
    await resend.emails.send(payload);
    return { mode: "resend" as const, payload };
  }

  return { mode: "mock" as const, payload };
}
