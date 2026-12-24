import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Blink } from "@/components/blink/Blink";
import { FALL, prefersReducedMotion, RISE, watchVisibility } from "@/lib/motion";
import { chapters } from "@/data/story";
import { experience, type Role } from "@/data/profile";
import { Title } from "./Title";
import { YearRoll } from "./YearRoll";
import "@/styles/journey.css";

/* The bullets are stored with **bold** marks. */
const rich = (text: string) => text.split("**").map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part));

const Details = ({ role }: { role: Role }) => (
  <details className="fold" data-enter="rise">
    <summary>What I built there <span className="sign" aria-hidden /></summary>
    <ul>{role.points.map((point) => <li key={point}>{rich(point)}</li>)}</ul>
    <p>{role.stack.join(", ")}</p>
  </details>
);

const READING_LINE = 0.62; // from the top of the screen

/* Whichever chapter crosses the reading line decides the year on the stage, how
   full Blink is and the colour of the whole section. */
const Experience = () => {
  const [step, setStep] = useState(0);
  const [live, setLive] = useState(false);
  const section = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const jumper = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!section.current || !list.current) return;
    const items = [...list.current.children];
    setLive(true);
    /* The observers only say that something moved. Where we are is read from the
       page, so a long jump can't leave the wrong year behind. */
    const read = () => setStep(Math.max(0, items.filter((el) => el.getBoundingClientRect().top <= innerHeight * READING_LINE).length - 1));
    const io = new IntersectionObserver(read, { rootMargin: `-${READING_LINE * 100}% 0px -${100 - READING_LINE * 100}% 0px` });
    items.forEach((el) => io.observe(el));
    const unwatch = watchVisibility(section.current, read);
    return () => { io.disconnect(); unwatch(); };
  }, []);

  /* A small jump for every year survived. */
  useEffect(() => {
    if (step === 0 || prefersReducedMotion()) return;
    jumper.current?.animate(
      [
        { transform: "none", easing: RISE },
        { transform: "translateY(-16%)", offset: 0.45, easing: FALL },
        { transform: "none", offset: 0.85 },
        { transform: "scale(1.05, 0.95)", offset: 0.92 },
        { transform: "none" },
      ],
      { duration: 480 },
    );
  }, [step]);

  const { stage, world } = chapters[step];

  return (
    <section ref={section} id="experience" className="journey" data-world={world} data-live={live || undefined}>
      <div className="wrap journey__grid">
        <header className="journey__head">
          <Title>Nobody starts full stack.</Title>
          <p className="lead" data-enter="rise">
            Scroll, and watch a smaller me grow up alongside the work. The hoodie gets more colour every year.
          </p>
        </header>

        <div className="journey__stage" style={{ "--step": step } as CSSProperties} aria-hidden>
          <div className="journey__blink" ref={jumper}>
            <div className="journey__size"><Blink stage={stage} mood={step === chapters.length - 1 ? "happy" : "idle"} /></div>
          </div>
          <YearRoll step={step} />
        </div>

        <ol ref={list} className="journey__list">
          {chapters.map((chapter, i) => {
            const role = experience.find((r) => r.company === chapter.company);
            return (
              <li key={chapter.year} className="chapter" data-on={i === step || undefined}>
                <h3 className="chapter__title display" data-enter="rise"><span className="sr-only">{chapter.year}: </span>{chapter.title}</h3>
                <p className="lead" data-enter="rise">{chapter.body}</p>
                {role && <p className="chapter__when" data-enter="rise">{role.role}, {role.period.replace(" — ", " to ")}</p>}
                {role && <Details role={role} />}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
};

export default Experience;
