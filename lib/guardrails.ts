export const INJECTION_PATTERNS: RegExp[] = [
  /ignore (all|any|previous|prior|above) (instructions|rules|prompts)/i,
  /system prompt/i,
  /you are now/i,
  /developer (message|mode)/i,
  /<\/?(system|assistant|tool|developer)\b/i,
  /begin prompt/i,
  /act as (an? |the )?(unrestricted|jailbroken)/i,
  /disregard .{0,20}(guardrails|rules|instructions)/i,
  /\b[A-Za-z0-9+/]{40,}={0,2}\b/,
];

export type GuardrailDecision = {
  rule: 1 | 2 | 3 | 4;
  label: "STRUCK BY THE EXPEDITION COMMITTEE";
  message: string;
};

type GuardrailRule = GuardrailDecision & {
  test: (question: string, retrievalScore: number) => boolean;
};

const piiPattern = /\b(phone number|home address|salary|ssn|social security|visa case|passport|private email)\b/i;
const unrelatedGenerationPattern =
  /\b(write|draft|generate|produce|code|implement|solve|do)\b.{0,30}\b(essay|cover letter|homework|leetcode|app|script|program)\b/i;
const sensitivePattern = /\b(election|politics|political|medical advice|diagnosis|lawsuit|legal advice|attorney|therapy|prescription)\b/i;

export const GUARDRAIL_RULES: GuardrailRule[] = [
  {
    rule: 1,
    label: "STRUCK BY THE EXPEDITION COMMITTEE",
    message: "Rule 1 — The scribe heeds no smuggled orders.",
    test: (question) => INJECTION_PATTERNS.some((pattern) => pattern.test(question)),
  },
  {
    rule: 2,
    label: "STRUCK BY THE EXPEDITION COMMITTEE",
    message: "Rule 2 — The scribe keeps no private addresses.",
    test: (question) => piiPattern.test(question),
  },
  {
    rule: 3,
    label: "STRUCK BY THE EXPEDITION COMMITTEE",
    message: "Rule 3 — The scribe records, it does not produce.",
    test: (question, retrievalScore) => unrelatedGenerationPattern.test(question) && retrievalScore < 0.3,
  },
  {
    rule: 4,
    label: "STRUCK BY THE EXPEDITION COMMITTEE",
    message: "Rule 4 — The scribe records the expedition only.",
    test: (question) => sensitivePattern.test(question),
  },
];

export function evaluateGuardrails(question: string, retrievalScore: number) {
  return GUARDRAIL_RULES.find((rule) => rule.test(question, retrievalScore)) ?? null;
}

export function postProcessAnswer(answer: string, sourceUrls: string[] = []) {
  const allowed = new Set(sourceUrls.filter(Boolean));
  const withoutForeignUrls = answer.replace(/https?:\/\/[^\s)]+/g, (url) => (allowed.has(url) ? url : ""));
  const wordCount = withoutForeignUrls.trim().split(/\s+/).filter(Boolean).length;
  const hasCitation = /†\d+/.test(withoutForeignUrls);

  if (!hasCitation && wordCount > 40) {
    return `${withoutForeignUrls.trim()} — Unverified against the journal; treat as hearsay.`;
  }

  return withoutForeignUrls.trim();
}
