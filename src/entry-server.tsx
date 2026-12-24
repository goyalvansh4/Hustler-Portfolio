import { renderToPipeableStream, type RenderToPipeableStreamOptions } from "react-dom/server";
import { App } from "./App";

/* Build-time only: scripts/prerender.mjs turns this into static HTML. */
export const render = (path: string, options: RenderToPipeableStreamOptions) =>
  renderToPipeableStream(<App path={path} />, options);
