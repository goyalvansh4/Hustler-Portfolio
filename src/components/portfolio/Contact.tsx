import { useState } from "react";
import { motion } from "framer-motion";
import { profile, chapters } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";
import { fadeUp, reveal } from "@/lib/motion";
import {
  Github, Linkedin, Instagram, Mail, CalendarClock,
  ArrowUpRight, Copy, Check, ArrowUp, Clock,
} from "lucide-react";
import { LocalTime } from "./LocalTime";
import { scrollToId as scrollTo, scrollToTop } from "@/lib/smooth-scroll";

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
          no="07"
          kicker="Contact"
          title="Let's build something"
        />

        <motion.div
          {...reveal}
          variants={fadeUp}
          className="mt-14 panel panel-lit relative overflow-hidden"
        >
          <div className="absolute -top-40 -right-32 h-80 w-80 rounded-full bg-primary/[0.09] blur-[120px] pointer-events-none" />
          <div className="absolute -bottom-40 -left-32 h-80 w-80 rounded-full bg-secondary/[0.07] blur-[120px] pointer-events-none" />

          <div className="relative grid lg:grid-cols-5">
            {/* Left: the ask + details */}
            <div className="lg:col-span-3 p-7 sm:p-10 lg:p-12">
              {/* The section title already asks; this line just says how. */}
              <p className="t-1 font-semibold leading-snug text-foreground max-w-[30ch]">
                Free 15-minute call, or an email.{" "}
                <span className="text-muted-foreground font-normal">I reply within a day.</span>
              </p>

              {/* One primary: the call. Clients and recruiters both convert
                  faster on "pick a slot" than on a blank email. Email stays
                  as the async alternative; copy is the quiet third tier. */}
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href={profile.callUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-primary btn-lg"
                >
                  <CalendarClock size={16} />
                  Book a 15-min call
                  <ArrowUpRight size={15} className="arrow" />
                </a>
                <a
                  href={`mailto:${profile.email}?subject=${encodeURIComponent("Project enquiry")}`}
                  className="btn btn-secondary btn-lg"
                >
                  <Mail size={15} />
                  Email me
                </a>
                <button onClick={copyEmail} className="btn btn-ghost btn-lg" aria-live="polite">
                  {copied ? <Check size={14} className="text-primary" /> : <Copy size={14} />}
                  {copied ? "Copied" : "Copy address"}
                </button>
              </div>

              <dl className="mt-10 pt-8 border-t border-border/60 grid sm:grid-cols-2 gap-x-6 gap-y-5">
                {[
                  { Icon: Mail,   label: "Email",    value: profile.email, href: `mailto:${profile.email}` },
                ].map(({ Icon, label, value, href }) => (
                  <div key={label}>
                    <dt className="flex items-center gap-2 label text-muted-faint">
                      <Icon size={11} className="text-primary/90" />
                      {label}
                    </dt>
                    {href ? (
                      <dd className="mt-1.5">
                        <a
                          href={href}
                          {...(href.startsWith("http") ? { target: "_blank", rel: "noreferrer" } : {})}
                          className="inline-block py-3.5 -my-3.5 text-[14px] text-foreground/90 hover:text-primary transition-colors break-all"
                        >
                          {value}
                        </a>
                      </dd>
                    ) : (
                      <dd className="mt-1.5 text-[14px] text-foreground/90">{value}</dd>
                    )}
                  </div>
                ))}

                {/* Live clock rather than a static offset — tells you
                    whether now is a sane time to call. */}
                <div>
                  <dt className="flex items-center gap-2 label text-muted-faint">
                    <Clock size={11} className="text-primary/90" />
                    Roorkee, India
                  </dt>
                  <dd className="mt-1.5 text-[14px]">
                    <LocalTime />
                  </dd>
                </div>
              </dl>
            </div>

            {/* Right: socials + resume. Separated by a real divider so it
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
                      <span className="block font-mono text-[11px] text-muted-faint truncate">
                        {handle}
                      </span>
                    </span>
                    <ArrowUpRight
                      size={14}
                      className="shrink-0 text-muted-faint transition-all duration-300 group-hover:text-primary group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                    />
                  </a>
                ))}
              </div>

              <div className="mt-auto pt-8">
                <a
                  href={profile.resumeUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="btn btn-secondary btn-lg w-full"
                >
                  Download resume
                  <ArrowUpRight size={14} className="arrow" />
                </a>
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      {/* ---------- Footer: closes the journey ---------- */}
      <footer className="mt-20 border-t border-border/60">
        {/* Extra bottom room on mobile so the floating assistant button
            never sits on top of the last line. */}
        <div className="shell pt-12 pb-28 sm:pb-12">
          <div className="flex flex-col gap-10 md:flex-row md:justify-between">
            <div className="max-w-xs">
              <p className="font-mono text-sm font-semibold">
                <span className="text-gradient">vansh</span>
                <span className="text-muted-faint">.dev</span>
              </p>
            </div>

            {/* Sitemap doubles as a recap of the chapters */}
            <nav className="flex flex-col gap-3" aria-label="Footer">
              <p className="label text-muted-faint">
                The journey
              </p>
              <div className="grid grid-cols-2 gap-x-8 sm:gap-y-2">
                {chapters.map((c) => (
                  <button
                    key={c.id}
                    onClick={() => scrollTo(c.id)}
                    className="group flex min-h-[44px] sm:min-h-0 items-center gap-2 text-left text-[13.5px] text-muted-foreground hover:text-primary transition-colors"
                  >
                    <span className="font-mono text-[11px] text-muted-faint tnum group-hover:text-primary/90 transition-colors">
                      {c.no}
                    </span>
                    {c.kicker}
                  </button>
                ))}
              </div>
            </nav>
          </div>

          <div className="mt-12 pt-7 border-t border-border/50 flex flex-col-reverse gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[12px] text-muted-faint">
              © {new Date().getFullYear()} Vansh Gupta
            </p>
            <button
              onClick={scrollToTop}
              className="group inline-flex min-h-[44px] sm:min-h-0 items-center gap-2 self-start label text-muted-faint hover:text-primary transition-colors"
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
