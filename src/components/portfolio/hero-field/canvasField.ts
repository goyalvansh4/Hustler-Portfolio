/* Canvas 2D dot-wave — the mobile (and fallback) hero backdrop.
   No library, ~2KB. A grid of dots projected in fake perspective and
   displaced by two sine waves; the far rows fade into the page. */

export type FieldRenderer = {
  resize: () => void;
  frame: (t: number) => void;
  pointer: (x: number, y: number) => void;
  dispose: () => void;
};

export const createCanvasField = (canvas: HTMLCanvasElement): FieldRenderer => {
  const ctx = canvas.getContext("2d")!;
  /* Fewer dots and a capped DPR on small screens — the wave reads the
     same, the GPU does half the work. */
  const small = window.innerWidth < 768;
  const COLS = small ? 34 : 64;
  const ROWS = small ? 18 : 28;
  const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.5 : 2);
  let w = 0;
  let h = 0;
  let px = 0;

  const resize = () => {
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };

  const frame = (t: number) => {
    ctx.clearRect(0, 0, w, h);
    const time = t * 0.00045;
    for (let r = 0; r < ROWS; r++) {
      const depth = r / (ROWS - 1);               // 0 = far, 1 = near
      const scale = 0.35 + depth * 0.65;
      const rowY = h * (0.12 + depth * 0.88);
      for (let c = 0; c < COLS; c++) {
        const u = c / (COLS - 1) - 0.5;
        const wave =
          Math.sin(u * 7 + time * 2 + depth * 3) * 0.6 +
          Math.cos(depth * 9 - time * 1.4 + px * 1.5) * 0.4;
        const x = w / 2 + u * w * (0.7 + depth * 0.9);
        const y = rowY + wave * 22 * scale;
        const a = (0.08 + depth * 0.5) * (0.55 + (wave + 1) * 0.25);
        ctx.fillStyle = `hsla(38, 94%, 62%, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(x, y, 0.6 + scale * 1.1, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  };

  resize();
  return {
    resize,
    frame,
    pointer: (x) => { px = x; },
    dispose: () => ctx.clearRect(0, 0, w, h),
  };
};
