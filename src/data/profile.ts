export const profile = {
  name: "Vansh Gupta",
  alias: "Hustler",
  role: "Software Development Engineer",
  company: "Digital Umbrella, Roorkee",
  email: "vanshgupta7668@gmail.com",
  phone: "+91 76684 35747",
  location: "Roorkee, Uttarakhand, India",
  socials: {
    github: "https://github.com/goyalvansh4",
    linkedin: "https://www.linkedin.com/in/vansh-gupta-b220961b7",
    instagram: "https://instagram.com/guptavansh_11",
  },
  resumeUrl: "https://drive.google.com/file/d/1eOyvft2m-WOw-1q1EhkJGQF1Nprgzv0c/view?usp=sharing",
};

export const skills = [
  { name: "JavaScript", level: 95 },
  { name: "TypeScript", level: 92 },
  { name: "React", level: 95 },
  { name: "Next.js", level: 88 },
  { name: "NestJS", level: 85 },
  { name: "GraphQL", level: 80 },
  { name: "Node.js", level: 88 },
  { name: "Docker", level: 75 },
  { name: "OpenSearch", level: 72 },
  { name: "Supabase", level: 85 },
  { name: "Git & GitHub", level: 92 },
  { name: "C++", level: 78 },
];

export const experience = [
  {
    company: "Digital Umbrella",
    role: "Software Engineer",
    period: "Apr 2025 — Present",
    location: "Roorkee, UK",
    points: [
      "Built Cngle Link — a multi-tenant platform for creators & brands to manage digital identity, content and links with deep customization.",
      "Engineered a Theme Customization Dashboard with real-time control over typography, colors, layouts, animations and content sections.",
      "Designed Blinkit-style storefronts and shipped 8+ production themes for the DailyBasket e-commerce builder used by multiple businesses.",
    ],
  },
  {
    company: "Feb Tech IT",
    role: "Frontend Developer",
    period: "May 2024 — Jan 2025",
    location: "Roorkee, UK",
    points: [
      "Migrated company website from vanilla HTML/CSS/JS to React, lifting performance and maintainability.",
      "Built Danmart Global — full e-commerce platform with 100+ products, 10+ categories, payment gateway and COD.",
      "Developed an internal CRM managing employees, attendance, salaries, leave workflows and tasks.",
    ],
  },
  {
    company: "Web Stack Academy",
    role: "Full Stack Developer Intern (Remote)",
    period: "Earlier",
    location: "Remote",
    points: [
      "Built end-to-end features across React, Node and databases under mentorship.",
    ],
  },
];

export const projects = [
  {
    title: "Daily Hissab",
    desc: "Shared expense tracker for roommates with settlements, reports & live syncing. Used daily by 5+ people.",
    stack: ["React", "Supabase", "Tailwind"],
    tag: "Live",
    link: "#",
  },
  {
    title: "Hustlers — Roadmaps",
    desc: "Curated roadmaps with best resources per topic + community-written articles from any platform.",
    stack: ["Next.js", "NestJS", "Postgres"],
    tag: "Production",
    link: "https://godevelopers.online",
  },
  {
    title: "Contribution Leaderboard",
    desc: "Frontend that aggregates GitHub contributions across the personal org & team members in real time.",
    stack: ["React", "GraphQL", "Octokit"],
    tag: "Live",
    link: "https://leaderboard.godevelopers.online",
  },
  {
    title: "Streak & Standup",
    desc: "Daily 10pm Jitsi standups, streak tracking & joining flow — keeps the engineering team in sync.",
    stack: ["React", "Jitsi", "NestJS"],
    tag: "Internal",
    link: "https://godevelopers.online",
  },
  {
    title: "Hustlers Dashboard",
    desc: "Manages users, permissions, departments, positions & attendance. Backend on Render, dashboard on Vercel.",
    stack: ["Next.js", "NestJS", "Render"],
    tag: "Production",
    link: "https://dashboard.godevelopers.online",
  },
  {
    title: "Sync Real",
    desc: "Real-time clipboard & file sync — share text, images, PDFs across devices instantly.",
    stack: ["React", "WebSockets", "Node"],
    tag: "Project",
    link: "#",
  },
];

export const education = [
  { school: "Quantum University, Roorkee", degree: "B.Tech, Computer Science", period: "2020 — 2024" },
  { school: "MRS Memorial School, Saharanpur", degree: "Class XII (PCM)", period: "2019 — 2020" },
  { school: "MRS Memorial School, Saharanpur", degree: "Class X", period: "2017 — 2018" },
];

// Used by the AI chatbot system prompt
export const bioForAI = `
You are "Hustler-AI" — Vansh Gupta's personal assistant on his portfolio website.
Answer ONLY questions about Vansh. Be concise, friendly, slightly witty. Use markdown.
If asked something unrelated, politely steer back to Vansh.

ABOUT VANSH:
- Full name: Vansh Gupta. Alias: "Hustler".
- Currently: Software Development Engineer at Digital Umbrella, Roorkee (Apr 2025 — Present).
- Previously: Frontend Developer at Feb Tech IT, Roorkee (May 2024 — Jan 2025).
- Before that: Full Stack Developer Intern (Remote) at Web Stack Academy.
- Education: B.Tech CSE from Quantum University Roorkee (2024). Class XII & X from MRS Memorial School, Saharanpur (PCM in 12th).
- Location: Roorkee, Uttarakhand, India.
- Contact: vanshgupta7668@gmail.com, +91 76684 35747.
- GitHub: github.com/goyalvansh4 — LinkedIn: vansh-gupta-b220961b7 — Instagram: guptavansh_11.

SKILLS: JavaScript, TypeScript, React, Next.js, NestJS, GraphQL, OpenSearch, Docker, Git/GitHub, Node.js, C++, Supabase, Tailwind.

WORK HIGHLIGHTS:
- At Digital Umbrella: built Cngle Link (multi-tenant platform for creators & brands to manage digital identity, content and links), a Theme Customizer Dashboard (no-code control over products, collections, banners and custom sections), and 6+ production-grade Blinkit-style storefront themes for the DailyBasket e-commerce builder. Currently working on production-grade backend — scalable APIs, clean service boundaries.
- At Feb Tech IT: migrated company site from HTML/CSS/JS to React; built Danmart Global e-commerce (100+ products, payments, COD); built internal CRM (employees, attendance, salary, leaves, tasks).

PROJECTS / "HUSTLERS" INITIATIVE (founded by Vansh, 5+ live services):
- Daily Hissab — shared expense tracker for roommates (React + Supabase), used by 5+ people daily.
- Roadmaps — curated learning roadmaps with best resources + custom community article links.
- Contribution Leaderboard — aggregates GitHub contributions across his org & team (leaderboard.godevelopers.online).
- Frontend "About / Home / Streak / Joining" pages with daily 10pm Jitsi standup scheduler.
- Full backend service hosted on Render.
- Admin Dashboard on Vercel — manages users, permissions, departments, positions, attendance.
- Subdomains: api.godevelopers.online, godevelopers.online, dashboard.godevelopers.online, leaderboard.godevelopers.online.
- Sync Real — real-time clipboard & file sync across devices (text, images, PDFs).

PERSONALITY: Builder. Ships fast. Loves clean architecture. Mentors his team. Daily standups, code reviews, contribution culture.
`;
