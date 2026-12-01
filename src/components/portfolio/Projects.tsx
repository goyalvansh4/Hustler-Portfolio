import { forwardRef, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/motion";
import { projects, type Project } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { ArrowUpRight, Lock } from "lucide-react";
import { cn } from "@/lib/utils";

const FILTERS = ["All", "Live", "Production", "Internal"] as const;

/* Strips protocol/www/trailing slash so cards can show a clean, honest
   hostname — visitors see exactly where a click will take them. */
const hostOf = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
};

/* One card shape for every project — same padding, type scale and arrow —
   so the grid reads as a set. Two per row, equal heights. */
/* forwardRef: AnimatePresence measures exiting children through a ref, so a
   plain function component silently loses its exit animation. */
const ProjectCard = forwardRef<HTMLAnchorElement, { p: Project; i: number }>(({ p, i }, ref) => (
  <motion.a
    ref={ref}
    href={p.link}
    target="_blank"
    rel="noreferrer"
    layout
    initial={{ opacity: 0, y: 26 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.5, delay: i * 0.06, ease: EASE }}
    whileHover={{ y: -4 }}
    className="group panel panel-lit glow-border relative overflow-hidden h-full p-6 sm:p-7 flex flex-col"
  >
    {/* Corner wash that lights up on hover — motion without movement */}
    <span
      className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-primary/[0.08] blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none"
      aria-hidden
    />

    {/* Real screenshot of the live product in a minimal browser frame.
        Proof beats description: a recruiter sees the thing before reading
        a word about it. Fixed aspect ratio = zero layout shift. */}
    {p.image && (
      <div className="relative -mx-2 -mt-2 sm:-mx-3 sm:-mt-3 mb-6 overflow-hidden rounded-xl border border-border/70 bg-surface-2">
        <div className="flex items-center gap-1.5 px-3 h-7 border-b border-border/60 bg-surface-1/90">
          <span className="h-2 w-2 rounded-full bg-border-strong" />
          <span className="h-2 w-2 rounded-full bg-border-strong" />
          <span className="h-2 w-2 rounded-full bg-border-strong" />
          <span className="ml-2 min-w-0 truncate font-mono text-[11px] text-muted-faint">
            {hostOf(p.link)}
          </span>
        </div>
        <div className="aspect-[16/10] overflow-hidden">
          <img
            src={p.image}
            alt={`Screenshot of ${p.title}`}
            width={960}
            height={600}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
          />
        </div>
      </div>
    )}

    <div className="relative flex items-start justify-between gap-4">
      <div className="flex flex-wrap gap-1.5">
        <span className={cn("chip font-sans font-semibold", p.tag === "Live" || p.tag === "Production" ? "chip-accent" : "")}>
          {(p.tag === "Live" || p.tag === "Production") && (
            <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          )}
          {p.tag}
        </span>
        {p.gated && (
          <span className="chip font-sans font-semibold" title="Opens on a sign-in page">
            <Lock size={10} aria-hidden />
            Sign-in
          </span>
        )}
      </div>
      <span className="shrink-0 grid h-8 w-8 place-items-center rounded-lg border border-border/70 text-muted-faint transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary group-hover:bg-primary/[0.07]">
        <ArrowUpRight size={14} />
        <span className="sr-only">(opens in a new tab)</span>
      </span>
    </div>

    <div className="relative mt-5 flex-1">
      <h3 className="t-2 font-bold leading-tight transition-colors duration-300 group-hover:text-primary">
        {p.title}
      </h3>
      <p className="mt-1.5 text-[14px] font-medium text-primary/90">{p.tagline}</p>
      <p className="mt-4 hidden sm:block text-[14px] text-muted-foreground leading-relaxed">{p.desc}</p>
    </div>

    <div className="relative mt-7 pt-5 border-t border-border/60">
      <div className="flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
      </div>
    </div>
  </motion.a>
));
ProjectCard.displayName = "ProjectCard";

export const Projects = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [expanded, setExpanded] = useState(false);

  /* Recruiters skim. Lead with the best four; the rest is one tap away
     instead of four more phone-screens of scrolling. */
  const PREVIEW = 4;
  const filtered = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.tag === filter)),
    [filter]
  );
  const collapsible = filter === "All" && filtered.length > PREVIEW;
  const shown = collapsible && !expanded ? filtered.slice(0, PREVIEW) : filtered;

  const counts = useMemo(
    () =>
      FILTERS.reduce<Record<string, number>>(
        (acc, f) => ({
          ...acc,
          [f]: f === "All" ? projects.length : projects.filter((p) => p.tag === f).length,
        }),
        {}
      ),
    []
  );

  return (
    <section id="projects" className="section">
      <div className="shell">
        {/* Header + filter share a baseline on desktop; filter wraps below
            on mobile so neither gets squeezed. */}
        <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
          <SectionHeader
            no="04"
            kicker="Work"
            title="Things I've built"
            lead="Real products with real users. Click through and poke around."
          />

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="flex flex-wrap gap-1 p-1 rounded-full border border-border/70 bg-surface-1/60 shrink-0"
            role="tablist"
            aria-label="Filter projects"
          >
            {FILTERS.map((f) => {
              const isActive = filter === f;
              return (
                <button
                  key={f}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setFilter(f)}
                  className={cn(
                    "relative inline-flex min-h-[44px] sm:min-h-[34px] items-center px-3.5 rounded-full text-[13px] font-medium transition-colors duration-200",
                    isActive ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="project-filter"
                      className="absolute inset-0 rounded-full bg-gradient-primary"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                  <span className="relative z-10">
                    {f}
                    <span className={cn("ml-1.5 font-mono text-[11px] tnum", isActive ? "opacity-80" : "text-muted-faint")}>
                      {counts[f]}
                    </span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* 2-column grid from sm up; sm:auto-rows-fr keeps each row's cards
            equal. Not on mobile — in one column it stretched every card to
            the tallest one and left dead gaps. */}
        <motion.div layout className="mt-14 grid sm:grid-cols-2 sm:auto-rows-fr gap-4 sm:gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) =>
              <ProjectCard key={p.title} p={p} i={i} />
            )}
          </AnimatePresence>
        </motion.div>

        {shown.length === 0 && (
          <p className="mt-14 text-center text-muted-foreground text-sm">
            Nothing in this category yet.
          </p>
        )}

        {/* Tertiary exit — GitHub, deliberately understated */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-10 flex flex-wrap items-center justify-center gap-3"
        >
          {collapsible && (
            <button
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="btn btn-secondary"
            >
              {expanded ? "Show fewer" : `Show all ${filtered.length} projects`}
            </button>
          )}
          <a
            href="https://github.com/goyalvansh4"
            target="_blank"
            rel="noreferrer"
            className="btn btn-ghost"
          >
            More on GitHub
            <ArrowUpRight size={14} className="arrow" />
          </a>
        </motion.div>
      </div>
    </section>
  );
};
