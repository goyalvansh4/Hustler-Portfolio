/* Pictures of the small Vansh for src/components/blink, one sheet per palette,
   taken in the same studio as the live one. The order is in blink.css.
   Start the dev server, then: node scripts/mascot/frames.mjs http://localhost:5173 */
import fs from "node:fs";
import { chromium } from "playwright";

const site = process.argv[2] ?? "http://localhost:5173";
const to = new URL("../../src/assets/mascot/", import.meta.url);
setTimeout(() => { console.log("TIMEOUT"); process.exit(1); }, 75000).unref();
const b = await chromium.launch({ channel: "chrome", args: ["--enable-gpu", "--ignore-gpu-blocklist"] });
const p = await b.newPage();
p.on("pageerror", (e) => console.log("ERR", e.message));
await p.goto(`${site}/404`);
const sheets = await p.evaluate(async () => {
  const { createStudio } = await import("/src/components/blink/rig/studio.ts");
  const { THEMES } = await import("/src/lib/theme.ts");
  const CELL = 288, glass = document.createElement("canvas");
  const studio = await createStudio(glass), him = studio.hire();
  const here = { x: 0, y: 0 }, ahead = { yaw: 0, pitch: 0 };
  /* mood, stage, and how long he has been at it, in frames of 1/60 s */
  const CELLS = [
    ["idle", 5, 60], ["idle", 1, 60], ["idle", 2, 60], ["idle", 3, 60], ["idle", 4, 60],
    ["shut", 5, 60], ["happy", 5, 51], ["happy", 5, 65], ["jump", 5, 40], ["oops", 5, 60],
    ["dig", 5, 50], ["dig", 5, 61], ["sleep", 5, 55], ["sleep", 5, 166], null,
    ["dash", 5, 60], ["dash", 5, 98], ["hello", 5, 52], ["hello", 5, 69], null,
  ];
  const out = {};
  for (const { id } of THEMES) {
    document.documentElement.dataset.theme = id;
    studio.shop();
    const sheet = Object.assign(document.createElement("canvas"), { width: CELL * 5, height: CELL * 4 }), ink = sheet.getContext("2d");
    ink.imageSmoothingQuality = "high";
    CELLS.forEach((cell, i) => {
      if (!cell) return;
      const [mood, stage, frames] = cell;
      him.reset();
      him.clock = 0;
      him.gaze = ahead;
      him.do(mood === "shut" ? "idle" : mood);
      studio.dress(him, stage);
      for (let f = 0; f < frames; f++) { him.nextBlink = 9; him.update(1 / 60, here, 0); }
      if (mood === "shut") { him.body.face.blinking = 0.17 / 2 + 0.004; him.update(0.004, here, 0); }
      const { x, y } = studio.render(him, CELL * 2, { x: 0, y: 0, size: 1 });
      ink.drawImage(glass, x, y, CELL * 2, CELL * 2, (i % 5) * CELL, Math.floor(i / 5) * CELL, CELL, CELL);
      him.body.face.blinking = 0;
    });
    out[id] = sheet.toDataURL("image/webp", 0.74);
  }
  return out;
});
fs.mkdirSync(to, { recursive: true });
for (const [id, data] of Object.entries(sheets)) fs.writeFileSync(new URL(`${id}.webp`, to), Buffer.from(data.split(",")[1], "base64"));
await b.close();
