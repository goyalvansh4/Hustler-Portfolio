import { approach, clamp } from "@/lib/motion";
import type { Mood, Stage } from "./Blink";
import type { Puppet } from "./rig/puppet";
import { createStudio, type View } from "./rig/studio";

/* The living Vansh. One hidden WebGL canvas draws every copy of him that is on
   screen, one after the other, and each copy gets its picture on a small canvas
   of its own. What he does is read from the element: data-mood, data-stage and
   the scene that carries him around. */

const MARGIN = 0.16; // room around the box for raised arms and a wild landing
const WHOLE: View = { x: -MARGIN, y: -MARGIN, size: 1 + 2 * MARGIN };
const HEAD: View = { x: 0.2826, y: 0.0696, size: 0.4348 }; // the same crop as .blink--portrait i
const TALL = 20.4; // the box, in his units
const MOST = 4; // copies alive at the same time; any others stay pictures
const INTEREST = 4000; // ms he keeps looking at a pointer that has stopped

type Actor = {
  puppet: Puppet;
  canvas: HTMLCanvasElement;
  ink: CanvasRenderingContext2D;
  el: HTMLElement | null;
  carrier: HTMLElement | null;
  at: { x: number; y: number };
  falling: number;
  drawn: number;
};

export const createLive = async (onLost: () => void) => {
  const glass = document.createElement("canvas");
  const studio = await createStudio(glass);
  const actors: Actor[] = [];
  const hire = () => {
    const canvas = document.createElement("canvas");
    const actor: Actor = { puppet: studio.hire(), canvas, ink: canvas.getContext("2d")!, el: null, carrier: null, at: { x: 0, y: 0 }, falling: 0, drawn: 0 };
    actors.push(actor);
    return actor;
  };
  /* Most screens show two: one in the scene and one on the chat button. */
  hire();
  hire();
  await studio.warmUp();

  /* ---------- Where the reader's hand is ---------- */
  const hand = { x: 0, y: 0, when: -Infinity };
  const onPointer = (e: PointerEvent) => { hand.x = e.clientX; hand.y = e.clientY; hand.when = performance.now(); };
  const onTouch = ({ touches: [t] }: TouchEvent) => { if (t) { hand.x = t.clientX; hand.y = t.clientY; hand.when = performance.now(); } };
  for (const type of ["pointermove", "pointerdown"] as const) window.addEventListener(type, onPointer, { passive: true });
  window.addEventListener("touchmove", onTouch, { passive: true }); // pointermove stops once the page scrolls

  /* A new palette: he changes clothes with it. */
  const palette = new MutationObserver(studio.shop);
  palette.observe(document.documentElement, { attributeFilter: ["data-theme"] });

  /* ---------- Quality: slow devices get fewer pixels, not fewer frames ---------- */
  let density = 2;
  let slow = 0;
  const watchPace = (ms: number) => {
    slow = clamp(slow + (ms > 24 ? 1 : -0.5), 0, 40);
    if (slow === 40 && density > 1.25) { density -= 0.375; slow = 0; }
  };

  const draw = (actor: Actor, width: number, now: number) => {
    const { puppet, canvas, ink } = actor;
    const portrait = actor.el!.classList.contains("blink--portrait");
    const view = portrait ? HEAD : WHOLE;
    const side = Math.round(width * (portrait ? 1 : view.size) * density);
    if (canvas.width !== side) canvas.width = canvas.height = side;
    const { x, y } = studio.render(puppet, side, view);
    ink.clearRect(0, 0, side, side);
    ink.drawImage(glass, x, y, side, side, 0, 0, side, side);
    actor.drawn = now;
  };

  const move = (actor: Actor, box: DOMRect, now: number, dt: number) => {
    const { puppet, carrier } = actor;
    const el = actor.el!;
    const unit = box.width / TALL;
    const at = { x: box.left / unit, y: -box.top / unit };
    const hopping = Boolean(carrier?.classList.contains("is-hopping"));
    const mood = el.dataset.mood as Mood;
    puppet.do(hopping ? "jump" : mood);
    puppet.heading = hopping || mood === "dash" ? (carrier?.dataset.facing === "left" ? -1 : 1) : 0;
    const down = dt ? clamp((actor.at.y - at.y) / dt / 60, -1, 1) : 0;
    actor.falling = hopping ? approach(actor.falling, down, 18, dt) : 0;
    actor.at = at;

    if (now - hand.when > INTEREST) puppet.gaze = null;
    else {
      const portrait = el.classList.contains("blink--portrait");
      const dx = (hand.x - box.left - box.width / 2) / unit;
      const dy = (hand.y - box.top - box.height * (portrait ? 0.5 : 0.36)) / unit;
      /* A face in a small circle only glances, or you would see nothing but hair. */
      const k = portrait ? 0.45 : 1;
      puppet.gaze = { yaw: k * clamp(Math.atan2(dx, 34), -1.1, 1.1), pitch: k * clamp(Math.atan2(dy, 34), -0.6, 0.6) };
    }
    studio.dress(puppet, Number(el.dataset.stage) as Stage, 1 - Math.exp(-7 * dt));
    puppet.update(dt, at, actor.falling);
  };

  /* ---------- The loop: read the page first, then draw ---------- */
  let raf = 0;
  let last = 0;
  const tick = (now: number) => {
    raf = requestAnimationFrame(tick);
    if (last) watchPace(now - last);
    last = now;
    const due = actors.filter((a) => {
      if (!a.el || a.el.closest("[inert]")) return false;
      /* Only breathing: half the frames look the same and spare the battery. */
      const calm = (a.el.dataset.mood === "idle" || a.el.dataset.mood === "sleep") && !a.carrier?.classList.contains("is-hopping") && now - hand.when > 1200 && a.puppet.settled;
      return !calm || now - a.drawn > 30;
    });
    const boxes = due.map((a) => a.canvas.parentElement!.getBoundingClientRect());
    due.forEach((a, i) => {
      if (!boxes[i].width) return;
      move(a, boxes[i], now, Math.min((now - a.drawn) / 1000, 0.05));
      draw(a, boxes[i].width, now);
      a.el!.dataset.live = "";
      if (a.carrier) a.carrier.dataset.live = "";
    });
  };

  const add = (el: HTMLElement) => {
    if (actors.some((a) => a.el === el)) return;
    const actor = actors.find((a) => !a.el) ?? (actors.length < MOST ? hire() : null);
    if (!actor) return;
    actor.el = el;
    actor.carrier = el.closest<HTMLElement>("[data-facing]");
    actor.drawn = performance.now() - 16;
    actor.puppet.reset();
    studio.dress(actor.puppet, Number(el.dataset.stage));
    el.append(actor.canvas);
    if (!raf) { last = 0; raf = requestAnimationFrame(tick); }
  };
  const remove = (el: HTMLElement) => {
    const actor = actors.find((a) => a.el === el);
    if (!actor) return;
    delete el.dataset.live;
    if (actor.carrier) delete actor.carrier.dataset.live;
    actor.canvas.remove();
    actor.el = actor.carrier = null;
    if (actors.some((a) => a.el)) return;
    cancelAnimationFrame(raf);
    raf = 0;
  };

  /* The phone took the graphics memory back: the pictures take over again. */
  glass.addEventListener("webglcontextlost", () => {
    for (const { el } of actors) if (el) remove(el);
    for (const type of ["pointermove", "pointerdown"] as const) window.removeEventListener(type, onPointer);
    window.removeEventListener("touchmove", onTouch);
    palette.disconnect();
    onLost();
  });

  return { add, remove };
};
export type Live = Awaited<ReturnType<typeof createLive>>;
