import { motion } from "framer-motion";
import { education } from "@/data/profile";
import { GraduationCap, Zap } from "lucide-react";

export const About = () => {
  return (
    <section id="about" className="py-20 sm:py-28 relative">
      <div className="container">
        <SectionHeader kicker="about" title="The story so far" />

        <div className="grid md:grid-cols-5 gap-6 mt-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5 }}
            className="md:col-span-3 glass rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-primary mb-5">
              <Zap size={17} />
              <span className="font-mono text-xs uppercase tracking-widest">about me</span>
            </div>
            <p className="text-base sm:text-lg leading-[1.8] text-foreground/88">
              I'm <span className="text-gradient font-bold">Vansh Gupta</span> — a software
              engineer who gets restless when not building something. At{" "}
              <b>Digital Umbrella</b> I've shipped{" "}
              <span className="text-foreground font-medium">6+ production storefront themes</span>{" "}
              for the DailyBasket e-commerce platform, built a real-time{" "}
              <span className="text-foreground font-medium">Theme Customizer</span> — a dashboard
              to manage products, collections, banners and custom sections without touching
              code — and architected{" "}
              <span className="text-foreground font-medium">Cngle Link</span> — a multi-tenant
              platform for creators and brands. Right now I'm deep in{" "}
              <span className="text-foreground font-medium">production-grade backend</span> work —
              scalable APIs, clean service boundaries, the whole thing.
            </p>
            <p className="mt-4 text-base sm:text-lg leading-[1.8] text-muted-foreground">
              On the side, I run{" "}
              <a
                href="https://godevelopers.online"
                target="_blank"
                rel="noreferrer"
                className="text-primary hover:underline underline-offset-2"
              >
                Hustlers
              </a>{" "}
              — a personal initiative with 5+ live services, daily 10pm standups, and a team
              that actually contributes. I care about code that's readable, systems that scale,
              and products that solve real problems.
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.12 }}
            className="md:col-span-2 glass rounded-2xl p-6 sm:p-8"
          >
            <div className="flex items-center gap-2 text-secondary mb-5">
              <GraduationCap size={17} />
              <span className="font-mono text-xs uppercase tracking-widest">Education</span>
            </div>
            <ul className="space-y-5">
              {education.map((e) => (
                <li key={e.school + e.degree} className="border-l-2 border-primary/35 pl-4">
                  <p className="font-semibold text-sm sm:text-base">{e.degree}</p>
                  <p className="text-sm text-muted-foreground mt-0.5">{e.school}</p>
                  <p className="text-xs font-mono text-primary/80 mt-1">{e.period}</p>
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
    <span className="font-mono text-xs uppercase tracking-[0.28em] text-primary/80">{kicker}</span>
    <h2 className="mt-2 text-3xl sm:text-4xl md:text-[2.8rem] font-extrabold tracking-tight leading-tight">
      {title}
    </h2>
    <div className="mt-4 h-1 w-12 rounded-full bg-gradient-primary" />
  </div>
);
