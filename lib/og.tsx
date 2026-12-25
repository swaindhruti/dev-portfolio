import { site } from "@/data/site";

/**
 * Link-preview image for every page: the hero of the landing page (public/og.jpg, 1200x630).
 * Raise `?v=` whenever og.jpg changes: apps like WhatsApp and Slack remember the picture by its address.
 */
export const ogImage = {
  url: "/og.jpg?v=3",
  width: 1200,
  height: 630,
  type: "image/jpeg",
  alt: `Meet ${site.name}, ${site.jobTitle}`,
};
