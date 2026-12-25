export type PostTag = "backend" | "db" | "ai";

export type Post = {
  slug: "what-happens-when-you-hit-enter" | "commit-or-rollback";
  title: string;
  excerpt: string;
  meta: string;
  href: string;
  tags: PostTag[];
};

export const posts: Post[] = [
  {
    slug: "what-happens-when-you-hit-enter",
    title: "What Actually Happens When You Hit Enter?",
    excerpt: "You press Enter. In under a second, your browser finds a server, shakes hands with it and paints a page.",
    meta: "18 October 2026, 6 min read",
    href: "https://x.com/D_SwainX/status/2111858265286217947",
    tags: ["backend"],
  },
  {
    slug: "commit-or-rollback",
    title: "Commit or Rollback: The All-or-Nothing Contract That Keeps Your Data Honest",
    excerpt: "You send ₹10,000. The server crashes after the debit, before the credit. What keeps your data honest?",
    meta: "13 August 2026, 6 min read",
    href: "https://x.com/D_SwainX/status/2087841732171829466",
    tags: ["backend", "db"],
  },
];

export const postFilters: { id: "all" | PostTag; label: string }[] = [
  { id: "all", label: "All" },
  { id: "backend", label: "Backend" },
  { id: "db", label: "Databases" },
  { id: "ai", label: "AI engineering" },
];
