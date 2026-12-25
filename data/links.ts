export const EMAIL = "dhrutinandan.dev@gmail.com";

/** Pages of the site, in menu order. */
export const pages = [
  { label: "Home", href: "/" },
  { label: "Work", href: "/work" },
  { label: "Career", href: "/career" },
  { label: "Blogs", href: "/blogs" },
  { label: "Contact", href: "/contact" },
] as const;

export type PageHref = (typeof pages)[number]["href"];

export type ExternalLink = { label: string; href: string };

export const X_URL = "https://x.com/D_SwainX";

export const socials: ExternalLink[] = [
  { label: "X", href: X_URL },
  { label: "GitHub", href: "https://github.com/swaindhruti" },
  { label: "LinkedIn", href: "https://linkedin.com/in/dhrutinandan" },
];

export const agency: ExternalLink = {
  label: "D2A Studios",
  href: "https://d2astudio.in",
};
