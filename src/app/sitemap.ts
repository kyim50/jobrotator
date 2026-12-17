import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: SITE_URL, changeFrequency: "monthly", priority: 1 },
    { url: `${SITE_URL}/jobs`, changeFrequency: "daily", priority: 0.8 },
    { url: `${SITE_URL}/join`, changeFrequency: "monthly", priority: 0.7 },
    { url: `${SITE_URL}/hire`, changeFrequency: "monthly", priority: 0.7 },
  ];
}
