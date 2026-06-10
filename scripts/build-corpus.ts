import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";

type CorpusEntry = {
  id: string;
  plate: number;
  slug: string;
  heading: string;
  text: string;
  vec: number[];
  __server_only__?: "corpus-v1";
};

const vectorDimensions = 32;
const corpus: CorpusEntry[] = [
  {
    id: "__sentinel__",
    plate: 0,
    slug: "server-only",
    heading: "Sentinel",
    text: "Server-only corpus sentinel.",
    vec: [1, 0, 0],
    __server_only__: "corpus-v1",
  },
];

function embedLocal(text: string) {
  const vector = Array.from({ length: vectorDimensions }, () => 0);
  const tokens = text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

  for (const token of tokens) {
    const digest = createHash("sha256").update(token).digest();
    const dimension = digest[0] % vectorDimensions;
    const sign = digest[1] % 2 === 0 ? 1 : -1;
    const weight = 1 + (digest[2] % 7) / 10;
    vector[dimension] += sign * weight;
  }

  const magnitude = Math.hypot(...vector) || 1;
  return vector.map((value) => value / magnitude);
}

function collectMdxFiles(dir: string): string[] {
  if (!existsSync(dir)) {
    return [];
  }

  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) {
      return collectMdxFiles(path);
    }
    return entry.name.endsWith(".mdx") ? [path] : [];
  });
}

function slugFor(file: string) {
  return file
    .replace(join(process.cwd(), "content"), "")
    .replace(/\\/g, "/")
    .replace(/^\//, "")
    .replace(/\.mdx$/, "");
}

function plateFor(data: Record<string, unknown>) {
  return typeof data.plate === "number" ? data.plate : 0;
}

function addEntry(entry: Omit<CorpusEntry, "vec">) {
  corpus.push({
    ...entry,
    vec: embedLocal(entry.text),
  });
}

function chunksFromFrontmatter(file: string, data: Record<string, unknown>) {
  const hasMeaningfulFrontmatter =
    typeof data.title === "string" ||
    typeof data.oneLiner === "string" ||
    typeof data.embedText === "string" ||
    Array.isArray(data.habitat) ||
    Array.isArray(data.anatomy);

  if (!hasMeaningfulFrontmatter) {
    return;
  }

  const slug = typeof data.slug === "string" ? data.slug : slugFor(file);
  const title = typeof data.title === "string" ? data.title : slug;
  const oneLiner = typeof data.oneLiner === "string" ? data.oneLiner : "";
  const embedText = typeof data.embedText === "string" ? data.embedText.trim() : "";
  const habitat = Array.isArray(data.habitat) ? data.habitat.filter((item) => typeof item === "string") : [];
  const anatomy = Array.isArray(data.anatomy)
    ? data.anatomy
        .map((item) => {
          if (!item || typeof item !== "object") {
            return "";
          }
          const row = item as { key?: unknown; system?: unknown; part?: unknown };
          return `${row.key ?? ""} ${row.system ?? ""} ${row.part ?? ""}`.trim();
        })
        .filter(Boolean)
    : [];

  const text = [title, oneLiner, habitat.join(", "), anatomy.join("; "), embedText].filter(Boolean).join(". ");
  if (!text) {
    return;
  }

  addEntry({
    id: `${slug}-frontmatter`,
    plate: plateFor(data),
    slug,
    heading: "Specimen record",
    text,
  });
}

function chunksFromMdx(file: string, body: string, data: Record<string, unknown>) {
  const slug = typeof data.slug === "string" ? data.slug : slugFor(file);
  const sections = body.split(/^#\s+/m).filter(Boolean);

  sections.forEach((section, index) => {
    const [rawHeading = `Section ${index + 1}`, ...rest] = section.split("\n");
    const text = rest.join("\n").trim();
    if (!text || /^\[FILL(?:[^\]]*)?\]$/m.test(text)) {
      return;
    }

    addEntry({
      id: `${slug}-${index}`,
      plate: plateFor(data),
      slug,
      heading: rawHeading.trim(),
      text,
    });
  });
}

for (const file of collectMdxFiles(join(process.cwd(), "content"))) {
  const parsed = matter(readFileSync(file, "utf8"));
  chunksFromFrontmatter(file, parsed.data);
  chunksFromMdx(file, parsed.content, parsed.data);
}

const dataDir = join(process.cwd(), "data");
mkdirSync(dataDir, { recursive: true });
writeFileSync(join(dataDir, "corpus.json"), `${JSON.stringify(corpus, null, 2)}\n`);

console.log(`wrote data/corpus.json with ${corpus.length} entries`);
