import { useState } from "react";
import { motion } from "framer-motion";
import { profile, chapters } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import {
  Github, Linkedin, Instagram, Mail, Phone, MapPin,
  ArrowUpRight, Copy, Check, ArrowUp, Clock,
} from "lucide-react";
import { LocalTime } from "./LocalTime";

const scrollTo = (id: string) => {
  const el = document.getElementById(id);
  if (!el) return;
  const navH = document.querySelector("header")?.offsetHeight ?? 64;
  window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - navH - 12, behavior: "smooth" });
};

export const Contact = () => {
  const [copied, setCopied] = useState(false);

  /* Copy-email is the small courtesy that makes a contact section feel
     considered — most people want the address, not a mail client. */
  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(profile.email);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      /* clipboard blocked — the mailto link below still works */
    }
  };

  return (
    <section id="contact" className="section pb-0">
      <div className="shell">
        <SectionHeader
          no="06"
          kicker="Contact"
          title="Let's build something"
          lead="Open to full-time roles and select freelance. If you're hiring for full-stack product engineering, the inbox is open."
        />

        <motion.div
          initial={{ opacity: 0, y: 28 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
          className="mt-14 panel panel-lit relative overflow-hidden rounded-2xl"
        >
          <div className="absolute -top-40 -right-32 h-80 w-80 rounded-full bg-primary/[0.09] blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-secondary/[0.07] blur-[120px] pointer-events-none" />

          <div className="relative grid lg:grid-cols-5">
            {/* Left: the ask + details */}
            <div className="lg:col-span-3 p-7 sm:p-10 lg:p-12">
              <span className="pill-live">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="absolute inset-0 rounded-full bg-primary animate-ping opacity-70" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-primary" />
                </span>
                Available
              </span>

              <h3 className="mt-6 t-3 font-extrabold leading-[1.12]">
                Have something in mind?{" "}
                <span className="text-gradient">Let's talk.</span>
              </h3>

              <p className="mt-4 text-[14.5px] text-muted-foreground leading-relaxed max-w-[42ch]">
                I reply to everything — usually within a day. Tell me what you're building and
                where you're stuck.
              </p>

              {/* Primary + secondary. Copy is a tertiary icon action. */}
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <a href={`mailto:${profile.email}`} className="btn btn-primary btn-lg">
                  Send an email
                  <ArrowUpRight size={15} className="arrow" />
                </a>
                <button onClick={copyEmail} className="btn btn-secondary btn-lg" aria-live="polite">
                  {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy address"}
                </button>
              </div>

              <dl className="mt-10 pt-8 border-t border-border/60 grid sm:grid-cols-2 gap-x-6 gap-y-5">
                {[
                  { Icon: Mail,   label: "Email",    value: profile.email, href: `mailto:${profile.email}` },
                  { Icon: Phone,  label: "Phone",    value: profile.phone, href: `tel:${profile.phone.replace(/\s/g, "")}` },
                  { Icon: MapPin, label: "Location", value: profile.location },
                ].map(({ Icon, label, value, href }) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground/50">
                      <Icon size={11} className="text-primary/60" />
                      {label}
                    </dt>
                    {href ? (
                      <dd className="mt-1.5">
                        <a
                          href={href}
                          className="text-[13.5px] text-foreground/85 hover:text-primary transition-colors break-all"
                        >
                          {value}
                        </a>
                      </dd>
                    ) : (
                      <dd className="mt-1.5 text-[13.5px] text-foreground/85">{value}</dd>
                    )}
                  </div>
                ))}

                {/* Live clock rather than a static offset — tells you
                    whether now is a sane time to call. */}
                <div>
                  <dt className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground/50">
                    <Clock size={11} className="text-primary/60" />
                    My local time
                  </dt>
                  <dd className="mt-1.5 font-mono text-[13px]">
                    <LocalTime />
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: socials + résumé. Separated by a real divider so it
                reads as a distinct panel, not leftover space. */}
            <div className="lg:col-span-2 p-7 sm:p-10 lg:p-12 border-t lg:border-t-0 lg:border-l border-border/60 flex flex-col">
              <p className="kicker">Elsewhere</p>

              <div className="mt-6 space-y-2.5">
                {[
                  { href: profile.socials.github,    Icon: Github,    label: "GitHub",    handle: "goyalvansh4" },
                  { href: profile.socials.linkedin,  Icon: Linkedin,  label: "LinkedIn",  handle: "vansh-gupta" },
                  { href: profile.socials.instagram, Icon: Instagram, label: "Instagram", handle: "guptavansh_11" },
                ].map(({ href, Icon, label, handle }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noreferrer"
                    className="group flex items-center gap-3.5 rounded-xl border border-border/70 bg-surface-2/40 p-3.5 transition-all duration-300 hover:border-primary/35 hover:bg-primary/[0.05]"
                  >
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-lg border border-border/70 bg-surface-3/60 text-muted-foreground transition-colors duration-300 group-hover:border-primary/30 group-hover:text-primary">
                      <Icon size={15} />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[13.5px] font-semibold text-foreground/90">{label}</span>
                      <span className="block font-mono text-[11px] text-muted-foreground/60 truncate">
                        {handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-muted-foreground/35 transition-all duration-300 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                ))}
              </div>

              <div className="mt-auto pt-8">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary w-full"
                >
                  Download résumé
                  <ArrowUpRight size={14} className="arrow" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ---------- Footer: closes the journey ---------- */}
      <footer className="mt-20 border-t border-border/60">
        <div className="shell py-12">
          <div className="flex flex-col gap-10 md:flex-row md:justify-between">
            <div className="max-w-xs">
              <p className="font-mono text-sm font-semibold">
                <span className="text-gradient">vansh</span>
                <span className="text-muted-foreground/50">.dev</span>
              </p>
              <p className="mt-3 text-[13px] text-muted-foreground leading-relaxed">
                Full stack engineer in Roorkee, India. Building multi-tenant commerce platforms
                and the tools that run them.
              </p>
            </div>

            {/* Sitemap doubles as a recap of the six chapters */}
            <nav className="flex flex-col gap-3" aria-label="Footer">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.16em] text-muted-foreground/50">
                The journey
              </p>
              <div className="grid grid-cols-2 gap-x-8 gap-y-2">
                {chapters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => scrollTo(c.id)}
                    className="group flex items-center gap-2 text-left text-[13px] text-muted-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-mono text-[10px] text-muted-foreground/35 tnum group-hover:text-primary/60 transition-colors">
                      {c.no}
                    </span>
                    {c.kicker}
                  </button>
                ))}
              </div>
            </nav>
          </div>

          <div className="mt-12 pt-7 border-t border-border/50 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[11px] text-muted-foreground/50">
              © {new Date().getFullYear()} Vansh Gupta
            </p>
            <button
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="group inline-flex items-center gap-2 self-start font-mono text-[11px] uppercase tracking-[0.16em] text-muted-foreground/50 hover:text-primary transition-colors"
            >
              Back to top
              <ArrowUp size={12} className="transition-transform duration-300 group-hover:-translate-y-0.5" />
            </button>
          </div>
        </div>
      </footer>
    </section>
  );
};
