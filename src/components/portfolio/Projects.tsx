import { useState, type CSSProperties } from "react";
import { ArrowUpRight } from "lucide-react";
import { projects, type Project } from "@/data/profile";
import { hostOf } from "@/data/site";
import { holdInPlace } from "@/lib/smooth-scroll";
import { Title } from "./Title";
import "@/styles/work.css";

const SHOTS = import.meta.glob<string>("../../assets/work/*.{avif,webp}", { eager: true, query: "?url", import: "default" });
const shot = (slug: string, view: "wide" | "phone", type: "avif" | "webp") => SHOTS[`../../assets/work/${slug}-${view}.${type}`];

const Shot = ({ slug, view, alt }: { slug: string; view: "wide" | "phone"; alt: string }) => (
  <picture>
    <source srcSet={shot(slug, view, "avif")} type="image/avif" />
    <img src={shot(slug, view, "webp")} alt={alt} loading="lazy" decoding="async" />
  </picture>
);

const Bar = ({ project, index, open, onToggle }: { project: Project; index: number; open: boolean; onToggle: (el: Element) => void }) => {
  const { slug, title, tagline, desc, stack, link, gated } = project;
  /* Pictures are fetched the first time a bar is opened, not before. */
  const [seen, setSeen] = useState(open);
  if (open && !seen) setSeen(true);

  return (
    <li className="bar" data-enter="slide" data-world={open ? "deep" : "stone"} data-open={open || undefined} style={{ "--i": index } as CSSProperties}>
      <h3>
        <button
          id={`${slug}-head`}
          className="bar__head"
          aria-expanded={open}
          aria-controls={`${slug}-panel`}
          onClick={(e) => onToggle(e.currentTarget)}
        >
          <span className="bar__name display">{title}</span>
          <span className="bar__tag">{tagline}</span>
          <span className="sign" aria-hidden />
        </button>
      </h3>
      <div id={`${slug}-panel`} className="bar__panel" role="region" aria-labelledby={`${slug}-head`}>
        <div className="bar__clip">
          <div className="bar__body">
            <div className="bar__copy">
              <p className="lead">{desc}</p>
              <p className="bar__stack">{stack.join(", ")}</p>
              <a className="btn" href={link} target="_blank" rel="noreferrer">
                Open the site
                <ArrowUpRight size={18} aria-hidden />
                <span className="sr-only">: {title}, opens in a new tab</span>
              </a>
              {gated && <p className="bar__gate">You’ll land on its sign-in page.</p>}
            </div>
            <div className="shots">
              <div className="browser">
                <span className="browser__bar">{hostOf(link)}</span>
                <div className="browser__page">{seen && <Shot slug={slug} view="wide" alt={`${title} on a laptop`} />}</div>
              </div>
              <div className="phone">{seen && <Shot slug={slug} view="phone" alt={`${title} on a phone`} />}</div>
            </div>
          </div>
        </div>
      </div>
    </li>
  );
};

const Projects = () => {
  const [open, setOpen] = useState<string | null>(projects[0].slug);

  return (
    <section id="projects" className="work" data-world="paper">
      <div className="wrap">
        <header className="work__head">
          <Title>Eight products. All online.</Title>
          <p className="lead" data-enter="rise">Most of them belong to GoDevelopers, the developer community I helped start.</p>
        </header>
        <ul className="work__list">
          {projects.map((project, i) => (
            <Bar
              key={project.slug}
              project={project}
              index={i}
              open={open === project.slug}
              onToggle={(el) => {
                /* Closing the bar above would pull this one out from under the pointer. */
                holdInPlace(el, 620);
                setOpen((was) => (was === project.slug ? null : project.slug));
              }}
            />
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Projects;
