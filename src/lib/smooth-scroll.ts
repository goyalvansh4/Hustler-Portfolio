import type Lenis from "lenis";
import { prefersReducedMotion } from "./motion";

/* Inertia scrolling for mouse users only. Phones already scroll better than any
   script can, so they never download it. */
let lenis: Lenis | null = null;

export const startSmoothScroll = () => {
  if (prefersReducedMotion() || !window.matchMedia("(hover: hover) and (pointer: fine)").matches) return () => {};
  let stopped = false;

  import("lenis").then(({ default: LenisClass }) => {
    if (stopped) return;
    lenis = new LenisClass({ lerp: 0.12, allowNestedScroll: true, autoRaf: true });
  });

  return () => {
    stopped = true;
    lenis?.destroy();
    lenis = null;
  };
};

/** Lenis ignores `overflow: hidden`, so overlays have to tell it. */
export const setScrollLocked = (locked: boolean) => (locked ? lenis?.stop() : lenis?.start());

export const scrollToId = (id: string, { immediate = false } = {}) => {
  const el = document.getElementById(id);
  if (!el) return;
  const target = id === "home" ? 0 : el;
  if (lenis) return lenis.scrollTo(target, { immediate, force: immediate, offset: 0 });
  const behavior = immediate || prefersReducedMotion() ? "instant" : "smooth";
  if (target === 0) window.scrollTo({ top: 0, behavior });
  else el.scrollIntoView({ behavior, block: "start" });
};

/** Pins `el` to its place on screen for `ms`, while the layout above it moves. */
export const holdInPlace = (el: Element, ms: number) => {
  const top = el.getBoundingClientRect().top;
  const until = performance.now() + ms;
  const hold = () => {
    const drift = el.getBoundingClientRect().top - top;
    if (Math.abs(drift) >= 1) {
      const y = window.scrollY + drift;
      if (lenis) lenis.scrollTo(y, { immediate: true, force: true });
      else window.scrollTo({ top: y, behavior: "instant" });
    }
    if (performance.now() < until) requestAnimationFrame(hold);
  };
  requestAnimationFrame(hold);
};
