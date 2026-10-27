/* Cursor spotlight for every .panel on the page.
   One delegated pointer listener + CSS variables, batched per frame —
   no per-card React state, no re-renders. Touch gets it too: a tap or
   drag lights the card under the finger. The glow itself is drawn in
   index.css (.panel background layer). */

export const startSpotlight = () => {
  let lit: HTMLElement | null = null;
  let raf = 0;
  let x = 0;
  let y = 0;
  let target: HTMLElement | null = null;

  const apply = () => {
    raf = 0;
    if (lit && lit !== target) lit.style.setProperty("--spot", "0");
    lit = target;
    if (!lit) return;
    const r = lit.getBoundingClientRect();
    lit.style.setProperty("--mx", `${x - r.left}px`);
    lit.style.setProperty("--my", `${y - r.top}px`);
    lit.style.setProperty("--spot", "1");
  };

  const onMove = (e: PointerEvent) => {
    x = e.clientX;
    y = e.clientY;
    target = (e.target as Element | null)?.closest?.<HTMLElement>(".panel") ?? null;
    if (!raf) raf = requestAnimationFrame(apply);
  };
  /* A finger lifting fires pointerleave — keep the tapped card lit
     until the next scroll instead of flashing it off. */
  const onLeave = (e?: Event) => {
    if (e instanceof PointerEvent && e.pointerType === "touch") return;
    target = null;
    if (!raf) raf = requestAnimationFrame(apply);
  };

  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerdown", onMove, { passive: true });
  document.addEventListener("pointerleave", onLeave);
  window.addEventListener("scroll", onLeave, { passive: true });
  return () => {
    cancelAnimationFrame(raf);
    document.removeEventListener("pointermove", onMove);
    document.removeEventListener("pointerdown", onMove);
    document.removeEventListener("pointerleave", onLeave);
    window.removeEventListener("scroll", onLeave);
  };
};
