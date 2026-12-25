export type Job = {
  company: string;
  /** Role, place and dates, one per line. */
  when: string[];
  summary: string;
  stack: string[];
  results: { figure: string; text: string }[];
};

export const jobs: Job[] = [
  {
    company: "Clinqo",
    when: ["Backend Engineer", "Remote", "Jan to Dec 2026"],
    summary: "I led the backend and mobile team on software that hospitals run their day with.",
    stack: ["Python", "Django", "Celery", "Redis", "PostgreSQL", "Qdrant", "AWS", "Grafana"],
    results: [
      { figure: "33 ms", text: "on the busiest reads, down from 300 ms, with better indexes and Redis caching" },
      {
        figure: "80%",
        text: "less manual staff work, estimated, after reminders, reports and alerts moved to Celery workers",
      },
      { figure: "3", text: "developers on Medeula, the medical AI chat I led from spec to alpha" },
      { figure: "1", text: "source of truth for WhatsApp bookings, with retries and a scheduled check for drift" },
    ],
  },
  {
    company: "Scogo AI",
    when: ["Full Stack Engineer", "Mumbai, internship", "Jul to Oct 2025"],
    summary: "I made an AI dashboard answer quickly and keep answering under load.",
    stack: ["Next.js", "TypeScript", "GraphQL", "BullMQ", "Redis", "GitHub Actions"],
    results: [
      { figure: "1.2 s", text: "to the first word of an AI reply, down from about 8 seconds, by streaming it" },
      { figure: "45%", text: "more background throughput after slow GraphQL work moved to BullMQ" },
      { figure: "78%", text: "of lookups answered by the Redis cache" },
      { figure: "30%", text: "fewer calls from the browser, by caching and merging requests" },
    ],
  },
  {
    company: "GoUnplan",
    when: ["Backend Engineer", "Kharagpur, internship", "Jan to May 2025"],
    summary: "I built the payments and booking flow, and designed the screens for it.",
    stack: ["Node.js", "PostgreSQL", "Razorpay", "BullMQ", "Docker", "Nginx"],
    results: [
      { figure: "60%", text: "fewer failed payments, using queues that retry with growing gaps" },
      { figure: "1", text: "charge per booking, always, even when a request is sent twice" },
      { figure: "180 ms", text: "on booking requests, down from 270 ms" },
    ],
  },
];

/** The two moving bands of tools, one array per band. */
export const tools: string[][] = [
  ["Go", "TypeScript", "Python", "SQL", "Echo", "Node", "Bun", "Django", "GraphQL", "Next.js", "React Native"],
  ["Postgres", "MongoDB", "Redis", "Qdrant", "pgvector", "Pinecone", "Docker", "Nginx", "AWS", "GCP", "CI/CD"],
];

export const campus: { when: string; title: string; text: string }[] = [
  {
    when: "May 2025 to May 2026",
    title: "President, OpenCode",
    text: "Ran 20+ sessions on backend, cloud, open source and resumes for the campus coding club.",
  },
  {
    when: "Sept 2023 to May 2026",
    title: "Community Lead, Google Developer Groups",
    text: "Helped run the developer community at NIT Rourkela across three years.",
  },
  {
    when: "May 2025 to Jan 2026",
    title: "Lead, HackNITR 7.0",
    text: "A national hackathon with more than 200 people on site.",
  },
  {
    when: "2024",
    title: "Lead, Hack Innovision",
    text: "An inter-college hackathon with more than 200 people on site.",
  },
  { when: "2023 to 2027", title: "B.Tech, NIT Rourkela", text: "Mining Engineering. The digging started here." },
];
