import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { experience } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { MapPin } from "lucide-react";

/* Bullets carry **bold** markers so the data file stays readable and the
   emphasis lives with the copy rather than in JSX. */
const renderBold = (text: string) =>
  text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-semibold text-foreground">
        {part.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{part}</span>
    )
  );

export const Experience = () => (
  <section id="experience" className="section">
    <div className="shell">
      <SectionHeader
        no="03"
        kicker="Experience"
        title="Where I've shipped"
        lead="Three roles, one direction — each one pushed me further down the stack."
      />

      <div className="mt-14 relative">
        {/* Single continuous rail. Fades at the bottom so the timeline
            feels ongoing rather than terminated. */}
        <motion.span
          initial={{ scaleY: 0 }}
          whileInView={{ scaleY: 1 }}
          viewport={{ once: true, amount: 0.1 }}
          transition={{ duration: 1.8, ease: EASE }}
          className="absolute left-[15px] sm:left-[19px] top-4 bottom-0 w-px origin-top bg-gradient-to-b from-primary/60 via-border to-transparent"
        />

        <div className="space-y-5 lg:space-y-6">
          {experience.map((exp, i) => (
            <motion.article
              key={exp.company}
              initial={{ opacity: 0, y: 18, filter: "blur(6px)" }}
              whileInView={{ opacity: 1, y: 0, filter: "blur(0px)" }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.85, ease: EASE }}
              className="relative pl-11 sm:pl-16"
            >
              {/* Node — current role is filled and glowing, past roles hollow.
                  Reads chronologically without needing a label. */}
              <span
                className={`absolute left-0 top-4 grid place-items-center rounded-full transition-all duration-300 ${
                  i === 0
                    ? "h-8 w-8 sm:h-10 sm:w-10 bg-gradient-primary shadow-glow-primary"
                    : "h-8 w-8 sm:h-10 sm:w-10 border border-border-strong bg-surface-2"
                }`}
              >
                <span
                  className={`font-mono text-[11px] font-bold tnum ${
                    i === 0 ? "text-primary-foreground" : "text-muted-foreground"
                  }`}
                >
                  {String(experience.length - i).padStart(2, "0")}
                </span>
              </span>

              <div className="panel panel-lit p-6 sm:p-7">
                {/* Header: role + company left, meta right. On mobile meta
                    drops below and left-aligns — no cramped right column. */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between sm:gap-6">
                  <div className="min-w-0">
                    <h3 className="t-1 font-bold leading-snug">{exp.role}</h3>
                    <p className="mt-1 text-[15px] font-semibold text-primary">{exp.company}</p>
                  </div>
                  <div className="shrink-0 sm:text-right font-mono text-[11px] text-muted-foreground">
                    {i === 0 && (
                      <span className="chip chip-accent mb-2 sm:ml-auto">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        Current
                      </span>
                    )}
                    <p className="tnum">{exp.period}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 sm:justify-end text-muted-foreground/70">
                      <MapPin size={10} className="shrink-0" />
                      {exp.location}
                    </p>
                  </div>
                </div>

                <p className="mt-5 text-[14.5px] text-foreground/80 leading-relaxed border-l-2 border-primary/30 pl-4">
                  {renderBold(exp.summary)}
                </p>

                <ul className="mt-6 space-y-3">
                  {exp.points.map((p, idx) => (
                    <li key={idx} className="flex gap-3 text-[13.5px] sm:text-[14.5px] text-muted-foreground leading-[1.7]">
                      <span className="mt-[9px] h-1 w-1 shrink-0 rounded-full bg-primary/60" />
                      <span>{renderBold(p)}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 pt-5 border-t border-border/60 flex flex-wrap gap-1.5">
                  {exp.stack.map((s) => (
                    <span key={s} className="chip">{s}</span>
                  ))}
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </div>
  </section>
);
