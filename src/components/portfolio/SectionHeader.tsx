import { motion } from "framer-motion";

/* One header for every section. Identical kicker size, identical gap to
   the title, identical rule underneath — so scrolling feels like one
   document rather than six stitched-together pages. */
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
  <div className={align === "center" ? "flex flex-col items-center text-center" : "flex flex-col items-start"}>
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className="flex items-center gap-3"
    >
      <span className="font-mono text-[11px] font-semibold text-primary/50 tnum">{no}</span>
      <span className="h-px w-6 bg-primary/30" />
      <span className="kicker">{kicker}</span>
    </motion.div>

    <motion.h2
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, delay: 0.06, ease: [0.16, 1, 0.3, 1] }}
      className="mt-4 t-4 font-extrabold leading-[1.08] max-w-[22ch]"
    >
      {title}
    </motion.h2>

    {lead && (
      <motion.p
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, margin: "-80px" }}
        transition={{ duration: 0.6, delay: 0.12, ease: [0.16, 1, 0.3, 1] }}
        className={`mt-4 text-[15px] sm:text-base text-muted-foreground leading-relaxed max-w-[52ch] ${
          align === "center" ? "mx-auto" : ""
        }`}
      >
        {lead}
      </motion.p>
    )}
  </div>
);
