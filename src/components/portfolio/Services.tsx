import { services, processSteps } from "@/data/profile";
import { SectionHeader } from "./SectionHeader";

export const Services = () => (
  <section id="services" className="section">
    <div className="shell grid gap-12 lg:grid-cols-12 lg:gap-10">
      <div className="lg:col-span-5">
        <SectionHeader title="Freelance" lead="I take on a few projects alongside my job. This is what I'm good for." />
        <ol className="mt-10 space-y-2.5 text-base">
          {processSteps.map((step, i) => (
            <li key={step} className="flex gap-4">
              <span className="w-4 font-semibold tabular-nums text-primary">{i + 1}</span>
              {step}
            </li>
          ))}
        </ol>
      </div>
      <dl className="grid content-start gap-x-10 gap-y-10 sm:grid-cols-2 lg:col-span-7 lg:pt-2">
        {services.map((s) => (
          <div key={s.id}>
            <dt className="t-2 font-bold leading-tight tracking-[-0.02em]">{s.title}</dt>
            <dd className="mt-2.5 text-base leading-relaxed text-muted-foreground">{s.body}</dd>
          </div>
        ))}
      </dl>
    </div>
  </section>
);
