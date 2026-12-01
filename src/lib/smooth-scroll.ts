import Lenis from "lenis";

/* Single Lenis instance for the page. Inertia scrolling is the biggest
   "feel" upgrade on desktop; touch devices keep native scrolling, which
   is already smooth and what people expect there. */
let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
  if (lenis || typeof window === "undefined") return () => {};
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => {};

  lenis = new Lenis({
    duration: 1.15,
    easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    smoothWheel: true,
    /* Chat log, menus etc. keep their own wheel scrolling */
    allowNestedScroll: true,
  });

  let raf = 0;
  const loop = (time: number) => {
    lenis?.raf(time);
    raf = requestAnimationFrame(loop);
  };
  raf = requestAnimationFrame(loop);

  return () => {
    cancelAnimationFrame(raf);
    lenis?.destroy();
    lenis = null;
  };
};

/* Body overflow locks (mobile menu, welcome gate) don't stop Lenis —
   it has to be told. */
export const setScrollLocked = (locked: boolean) => {
  if (!lenis) return;
  if (locked) lenis.stop();
  else lenis.start();
};

const navOffset = () => (document.querySelector("header")?.offsetHeight ?? 64) + 12;

/* `immediate` jumps without animating — used under the welcome screen's
   exit curtain so the page is already in place when it's revealed. */
export const scrollToId = (id: string, opts: { immediate?: boolean } = {}) => {
  const el = document.getElementById(id);
  if (!el) return;
  if (lenis) {
    /* section[id] already carries scroll-margin-top for the nav, and
       Lenis honours it — adding our own offset doubled the gap. */
    lenis.scrollTo(id === "home" ? 0 : el, opts.immediate ? { immediate: true, force: true } : { duration: 1.4 });
    return;
  }
  window.scrollTo({
    top: id === "home" ? 0 : el.getBoundingClientRect().top + window.scrollY - navOffset(),
    behavior: opts.immediate ? "auto" : "smooth",
  });
};

export const scrollToTop = () => {
  if (lenis) lenis.scrollTo(0, { duration: 1.6 });
  else window.scrollTo({ top: 0, behavior: "smooth" });
};
