import { motion } from "framer-motion";
import { EASE, fadeUp, reveal, stagger } from "@/lib/motion";

/* One header for every section. Identical kicker size, identical gap to
   the title, identical rule underneath — so scrolling feels like one
   document rather than a stack of stitched-together pages. */
export const SectionHeader = ({
  no,
  kicker,
  title,
  lead,
  align = "left",
}: {
  no: string;
  kicker: string;
  title: string;
  lead?: string;
  align?: "left" | "center";
}) => (
  <motion.div
    {...reveal}
    variants={stagger(0.09)}
    className={align === "center" ? "flex flex-col items-center text-center" : "flex flex-col items-start"}
  >
    <motion.div variants={fadeUp} className="flex items-center gap-3">
      <span className="font-mono text-[11px] font-semibold text-primary/50 tnum">{no}</span>
      {/* Rule draws in from the number — small, but it gives each
          section a distinct "start" beat. */}
      <motion.span
        variants={{ hidden: { scaleX: 0 }, show: { scaleX: 1, transition: { duration: 0.9, ease: EASE } } }}
        className="h-px w-6 bg-primary/30 origin-left"
      />
      <span className="kicker">{kicker}</span>
    </motion.div>

    <motion.h2
      variants={fadeUp}
      className="mt-4 t-4 font-extrabold leading-[1.08] max-w-[22ch]"
    >
      {title}
    </motion.h2>

    {lead && (
      <motion.p
        variants={fadeUp}
        className={`mt-4 text-[15px] sm:text-base text-muted-foreground leading-relaxed max-w-[52ch] ${
          align === "center" ? "mx-auto" : ""
        }`}
      >
        {lead}
      </motion.p>
    )}
  </motion.div>
);
