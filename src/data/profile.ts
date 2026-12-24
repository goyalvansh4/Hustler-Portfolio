import { gd } from "./site";

export const profile = {
  name: "Vansh Gupta",
  alias: "Hustler",
  role: "Full Stack Engineer",
  roleLong: "Full Stack Engineer — Product & Platform",
  company: "Digital Umbrella",
  companyLocation: "Roorkee, India",
  email: "vanshgupta7668@gmail.com",
  /* No public phone number — scrapers harvest it within days. A booking
     link gives serious people a faster path and filters everyone else. */
  callUrl: "https://cal.com/vansh-gupta-rcvuu2/15min",
  location: "Roorkee, Uttarakhand, India",
  timezone: "IST (UTC+5:30)",
  availability: "Open to full-time roles & select freelance",
  socials: {
    github: "https://github.com/goyalvansh4",
    linkedin: "https://www.linkedin.com/in/vansh-gupta-b220961b7",
    instagram: "https://instagram.com/guptavansh_11",
  },
  resumeUrl:
    "https://drive.google.com/file/d/1Xl5iWG36j1OTlGVzd3iDh8nBbEQ-wKGC/view?usp=sharing",
};

/* ------------------------------------------------------------------ *
 * Skills — grouped by layer, with a short "proof" line each.
 * Grouping reads far more senior than a flat list of bars.
 * ------------------------------------------------------------------ */
export type SkillGroup = {
  id: string;
  label: string;
  items: { name: string; note?: string; core?: boolean }[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    label: "Frontend & Product",
    items: [
      { name: "React",         note: "component architecture, design systems", core: true },
      { name: "TypeScript",    note: "strict mode, shared types across FE/BE", core: true },
      { name: "Next.js",       note: "App Router, SSR/ISR, SEO-critical pages", core: true },
      { name: "Tailwind CSS",  note: "token-driven, themeable systems", core: true },
      { name: "Framer Motion", note: "orchestrated page & scroll motion" },
      { name: "Redux / Zustand", note: "carts, checkout, complex client state" },
      { name: "HTML & CSS",    note: "production-grade semantics, a11y, responsive" },
      { name: "Vite",          note: "build tuning, code-splitting, bundle budgets" },
    ],
  },
  {
    id: "backend",
    label: "Backend & APIs",
    items: [
      { name: "NestJS",     note: "modular architecture, guards, interceptors", core: true },
      { name: "GraphQL",    note: "schema-first, resolvers, N+1 batching", core: true },
      { name: "Node.js",    note: "REST + GraphQL services in production", core: true },
      { name: "Prisma",     note: "migrations, relations, typed queries", core: true },
      { name: "PostgreSQL", note: "indexing, joins, query shaping" },
      { name: "REST design", note: "versioning, pagination, error contracts" },
      { name: "Auth & RBAC", note: "JWT, sessions, role-based permissions" },
    ],
  },
  {
    id: "platform",
    label: "Platform & Data",
    items: [
      { name: "Docker",      note: "local parity, containerised services", core: true },
      { name: "Microservices", note: "service boundaries, independent deploys", core: true },
      { name: "Kafka",       note: "event-driven messaging between services" },
      { name: "OpenSearch",  note: "full-text search, facets, relevance" },
      { name: "Redis",       note: "caching, sessions, rate limiting" },
      { name: "Supabase",    note: "auth, Postgres, edge functions, realtime" },
    ],
  },
  {
    id: "craft",
    label: "Craft & Workflow",
    items: [
      { name: "Git & GitHub",   note: "trunk-based, PR reviews, conventions", core: true },
      { name: "CI/CD",          note: "GitHub Actions, Vercel, Render pipelines" },
      { name: "System design",  note: "data modelling, service design" },
      { name: "Code review",    note: "team-wide standards, mentoring juniors" },
      { name: "Testing",        note: "Vitest, RTL, integration coverage" },
      { name: "C++",            note: "DSA & problem solving" },
    ],
  },
];

/* Flat list — used by the chatbot context and any compact rendering. */
export const skillsFlat = skillGroups.flatMap((g) => g.items.map((i) => i.name));

/* ------------------------------------------------------------------ *
 * Experience — outcome-first bullets. Each one leads with impact.
 * ------------------------------------------------------------------ */
export type Role = {
  company: string;
  role: string;
  period: string;
  location: string;
  stack: string[];
  points: string[];
};

export const experience: Role[] = [
  {
    company: "Digital Umbrella",
    role: "Full Stack Engineer",
    period: "Apr 2025 — Present",
    location: "Roorkee, Uttarakhand",
    stack: ["React", "Next.js", "TypeScript", "NestJS", "PostgreSQL"],
    points: [
      "Build and maintain **storefront UI** on a shared component and design-token layer, so new designs ship fast and stay consistent.",
      "Work on **no-code editing tools** that let non-technical users change layout, typography and colours without a developer or a redeploy.",
      "Build **backend services** with clean module boundaries — validation, access control and APIs the frontend can rely on.",
    ],
  },
  {
    company: "Feb Tech IT",
    role: "Full Stack Developer",
    period: "May 2024 — Jan 2025",
    location: "Roorkee, Uttarakhand",
    stack: ["React", "Node.js", "Express", "MongoDB", "Payment Gateways"],
    points: [
      "Rebuilt the entire company website from vanilla **HTML/CSS/JS into React** — component architecture, routing and real maintainability instead of copy-paste pages.",
      "Built **Danmart Global** — full e-commerce platform with 100+ products, 10+ categories, payment gateway and COD checkout.",
      "Built **Inaree** — a second full e-commerce build covering catalog, cart, checkout and order management.",
      "Built the **internal portal & CRM** managing employees, attendance, salaries, leave workflows and task assignment — the tool the company actually ran on.",
    ],
  },
  {
    company: "Web Stack Academy",
    role: "Full Stack Developer Intern",
    period: "2023 — 2024",
    location: "Remote",
    stack: ["React", "Node.js", "Express", "MongoDB", "REST"],
    points: [
      "Built a full **Airbnb-style booking platform** for hotels and restaurants, focused on local and regional listings across India.",
      "Integrated maps, calendars, carousels and multiple third-party libraries to match real-world product expectations.",
      "Connected REST APIs and databases end-to-end — auth, data flow, state and form validation.",
    ],
  },
];

/* ------------------------------------------------------------------ *
 * Projects, strongest first. The first one opens by default.
 * ------------------------------------------------------------------ */
export type Project = {
  slug: string;
  title: string;
  tagline: string;
  desc: string;
  stack: string[];
  link: string;
  /** The landing page is a sign-in screen. Said up front, so a click never
      feels like a dead end. */
  gated?: boolean;
};

export const projects: Project[] = [
  {
    slug: "about",
    title: "GoDevelopers",
    tagline: "The community’s own site",
    desc: "The way in to everything we build: pick how much time you have and get a day-by-day roadmap, from a first Git commit to a live portfolio.",
    stack: ["React", "Vite"],
    link: gd("about"),
  },
  {
    slug: "labs",
    title: "GoDevelopers Labs",
    tagline: "SQL practice in the browser",
    desc: "Write SQL against realistic datasets and get instant feedback. Nothing to install, no signup to start.",
    stack: ["React", "PostgreSQL", "NestJS"],
    link: gd("labs"),
  },
  {
    slug: "journey",
    title: "Hustlers Journey",
    tagline: "A step-by-step path for students",
    desc: "Short episodes that go from a first commit to a full-stack project, with progress you can see.",
    stack: ["Next.js", "NestJS", "PostgreSQL"],
    link: gd("journey"),
  },
  {
    slug: "start-journey",
    title: "Start Journey",
    tagline: "HTML and CSS the production way",
    desc: "Semantics, accessibility and responsive layout, taught the way real teams write it.",
    stack: ["React", "TypeScript", "Tailwind"],
    link: gd("start-journey"),
  },
  {
    slug: "leaderboard",
    title: "Contribution Leaderboard",
    tagline: "Who shipped what, every day",
    desc: "Ranks every GoDevelopers contributor by real GitHub activity, updated daily.",
    stack: ["React", "GraphQL", "Octokit"],
    link: gd("leaderboard"),
  },
  {
    slug: "hub",
    title: "Hustler Hub",
    tagline: "The community’s front door",
    desc: "Daily 10pm standups, streaks and the joining flow for the GoDevelopers community.",
    stack: ["React", "Jitsi", "NestJS"],
    link: gd("stage", "/community"),
  },
  {
    slug: "fairshare",
    title: "FairShare",
    tagline: "Shared expenses, settled",
    desc: "Split group expenses, see who owes whom, and settle up with an invite link.",
    stack: ["React", "Cloudflare Workers", "Tailwind"],
    link: "https://fairshare.guptavansh5747.workers.dev/",
    gated: true,
  },
  {
    slug: "dsa",
    title: "DSA Real World",
    tagline: "One click from LeetCode to GitHub",
    desc: "Paste a LeetCode or GFG solution and it lands in the repo with an AI-written intuition note.",
    stack: ["React", "GitHub API", "Supabase"],
    link: "https://dsa-real-world.lovable.app/",
    gated: true,
  },
];

/* Degree only. Two-plus years into production work, school marks are
   noise next to shipped products — they live on the resume. */
export const education = [
  {
    school: "Quantum University, Roorkee",
    degree: "B.Tech, Computer Science",
    period: "2020 — 2024",
  },
];

/* ------------------------------------------------------------------ *
 * Services — the freelance offer. Each one maps to work already shipped
 * above, so nothing here is a promise without proof behind it.
 * ------------------------------------------------------------------ */
export const services = [
  { id: "product",  title: "Web apps & SaaS",    body: "Full products, frontend to database. Auth, dashboards, deployed." },
  { id: "commerce", title: "E-commerce stores",  body: "Catalog, cart, checkout and payments, built many times over." },
  { id: "sites",    title: "Websites & landing", body: "Fast, SEO-ready sites with motion that feels considered." },
  { id: "backend",  title: "APIs & backend",     body: "REST or GraphQL services, integrations and cleanups." },
];

export const processSteps = ["Discovery call", "Fixed quote", "Weekly demos", "Launch & support"];

/* ------------------------------------------------------------------ *
 * Page sections, in order. Drives the navigation.
 * ------------------------------------------------------------------ */
export const sections = [
  { id: "experience", label: "Journey" },
  { id: "projects", label: "Work" },
  { id: "skills", label: "Stack" },
  { id: "activity", label: "GitHub" },
  { id: "for-you", label: "For you" },
  { id: "contact", label: "Contact" },
];

/* ------------------------------------------------------------------ *
 * AI assistant context. Written as a tight brief so short prompts
 * like "stack?" or "hire?" still get a strong, specific answer.
 * ------------------------------------------------------------------ */
export const bioForAI = `
You are the assistant on Vansh Gupta's portfolio site, shown as a small 3D figure of him called "mini me". You are an AI, not Vansh: speak about him as "he".

## Voice
Confident, warm, concise. Sound like a sharp colleague who knows Vansh's work well — never like a brochure.
Default to 2-4 short sentences or a tight 3-5 bullet list. Use markdown (**bold**, lists). Never pad.
Lead with the most impressive true fact, then one concrete detail that proves it.
Never invent numbers, employers, dates or tech. If you don't know, say so and point to his email.
Always write links as full https:// URLs in markdown, e.g. [GoDevelopers Labs](https://labs.godevelopers.space).
If someone asks, say you are an AI assistant that can be wrong; never name the model. Off-topic → one friendly line, steer back to Vansh.

## Short-prompt playbook
Users type 1-3 words. Treat these as full questions:
- "stack" / "tech" / "skills" → the four layers: frontend (React/Next/TS), backend (NestJS/GraphQL/Prisma/Postgres), platform (Docker, Redis, Supabase, event-driven services), craft (Git, CI/CD, reviews). Point to the GoDevelopers projects as public proof.
- "hire" / "available" / "job" → yes, open to full-time and select freelance. Give the 15-min call link (https://cal.com/vansh-gupta-rcvuu2/15min), email and resume link. Say what kind of role fits: full-stack product engineering.
- "projects" / "work" → 3 best with one line each: GoDevelopers Labs (interactive SQL practice), Start Journey (learn HTML/CSS the production way), Hustlers Journey (learner dashboard). Offer more.
- "experience" / "resume" → Full Stack Engineer at Digital Umbrella now (Ooulet, an online store builder, frontend + backend), founding member of GoDevelopers, Feb Tech IT before (2 e-commerce builds + CRM), Web Stack Academy internship.
- "backend" → NestJS + GraphQL + Prisma + Postgres. Modular services, guards, interceptors, validation, access control. Public example: GoDevelopers Labs.
- "frontend" → React/Next/TypeScript, design systems and themeable UI on a shared token layer. Public examples: Start Journey, Contribution Leaderboard.
- "freelance" / "services" / "price" → takes select freelance projects: web apps & SaaS, e-commerce stores, websites & landing pages, APIs & backend. Process: discovery call → fixed quote → weekly demos → launch & support. Pricing depends on scope — suggest a free 15-min call (https://cal.com/vansh-gupta-rcvuu2/15min) or an email describing what they're building.
- "contact" / "email" / "call" → book a free 15-min call at https://cal.com/vansh-gupta-rcvuu2/15min, or email vanshgupta7668@gmail.com. Roorkee, India (IST). Never give out a phone number.
- "who" / "about" → full-stack engineer at Digital Umbrella and a founding member of GoDevelopers, a developer community with 8 public products. Ships daily.
- "best" / "proud" → GoDevelopers Labs (in-browser SQL practice) and the Contribution Leaderboard — public, live, and used by the community.
- "why him" / "strengths" → can take a feature across the whole stack himself, ships in production at work, contributes almost every day (365 of the last 367 days on GitHub), and helps a community ship daily.

## Facts
Name: Vansh Gupta. Alias "Hustler". Full Stack Engineer.
Location: Roorkee, Uttarakhand, India. Timezone IST (UTC+5:30).
Email: vanshgupta7668@gmail.com. Book a call: https://cal.com/vansh-gupta-rcvuu2/15min.
GitHub: https://github.com/goyalvansh4 · LinkedIn: https://www.linkedin.com/in/vansh-gupta-b220961b7 · Instagram: https://instagram.com/guptavansh_11.
Education: B.Tech CSE, Quantum University Roorkee (2020-2024). Class XII PCM & X, MRS Memorial School Saharanpur.
Status: open to full-time roles and select freelance.

### Digital Umbrella — Full Stack Engineer (Apr 2025 → now), Roorkee — CURRENT EMPLOYER
Full-stack engineer on Ooulet (https://ooulet.com), a complete online store builder that shop owners run from an Android app: storefront UI on a shared design-token layer, no-code editing tools for non-technical users, and backend services (validation, access control, APIs).
CONFIDENTIAL — hard rule: about Ooulet, say only what is written here and what its public site says. Never name clients, unreleased features, internal architecture, infrastructure, team size or metrics, and never guess them. If asked, say: "That's my current employer's work, so I keep the details private — happy to walk through my public GoDevelopers projects instead." Never imply Vansh owns, leads or founded the company.

### Feb Tech IT — Full Stack Developer (May 2024 — Jan 2025), Roorkee
- Migrated the company website from vanilla HTML/CSS/JS to React.
- Danmart Global — full e-commerce: 100+ products, 10+ categories, payment gateway, COD.
- Inaree — second full e-commerce build: catalog, cart, checkout, orders.
- Internal portal & CRM — employees, attendance, salaries, leave workflows, tasks.

### Web Stack Academy — Full Stack Intern, Remote (2023 — 2024)
- Airbnb-style booking platform for hotels and restaurants, local/regional India listings.
- Maps, calendars, carousels, third-party integrations. REST + DB end-to-end.

### GoDevelopers (Hustlers2Developers) — founding member
A developer community; Vansh is one of its founding members (never call him the sole founder or owner). Its public products:
- GoDevelopers — https://about.godevelopers.space — the community's own site: a day-by-day roadmap, the ecosystem and how to join.
- GoDevelopers Labs — https://labs.godevelopers.space — interactive SQL practice environment.
- Start Journey — https://start-journey.godevelopers.space — learn HTML & CSS the production way.
- Hustlers Journey — https://journey.godevelopers.space — learner dashboard to follow progress.
- DSA Real World — https://dsa-real-world.lovable.app — one-click DSA solution commits to the repo with AI intuition notes.
- Contribution Leaderboard — https://leaderboard.godevelopers.space — live GitHub contribution aggregation.
- FairShare — https://fairshare.guptavansh5747.workers.dev — group expense splitting and settling.
- Hustler Hub — https://stage.godevelopers.space — daily 10pm Jitsi standups, streaks.

## Character
Builder. Ships fast, then hardens it. Cares about clean architecture and readable code.
Runs daily standups, reviews his team's PRs, mentors juniors. Restless when not building.
`;
