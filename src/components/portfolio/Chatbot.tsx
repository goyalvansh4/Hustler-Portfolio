import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { Blink } from "@/components/blink/Blink";
import "@/styles/chat.css";

/* The panel brings a markdown renderer with it, so it only downloads when
   someone reaches for the button. */
const loadPanel = () => import("./ChatPanel");
const ChatPanel = lazy(loadPanel);

export const Chatbot = () => {
  const [open, setOpen] = useState(false);
  const [show, setShow] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  /* Stays out of the way until the first screen has been scrolled past. */
  useEffect(() => {
    const hero = document.getElementById("home");
    if (!hero) return;
    const io = new IntersectionObserver(([e]) => setShow(!e.isIntersecting), { rootMargin: "-60% 0px 0px 0px" });
    io.observe(hero);
    return () => io.disconnect();
  }, []);

  /* The button is hidden while the panel is open, so it can only take the focus
     back after it has been drawn again. */
  useEffect(() => {
    if (wasOpen.current && !open) button.current?.focus({ preventScroll: true });
    wasOpen.current = open;
  }, [open]);

  const close = useCallback(() => setOpen(false), []);

  return (
    <>
      <button
        ref={button}
        className="ask"
        data-show={(show && !open) || undefined}
        aria-label="Ask the assistant about Vansh"
        aria-expanded={open}
        onClick={() => setOpen(true)}
        onPointerEnter={loadPanel}
        onFocus={loadPanel}
      >
        <span className="ask__face"><Blink portrait /></span>
        <span className="ask__label" aria-hidden>Ask mini me</span>
      </button>
      {open && <Suspense fallback={null}><ChatPanel onClose={close} /></Suspense>}
    </>
  );
};
