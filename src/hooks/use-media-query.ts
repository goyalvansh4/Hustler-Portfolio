import { useCallback, useSyncExternalStore } from "react";

/** False on the server and during hydration, then the real answer. */
export const useMediaQuery = (query: string) => {
  const subscribe = useCallback((notify: () => void) => {
    const list = window.matchMedia(query);
    list.addEventListener("change", notify);
    return () => list.removeEventListener("change", notify);
  }, [query]);
  return useSyncExternalStore(subscribe, () => window.matchMedia(query).matches, () => false);
};
