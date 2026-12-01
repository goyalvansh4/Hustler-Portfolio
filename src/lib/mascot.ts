/* Vansh's mascot moods — the same six renders used across the site. */
export type Mood = "idle" | "thinking" | "happy" | "oops" | "away";

/* pos = where the character sits in the render; zoom = how far to push
   in so he fills a small tile instead of the room around him. */
export const MOODS: Record<Mood, { src: string; pos: string; zoom: number }> = {
  idle:     { src: "/avatar/stand.webp", pos: "51% 28%", zoom: 1.9 },
  thinking: { src: "/avatar/code.webp",  pos: "34% 52%", zoom: 1.6 },
  happy:    { src: "/avatar/skate.webp", pos: "50% 38%", zoom: 1.7 },
  oops:     { src: "/avatar/sit.webp",   pos: "56% 54%", zoom: 1.6 },
  away:     { src: "/avatar/desk.webp",  pos: "50% 55%", zoom: 1.2 },
};

export const preloadMascot = () =>
  Object.values(MOODS).forEach(({ src }) => { const i = new Image(); i.src = src; });
