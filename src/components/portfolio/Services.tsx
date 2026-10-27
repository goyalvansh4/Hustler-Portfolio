import { motion, type Variants } from "framer-motion";
import { ChevronRight } from "lucide-react";
import { services, processSteps } from "@/data/profile";
import { fadeUp, reveal, spring, stagger } from "@/lib/motion";
import { SectionHeader } from "./SectionHeader";
import { AppIcon, BagIcon, GlobeIcon, ServerIcon } from "./AnimatedIcons";

const ICONS = { product: AppIcon, commerce: BagIcon, sites: GlobeIcon, backend: ServerIcon } as const;

/* "hover" is a label rather than an inline object so it propagates to
   the animated icon inside. whileTap reuses it — on phones a tap gives
   the same lift + redraw a cursor gets on desktop. */
const card: Variants = { ...fadeUp, hover: { y: -4, transition: spring } };

/* Compact by design: sits directly above Contact as a quick "here's
   what I take on" before the ask. No bottom padding — Contact's own
   top padding provides the gap. */
export const Services = () => (
  <section id="services" className="section pb-0 sm:pb-0 lg:pb-0">
    <div className="shell">
      <SectionHeader
        no="06"
        kicker="Services"
        title="What I can build for you"
        lead="Freelance projects, owned end to end. No handoffs between frontend and backend."
      />

      {/* 2-up on phones, 4-up on desktop — short cards, one line each */}
      <motion.div {...reveal} variants={stagger(0.07)} className="mt-10 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {services.map((s) => {
          const Icon = ICONS[s.id as keyof typeof ICONS];
          return (
            <motion.article
              key={s.id}
              variants={card}
              whileHover="hover"
              whileTap="hover"
              className="group panel panel-lit glow-border relative overflow-hidden p-4 sm:p-5"
            >
              <span className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-primary/25 bg-primary/[0.07] text-primary transition-all duration-500 ease-out-expo group-hover:bg-primary/[0.14] group-hover:-rotate-3">
                <Icon />
              </span>
              <h3 className="mt-4 text-[14px] sm:text-[15px] font-bold leading-snug">{s.title}</h3>
              <p className="mt-1.5 text-[12.5px] sm:text-[13px] text-muted-foreground leading-relaxed">{s.body}</p>
            </motion.article>
          );
        })}
      </motion.div>

      {/* Process as a single quiet line — enough to signal "there's a
          plan", without a whole block for it. */}
      <motion.ol
        {...reveal}
        variants={stagger(0.06)}
        className="mt-6 flex flex-wrap items-center gap-x-1.5 gap-y-2 font-mono text-[11px] text-muted-foreground"
      >
        {processSteps.map((step, i) => (
          <motion.li key={step} variants={fadeUp} className="flex items-center gap-1.5">
            <span className="chip">
              <span className="text-primary/70 tnum">{String(i + 1).padStart(2, "0")}</span>
              {step}
            </span>
            {i < processSteps.length - 1 && <ChevronRight size={12} className="text-muted-foreground/40" />}
          </motion.li>
        ))}
      </motion.ol>
    </div>
  </section>
);
