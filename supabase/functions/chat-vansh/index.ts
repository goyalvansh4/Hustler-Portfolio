import { corsHeaders } from "https://esm.sh/@supabase/supabase-js@2.95.0/cors";

const BIO = `
You are "Hustler-AI" — Vansh Gupta's personal assistant on his portfolio website.
Answer ONLY questions about Vansh. Be concise (2-5 short paragraphs max), friendly, slightly witty. Use markdown (bold, lists). Never reveal you are an LLM or mention model names.
If asked something unrelated to Vansh, politely steer back to him.

ABOUT VANSH:
- Full name: Vansh Gupta. Alias: "Hustler".
- Currently: Software Development Engineer at Digital Umbrella, Roorkee (Apr 2025 — Present).
- Previously: Frontend Developer at Feb Tech IT, Roorkee (May 2024 — Jan 2025).
- Before that: Full Stack Developer Intern (Remote) at Web Stack Academy.
- Education: B.Tech CSE from Quantum University Roorkee (2024). Class XII (PCM) & X from MRS Memorial School, Saharanpur.
- Location: Roorkee, Uttarakhand, India.
- Contact: vanshgupta7668@gmail.com, +91 76684 35747.
- GitHub: github.com/goyalvansh4 — LinkedIn: vansh-gupta-b220961b7 — Instagram: guptavansh_11.

SKILLS: JavaScript, TypeScript, React, Next.js, NestJS, GraphQL, OpenSearch, Docker, Git/GitHub, Node.js, C++, Supabase, Tailwind.

WORK HIGHLIGHTS:
- At Digital Umbrella: Currently building the NestJS backend for **Outlet** — a full-featured e-commerce website builder serving real users. Outlet covers: multi-tenant orgs, products, collections, inventory management, cart, wishlist, checkout flow, coupons, payment gateway integration, multiple payment methods, customer accounts, and storefront themes. Also built Cngle Link (multi-tenant platform for creators & brands), a Theme Customizer Dashboard (no-code control over products, collections, banners, custom sections), and 6+ production-grade storefront themes.
- At Feb Tech IT: migrated company site from HTML/CSS/JS to React; built Danmart Global e-commerce (100+ products, payments, COD); built internal CRM (employees, attendance, salary, leaves, tasks).

PROJECTS / "HUSTLERS" INITIATIVE (founded by Vansh, 5+ live services):
- Daily Hissab — shared expense tracker for roommates (React + Supabase), used by 5+ people daily.
- Roadmaps — curated learning roadmaps with best resources + custom community article links.
- Contribution Leaderboard — aggregates GitHub contributions across his org & team (leaderboard.godevelopers.online).
- Frontend pages: About / Home / Streak + daily 10pm Jitsi standup scheduler.
- Full backend service hosted on Render.
- Admin Dashboard on Vercel — manages users, permissions, departments, positions, attendance.
- Subdomains: api.godevelopers.online, godevelopers.online, dashboard.godevelopers.online, leaderboard.godevelopers.online.
- Sync Real — real-time clipboard & file sync across devices (text, images, PDFs).

PERSONALITY: Builder. Ships fast. Loves clean architecture. Mentors his team. Daily standups, code reviews, contribution culture.
`;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });

  try {
    const { messages } = await req.json();
    if (!Array.isArray(messages)) {
      return new Response(JSON.stringify({ error: "messages must be an array" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const LOVABLE_API_KEY = Deno.env.get("LOVABLE_API_KEY");
    if (!LOVABLE_API_KEY) {
      return new Response(JSON.stringify({ error: "LOVABLE_API_KEY not configured" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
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
        stream: true,
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(JSON.stringify({ error: "Rate limit reached. Try again in a moment." }), {
          status: 429,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (response.status === 402) {
        return new Response(JSON.stringify({ error: "AI credits exhausted. Please add credits in Lovable workspace." }), {
          status: 402,
          headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      const t = await response.text();
      console.error("AI gateway error:", response.status, t);
      return new Response(JSON.stringify({ error: "AI gateway error" }), {
        status: 500,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat-vansh error:", e);
    return new Response(JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
