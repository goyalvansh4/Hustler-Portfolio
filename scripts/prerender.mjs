/* Runs after `vite build`. Renders both pages to HTML and puts the CSS inside
   them, so the first response is already the page: nothing on screen waits for
   JavaScript or a second round trip. */
import { readFile, rm, writeFile } from "node:fs/promises";
import { Writable } from "node:stream";

process.env.NODE_ENV = "production";

const dist = new URL("../dist/", import.meta.url);
const server = new URL("../node_modules/.prerender/", import.meta.url);
const { render } = await import(new URL("entry-server.js", server).href);

const toHtml = (path) =>
  new Promise((resolve, reject) => {
    let html = "";
    const { pipe } = render(path, {
      /* Never split a section out into a hidden block with an inline script:
         the content security policy would stop that script. */
      progressiveChunkSize: Infinity,
      onAllReady: () => pipe(new Writable({
        write(chunk, _encoding, next) { html += chunk; next(); },
        final(done) { resolve(html); done(); },
      })),
      onError: reject,
    });
  });

const template = await readFile(new URL("index.html", dist), "utf8");
const [tag, href] = template.match(/<link rel="stylesheet"[^>]*href="\/([^"]+\.css)"[^>]*>/) ?? [];
if (!tag) throw new Error("prerender: no stylesheet found in dist/index.html");
const css = await readFile(new URL(href, dist), "utf8");

const page = async (path, edit = (html) => html) => {
  const body = await toHtml(path);
  if (body.includes("<script")) throw new Error(`prerender: ${path} contains an inline script, which the CSP blocks`);
  return edit(template)
    .replace(tag, () => `<style>${css}</style>`)
    .replace('<div id="root"></div>', () => `<div id="root">${body}</div>`);
};

const home = await page("/");
const lost = await page("/404", (html) =>
  html
    .replace(/<title>.*?<\/title>/, "<title>Page not found, Vansh Gupta</title>")
    .replace(/<meta name="robots"[^>]*>/, '<meta name="robots" content="noindex" />')
    .replace(/\s*<link rel="canonical"[^>]*>/, ""));

await Promise.all([
  writeFile(new URL("index.html", dist), home),
  writeFile(new URL("404.html", dist), lost),
  rm(new URL(href, dist)),
  rm(server, { recursive: true }),
]);
console.log(`prerendered index.html (${(home.length / 1024).toFixed(0)} kB) and 404.html (${(lost.length / 1024).toFixed(0)} kB), css ${(css.length / 1024).toFixed(0)} kB inlined`);
