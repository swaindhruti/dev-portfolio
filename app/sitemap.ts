import type { MetadataRoute } from "next";
import { pages } from "@/data/links";
import { absoluteUrl } from "@/data/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return pages.map(({ href }) => ({ url: absoluteUrl(href), priority: href === "/" ? 1 : 0.8 }));
}
