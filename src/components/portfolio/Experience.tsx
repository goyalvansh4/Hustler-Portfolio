import { useState } from "react";
import { motion } from "framer-motion";
import { EASE } from "@/lib/motion";
import { experience } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { MapPin, ChevronDown } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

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

/* Three strongest bullets up front; the rest behind one tap. A skimmer
   gets the signal in seconds, a deep reader loses nothing. */
const Points = ({ points }: { points: string[] }) => {
  const [open, setOpen] = useState(false);
  /* Phones get the two strongest; wider screens three. */
  const PREVIEW = useIsMobile() ? 2 : 3;
  const hidden = points.length - PREVIEW;
  const shown = open || hidden <= 0 ? points : points.slice(0, PREVIEW);
  return (
    <>
      <ul className="mt-6 space-y-3">
        {shown.map((p, idx) => (
          <li key={idx} className="flex gap-3 text-[14px] sm:text-[14.5px] text-muted-foreground leading-[1.7]">
            <span className="mt-[10px] h-1 w-1 shrink-0 rounded-full bg-primary/80" />
            <span>{renderBold(p)}</span>
          </li>
        ))}
      </ul>
      {hidden > 0 && (
        <button
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="mt-4 -ml-1 inline-flex min-h-[44px] items-center gap-1.5 px-1 text-[13px] font-semibold text-primary hover:text-primary-glow transition-colors"
        >
          {open ? "Show less" : `+${hidden} more`}
          <ChevronDown size={14} className={`transition-transform duration-300 ${open ? "rotate-180" : ""}`} />
        </button>
      )}
    </>
  );
};

export const Experience = () => (
  <section id="experience" className="section">
    <div className="shell">
      <SectionHeader
        no="03"
        kicker="Experience"
        title="Where I've shipped"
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
                  <div className="shrink-0 sm:text-right text-[13px] text-muted-foreground tnum">
                    {i === 0 && (
                      <span className="chip chip-accent font-sans font-semibold mb-2 sm:ml-auto">
                        <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
                        Current
                      </span>
                    )}
                    <p className="tnum">{exp.period}</p>
                    <p className="mt-1.5 flex items-center gap-1.5 sm:justify-end text-muted-faint">
                      <MapPin size={10} className="shrink-0" />
                      {exp.location}
                    </p>
                  </div>
                </div>


                <Points points={exp.points} />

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
