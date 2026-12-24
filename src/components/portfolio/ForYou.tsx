import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";
import { Check, Copy } from "lucide-react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { Blink, type Stage } from "@/components/blink/Blink";
import { useCopy } from "@/hooks/use-copy";
import { briefCallUrl, briefMailto, QUESTIONS, sentences, type Answers } from "@/lib/brief";
import { prefersReducedMotion } from "@/lib/motion";
import { useVisitor, type StudentYear, type VisitorRole } from "@/lib/visitor";
import { education, experience, processSteps, profile } from "@/data/profile";
import { studentGuide, type World } from "@/data/story";
import { Cta } from "./Cta";
import { Title } from "./Title";
import "@/styles/for-you.css";

/* ---------- Students ---------- */

const YEARS: { year: StudentYear; label: string }[] = [
  { year: 1, label: "1st year" },
  { year: 2, label: "2nd year" },
  { year: 3, label: "3rd year" },
  { year: 4, label: "4th year" },
];

const Students = ({ year, onYear }: { year: StudentYear; onYear: (year: StudentYear) => void }) => {
  const steps = useRef<HTMLDivElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const guide = studentGuide[year];

  const spotOn = useCallback((y: number) => {
    const step = steps.current?.children[y - 1] as HTMLElement | undefined;
    return step ? { x: step.offsetWidth - step.offsetHeight * 0.8, y: step.offsetTop + 2 } : null;
  }, []);

  const current = useRef(year);
  useLayoutEffect(() => {
    const settle = () => { const spot = spotOn(current.current); if (spot) blink.current?.place(spot); };
    settle();
    window.addEventListener("resize", settle);
    return () => window.removeEventListener("resize", settle);
  }, [spotOn]);

  const pick = (next: StudentYear) => {
    current.current = next;
    onYear(next);
    const spot = spotOn(next);
    if (spot) blink.current?.hop(spot);
  };

  return (
    <>
      <fieldset className="years">
        <legend className="sr-only">Which year are you in?</legend>
        <div ref={steps} className="years__steps">
          {YEARS.map(({ year: y, label }, i) => (
            <label key={y} className="stair" data-enter="slide" style={{ "--i": i } as CSSProperties}>
              <input type="radio" name="year" checked={year === y} onChange={() => pick(y)} />
              <span className="stair__label display">{label}</span>
            </label>
          ))}
        </div>
        <HoppingBlink ref={blink} stage={year} />
      </fieldset>
      <div key={year} className="advice" aria-live="polite">
        <h3 className="display">{guide.title}</h3>
        <p className="lead">{guide.body}</p>
        <div className="panel__actions"><Cta label={guide.cta} href={guide.href} /></div>
        <p className="panel__note">{guide.note}</p>
      </div>
    </>
  );
};

/* ---------- Clients ---------- */

const READ = 260; // the tap is seen before the question folds

/* One question at a time. Each answer folds away and opens the next one, and is
   written into the letter; tap an answered question to change it. */
const Clients = () => {
  const [answers, setAnswers] = useState<Answers>([undefined, undefined, undefined]);
  const [open, setOpen] = useState<number | null>(0);
  const heads = useRef<HTMLOListElement>(null);
  const letter = useRef<HTMLDivElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);
  const lines = sentences(answers);
  const done = lines.filter(Boolean).length;

  const pick = (q: number, o: number, byKeyboard: boolean) => {
    const next = answers.map((a, i) => (i === q ? o : a));
    setAnswers(next);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      const following = next.findIndex((a) => a === undefined);
      setOpen(following < 0 ? null : following);
      /* The button that had the focus has just folded away. */
      if (byKeyboard) heads.current?.querySelectorAll<HTMLElement>(".ask-row__head")[following < 0 ? q : following]?.focus({ preventScroll: true });
      if (following >= 0 || !letter.current) return;
      const { top, bottom } = letter.current.getBoundingClientRect();
      if (top < 0 || bottom > innerHeight) letter.current.scrollIntoView({ block: "center", behavior: prefersReducedMotion() ? "instant" : "smooth" });
    }, READ);
  };

  return (
    <>
      <div>
        <h3 className="display asks__title" data-enter="rise">{done === 3 ? "That’s all I need." : "Tell me in three taps."}</h3>
        <ol ref={heads} className="asks">
          {QUESTIONS.map((question, q) => {
            const answer = answers[q];
            return (
              <li key={question.id} className="ask-row" data-enter="slide" data-open={open === q || undefined} data-answered={answer !== undefined || undefined}>
                <h4>
                  <button id={`${question.id}-head`} className="ask-row__head" aria-expanded={open === q} aria-controls={`${question.id}-options`} onClick={() => setOpen(open === q ? null : q)}>
                    <span className="ask-row__mark" aria-hidden>{answer === undefined ? q + 1 : <Check size={16} strokeWidth={3.5} />}</span>
                    <span>{question.ask}</span>
                    {answer !== undefined && <span key={answer} className="ask-row__answer">{question.options[answer].label}</span>}
                  </button>
                </h4>
                <div id={`${question.id}-options`} className="ask-row__fold" role="group" aria-labelledby={`${question.id}-head`}>
                  <div>
                    <div className="ask-row__options">
                      {question.options.map((option, o) => (
                        <button key={option.label} className="chip" style={{ "--i": o } as CSSProperties} aria-pressed={answer === o} onClick={(e) => pick(q, o, e.detail === 0)}>
                          {option.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>

      <div ref={letter} className="letter" data-enter="letter" data-world="paper">
        <div className="letter__blink"><Blink stage={(done === 3 ? 5 : done + 1) as Stage} mood={done === 3 ? "happy" : "idle"} /></div>
        <p className="letter__text" aria-live="polite">
          <span>Hi Vansh,</span>
          {lines.map((line, i) => (line ? <span key={line} className="letter__line">{line}</span> : <span key={i} className="letter__blank" style={{ "--i": i } as CSSProperties} />))}
        </p>
        <div className="panel__actions">
          <a className="btn" href={briefMailto(profile.email, answers)}>Send it</a>
          <a className="btn btn--quiet" href={briefCallUrl(profile.callUrl, answers)} target="_blank" rel="noreferrer">
            Book a call<span className="sr-only"> (opens in a new tab)</span>
          </a>
        </div>
        <p className="panel__note">I reply within a day.</p>
      </div>

      <ol className="process">
        {processSteps.map((step, i) => (
          <li key={step} data-enter="slide" style={{ "--i": i } as CSSProperties}><span aria-hidden>{i + 1}</span>{step}</li>
        ))}
      </ol>
    </>
  );
};

/* ---------- Recruiters ---------- */

const [now, before] = experience;
const FACTS: [string, string][] = [
  ["Role", profile.role],
  ["Now", `${now.company}, since April 2025`],
  ["Before", `${before.company}, ${before.period.replace(" — ", " to ")}`],
  ["Works with", now.stack.join(", ")],
  ["Learning", "Distributed systems: event ordering, idempotency, safe retries"],
  ["Based in", "Roorkee, India (UTC+5:30)"],
  ["Open to", "Full-time roles and select freelance"],
  ["Degree", `${education[0].degree}, 2024`],
];
const SUMMARY = [
  profile.name,
  ...FACTS.map(([label, value]) => `${label}: ${value}`),
  `Email: ${profile.email}`,
  `Resume: ${profile.resumeUrl}`,
  `LinkedIn: ${profile.socials.linkedin}`,
].join("\n");

const Recruiters = () => {
  const { copied, copy } = useCopy();
  return (
    <>
      <div data-enter="rise">
        <h3 className="display">The <span className="whitespace-nowrap">30-second</span> version.</h3>
        <p className="lead">Everything you’d write in the first line of your notes. Copy it if that helps.</p>
        <div className="panel__actions">
          <Cta label="Resume" href={profile.resumeUrl} />
          <Cta label="Book a call" href={profile.callUrl} quiet />
          <button className="btn btn--quiet" onClick={() => copy(SUMMARY)} aria-live="polite">
            {copied ? "Copied" : "Copy summary"}
            {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
          </button>
        </div>
      </div>
      <dl className="facts">
        {FACTS.map(([label, value]) => <div key={label} data-enter="rise"><dt>{label}</dt><dd>{value}</dd></div>)}
      </dl>
    </>
  );
};

/* ---------- The section ---------- */

type Tab = "student" | "client" | "recruiter";
const TABS: { id: Tab; label: string; world: World }[] = [
  { id: "student", label: "Student", world: "tint" },
  { id: "client", label: "Client", world: "stone" },
  { id: "recruiter", label: "Recruiter", world: "paper" },
];
const tabFor = (role?: VisitorRole): Tab => (role === "student" || role === "recruiter" ? role : "client");

const ForYou = () => {
  const visitor = useVisitor();
  const [picked, setPicked] = useState<Tab | null>(null);
  const [pickedYear, setPickedYear] = useState<StudentYear | null>(null);
  const tab = picked ?? tabFor(visitor?.role);
  const year = pickedYear ?? visitor?.year ?? 1;
  const list = useRef<HTMLDivElement>(null);

  const panels: Record<Tab, ReactNode> = {
    student: <Students year={year} onYear={setPickedYear} />,
    client: <Clients />,
    recruiter: <Recruiters />,
  };

  /* Arrow keys move between tabs, as the pattern expects. */
  const onKeyDown = (e: KeyboardEvent) => {
    const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length;
    setPicked(TABS[next].id);
    (list.current?.children[next] as HTMLElement).focus();
  };

  return (
    <section id="for-you" className="for-you" data-world={TABS.find((t) => t.id === tab)!.world}>
      <div className="wrap">
        <Title>What can I do for you?</Title>
        <div ref={list} className="tabs" data-enter="pop" role="tablist" aria-label="Who are you?" onKeyDown={onKeyDown}>
          {TABS.map(({ id, label }) => (
            <button key={id} id={`tab-${id}`} role="tab" aria-selected={tab === id} aria-controls="for-you-panel" tabIndex={tab === id ? 0 : -1} onClick={() => setPicked(id)}>
              {label}
            </button>
          ))}
        </div>
        <div key={tab} id="for-you-panel" className="panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>{panels[tab]}</div>
      </div>
    </section>
  );
};

export default ForYou;
