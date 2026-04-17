import { motion } from "framer-motion";
import { experience } from "@/data/profile";
import { SectionHeader } from "./About";
import { Briefcase, MapPin } from "lucide-react";

export const Experience = () => {
  return (
    <section id="experience" className="py-20 sm:py-28 relative">
      <div className="container">
        <SectionHeader kicker="02 // experience" title="Where I've shipped" />

        <div className="mt-12 relative">
          <div className="absolute left-4 sm:left-6 top-2 bottom-2 w-px bg-gradient-to-b from-primary via-secondary to-transparent" />
          <div className="space-y-8">
            {experience.map((exp, i) => (
              <motion.div
                key={exp.company}
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="relative pl-12 sm:pl-16"
              >
                <div className="absolute left-0 top-2 w-9 h-9 sm:w-12 sm:h-12 rounded-xl bg-gradient-primary flex items-center justify-center shadow-glow-primary">
                  <Briefcase className="text-primary-foreground" size={18} />
                </div>
                <div className="glass rounded-2xl p-5 sm:p-6 hover:border-primary/50 transition-colors">
                  <div className="flex flex-wrap justify-between gap-2 mb-2">
                    <div>
                      <h3 className="text-lg sm:text-xl font-bold">{exp.role}</h3>
                      <p className="text-primary font-medium">{exp.company}</p>
                    </div>
                    <div className="text-right text-xs sm:text-sm font-mono text-muted-foreground">
                      <p>{exp.period}</p>
                      <p className="flex items-center gap-1 justify-end mt-1">
                        <MapPin size={12} /> {exp.location}
                      </p>
                    </div>
                  </div>
                  <ul className="mt-3 space-y-2 text-sm sm:text-base text-muted-foreground">
                    {exp.points.map((p, idx) => (
                      <li key={idx} className="flex gap-2">
                        <span className="text-primary mt-1.5 shrink-0">▸</span>
                        <span>{p}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
