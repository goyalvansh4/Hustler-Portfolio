import { motion } from "framer-motion";
import { fadeUp as item, reveal, spring, stagger } from "@/lib/motion";
import { education } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { Activity } from "./Activity";
import { Layers, Server, GitBranch, GraduationCap } from "lucide-react";

/* Three principles, each tied to something he actually built. Abstract
   values ("I love clean code") read as filler; these don't. */
const PRINCIPLES = [
  {
    Icon: Layers,
    title: "Build the system, not the screen",
    body: "Fix it once in the token layer; every screen inherits it.",
  },
  {
    Icon: Server,
    title: "Boundaries before features",
    body: "Validation and access control go in before the endpoint.",
  },
  {
    Icon: GitBranch,
    title: "Ship, then harden",
    body: "Real users first. Then make whatever broke boring.",
  },
];

export const About = () => (
  <section id="about" className="section">
    <div className="shell">
      <SectionHeader
        no="02"
        kicker="About"
        title="Frontend was the starting point, not the ceiling"
      />

      {/* 12-col grid: story takes 7, education 5. Asymmetry reads more
          designed than a 50/50 split. */}
      <div className="mt-14 grid lg:grid-cols-12 gap-5 lg:gap-6">
        <motion.div
          {...reveal}
          variants={stagger()}
          className="lg:col-span-7 panel panel-lit p-6 sm:p-9"
        >
          <motion.p variants={item} className="kicker">The short version</motion.p>

          {/* Body copy sits at the base step — the fluid t-1 was fine for a
              lead paragraph but too large for three stacked paragraphs. */}
          <div className="mt-6 space-y-4 text-[14.5px] leading-[1.75]">
            <motion.p variants={item} className="text-foreground/90">
              When a bug lives one layer deeper — API, schema, queue — I follow it. The seams
              between layers are where I'm most useful.
            </motion.p>
            <motion.p variants={item} className="text-muted-foreground">
              At GoDevelopers I review PRs and help juniors ship, every day.
            </motion.p>
          </div>
        </motion.div>

        <motion.div
          {...reveal}
          variants={stagger()}
          className="lg:col-span-5 panel panel-lit p-6 sm:p-9 flex flex-col"
        >
          <motion.div variants={item} className="flex items-center gap-2.5">
            <GraduationCap size={15} className="text-secondary" />
            <p className="kicker !text-secondary/90">Education</p>
          </motion.div>

          <ol className="mt-6 relative">
            {/* Vertical rail with dots — a small timeline, consistent with
                the Experience section's language. */}
            <span className="absolute left-[3px] top-2 bottom-2 w-px bg-gradient-to-b from-primary/50 via-border to-transparent" />
            {education.map((e, i) => (
              <motion.li
                key={e.school + e.degree}
                variants={item}
                className={`relative pl-6 ${i ? "mt-6" : ""}`}
              >
                <span
                  className={`absolute left-0 top-[7px] h-[7px] w-[7px] rounded-full ${
                    i === 0 ? "bg-primary shadow-glow-primary" : "bg-border-strong"
                  }`}
                />
                <p className="text-[15px] font-semibold leading-snug">{e.degree}</p>
                <p className="mt-1 text-[13px] text-muted-foreground">{e.school}</p>
                <p className="mt-1.5 text-[12.5px] font-medium text-primary/90 tnum">{e.period}</p>
              </motion.li>
            ))}
          </ol>

          <motion.div variants={item} className="mt-auto pt-8 hidden sm:block">
            <div className="rounded-xl border border-border/70 bg-surface-2/40 p-4">
              <p className="label text-muted-faint">
                Currently
              </p>
              <p className="mt-2 text-[13px] text-foreground/85 leading-relaxed">
                Going deeper on distributed systems — event ordering, idempotency, and retry-safe
                consumers.
              </p>
            </div>
          </motion.div>
        </motion.div>
      </div>

      <Activity />

      {/* Principles — 3-up, equal weight, no CTA. This block informs; it
          doesn't ask for anything. */}
      <motion.div
        {...reveal}
        variants={stagger()}
        className="mt-5 lg:mt-6 grid sm:grid-cols-3 gap-3 sm:gap-5 lg:gap-6"
      >
        {PRINCIPLES.map(({ Icon, title, body }) => (
          <motion.div
            key={title}
            variants={item}
            whileHover={{ y: -4 }}
            transition={spring}
            className="panel panel-lit p-4 sm:p-6 group flex items-center gap-4 sm:block"
          >
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-primary/25 bg-primary/[0.07] text-primary transition-all duration-500 ease-out group-hover:bg-primary/[0.12] group-hover:scale-105">
              <Icon size={17} />
            </span>
            <h3 className="sm:mt-5 text-[15px] font-bold leading-snug">{title}</h3>
            <p className="mt-2.5 hidden sm:block text-[13.5px] text-muted-foreground leading-relaxed">{body}</p>
          </motion.div>
        ))}
      </motion.div>
    </div>
  </section>
);
