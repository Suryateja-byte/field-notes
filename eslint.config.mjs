import { globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const corpusRestriction = {
  paths: [
    {
      name: "@/data/corpus.json",
      message:
        "data/corpus.json is server-only; import it only from app/api/** or lib/rag.ts.",
    },
    {
      name: "../data/corpus.json",
      message:
        "data/corpus.json is server-only; import it only from app/api/** or lib/rag.ts.",
    },
    {
      name: "../../data/corpus.json",
      message:
        "data/corpus.json is server-only; import it only from app/api/** or lib/rag.ts.",
    },
  ],
  patterns: [
    {
      group: ["**/data/corpus.json"],
      message:
        "data/corpus.json is server-only; import it only from app/api/** or lib/rag.ts.",
    },
  ],
};

const config = [
  globalIgnores([
    ".next/**",
    "node_modules/**",
    "playwright-report/**",
    "test-results/**",
    ".lighthouseci/**",
  ]),
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      "no-restricted-imports": ["error", corpusRestriction],
    },
  },
  {
    files: ["app/api/**/*.ts", "app/api/**/*.tsx", "lib/rag.ts", "scripts/**"],
    rules: {
      "no-restricted-imports": "off",
    },
  },
];

export default config;
