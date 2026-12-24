import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type MouseEvent } from "react";
import clsx from "clsx";
import { profile, sections } from "@/data/profile";
import { scrollToId, setScrollLocked } from "@/lib/smooth-scroll";
import { useBackToClose } from "@/hooks/use-back-to-close";
import { useVisitor } from "@/lib/visitor";
import { CTAS } from "@/data/cta";
import { Cta } from "./Cta";
import { ThemeButton, ThemePicker } from "./ThemePicker";
import "@/styles/nav.css";

/** The section crossing the middle of the screen. */
const useActiveSection = () => {
  const [active, setActive] = useState("home");
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: "-45% 0px -54% 0px" },
    );
    /* Lazy sections can be swapped in later, so look again whenever <main> changes. */
    const main = document.querySelector("main");
    const watch = () => ["home", ...sections.map((s) => s.id)].forEach((id) => { const el = document.getElementById(id); if (el) io.observe(el); });
    const mo = new MutationObserver(watch);
    watch();
    if (main) mo.observe(main, { childList: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, []);
  return active;
};

export const Navbar = () => {
  const active = useActiveSection();
  const cta = CTAS[useVisitor()?.role ?? "explorer"].primary;
  const [open, setOpen] = useState(false);
  const list = useRef<HTMLUListElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const [marker, setMarker] = useState<{ x: number; w: number } | null>(null);
  useBackToClose(open, () => setOpen(false));

  /* The marker slides between links, so it needs their measured positions. */
  useLayoutEffect(() => {
    const measure = () => {
      const link = list.current?.querySelector<HTMLElement>(`[href="#${active}"]`);
      setMarker(link ? { x: link.offsetLeft, w: link.offsetWidth } : null);
    };
    measure();
    document.fonts?.ready.then(measure);
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [active]);

  useEffect(() => {
    if (!open) return;
    setScrollLocked(true);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); trigger.current?.focus(); } };
    const wide = window.matchMedia("(min-width: 1080px)");
    const onWide = () => wide.matches && setOpen(false);
    window.addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      setScrollLocked(false);
      window.removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const go = (id: string) => (e: MouseEvent) => {
    e.preventDefault();
    setOpen(false);
    /* Next frame: the scroll lock has to be off before anything can move. */
    requestAnimationFrame(() => requestAnimationFrame(() => scrollToId(id)));
  };

  return (
    <>
      <header className="nav">
        <nav className="nav__bar" aria-label="Main">
          <a href="#home" className="nav__name display" onClick={go("home")}>Vansh Gupta</a>
          <ul ref={list} className="nav__links">
            {marker && <li aria-hidden className="nav__marker" style={{ transform: `translateX(${marker.x}px)`, width: marker.w }} />}
            {sections.map((s) => (
              <li key={s.id}>
                <a href={`#${s.id}`} aria-current={active === s.id ? "true" : undefined} onClick={go(s.id)}>{s.label}</a>
              </li>
            ))}
          </ul>
          <ThemeButton />
          <Cta {...cta} small className="nav__cta" />
          <button ref={trigger} className="nav__trigger" aria-expanded={open} aria-controls="menu" onClick={() => setOpen((v) => !v)}>
            {open ? "Close" : "Menu"}
          </button>
        </nav>
      </header>

      <div id="menu" className={clsx("menu", open && "is-open")} data-world="ink" aria-hidden={!open}>
        <ul className="menu__steps">
          {sections.map((s, i) => (
            <li key={s.id} style={{ "--i": i } as CSSProperties}>
              <a href={`#${s.id}`} className="stair" tabIndex={open ? 0 : -1} onClick={go(s.id)}>
                <span className="stair__label display">{s.label}</span>
              </a>
            </li>
          ))}
        </ul>
        <div className="menu__foot">
          <ThemePicker tabIndex={open ? 0 : -1} />
          <a className="link" href={profile.resumeUrl} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>Resume</a>
          <a className="link" href={profile.callUrl} target="_blank" rel="noreferrer" tabIndex={open ? 0 : -1}>Book a call</a>
          <a className="link" href={`mailto:${profile.email}`} tabIndex={open ? 0 : -1}>Email</a>
        </div>
      </div>
    </>
  );
};
