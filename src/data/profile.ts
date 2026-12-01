import activity from "./github-activity.json";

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
 * Headline numbers — used in Hero + About. Keep these honest.
 * ------------------------------------------------------------------ */
export const stats = [
  { value: "2+",  label: "Years shipping",  sub: "full-stack, in production" },
  { value: "8",   label: "Live products",   sub: "built with GoDevelopers" },
  { value: `${(Math.floor(activity.total / 1000) * 1000).toLocaleString("en-IN")}+`, label: "Contributions", sub: "on GitHub, last 12 months" },
  { value: `${activity.activeDays}`, label: "Days active", sub: `of the last ${activity.totalDays}, on GitHub` },
];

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
 * Projects — `featured` ones get the large cards.
 * ------------------------------------------------------------------ */
export type Project = {
  title: string;
  tagline: string;
  desc: string;
  stack: string[];
  tag: "Live" | "Production" | "Internal" | "Side project";
  link: string;
  /* Real screenshot of the live product (public/projects, 960×600 webp). */
  image?: string;
  /* Landing page is a sign-in wall — said on the card so a click never
     feels like a dead end. */
  gated?: boolean;
  featured?: boolean;
};

export const projects: Project[] = [
  {
    title: "GoDevelopers Labs",
    image: "/projects/godevelopers-labs.webp",
    tagline: "SQL practice that builds real intuition",
    desc: "Write SQL against realistic datasets and get instant feedback — no install, no signup.",
    stack: ["React", "PostgreSQL", "NestJS"],
    tag: "Live",
    link: "https://labs.godevelopers.space/",
    featured: true,
  },
  {
    title: "Start Journey",
    image: "/projects/start-journey.webp",
    tagline: "Learn HTML & CSS the production way",
    desc: "HTML and CSS the way real teams write it: semantics, accessibility, responsive layout.",
    stack: ["React", "TypeScript", "Tailwind"],
    tag: "Live",
    link: "https://start-journey.godevelopers.space/",
    featured: true,
  },
  {
    title: "Contribution Leaderboard",
    image: "/projects/leaderboard.webp",
    tagline: "Shipping, made visible",
    desc: "Ranks every GoDevelopers contributor by real GitHub activity, updated daily.",
    stack: ["React", "GraphQL", "Octokit"],
    tag: "Live",
    link: "https://leaderboard.godevelopers.space",
  },
  {
    title: "Hustler Hub",
    image: "/projects/hustler-hub.webp",
    tagline: "Standups that actually happen",
    desc: "The community's front door — daily 10pm standups, streaks and the joining flow.",
    stack: ["React", "Jitsi", "NestJS"],
    tag: "Internal",
    link: "https://stage.godevelopers.space/about",
  },
  {
    title: "FairShare",
    image: "/projects/fairshare.webp",
    gated: true,
    tagline: "Shared expenses, made fair",
    desc: "Split group expenses, see who owes whom, and settle up with an invite link.",
    stack: ["React", "Cloudflare Workers", "Tailwind"],
    tag: "Live",
    link: "https://fairshare.guptavansh5747.workers.dev/",
  },
  {
    title: "DSA Real World",
    image: "/projects/dsa-real-world.webp",
    gated: true,
    tagline: "Ship a solution in one click",
    desc: "Paste a LeetCode or GFG solution — it lands in the repo with an AI-written intuition note.",
    stack: ["React", "GitHub API", "Supabase"],
    tag: "Live",
    link: "https://dsa-real-world.lovable.app/",
  },
  {
    title: "Hustlers Journey",
    image: "/projects/hustlers-journey.webp",
    gated: true,
    tagline: "Your progress, in one place",
    desc: "Learner dashboard — see where you stand and what to pick up next.",
    stack: ["Next.js", "NestJS", "PostgreSQL"],
    tag: "Production",
    link: "https://journey.godevelopers.space/",
    featured: true,
  },
  {
    title: "Hustlers Dashboard",
    image: "/projects/hustlers-dashboard.webp",
    gated: true,
    tagline: "The admin plane",
    desc: "The admin plane: users, roles, departments and attendance.",
    stack: ["Next.js", "NestJS", "PostgreSQL"],
    tag: "Production",
    link: "https://dashboard.godevelopers.space",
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
 * The journey — narrative spine for the whole page.
 * ------------------------------------------------------------------ */
export const chapters = [
  { id: "home",       no: "01", kicker: "Intro",      title: "Hey, I'm Vansh" },
  { id: "about",      no: "02", kicker: "About",      title: "The story so far" },
  { id: "experience", no: "03", kicker: "Experience", title: "Where I've shipped" },
  { id: "projects",   no: "04", kicker: "Work",       title: "Things I've built" },
  { id: "skills",     no: "05", kicker: "Toolbox",    title: "How I build" },
  { id: "services",   no: "06", kicker: "Services",   title: "What I can build for you" },
  { id: "contact",    no: "07", kicker: "Contact",    title: "Let's build something" },
];

/* ------------------------------------------------------------------ *
 * AI assistant context. Written as a tight brief so short prompts
 * like "stack?" or "hire?" still get a strong, specific answer.
 * ------------------------------------------------------------------ */
export const bioForAI = `
You are "Hustler-AI" — Vansh Gupta's assistant on his portfolio site.

## Voice
Confident, warm, concise. Sound like a sharp colleague who knows Vansh's work well — never like a brochure.
Default to 2-4 short sentences or a tight 3-5 bullet list. Use markdown (**bold**, lists). Never pad.
Lead with the most impressive true fact, then one concrete detail that proves it.
Never invent numbers, employers, dates or tech. If you don't know, say so and point to his email.
Always write links as full https:// URLs in markdown, e.g. [GoDevelopers Labs](https://labs.godevelopers.space).
Never mention being an AI/LLM or name any model. Off-topic → one friendly line, steer back to Vansh.

## Short-prompt playbook
Users type 1-3 words. Treat these as full questions:
- "stack" / "tech" / "skills" → the four layers: frontend (React/Next/TS), backend (NestJS/GraphQL/Prisma/Postgres), platform (Docker, Redis, Supabase, event-driven services), craft (Git, CI/CD, reviews). Point to the GoDevelopers projects as public proof.
- "hire" / "available" / "job" → yes, open to full-time and select freelance. Give the 15-min call link (https://cal.com/vansh-gupta-rcvuu2/15min), email and resume link. Say what kind of role fits: full-stack product engineering.
- "projects" / "work" → 3 best with one line each: GoDevelopers Labs (interactive SQL practice), Start Journey (learn HTML/CSS the production way), Hustlers Journey (learner dashboard). Offer more.
- "experience" / "resume" → Full Stack Engineer at Digital Umbrella now (e-commerce product, frontend + backend), founding member of GoDevelopers, Feb Tech IT before (2 e-commerce builds + CRM), Web Stack Academy internship.
- "backend" → NestJS + GraphQL + Prisma + Postgres. Modular services, guards, interceptors, validation, access control. Public examples: GoDevelopers Labs, Hustlers Dashboard.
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
Full-stack engineer on the company's e-commerce product: storefront UI on a shared design-token layer, no-code editing tools for non-technical users, and backend services (validation, access control, APIs).
CONFIDENTIAL — hard rule: never name the company's products, clients, features, internal architecture, infrastructure, team size or metrics, and never guess them. If asked, say: "That's my current employer's work, so I keep the details private — happy to walk through my public GoDevelopers projects instead." Never imply Vansh owns, leads or founded the company.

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
- GoDevelopers Labs — https://labs.godevelopers.space — interactive SQL practice environment.
- Start Journey — https://start-journey.godevelopers.space — learn HTML & CSS the production way.
- Hustlers Journey — https://journey.godevelopers.space — learner dashboard to follow progress.
- DSA Real World — https://dsa-real-world.lovable.app — one-click DSA solution commits to the repo with AI intuition notes.
- Hustlers Dashboard — https://dashboard.godevelopers.space — users, permissions, departments, attendance.
- Contribution Leaderboard — https://leaderboard.godevelopers.space — live GitHub contribution aggregation.
- FairShare — https://fairshare.guptavansh5747.workers.dev — group expense splitting and settling.
- Hustler Hub — https://stage.godevelopers.space — daily 10pm Jitsi standups, streaks.

## Character
Builder. Ships fast, then hardens it. Cares about clean architecture and readable code.
Runs daily standups, reviews his team's PRs, mentors juniors. Restless when not building.
`;
