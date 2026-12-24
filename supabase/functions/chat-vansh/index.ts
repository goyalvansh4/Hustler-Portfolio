import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const BIO = `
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

/* ------------------------------------------------------------------ *
 * Guard rails. This endpoint spends real AI credits, so it only accepts
 * what the portfolio chat actually sends: a short user/assistant thread
 * from an allowed origin. Anything else is rejected before the gateway.
 * ------------------------------------------------------------------ */
const ALLOWED_ORIGINS = new Set(
  (Deno.env.get("ALLOWED_ORIGINS") ??
    "https://aboutvansh.vercel.app,http://localhost:5173,http://localhost:8080")
    .split(",").map((o) => o.trim()).filter(Boolean),
);
const MAX_MESSAGES = 12;       // history window sent to the model
const MAX_CHARS = 600;         // per message
const RATE_LIMIT = 20;         // requests…
const RATE_WINDOW_MS = 10 * 60_000; // …per 10 minutes per IP (best effort, per isolate)

const hits = new Map<string, number[]>();
const rateLimited = (ip: string) => {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < RATE_WINDOW_MS);
  recent.push(now);
  hits.set(ip, recent);
  if (hits.size > 5000) hits.clear(); // keep memory bounded
  return recent.length > RATE_LIMIT;
};

type ChatMsg = { role: "user" | "assistant"; content: string };
const sanitize = (raw: unknown): ChatMsg[] | null => {
  if (!Array.isArray(raw) || raw.length === 0 || raw.length > 60) return null;
  const out: ChatMsg[] = [];
  for (const m of raw) {
    if (!m || typeof m !== "object") return null;
    const { role, content } = m as Record<string, unknown>;
    /* No "system" or "tool" roles from the client — that is how the
       persona gets overwritten and the endpoint turned into a free LLM. */
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return null;
    out.push({ role, content: content.slice(0, MAX_CHARS) });
  }
  const recent = out.slice(-MAX_MESSAGES);
  if (recent[recent.length - 1]?.role !== "user") return null;
  return recent;
};

Deno.serve(async (req) => {
  const origin = req.headers.get("origin") ?? "";
  const allowed = ALLOWED_ORIGINS.has(origin);
  const headers = {
    ...corsHeaders,
    "Access-Control-Allow-Origin": allowed ? origin : "null",
    Vary: "Origin",
  };
  const json = (status: number, body: Record<string, unknown>) =>
    new Response(JSON.stringify(body), { status, headers: { ...headers, "Content-Type": "application/json" } });

  if (req.method === "OPTIONS") return new Response("ok", { headers });
  if (req.method !== "POST") return json(405, { error: "Method not allowed" });
  if (!allowed) return json(403, { error: "Forbidden" });

  const ip = (req.headers.get("x-forwarded-for") ?? "").split(",")[0].trim() || "unknown";
  if (rateLimited(ip)) return json(429, { error: "Rate limit reached. Try again in a moment." });

  try {
    const body = await req.json().catch(() => null);
    const messages = sanitize(body?.messages);
    if (!messages) return json(400, { error: "Invalid request" });

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      console.error("LOVABLE_API_KEY not configured");
      return json(500, { error: "Assistant is offline right now." });
    }

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${LOVABLE_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [{ role: "system", content: BIO }, ...messages],
        max_tokens: 400,
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) return json(429, { error: "Rate limit reached. Try again in a moment." });
      if (response.status === 402) return json(402, { error: "Assistant is offline right now." });
      console.error("AI gateway error:", response.status, await response.text());
      return json(502, { error: "Assistant is offline right now." });
    }

    return new Response(response.body, {
      headers: { ...headers, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    /* Log the detail, never echo it — stack/messages leak internals. */
    console.error("chat-vansh error:", e);
    return json(500, { error: "Something went wrong." });
  }
});
