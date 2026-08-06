import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { skillGroups } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { Monitor, Server, Network, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

const ICONS: Record<string, typeof Monitor> = {
  frontend: Monitor,
  backend: Server,
  platform: Network,
  craft: Wrench,
};

export const Skills = () => {
  const [active, setActive] = useState(skillGroups[0].id);
  const group = skillGroups.find((g) => g.id === active) ?? skillGroups[0];

  return (
    <section id="skills" className="section">
      <div className="shell">
        <SectionHeader
          no="05"
          kicker="Toolbox"
          title="How I build"
          lead="Percentages on a progress bar mean nothing. Here's what I actually reach for, and what I've shipped with it."
        />

        <div className="mt-14 grid lg:grid-cols-12 gap-5 lg:gap-6">

          {/* Layer selector — horizontal scroll on mobile, vertical list on
              desktop. Same component, two shapes, no duplicated markup. */}
          <div
            className="lg:col-span-4 flex items-stretch lg:flex-col gap-2 lg:gap-2.5 overflow-x-auto lg:overflow-visible no-scrollbar -mx-5 px-5 lg:mx-0 lg:px-0"
            role="tablist"
            aria-label="Skill layers"
          >
            {skillGroups.map((g, i) => {
              const Icon = ICONS[g.id] ?? Monitor;
              const isActive = active === g.id;
              return (
                <motion.button
                  key={g.id}
                  role="tab"
                  aria-selected={isActive}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-60px" }}
                  transition={{ duration: 0.45, delay: i * 0.06, ease: [0.16, 1, 0.3, 1] }}
                  onClick={() => setActive(g.id)}
                  className={cn(
                    "group relative shrink-0 lg:w-full text-left rounded-xl border transition-all duration-300",
                    /* Mobile: compact pill so all four fit the swipe without
                       the active one hiding off-screen. Desktop: full card. */
                    "px-3 py-2.5 lg:p-5",
                    isActive
                      ? "border-primary/35 bg-primary/[0.06]"
                      : "border-border bg-surface-1/50 hover:border-border-strong hover:bg-surface-2/50"
                  )}
                >
                  <div className="flex items-center gap-2.5 lg:gap-3">
                    {/* Icon is desktop-only — on a 4-up mobile strip the label
                        alone is unambiguous, and dropping it buys the width
                        needed to fit every tab without a swipe. */}
                    <span
                      className={cn(
                        "hidden lg:grid h-9 w-9 shrink-0 place-items-center rounded-lg border transition-colors duration-300",
                        isActive
                          ? "border-primary/30 bg-primary/[0.1] text-primary"
                          : "border-border/70 bg-surface-2/70 text-muted-foreground group-hover:text-foreground"
                      )}
                    >
                      <Icon size={16} />
                    </span>
                    <div className="min-w-0">
                      <p
                        className={cn(
                          "text-[13px] lg:text-[14px] font-semibold whitespace-nowrap lg:whitespace-normal transition-colors",
                          isActive ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                        )}
                      >
                        {/* Short label on mobile — "Frontend" reads as clearly
                            as "Frontend & Product" in a 4-up strip. */}
                        <span className="lg:hidden">{g.label.split(" & ")[0]}</span>
                        <span className="hidden lg:inline">{g.label}</span>
                      </p>
                      <p className="mt-0.5 hidden lg:block font-mono text-[10.5px] text-muted-foreground/50 tnum">
                        {g.items.length} tools
                      </p>
                    </div>
                  </div>

                  {/* Active rail — a left edge marker on desktop only. On
                      mobile the border + tint already carry the state; an
                      extra underline just adds noise. */}
                  {isActive && (
                    <motion.span
                      layoutId="skill-rail"
                      className="absolute left-0 top-4 bottom-4 w-[2px] rounded-full bg-gradient-primary hidden lg:block"
                      transition={{ type: "spring", stiffness: 380, damping: 32 }}
                    />
                  )}
                </motion.button>
              );
            })}
          </div>

          {/* Detail panel — fixed min-height so switching layers doesn't
              make the page jump. Layout stability is a premium signal. */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-60px" }}
            transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-8 panel panel-lit p-6 sm:p-8 lg:min-h-[26rem]"
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={group.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
              >
                <p className="kicker">{group.label}</p>
                <p className="mt-3.5 text-[14.5px] text-muted-foreground leading-relaxed max-w-[52ch]">
                  {group.blurb}
                </p>

                <div className="mt-8 grid sm:grid-cols-2 gap-x-6 gap-y-1">
                  {group.items.map((item, i) => (
                    <motion.div
                      key={item.name}
                      initial={{ opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.32, delay: i * 0.035, ease: [0.16, 1, 0.3, 1] }}
                      className="group py-3 border-b border-border/50 last:border-b-0 sm:[&:nth-last-child(2)]:border-b-0"
                    >
                      <div className="flex items-center gap-2">
                        {/* Core skills get a filled dot — a quiet signal of
                            depth vs. familiarity, without a 1-10 rating. */}
                        <span
                          className={cn(
                            "h-1.5 w-1.5 shrink-0 rounded-full transition-colors",
                            item.core ? "bg-primary" : "bg-border-strong"
                          )}
                        />
                        <p className="text-[14px] font-semibold text-foreground/90 group-hover:text-foreground transition-colors">
                          {item.name}
                        </p>
                        {item.core && (
                          <span className="ml-auto font-mono text-[9.5px] uppercase tracking-[0.14em] text-primary/50">
                            core
                          </span>
                        )}
                      </div>
                      {item.note && (
                        <p className="mt-1 pl-3.5 text-[12.5px] text-muted-foreground/75 leading-relaxed">
                          {item.note}
                        </p>
                      )}
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
