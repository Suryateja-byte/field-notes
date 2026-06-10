import type { MetadataRoute } from "next";
import { getPublicSpecimens } from "@/lib/content";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

  return [
    {
      url: base,
    },
    ...getPublicSpecimens().map((specimen) => ({
      url: `${base}/specimens/${specimen.frontmatter.slug}`,
    })),
  ];
}
