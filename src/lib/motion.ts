/* The whole animation toolkit. One-off moves use the Web Animations API, so
   they run off the main thread; anything that chases the pointer uses
   frameLoop, which only ticks while its element is on screen. */

export const EASE_OUT = "cubic-bezier(0.16, 1, 0.3, 1)";
export const EASE_IN_OUT = "cubic-bezier(0.76, 0, 0.24, 1)";

/* Exact quadratics: together they make a true gravity arc. */
export const RISE = "cubic-bezier(0.333, 0.667, 0.667, 1)";
export const FALL = "cubic-bezier(0.333, 0, 0.667, 0.333)";

export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

export const prefersReducedMotion = () =>
  typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** Calls `onChange` with whether `el` is on screen. Returns a cleanup. */
export const watchVisibility = (el: Element, onChange: (visible: boolean) => void, rootMargin = "0px") => {
  const io = new IntersectionObserver(([entry]) => onChange(entry.isIntersecting), { rootMargin });
  io.observe(el);
  return () => io.disconnect();
};

/** Runs `step` every frame while `el` is on screen. `step` may return false to
    sleep until `wake()` is called, so an idle scene costs nothing. */
export const frameLoop = (el: Element, step: (dt: number) => boolean | void) => {
  let raf = 0;
  let last = 0;
  let visible = false;

  const tick = (now: number) => {
    raf = 0;
    const dt = Math.min((now - last) / 1000, 1 / 30);
    last = now;
    if (step(dt) !== false && visible) raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (raf || !visible) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  };
  const unwatch = watchVisibility(el, (v) => { visible = v; wake(); }, "10% 0px");

  return { wake, stop: () => { cancelAnimationFrame(raf); raf = 0; visible = false; unwatch(); } };
};

/** Frame-rate independent easing towards a target. */
export const approach = (from: number, to: number, speed: number, dt: number) =>
  to + (from - to) * Math.exp(-speed * dt);
