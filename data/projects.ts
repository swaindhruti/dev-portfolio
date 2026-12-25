import type { ExternalLink } from "@/data/links";

export type ProjectKind = "work" | "hackathon" | "personal" | "club";

export type Screen = { src: string; width: number; height: number };

export type Project = {
  name: string;
  kind: ProjectKind;
  summary: string;
  desc: string;
  stack: string[];
  links: ExternalLink[];
  /**
   * Set on the five projects shown on the landing page laptop, in this order. `screen` is the picture in
   * the window on the laptop, with its real size; any landscape shape fits.
   */
  feature?: { title: string; text: string; link: ExternalLink; screen: Screen };
};

const SHOTS = "https://ik.imagekit.io/devdsfolio/2027%20new%20dev%20dolio";

export const projects: Project[] = [
  {
    name: "Medeula",
    kind: "work",
    summary: "Agentic RAG chat for clinical teams",
    desc: "A multi-user chat for medical teams, built on Firebase, Firestore and Gemini on Vertex AI. I led a team of three to the alpha: I wrote the spec, built the interface and reviewed every change. A Go backend and a mobile app are on the way.",
    stack: ["Next.js", "Firebase", "Firestore", "Vertex AI", "Gemini", "Go", "React Native"],
    links: [
      { label: "Live site", href: "https://neuraos-client-web.vercel.app/" },
      { label: "Web code", href: "https://github.com/swaindhruti/neuraos-client-web" },
      { label: "Mobile code", href: "https://github.com/swaindhruti/neuraos-client-mobile" },
      { label: "Server code", href: "https://github.com/swaindhruti/neuraos-server" },
    ],
    feature: {
      title: "Agentic RAG chat for clinical teams",
      text: "I led three developers to the alpha. It answers medical questions only, and streams every reply live.",
      link: { label: "Open live site", href: "https://neuraos-client-web.vercel.app/" },
      screen: { src: `${SHOTS}/medula`, width: 3834, height: 1924 },
    },
  },
  {
    name: "RepoRealm",
    kind: "hackathon",
    summary: "Your GitHub organisation as a haunted pixel world",
    desc: "Teams get halls, repositories become crypts and folders become rooms you walk through together. A failing test rises as a ghost, a failing pull request summons a boss, and your AI agent works beside you as a familiar. People nearby can talk by voice. Built for Kiroween 2026.",
    stack: ["TypeScript", "PixiJS", "React", "Socket.io", "WebRTC", "Express", "Prisma", "Postgres"],
    links: [
      { label: "Live site", href: "https://repo-realm.vercel.app/" },
      { label: "Source", href: "https://github.com/swaindhruti/RepoRealm" },
    ],
    feature: {
      title: "A haunted world built from your GitHub",
      text: "Failing tests rise as ghosts and broken pull requests become bosses. Your team fixes them together, live.",
      link: { label: "Open live site", href: "https://repo-realm.vercel.app/" },
      screen: { src: `${SHOTS}/reporealm`, width: 3806, height: 1898 },
    },
  },
  {
    name: "Visus",
    kind: "hackathon",
    summary: "AI eye check-ups on any device",
    desc: "Tell it what is wrong, and it picks the vision tests, adjusting after every result. It sizes each test using your screen and viewing distance. If something looks off, it books a video consult with translated captions. Built for ZEISS BeyondCode 2026.",
    stack: ["Next.js", "Hono", "React Native", "Postgres", "Gemini"],
    links: [
      { label: "Live site", href: "https://visus-eye-screening-app.vercel.app/" },
      { label: "Source", href: "https://github.com/swaindhruti/visus-eye-screening-app" },
    ],
    feature: {
      title: "An AI eye check that runs on any phone",
      text: "Picks each vision test from your last answer. Works in English, Hindi and Odia.",
      link: { label: "Open live site", href: "https://visus-eye-screening-app.vercel.app/" },
      screen: { src: `${SHOTS}/visus`, width: 3818, height: 1912 },
    },
  },
  {
    name: "Pharmastock",
    kind: "personal",
    summary: "The backend for B2B medicine discovery",
    desc: "Distributors upload stock lists as CSV or PDF. A background worker cleans them into one catalogue, and pharmacies search it even when they misspell the medicine. An API server and a worker share one PostgreSQL database.",
    stack: ["Go", "Echo", "Postgres", "Docker"],
    links: [
      { label: "Case study", href: "https://swaindhruti.github.io/project-case-studies/projects/pharmastock.html" },
      { label: "Source", href: "https://github.com/swaindhruti/pharmastock-backend" },
    ],
    feature: {
      title: "The backend for B2B medicine discovery",
      text: "Turns messy stock files into one catalogue that pharmacies can search, typos included.",
      link: {
        label: "Read case study",
        href: "https://swaindhruti.github.io/project-case-studies/projects/pharmastock.html",
      },
      screen: { src: `${SHOTS}/pharmastock.png`, width: 1983, height: 793 },
    },
  },
  {
    name: "Devflow",
    kind: "personal",
    summary: "A terminal-first workspace orchestrator",
    desc: "Register projects, run saved commands with live output, and check Docker and Git in one terminal app. No database, no background service, no network calls. Stopping a command stops everything it started. 241 tests.",
    stack: ["Go", "Bubble Tea", "Docker", "Git"],
    links: [{ label: "Source", href: "https://github.com/swaindhruti/devflow-workspace-orchestrator" }],
    feature: {
      title: "A workspace manager that lives in your terminal",
      text: "Run saved commands, then check Git and Docker without leaving the keyboard.",
      link: { label: "View source", href: "https://github.com/swaindhruti/devflow-workspace-orchestrator" },
      screen: { src: `${SHOTS}/devflow.png`, width: 1773, height: 887 },
    },
  },
  {
    name: "Plastrack",
    kind: "hackathon",
    summary: "AI waste identification and hotspot mapping",
    desc: "Identifies waste from a photo, suggests how to dispose of it, and maps hotspots for municipalities. It also connects people with recyclers, with rewards to keep communities involved.",
    stack: ["Bun", "Express", "Postgres", "Prisma", "Nuxt", "Flutter", "Gemini", "Cloud Run"],
    links: [
      { label: "Live site", href: "https://waste-2-way.vercel.app/" },
      { label: "Source", href: "https://gitlab.com/dhrut.24.swain/waste-2-way" },
    ],
  },
  {
    name: "Nutriscan",
    kind: "hackathon",
    summary: "Scan a barcode, get nutrition advice made for you",
    desc: "Grades a product from A to E against your health profile, then explains the result aloud in Hindi. A three-person build at Hack4Bengal Season 4.",
    stack: ["Go", "Gin", "MongoDB", "Next.js", "Gemini", "Docker"],
    links: [
      { label: "Demo video", href: "https://youtu.be/WaJyNxkrd2o" },
      { label: "Source", href: "https://github.com/ayussh-2/project-amobagan" },
    ],
  },
  {
    name: "Innovision",
    kind: "club",
    summary: "The site for Innovision 2026, NIT Rourkela’s annual tech fest",
    desc: "Visitors scroll through four worlds of events, then find the schedule, a 3D photo gallery, merch and Google sign-in to register. The organisers run it all from an admin dashboard built into the site. I mentored the student team from OpenCode and DSC NIT Rourkela that built it.",
    stack: ["Next.js", "TypeScript", "GSAP", "Supabase", "ImageKit", "Vercel"],
    links: [
      { label: "Live site", href: "https://www.innonitrkl.com/" },
      { label: "Source", href: "https://github.com/dscnitrourkela/project-spacex" },
    ],
  },
  {
    name: "DSC NITR",
    kind: "club",
    summary: "The home of NIT Rourkela’s developer student club",
    desc: "The club’s events, projects, members and community work in one place. I worked on the resources page, which brings the club’s tweets and blog posts together. Built with DSC NIT Rourkela.",
    stack: ["Next.js", "TypeScript", "Tailwind", "Prisma", "Postgres", "Auth.js"],
    links: [
      { label: "Live site", href: "https://gdsc-nitr.netlify.app/" },
      { label: "Source", href: "https://github.com/dscnitrourkela/project-huckleberry" },
    ],
  },
  {
    name: "AIChE SRC",
    kind: "club",
    summary: "The site for AIChE NIT Rourkela’s Student Regional Conference",
    desc: "Events, projects and community initiatives for the annual conference, built with GDSC NIT Rourkela.",
    stack: ["React", "Vite", "Tailwind", "GraphQL"],
    links: [
      { label: "Live site", href: "https://aiche.netlify.app" },
      { label: "Source", href: "https://github.com/dscnitrourkela/project-vanilla" },
    ],
  },
];

export const projectFilters: { id: "all" | ProjectKind; label: string }[] = [
  { id: "all", label: "All" },
  { id: "work", label: "Work" },
  { id: "hackathon", label: "Hackathon" },
  { id: "personal", label: "Personal" },
  { id: "club", label: "Club" },
];
