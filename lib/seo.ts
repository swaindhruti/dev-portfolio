import type { Metadata } from "next";
import { site } from "@/data/site";
import { ogImage } from "@/lib/og";

/** Title, description, canonical address and link preview of one page. The landing page has no `title`. */
export function pageMeta({ title, description, path }: { title?: string; description: string; path: string }): Metadata {
  const shared = title ? `${title}, ${site.name}` : `${site.name}, ${site.jobTitle}`;
  return {
    title: title ?? { absolute: shared },
    description,
    alternates: { canonical: path },
    // A page's own `openGraph` replaces the layout's as a whole, so every page carries all of it.
    openGraph: {
      type: "website",
      url: path,
      siteName: site.domain,
      title: shared,
      description,
      locale: "en_IN",
      images: [ogImage],
    },
    twitter: {
      card: "summary_large_image",
      title: shared,
      description,
      creator: site.twitterHandle,
      site: site.twitterHandle,
      images: [ogImage],
    },
  };
}
