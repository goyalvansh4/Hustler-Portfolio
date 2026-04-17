import { motion } from "framer-motion";
import { profile } from "@/data/profile";
import { SectionHeader } from "./About";
import { Github, Linkedin, Instagram, Mail, Phone, MapPin } from "lucide-react";

export const Contact = () => {
  return (
    <section id="contact" className="py-20 sm:py-28 relative">
      <div className="container">
        <SectionHeader kicker="05 // contact" title="Let's build something" />

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mt-12 glass rounded-3xl p-6 sm:p-10 relative overflow-hidden"
        >
          <div className="absolute -top-32 -right-32 w-72 h-72 rounded-full bg-secondary/20 blur-[100px]" />
          <div className="absolute -bottom-32 -left-32 w-72 h-72 rounded-full bg-primary/20 blur-[100px]" />

          <div className="relative grid md:grid-cols-2 gap-8 items-center">
            <div>
              <h3 className="text-2xl sm:text-3xl font-bold leading-tight">
                Have an idea? Let's <span className="text-gradient">make it real.</span>
              </h3>
              <p className="mt-3 text-muted-foreground">
                Open to full-time roles, freelance gigs and collaborations. Or just say hi 👋
              </p>
              <div className="mt-6 space-y-3 text-sm">
                <a href={`mailto:${profile.email}`} className="flex items-center gap-3 hover:text-primary transition">
                  <Mail size={16} className="text-primary" /> {profile.email}
                </a>
                <a href={`tel:${profile.phone}`} className="flex items-center gap-3 hover:text-primary transition">
                  <Phone size={16} className="text-primary" /> {profile.phone}
                </a>
                <p className="flex items-center gap-3 text-muted-foreground">
                  <MapPin size={16} className="text-primary" /> {profile.location}
                </p>
              </div>
            </div>

            <div className="flex flex-col gap-3">
              <a href={`mailto:${profile.email}`} className="px-6 py-4 rounded-2xl bg-gradient-primary text-primary-foreground font-semibold text-center shadow-glow-primary hover:scale-[1.02] transition-transform">
                Send me an email
              </a>
              <div className="grid grid-cols-3 gap-3">
                <SocialBtn href={profile.socials.github} icon={<Github size={18} />} label="GitHub" />
                <SocialBtn href={profile.socials.linkedin} icon={<Linkedin size={18} />} label="LinkedIn" />
                <SocialBtn href={profile.socials.instagram} icon={<Instagram size={18} />} label="Instagram" />
              </div>
            </div>
          </div>
        </motion.div>

        <footer className="mt-12 pt-8 border-t border-border text-center text-xs sm:text-sm text-muted-foreground font-mono">
          <p>
            Crafted with <span className="text-accent">♥</span> by Vansh Gupta · {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </section>
  );
};

const SocialBtn = ({ href, icon, label }: { href: string; icon: React.ReactNode; label: string }) => (
  <a
    href={href}
    target="_blank"
    rel="noreferrer"
    className="flex flex-col items-center gap-1 py-3 rounded-xl border border-border bg-card/50 hover:border-primary hover:text-primary transition-colors text-xs"
  >
    {icon}
    {label}
  </a>
);
