import { prefersReducedMotion } from "./motion";

/* Entrances. Anything with data-enter="how" stays hidden until it scrolls into
   view and then plays once; the moves themselves are in styles/enter.css.
   Nothing is hidden before this has started, so without JavaScript, or with
   reduced motion, the page is simply all there. */

const LONGEST = 2600; // by then every move has finished
let started = false;

const play = (el: HTMLElement, order: number) => {
  el.style.setProperty("--n", String(Math.min(order, 8)));
  el.dataset.in = "";
  /* Clean up, so an element's own animations and transforms are free again. */
  setTimeout(() => { el.removeAttribute("data-enter"); el.removeAttribute("data-in"); el.style.removeProperty("--n"); }, LONGEST);
};

/** `delay` holds the first entrances back while the intro opens. With
    `keepVisible`, what the reader can already see stays where it is. */
export const startEntrances = ({ delay = 0, keepVisible = false } = {}) => {
  if (started || prefersReducedMotion()) return;
  started = true;
  const waiting = (root: ParentNode) => root.querySelectorAll<HTMLElement>("[data-enter]:not([data-in])");

  if (keepVisible) waiting(document).forEach((el) => {
    const { top, bottom } = el.getBoundingClientRect();
    if (top < innerHeight && bottom > 0) el.removeAttribute("data-enter");
  });
  document.documentElement.dataset.motion = "";

  setTimeout(() => {
    /* What arrives together enters one after the other, in reading order. */
    const io = new IntersectionObserver((entries) => {
      let order = 0;
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        io.unobserve(target);
        play(target as HTMLElement, order++);
      }
    }, { rootMargin: "0px 0px -10% 0px" });

    const watch = (root: ParentNode) => waiting(root).forEach((el) => io.observe(el));
    watch(document);
    /* Sections that load later, and panels that change with a tab. */
    new MutationObserver((changes) => {
      for (const { addedNodes } of changes) for (const node of addedNodes) {
        if (!(node instanceof HTMLElement)) continue;
        if (node.matches("[data-enter]:not([data-in])")) io.observe(node);
        watch(node);
      }
    }).observe(document.body, { childList: true, subtree: true });
  }, delay);
};
