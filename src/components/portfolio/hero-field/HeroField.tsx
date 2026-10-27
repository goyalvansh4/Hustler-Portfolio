import { useEffect, useRef } from "react";
import { createCanvasField, type FieldRenderer } from "./canvasField";

/* Picks the cheapest renderer that still looks right:
   - reduced motion       → nothing (static page)
   - phones / touch / low memory → Canvas 2D at ~30fps
   - desktop with WebGL   → canvas first, then swaps to three.js once the
                            browser is idle, so it never blocks first paint
   Either way the loop stops when the hero is off-screen or the tab is
   hidden — a backdrop nobody can see should cost nothing. */

const wantsWebgl = () => {
  const fine = window.matchMedia("(pointer: fine) and (min-width: 1024px)").matches;
  const mem = (navigator as Navigator & { deviceMemory?: number }).deviceMemory ?? 8;
  if (!fine || mem < 4) return false;
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
};

const idle = (cb: () => void) => {
  if (typeof window.requestIdleCallback === "function") window.requestIdleCallback(cb, { timeout: 1500 });
  else setTimeout(cb, 600);
};

export const HeroField = ({ className = "" }: { className?: string }) => {
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let canvas = document.createElement("canvas");
    canvas.className = "absolute inset-0 h-full w-full";
    wrap.appendChild(canvas);
    let field: FieldRenderer = createCanvasField(canvas);
    let webgl = false;
    let disposed = false;

    let raf = 0;
    let last = 0;
    let visible = true;
    const loop = (t: number) => {
      raf = requestAnimationFrame(loop);
      /* Canvas 2D is capped at ~30fps — the wave is slow enough that
         nobody can tell, and it halves the work on phones. */
      if (!webgl && t - last < 32) return;
      last = t;
      field.frame(t);
    };
    const play = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(loop); };
    const pause = () => { cancelAnimationFrame(raf); raf = 0; };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) play();
      else pause();
    });
    io.observe(wrap);
    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);

    const ro = new ResizeObserver(() => field.resize());
    ro.observe(wrap);

    const onPointer = (e: PointerEvent) =>
      field.pointer((e.clientX / window.innerWidth) * 2 - 1, (e.clientY / window.innerHeight) * 2 - 1);
    window.addEventListener("pointermove", onPointer, { passive: true });

    if (wantsWebgl()) {
      idle(() => {
        import("./webglField").then(({ createWebglField }) => {
          if (disposed) return;
          const next = document.createElement("canvas");
          next.className = "absolute inset-0 h-full w-full opacity-0 transition-opacity duration-1000";
          wrap.appendChild(next);
          const glField = createWebglField(next);
          /* Crossfade canvas → WebGL so the upgrade is invisible */
          requestAnimationFrame(() => {
            next.style.opacity = "1";
            const old = canvas;
            const oldField = field;
            field = glField;
            canvas = next;
            webgl = true;
            setTimeout(() => { oldField.dispose(); old.remove(); }, 1000);
          });
        }).catch(() => { /* keep the canvas version */ });
      });
    }

    play();
    return () => {
      disposed = true;
      pause();
      io.disconnect();
      ro.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("pointermove", onPointer);
      field.dispose();
      wrap.replaceChildren();
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      aria-hidden
      className={`pointer-events-none ${className}`}
      style={{
        maskImage: "linear-gradient(to bottom, transparent, black 45%, black 80%, transparent)",
        WebkitMaskImage: "linear-gradient(to bottom, transparent, black 45%, black 80%, transparent)",
      }}
    />
  );
};
