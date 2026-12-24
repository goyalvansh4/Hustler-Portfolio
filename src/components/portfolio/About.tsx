import { education } from "@/data/profile";
import { TextReveal } from "@/components/ui/text-reveal";
import { SectionHeader } from "./SectionHeader";
import Activity from "./Activity";

const FACTS = [
  { term: "Now", detail: "Full stack engineer at Digital Umbrella" },
  { term: "Community", detail: "Reviewing PRs and helping juniors ship at GoDevelopers" },
  { term: "Learning", detail: "Distributed systems: event ordering, idempotency, retry-safe consumers" },
  ...education.map((e) => ({ term: "Studied", detail: `${e.degree}, ${e.school} (${e.period.replace(" — ", "–")})` })),
];

export const About = () => (
  <section id="about" className="section">
    <div className="shell">
      <SectionHeader title="About" />

      <TextReveal className="mt-10 max-w-[30ch] text-[clamp(1.6rem,3.6vw,2.9rem)] font-semibold leading-[1.22] tracking-[-0.02em]">
        I started in frontend. When a bug turned out to live in the API, the schema or the queue, I followed it there. Now I work on all of it.
      </TextReveal>

      <dl className="mt-16 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
        {FACTS.map(({ term, detail }) => (
          <div key={term + detail}>
            <dt className="font-semibold text-primary">{term}</dt>
            <dd className="mt-1.5 text-[15px] leading-relaxed text-muted-foreground">{detail}</dd>
          </div>
        ))}
      </dl>

      <Activity />
    </div>
  </section>
);
