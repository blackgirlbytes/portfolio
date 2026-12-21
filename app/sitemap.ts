import { archive, articles } from "@/lib/articles";
import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/llms";

export const dynamic = "force-static";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: SITE_URL,
      lastModified: new Date(),
      changeFrequency: "monthly",
      priority: 1,
    },
    { url: new URL("about/", SITE_URL).href },
    { url: new URL("products/", SITE_URL).href },
    ...["writing", "speaking", "open-source", "podcasts", "streams", "essays"].map(path => ({ url: new URL(path + "/", SITE_URL).href })),
    ...[...articles, ...archive].map(({ href }) => ({ url: new URL(href, SITE_URL).href })),
  ];
}
