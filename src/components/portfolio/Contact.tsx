import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from "react";
import { Check, Copy } from "lucide-react";
import { HoppingBlink, type BlinkHandle } from "@/components/blink/HoppingBlink";
import { useCopy } from "@/hooks/use-copy";
import { useIndiaTime } from "@/hooks/use-india-time";
import { profile } from "@/data/profile";
import { fitText } from "@/lib/fit-text";
import { scrollToId } from "@/lib/smooth-scroll";
import { Cta } from "./Cta";
import { ThemePicker } from "./ThemePicker";
import { Title } from "./Title";
import "@/styles/contact.css";

const LINKS = [
  { href: profile.socials.github, label: "GitHub" },
  { href: profile.socials.linkedin, label: "LinkedIn" },
  { href: profile.socials.instagram, label: "Instagram" },
  { href: profile.resumeUrl, label: "Resume" },
];

const LETTERS = [...profile.email];
const START = LETTERS.findIndex((c) => /\d/.test(c)) + 1; // the digits make a level spot
const TALL = /[bdfhklt\d@]/;
const AWAKE_FOR = 5000;

/* Same game as the hero, on smaller stones: he hops along the address to
   whichever letter the pointer is over. At night he has to be woken up first. */
const Mail = ({ asleep }: { asleep: boolean }) => {
  const text = useRef<HTMLAnchorElement>(null);
  const blink = useRef<BlinkHandle>(null);
  const standing = useRef(START);
  const next = useRef<number | null>(null);
  const [stirred, setStirred] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();
  useEffect(() => () => clearTimeout(timer.current), []);

  const spotOn = useCallback((i: number) => {
    const letter = text.current?.children[i] as HTMLElement | undefined;
    if (!letter || !text.current) return null;
    const em = parseFloat(getComputedStyle(letter).fontSize);
    return {
      x: letter.offsetLeft + letter.offsetWidth / 2,
      y: letter.offsetTop + em * (TALL.test(LETTERS[i]) ? 0.12 : 0.27),
    };
  }, []);

  useLayoutEffect(() => {
    const settle = () => {
      if (text.current) fitText(text.current);
      const spot = spotOn(standing.current);
      if (spot) blink.current?.place(spot);
    };
    settle();
    const ro = new ResizeObserver(settle);
    if (text.current) ro.observe(text.current);
    document.fonts?.ready.then(settle);
    return () => ro.disconnect();
  }, [spotOn]);

  const follow = async (e: PointerEvent) => {
    if (e.pointerType !== "mouse" && e.type !== "pointerdown") return;
    setStirred(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setStirred(false), AWAKE_FOR);

    const letters = [...(text.current?.children ?? [])];
    const under = letters.findIndex((el) => e.clientX < el.getBoundingClientRect().right);
    const target = under === -1 ? letters.length - 1 : under;
    const waiting = next.current !== null;
    next.current = target;
    if (waiting) return;
    while (next.current !== null && Math.abs(next.current - standing.current) > 1) {
      const to: number = next.current;
      const spot = spotOn(to);
      if (!spot) break;
      await blink.current?.hop(spot, {
        onLand: () => letters[to]?.animate([{ transform: "scaleY(1)" }, { transform: "scaleY(0.8)", offset: 0.25 }, { transform: "scaleY(1)" }], { duration: 320, easing: "ease-out" }),
      });
      standing.current = to;
    }
    next.current = null;
  };

  return (
    <div className="mail" onPointerMove={follow} onPointerDown={follow}>
      <a ref={text} className="mail__text display" data-enter="letters" href={`mailto:${profile.email}`} aria-label={`Email ${profile.email}`}>
        {LETTERS.map((char, i) => <span key={i} style={{ "--i": i } as CSSProperties} aria-hidden>{char}</span>)}
      </a>
      <HoppingBlink ref={blink} rest={asleep && !stirred ? "sleep" : "idle"} />
    </div>
  );
};

const Contact = () => {
  const time = useIndiaTime();
  const { copied, copy } = useCopy();
  const hour = time === null ? 12 : Number(time.slice(0, 2));
  const dark = hour < 6 || hour >= 19;
  const asleep = hour < 8;

  const copyEmail = async () => {
    if (!(await copy(profile.email))) window.location.href = `mailto:${profile.email}`;
  };
  const toTop = (e: MouseEvent) => { e.preventDefault(); scrollToId("home"); };

  return (
    <>
      <section id="contact" className="contact" data-world={dark ? "deep" : "clay"}>
        <div className="wrap">
          <Title>Let’s build it.</Title>
          <p className="lead" data-enter="rise">
            I reply within a day.{" "}
            {time === null
              ? "Roorkee, India (UTC+5:30)."
              : asleep
                ? `It’s ${time} in Roorkee, so I’m probably asleep, like him.`
                : `It’s ${time} in Roorkee, so I’m probably at my desk.`}
          </p>
          <div className="contact__actions" data-enter="rise">
            <Cta label="Book a call" href={profile.callUrl} />
            <button className="btn btn--quiet" onClick={copyEmail} aria-live="polite">
              {copied ? "Copied" : "Copy email"}
              {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />}
            </button>
          </div>
          <Mail asleep={asleep} />
        </div>
      </section>

      <footer className="foot" data-world="ink">
        <div className="wrap">
          <nav aria-label="Elsewhere">
            {LINKS.map(({ href, label }) => (
              <a key={label} className="link" href={href} target="_blank" rel="noreferrer">
                {label}<span className="sr-only"> (opens in a new tab)</span>
              </a>
            ))}
          </nav>
          <ThemePicker />
          <p>Mini me is a 3D model, made with code like everything else here.</p>
          <div className="foot__more">
            <a className="link" href="#home" onClick={toTop}>Back to top</a>
            {/* A real navigation: the address without a #section starts the intro. */}
            <a className="link" href="/">Replay the intro</a>
          </div>
        </div>
      </footer>
    </>
  );
};

export default Contact;
