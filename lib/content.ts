import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import matter from "gray-matter";
import { z } from "zod";

const anatomySchema = z.object({
  key: z.string().min(1),
  system: z.string().min(1),
  part: z.string().min(1),
  dx: z.number(),
  dy: z.number(),
  rot: z.number(),
});

const measurementSchema = z.object({
  label: z.string().min(1),
  value: z.number().nullable(),
  unit: z.string(),
});

export const specimenFrontmatterSchema = z.object({
  title: z.string().min(1),
  binomial: z.string().min(1),
  slug: z.string().min(1),
  plate: z.number().int().min(3).max(6),
  oneLiner: z.string().min(1),
  habitat: z.array(z.string().min(1)),
  links: z
    .object({
      source: z.string().optional(),
      live: z.string().optional(),
    })
    .default({}),
  embedText: z.string().min(1),
  anatomy: z.array(anatomySchema).default([]),
  measurements: z.array(measurementSchema).default([]),
  diagram: z
    .object({
      base: z.string(),
      exploded: z.string(),
      parts: z.array(z.string()),
    })
    .optional(),
});

export type SpecimenFrontmatter = z.infer<typeof specimenFrontmatterSchema>;

export type SpecimenDocument = {
  frontmatter: SpecimenFrontmatter;
  body: string;
};

const specimensDir = join(process.cwd(), "content", "specimens");

export function getSpecimenSlugs() {
  try {
    return readdirSync(specimensDir)
      .filter((file) => file.endsWith(".mdx"))
      .map((file) => file.replace(/\.mdx$/, ""))
      .sort();
  } catch {
    return [];
  }
}

export function getSpecimen(slug: string): SpecimenDocument | null {
  try {
    const source = readFileSync(join(specimensDir, `${slug}.mdx`), "utf8");
    const parsed = matter(source);
    return {
      frontmatter: specimenFrontmatterSchema.parse(parsed.data),
      body: parsed.content,
    };
  } catch {
    return null;
  }
}

export function getAllSpecimens() {
  return getSpecimenSlugs()
    .map((slug) => getSpecimen(slug))
    .filter((specimen): specimen is SpecimenDocument => Boolean(specimen))
    .sort((a, b) => a.frontmatter.plate - b.frontmatter.plate);
}

export function getPublicSpecimens() {
  return getAllSpecimens().filter((specimen) => specimen.frontmatter.plate >= 3 && specimen.frontmatter.plate <= 5);
}
