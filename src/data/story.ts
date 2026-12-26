import type { Stage } from "@/components/blink/Blink";
import type { StudentYear, VisitorRole } from "@/lib/visitor";
import { gd, OOULET } from "./site";

/** The surfaces in index.css. */
export type World = "paper" | "stone" | "clay" | "tint" | "deep" | "ink";

/* ------------------------------------------------------------------ *
 * The way in: who is visiting.
 * ------------------------------------------------------------------ */
export const doors: { role: VisitorRole; label: string; hint: string; href: string }[] = [
  { role: "recruiter", label: "Recruiter", hint: "Experience, resume", href: "#experience" },
  { role: "client", label: "Client", hint: "What I can build", href: "#for-you" },
  { role: "student", label: "Student", hint: "Pick your year", href: "#for-you" },
  { role: "developer", label: "Developer", hint: "Projects and stack", href: "#projects" },
  { role: "explorer", label: "Just looking", hint: "The whole page", href: "#home" },
];

/* ------------------------------------------------------------------ *
 * What he does today, first thing on the page. Label and name read as one
 * sentence: "Building the company’s product Ooulet.com".
 * ------------------------------------------------------------------ */
export const now: { label: string; name: string; detail: string; href: string }[] = [
  { label: "Currently a Software Developer at", name: "Digital Umbrella", detail: "Mostly backend, frontend too", href: "#experience" },
  { label: "Building the company’s product", name: "Ooulet.com", detail: "E-commerce website builder app", href: OOULET },
  { label: "Founding member at", name: "GoDevelopers", detail: "Where the Hustlers learn by shipping", href: gd("about") },
];

/* ------------------------------------------------------------------ *
 * Five years, five stages. The loader tells it in one line each; the
 * experience section tells it properly.
 * ------------------------------------------------------------------ */
export type Chapter = {
  year: string;
  stage: Stage;
  world: World;
  /** Loader line. */
  short: string;
  title: string;
  body: string;
  /** Matches `experience[].company`, for the full bullets. */
  company?: string;
};

export const chapters: Chapter[] = [
  {
    year: "2020",
    stage: 1,
    world: "clay",
    short: "First year",
    title: "First year",
    body: "B.Tech in Computer Science at Quantum University, Roorkee.",
  },
  {
    year: "2023",
    stage: 2,
    world: "stone",
    short: "First internship",
    title: "First internship",
    body: "Web Stack Academy, remote. I built an Airbnb-style booking platform, from the maps and calendars to the login and the database.",
    company: "Web Stack Academy",
  },
  {
    year: "2024",
    stage: 3,
    world: "paper",
    short: "First job",
    title: "A job before the degree",
    body: "I joined Feb Tech IT in May and finished my degree that August. Two online stores and the CRM the company ran on came out of it.",
    company: "Feb Tech IT",
  },
  {
    year: "2025",
    stage: 4,
    world: "tint",
    short: "Full stack",
    title: "Software Developer at Digital Umbrella",
    body: "I’m building the company’s product, Ooulet, an e-commerce website builder app. Most of my work is the backend: APIs, validation and access control. I build frontend too, from storefront UI to the no-code editing tools.",
    company: "Digital Umbrella",
  },
  {
    year: "2026",
    stage: 5,
    world: "deep",
    short: "Come on in",
    title: "Now I help others start",
    body: "I’m a founding member of GoDevelopers, home of the Hustlers. I review pull requests and help juniors ship to live products.",
  },
];

/* ------------------------------------------------------------------ *
 * Digging: one bug, followed down through the stack.
 * ------------------------------------------------------------------ */
export type Layer = { id: string; name: string; tools: string[]; finding: string; world: World };

export const layers: Layer[] = [
  {
    id: "screen",
    name: "Screen",
    tools: ["React", "Next.js", "TypeScript", "Tailwind CSS", "Redux", "Zustand", "Framer Motion", "Vite"],
    finding: "The button works. The screen only shows what the API sent.",
    world: "stone",
  },
  {
    id: "api",
    name: "API",
    tools: ["NestJS", "GraphQL", "Node.js", "REST", "Auth and roles"],
    finding: "The API says 0 left, because it asked the cache.",
    world: "clay",
  },
  {
    id: "cache",
    name: "Cache and events",
    tools: ["Redis", "Kafka", "OpenSearch"],
    finding: "Got it. The cache still remembers yesterday’s stock.",
    world: "deep",
  },
  {
    id: "data",
    name: "Data",
    tools: ["PostgreSQL", "Prisma", "Supabase"],
    finding: "The database says 12, and the database is right.",
    world: "ink",
  },
];

export const bedrock = ["Docker", "Microservices", "Git", "CI/CD", "Testing", "Code review", "System design", "C++ for DSA"];

/* ------------------------------------------------------------------ *
 * For students, by year. One thing to do, one place to do it.
 * ------------------------------------------------------------------ */
export const studentGuide: Record<StudentYear, { title: string; body: string; cta: string; href: string; note: string }> = {
  1: {
    title: "Make one page and put it online.",
    body: "Learn Git, HTML and CSS by building something you can send to a friend. That is enough for first year.",
    cta: "Start the Journey",
    href: gd("journey"),
    note: "The first episodes are free.",
  },
  2: {
    title: "Get comfortable with data.",
    body: "Most apps are a friendly face on a database. Learn SQL now and the backend stops being scary.",
    cta: "Practise SQL in your browser",
    href: gd("labs"),
    note: "Nothing to install, no signup to start.",
  },
  3: {
    title: "Get one pull request merged.",
    body: "A real code review teaches more than another tutorial. Start with a one-line fix and work up.",
    cta: "Make your first pull request",
    href: gd("contribute", "/contribute"),
    note: "The first task takes a few minutes.",
  },
  4: {
    title: "Apply before you feel ready.",
    body: "I started my first job in May and finished my degree in August. Keep a few live projects you can explain line by line.",
    cta: "Build proof of work with us",
    href: gd("apply"),
    note: "Free to apply.",
  },
};
