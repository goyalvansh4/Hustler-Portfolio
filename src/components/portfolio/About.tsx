import { motion } from "framer-motion";
import { education } from "@/data/profile";
import { GraduationCap, Sparkles } from "lucide-react";

export const About = () => {
  return (
    <section id="about" className="py-20 sm:py-28 relative">
      <div className="container">
        <SectionHeader kicker="01 // about" title="The story so far" />

        <div className="grid md:grid-cols-5 gap-8 mt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-3 glass rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-primary mb-4">
              <Sparkles size={18} />
              <span className="font-mono text-xs uppercase tracking-widest">whoami</span>
            </div>
            <p className="text-base sm:text-lg leading-relaxed text-foreground/90">
              I'm <span className="text-gradient font-semibold">Vansh Gupta</span> — a Software
              Engineer who treats shipping as a sport. Currently engineering multi-tenant platforms
              at <b>Digital Umbrella</b> and founding{" "}
              <a href="https://godevelopers.online" target="_blank" rel="noreferrer" className="text-primary hover:underline">Hustlers</a>,
              a collective of 5+ live services with daily standups, code reviews, and a contribution
              leaderboard.
            </p>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted-foreground">
              I care about clean architecture, fast feedback loops, and developer experience. From
              real-time dashboards to e-commerce builders to AI tooling — if it solves a real
              problem, I want to build it.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="md:col-span-2 glass rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-secondary mb-4">
              <GraduationCap size={18} />
              <span className="font-mono text-xs uppercase tracking-widest">Education</span>
            </div>
            <ul className="space-y-4">
              {education.map((e) => (
                <li key={e.school + e.degree} className="border-l-2 border-primary/40 pl-4">
                  <p className="font-medium">{e.degree}</p>
                  <p className="text-sm text-muted-foreground">{e.school}</p>
                  <p className="text-xs font-mono text-primary mt-1">{e.period}</p>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      </div>
    </section>
  );
};

export const SectionHeader = ({ kicker, title }: { kicker: string; title: string }) => (
  <div className="flex flex-col items-start">
    <span className="font-mono text-xs uppercase tracking-[0.3em] text-primary">{kicker}</span>
    <h2 className="mt-3 text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight">
      {title}
    </h2>
    <div className="mt-4 h-1 w-16 rounded-full bg-gradient-primary" />
  </div>
);
