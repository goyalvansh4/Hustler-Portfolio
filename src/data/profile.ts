export const profile = {
  name: "Vansh Gupta",
  alias: "Hustler",
  role: "Full Stack Engineer",
  roleLong: "Full Stack Engineer — Product & Platform",
  company: "Digital Umbrella",
  companyLocation: "Roorkee, India",
  email: "vanshgupta7668@gmail.com",
  phone: "+91 76684 35747",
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
  { value: "6+", label: "Storefront themes", sub: "maintained in production" },
  { value: "10+", label: "Themes built", sub: "end-to-end, from scratch" },
  { value: "2+",  label: "Years shipping",   sub: "full-stack, production" },
  { value: "12+", label: "Live services",    sub: "across work & side projects" },
];

/* ------------------------------------------------------------------ *
 * Skills — grouped by layer, with a short "proof" line each.
 * Grouping reads far more senior than a flat list of bars.
 * ------------------------------------------------------------------ */
export type SkillGroup = {
  id: string;
  label: string;
  blurb: string;
  items: { name: string; note?: string; core?: boolean }[];
};

export const skillGroups: SkillGroup[] = [
  {
    id: "frontend",
    label: "Frontend & Product",
    blurb:
      "Where most of my depth is. Multi-theme storefronts, design-system thinking, and UI that survives real traffic.",
    items: [
      { name: "React",         note: "6+ themes, 10+ built ground-up", core: true },
      { name: "TypeScript",    note: "strict mode, shared types across FE/BE", core: true },
      { name: "Next.js",       note: "App Router, SSR/ISR, SEO-critical pages", core: true },
      { name: "Tailwind CSS",  note: "token-driven, themeable systems", core: true },
      { name: "Framer Motion", note: "orchestrated page & scroll motion" },
      { name: "Redux / Zustand", note: "cart, checkout, multi-tenant state" },
      { name: "HTML & CSS",    note: "production-grade semantics, a11y, responsive" },
      { name: "Vite",          note: "build tuning, code-splitting, bundle budgets" },
    ],
  },
  {
    id: "backend",
    label: "Backend & APIs",
    blurb:
      "Modular NestJS services with real boundaries — guards, interceptors, DTO validation, and a schema I can reason about.",
    items: [
      { name: "NestJS",     note: "modular architecture, guards, interceptors", core: true },
      { name: "GraphQL",    note: "schema-first, resolvers, N+1 batching", core: true },
      { name: "Node.js",    note: "REST + GraphQL services in production", core: true },
      { name: "Prisma",     note: "migrations, relations, typed queries", core: true },
      { name: "PostgreSQL", note: "indexing, joins, query shaping" },
      { name: "REST design", note: "versioning, pagination, error contracts" },
      { name: "Auth & RBAC", note: "JWT, sessions, permissions, multi-tenant scoping" },
    ],
  },
  {
    id: "platform",
    label: "Platform & Data",
    blurb:
      "The infrastructure that makes a product feel instant — event streams, search, and services that scale sideways.",
    items: [
      { name: "Docker",      note: "local parity, containerised services", core: true },
      { name: "Microservices", note: "plugin system, service boundaries", core: true },
      { name: "Kafka",       note: "event-driven flows between microservices" },
      { name: "OpenSearch",  note: "product search, facets, relevance tuning" },
      { name: "Redis",       note: "caching, sessions, rate limiting" },
      { name: "Supabase",    note: "auth, Postgres, edge functions, realtime" },
    ],
  },
  {
    id: "craft",
    label: "Craft & Workflow",
    blurb:
      "How I actually work — reviews, CI, and mentoring a team that ships every day.",
    items: [
      { name: "Git & GitHub",   note: "trunk-based, PR reviews, conventions", core: true },
      { name: "CI/CD",          note: "GitHub Actions, Vercel, Render pipelines" },
      { name: "System design",  note: "multi-tenant modelling, plugin architecture" },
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
  summary: string;
  stack: string[];
  points: string[];
};

export const experience: Role[] = [
  {
    company: "Digital Umbrella",
    role: "Full Stack Engineer",
    period: "Apr 2025 — Present",
    location: "Roorkee, Uttarakhand",
    summary:
      "Work across frontend and backend on **Ooulet** — a no-code e-commerce website builder. I develop the storefront themes, contribute to the customizer that configures them, and build the services behind both.",
    stack: ["React", "Next.js", "NestJS", "GraphQL", "Prisma", "PostgreSQL", "Kafka", "OpenSearch"],
    points: [
      "Maintain **6+ production storefront themes** and built **10+ of them end-to-end** — shared component layer and design tokens so a new theme ships in days, not weeks.",
      "Built the **Theme Customizer** — the feature that removes the developer from the loop. Sellers control typography, colors, layout, animations and content sections live, with no code and no redeploy.",
      "Built **plugin microservices** so storefront capabilities install per-tenant independently, keeping the core deployable on its own.",
      "Built the backend on **NestJS + GraphQL + Prisma + PostgreSQL** — modular services, guards, interceptors, DTO validation and tenant-scoped access control.",
      "Wired **Kafka** for event-driven flows between services and **OpenSearch** for product search with facets and relevance tuning.",
      "Built **Cngle Link** — a multi-tenant platform for creators and brands to manage digital identity, content and links with deep per-tenant customization.",
    ],
  },
  {
    company: "Feb Tech IT",
    role: "Full Stack Developer",
    period: "May 2024 — Jan 2025",
    location: "Roorkee, Uttarakhand",
    summary:
      "Shipped two full e-commerce platforms, an internal CRM, and migrated the company site to React.",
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
    summary:
      "First production-shaped codebase — an Airbnb-style booking platform, built end-to-end.",
    stack: ["React", "Node.js", "Express", "MongoDB", "REST"],
    points: [
      "Built a full **Airbnb-style booking platform** for hotels and restaurants, focused on local and regional listings across India.",
      "Integrated maps, calendars, carousels and multiple third-party libraries to match real-world product expectations.",
      "Connected REST APIs and databases end-to-end — auth, data flow, state and form validation.",
      "Learned the fundamentals that still hold up: async data handling, responsive design, and reading someone else's code.",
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
  featured?: boolean;
  metric?: string;
};

export const projects: Project[] = [
  {
    title: "GoDevelopers Labs",
    tagline: "SQL practice that builds real intuition",
    desc: "An interactive SQL practice environment — write queries, get instant feedback, and work up from single selects to joins and aggregation against realistic schemas.",
    stack: ["React", "PostgreSQL", "NestJS"],
    tag: "Live",
    link: "https://labs.godevelopers.space/",
    featured: true,
    metric: "Interactive query runner",
  },
  {
    title: "Start Journey",
    tagline: "Learn HTML & CSS the production way",
    desc: "Teaches HTML and CSS the way it's actually written on real teams — semantics, accessibility, layout systems and responsive patterns, not toy examples.",
    stack: ["React", "TypeScript", "Tailwind"],
    tag: "Live",
    link: "https://start-journey.godevelopers.space/",
    featured: true,
    metric: "Production-grade curriculum",
  },
  {
    title: "Hustlers Journey",
    tagline: "Your progress, in one place",
    desc: "The learner-facing dashboard of the Hustlers org — follow your journey, see where you stand and what to pick up next.",
    stack: ["Next.js", "NestJS", "PostgreSQL"],
    tag: "Production",
    link: "https://journey.godevelopers.space/",
    featured: true,
    metric: "Learner dashboard",
  },
  {
    title: "DSA Real World",
    tagline: "Ship a solution in one click",
    desc: "A contributor console for the DSA repo — paste a LeetCode or GFG solution and it lands exactly where the repo expects, with an AI-written intuition.md credited to you, GitHub-verified commits and a streak tracker.",
    stack: ["React", "GitHub API", "Supabase"],
    tag: "Live",
    link: "https://dsa-real-world.lovable.app/",
    metric: "One-click repo commits",
  },
  {
    title: "Hustlers Dashboard",
    tagline: "The admin plane",
    desc: "Manages users, permissions, departments, positions and attendance for the whole Hustlers org. Backend on Render, dashboard on Vercel.",
    stack: ["Next.js", "NestJS", "PostgreSQL"],
    tag: "Production",
    link: "https://dashboard.godevelopers.space",
    metric: "RBAC + attendance",
  },
  {
    title: "Contribution Leaderboard",
    tagline: "Shipping, made visible",
    desc: "Aggregates GitHub contributions across the org and every team member in real time — turns quiet work into something the team can actually see.",
    stack: ["React", "GraphQL", "Octokit"],
    tag: "Live",
    link: "https://leaderboard.godevelopers.space",
    metric: "Live GitHub aggregation",
  },
  {
    title: "FairShare",
    tagline: "Shared expenses, made fair",
    desc: "Group expense manager — split bills, track who owes whom and settle up with confidence, with invite links to bring a group in.",
    stack: ["React", "Cloudflare Workers", "Tailwind"],
    tag: "Live",
    link: "https://fairshare.guptavansh5747.workers.dev/",
    metric: "Split & settle up",
  },
  {
    title: "Hustler Hub",
    tagline: "Standups that actually happen",
    desc: "Daily 10pm Jitsi standups, streak tracking and a joining flow — the ritual that keeps the engineering team in sync.",
    stack: ["React", "Jitsi", "NestJS"],
    tag: "Internal",
    link: "https://stage.godevelopers.space/about",
    metric: "Connectig dots...",
  },
];

export const education = [
  {
    school: "Quantum University, Roorkee",
    degree: "B.Tech, Computer Science",
    period: "2020 — 2024",
  },
  {
    school: "MRS Memorial School, Saharanpur",
    degree: "Class XII — PCM",
    period: "2019 — 2020",
  },
  {
    school: "MRS Memorial School, Saharanpur",
    degree: "Class X",
    period: "2017 — 2018",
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
Never mention being an AI/LLM or name any model. Off-topic → one friendly line, steer back to Vansh.

## Short-prompt playbook
Users type 1-3 words. Treat these as full questions:
- "stack" / "tech" / "skills" → the four layers: frontend (React/Next/TS), backend (NestJS/GraphQL/Prisma/Postgres), platform (Kafka/OpenSearch/microservices/Docker), craft (Git, CI/CD, reviews). Name the strongest proof.
- "hire" / "available" / "job" → yes, open to full-time and select freelance. Give email + resume link. Say what kind of role fits: full-stack product engineering.
- "projects" / "work" → 3 best with one line each: GoDevelopers Labs (interactive SQL practice), Start Journey (learn HTML/CSS the production way), Hustlers Journey (learner dashboard). Offer more.
- "experience" / "resume" → Digital Umbrella now (full-stack, multi-tenant commerce), Feb Tech IT before (2 e-commerce builds + CRM), Web Stack Academy internship.
- "backend" → NestJS + GraphQL + Prisma + Postgres, with Kafka events and OpenSearch search. Modular services, guards, interceptors, tenant scoping.
- "frontend" → 6+ themes maintained, 10+ built from scratch, plus a no-code Theme Customizer. Shared token layer is why a new theme takes days.
- "freelance" / "services" / "price" → takes select freelance projects: web apps & SaaS, e-commerce stores, websites & landing pages, APIs & backend. Process: discovery call → fixed quote → weekly demos → launch & support. Pricing depends on scope — ask them to email what they're building.
- "contact" / "email" → vanshgupta7668@gmail.com, +91 76684 35747, Roorkee India (IST).
- "who" / "about" → full-stack engineer at Digital Umbrella, runs the Hustlers initiative, ships constantly.
- "best" / "proud" → the Theme Customizer + plugin microservice architecture: non-technical users reshape a storefront live, and capabilities install per tenant.
- "why him" / "strengths" → can take a feature across the whole stack himself, has shipped in multi-tenant systems at real scale, and mentors a team that ships daily.

## Facts
Name: Vansh Gupta. Alias "Hustler". Full Stack Engineer.
Location: Roorkee, Uttarakhand, India. Timezone IST (UTC+5:30).
Email: vanshgupta7668@gmail.com. Phone: +91 76684 35747.
GitHub: github.com/goyalvansh4 · LinkedIn: vansh-gupta-b220961b7 · Instagram: guptavansh_11.
Education: B.Tech CSE, Quantum University Roorkee (2020-2024). Class XII PCM & X, MRS Memorial School Saharanpur.
Status: open to full-time roles and select freelance.

### Digital Umbrella — Full Stack Engineer (Apr 2025 → now), Roorkee
Works on **Ooulet**, a no-code e-commerce website builder, across frontend and backend.
Describe what Vansh develops as a team member — never imply he owns, leads or founded the product or company.
Digital Umbrella's own story/mission is not the subject; stick to Vansh's engineering contributions.
- Maintains 6+ production storefront themes; built 10+ end-to-end. Shared component + design-token layer means a new theme ships in days.
- Built the Theme Customizer: live no-code control over typography, colors, layouts, animations, content sections. No redeploy.
- Built plugin microservices — storefront capabilities install per tenant, core stays independently deployable.
- Backend: NestJS, GraphQL, Prisma, PostgreSQL. Modular services, guards, interceptors, DTO validation, tenant-scoped access control.
- Kafka for event-driven service-to-service flows. OpenSearch for product search, facets, relevance tuning.
- Built Cngle Link — multi-tenant platform for creators/brands managing digital identity, content and links.

### Feb Tech IT — Full Stack Developer (May 2024 — Jan 2025), Roorkee
- Migrated the company website from vanilla HTML/CSS/JS to React.
- Danmart Global — full e-commerce: 100+ products, 10+ categories, payment gateway, COD.
- Inaree — second full e-commerce build: catalog, cart, checkout, orders.
- Internal portal & CRM — employees, attendance, salaries, leave workflows, tasks.

### Web Stack Academy — Full Stack Intern, Remote (2023 — 2024)
- Airbnb-style booking platform for hotels and restaurants, local/regional India listings.
- Maps, calendars, carousels, third-party integrations. REST + DB end-to-end.

### Hustlers initiative (founded by Vansh)
- GoDevelopers Labs — labs.godevelopers.space — interactive SQL practice environment.
- Start Journey — start-journey.godevelopers.space — learn HTML & CSS the production way.
- Hustlers Journey — journey.godevelopers.space — learner dashboard to follow progress.
- DSA Real World — dsa-real-world.lovable.app — one-click DSA solution commits to the repo with AI intuition notes.
- Hustlers Dashboard — dashboard.godevelopers.space — users, permissions, departments, attendance.
- Contribution Leaderboard — leaderboard.godevelopers.space — live GitHub contribution aggregation.
- FairShare — fairshare.guptavansh5747.workers.dev — group expense splitting and settling.
- Hustler Hub — stage.godevelopers.space — daily 10pm Jitsi standups, streaks.
- Infra: api.godevelopers.space (Render), dashboards on Vercel.

## Character
Builder. Ships fast, then hardens it. Cares about clean architecture and readable code.
Runs daily standups, reviews his team's PRs, mentors juniors. Restless when not building.
`;
