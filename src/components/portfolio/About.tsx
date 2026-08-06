import { motion } from "framer-motion";
import { education } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { Layers, Server, GitBranch, GraduationCap } from "lucide-react";

/* Three principles, each tied to something he actually built. Abstract
   values ("I love clean code") read as filler; these don't. */
const PRINCIPLES = [
  {
    Icon: Layers,
    title: "Build the system, not the screen",
    body: "Themes stay maintainable because they share one token layer. Fix it once, every surface inherits it.",
  },
  {
    Icon: Server,
    title: "Boundaries before features",
    body: "Guards, validation and tenant scoping go in before the endpoint does. Retrofitting isolation is a rewrite, not a patch.",
  },
  {
    Icon: GitBranch,
    title: "Ship, then harden",
    body: "Get it in front of real users, watch what breaks, then make that part boring.",
  },
];

export const About = () => (
  <section id="about" className="section">
    <div className="shell">
      <SectionHeader
        no="02"
        kicker="About"
        title="Frontend was the starting point, not the ceiling"
        lead="I work on systems where one bad abstraction shows up in every tenant at once. That teaches you to think in layers, fast."
      />

      {/* 12-col grid: story takes 7, education 5. Asymmetry reads more
          designed than a 50/50 split. */}
      <div className="mt-14 grid lg:grid-cols-12 gap-5 lg:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-7 panel panel-lit p-6 sm:p-9"
        >
          <p className="kicker">The short version</p>

          {/* Body copy sits at the base step — the fluid t-1 was fine for a
              lead paragraph but too large for three stacked paragraphs. */}
          <div className="mt-6 space-y-4 text-[14.5px] leading-[1.75]">
            <p className="text-foreground/90">
              I never stopped at the component boundary. Every bug that turned out to live one layer
              deeper — API, then schema, then message queue — I followed.
            </p>
            <p className="text-muted-foreground">
              What I'm good at is the seam between layers: shaping a schema that won't need a
              migration in two months, and knowing what belongs in a request versus an event.
            </p>
            <p className="text-muted-foreground">
              On the side I run{" "}
              <a
                href="https://stage.godevelopers.online/about"
                target="_blank"
                rel="noreferrer"
                className="text-primary font-medium underline decoration-primary/30 underline-offset-4 hover:decoration-primary transition-colors"
              >
                Hustlers
              </a>{" "}
              — a dozen live services and juniors whose PRs I review.
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="lg:col-span-5 panel panel-lit p-6 sm:p-9 flex flex-col"
        >
          <div className="flex items-center gap-2.5">
            <GraduationCap size={15} className="text-secondary" />
            <p className="kicker !text-secondary/90">Education</p>
          </div>

          <ol className="mt-6 relative">
            {/* Vertical rail with dots — a small timeline, consistent with
                the Experience section's language. */}
            <span className="absolute left-[3px] top-2 bottom-2 w-px bg-gradient-to-b from-primary/50 via-border to-transparent" />
            {education.map((e, i) => (
              <li key={e.school + e.degree} className={`relative pl-6 ${i ? "mt-6" : ""}`}>
                <span
                  className={`absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ${
                    i === 0 ? "bg-primary shadow-glow-primary" : "bg-border-strong"
                  }`}
                />
                <p className="text-[15px] font-semibold leading-snug">{e.degree}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{e.school}</p>
                <p className="mt-1.5 font-mono text-[11px] text-primary/60 tnum">{e.period}</p>
              </li>
            ))}
          </ol>

          <div className="mt-auto pt-8">
            <div className="rounded-xl border border-border/70 bg-surface-2/40 p-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground/60">
                Currently
              </p>
              <p className="mt-2 text-[13px] text-foreground/85 leading-relaxed">
                Going deeper on distributed systems — event ordering, idempotency, and retry-safe
                consumers.
              </p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Principles — 3-up, equal weight, no CTA. This block informs; it
          doesn't ask for anything. */}
      <div className="mt-5 lg:mt-6 grid sm:grid-cols-3 gap-5 lg:gap-6">
        {PRINCIPLES.map(({ Icon, title, body }, i) => (
          <motion.div
            key={title}
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.55, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="panel panel-lit p-6 group"
          >
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.07] text-primary transition-colors duration-300 group-hover:bg-primary/[0.12]">
              <Icon size={17} />
            </span>
            <h3 className="mt-5 text-[15px] font-bold leading-snug">{title}</h3>
            <p className="mt-2.5 text-[13.5px] text-muted-foreground leading-relaxed">{body}</p>
          </motion.div>
        ))}
      </div>
    </div>
  </section>
);
