export const site = {
  name: "Dhrutinandan Swain",
  shortName: "dhruti",
  domain: "dhrutinandan.space",
  /** With www: the host forwards the bare domain there, and link previews should not depend on a forward. */
  url: (process.env.NEXT_PUBLIC_SITE_URL ?? "https://www.dhrutinandan.space").replace(/\/$/, ""),
  /** Used in page titles, link previews and structured data. */
  jobTitle: "Backend, AI & Full-Stack Engineer",
  // Search results show ~155 characters; keep the important part first.
  description:
    "Backend, AI and full-stack engineer building Go and Python backends, RAG systems and Next.js apps. Open for freelance software development and UI/UX design.",
  /** Freelance work on offer, for structured data. */
  services: ["Freelance software development", "UI/UX design"],
  location: { region: "Odisha", country: "India" },
  twitterHandle: "@D_SwainX",
} as const;

export function absoluteUrl(path = "/") {
  return `${site.url}${path.startsWith("/") ? path : `/${path}`}`;
}
