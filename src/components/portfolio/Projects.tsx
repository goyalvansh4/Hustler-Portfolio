import { forwardRef, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { EASE } from "@/lib/motion";
import { projects, type Project } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { ArrowUpRight } from "lucide-react";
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

/* Same card shape as CompactCard — one per column, two per row, no span.
   "Featured" just means it also gets the metric line above the stack. */
/* forwardRef: AnimatePresence measures exiting children through a ref, so a
   plain function component silently loses its exit animation. */
const FeaturedCard = forwardRef<HTMLAnchorElement, { p: Project; i: number }>(({ p, i }, ref) => (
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
    className="group panel panel-lit glow-border relative overflow-hidden p-6 sm:p-7 flex flex-col"
  >
    {/* Corner wash that lights up on hover — motion without movement */}
    <span
      className="absolute -top-24 -right-24 h-48 w-48 rounded-full bg-primary/[0.08] blur-3xl opacity-0 transition-opacity duration-500 group-hover:opacity-100 pointer-events-none"
      aria-hidden
    />

    <div className="relative flex items-start justify-between gap-4">
      <span className={cn("chip", p.tag === "Live" || p.tag === "Production" ? "chip-accent" : "")}>
        {(p.tag === "Live" || p.tag === "Production") && (
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
        )}
        {p.tag}
      </span>
      <span className="shrink-0 grid h-8 w-8 place-items-center rounded-lg border border-border/70 text-muted-foreground/60 transition-all duration-300 group-hover:border-primary/40 group-hover:text-primary group-hover:bg-primary/[0.07]">
        <ArrowUpRight size={14} />
      </span>
    </div>

    <div className="relative mt-6 flex-1">
      <h3 className="t-2 font-bold leading-tight transition-colors duration-300 group-hover:text-primary">
        {p.title}
      </h3>
      <p className="mt-1.5 font-mono text-[12px] text-primary/70">{p.tagline}</p>
      <p className="mt-4 text-[14px] text-muted-foreground leading-relaxed">{p.desc}</p>
      <p className="mt-3 font-mono text-[11px] text-muted-foreground/45 truncate">{hostOf(p.link)}</p>
    </div>

    <div className="relative mt-7 pt-5 border-t border-border/60">
      {p.metric && (
        <p className="mb-3.5 font-mono text-[11px] uppercase tracking-[0.14em] text-muted-foreground/50">
          {p.metric}
        </p>
      )}
      <div className="flex flex-wrap gap-1.5">
        {p.stack.map((s) => (
          <span key={s} className="chip">{s}</span>
        ))}
      </div>
    </div>
  </motion.a>
));
FeaturedCard.displayName = "FeaturedCard";

const CompactCard = forwardRef<HTMLAnchorElement, { p: Project; i: number }>(({ p, i }, ref) => (
  <motion.a
    ref={ref}
    href={p.link}
    target="_blank"
    rel="noreferrer"
    layout
    initial={{ opacity: 0, y: 22 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -12 }}
    transition={{ duration: 0.45, delay: i * 0.05, ease: EASE }}
    whileHover={{ y: -4 }}
    className="group panel panel-lit relative overflow-hidden p-6 flex flex-col"
  >
    <div className="flex items-start justify-between gap-3">
      <span className={cn("chip", p.tag === "Live" || p.tag === "Production" ? "chip-accent" : "")}>
        {p.tag}
      </span>
      <ArrowUpRight
        size={15}
        className="shrink-0 mt-1 text-muted-foreground/40 transition-all duration-300 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
      />
    </div>

    <h3 className="mt-5 t-1 font-bold leading-snug transition-colors duration-300 group-hover:text-primary">
      {p.title}
    </h3>
    <p className="mt-1 font-mono text-[11.5px] text-primary/60">{p.tagline}</p>
    <p className="mt-3.5 flex-1 text-[13.5px] text-muted-foreground leading-relaxed">{p.desc}</p>
    <p className="mt-3 font-mono text-[11px] text-muted-foreground/45 truncate">{hostOf(p.link)}</p>

    <div className="mt-6 flex flex-wrap gap-1.5">
      {p.stack.map((s) => (
        <span key={s} className="chip">{s}</span>
      ))}
    </div>
  </motion.a>
));
CompactCard.displayName = "CompactCard";

export const Projects = () => {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");

  const shown = useMemo(
    () => (filter === "All" ? projects : projects.filter((p) => p.tag === filter)),
    [filter]
  );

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
            lead="Products with real users, not demos. Every one of these is live — click through and poke at it."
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
                    "relative px-3.5 py-1.5 rounded-full text-[12.5px] font-medium transition-colors duration-200",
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
                    <span className={cn("ml-1.5 font-mono text-[10px] tnum", isActive ? "opacity-70" : "opacity-40")}>
                      {counts[f]}
                    </span>
                  </span>
                </button>
              );
            })}
          </motion.div>
        </div>

        {/* Fixed 2-column grid at every breakpoint from sm up. Featured
            cards span both columns as a full-width banner; compact cards
            sit one per column beneath — no tier where a card gets stranded
            in half a row. */}
        <motion.div layout className="mt-14 grid sm:grid-cols-2 gap-5 lg:gap-6">
          <AnimatePresence mode="popLayout">
            {shown.map((p, i) =>
              p.featured ? (
                <FeaturedCard key={p.title} p={p} i={i} />
              ) : (
                <CompactCard key={p.title} p={p} i={i} />
              )
            )}
          </AnimatePresence>
        </motion.div>

        {shown.length === 0 && (
          <p className="mt-14 text-center text-muted-foreground font-mono text-sm">
            Nothing in this category yet.
          </p>
        )}

        {/* Tertiary exit — GitHub, deliberately understated */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="mt-12 flex justify-center"
        >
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
