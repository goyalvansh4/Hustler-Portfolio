import { useEffect, useRef } from "react";

/* Phone users close overlays with the system back gesture. Without this,
   "back" on an open chat or menu leaves the site instead of closing it.

   While `open`, a same-URL history entry sits on top; back pops it and
   closes the overlay. Closing any other way (X, Esc, scrim, link) removes
   that entry again so history never collects dead steps. */
export const useBackToClose = (open: boolean, close: () => void) => {
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    if (!open) return;
    /* Traversing back to a same-URL entry would otherwise restore that
       entry's old scroll position and fight our own section scroll. */
    window.history.scrollRestoration = "manual";
    let poppedByBack = false;
    window.history.pushState({ ...window.history.state, overlay: true }, "");
    const onPop = () => {
      poppedByBack = true;
      closeRef.current();
    };
    window.addEventListener("popstate", onPop);
    return () => {
      window.removeEventListener("popstate", onPop);
      if (!poppedByBack && window.history.state?.overlay) window.history.back();
    };
  }, [open]);
};
