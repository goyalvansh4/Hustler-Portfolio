import path from "path";
import { defineConfig, type Plugin } from "vite";
import react from "@vitejs/plugin-react-swc";
import { SITE_URL } from "./src/data/site";

/* index.html says %SITE_URL% wherever it needs the address. */
const siteUrl = (): Plugin => ({
  name: "site-url",
  transformIndexHtml: { order: "pre", handler: (html) => html.replaceAll("%SITE_URL%", SITE_URL) },
});

export default defineConfig({
  server: {
    host: "0.0.0.0",
    port: 5173,
    hmr: { overlay: false },
  },
  plugins: [react(), siteUrl()],
  resolve: {
    alias: { "@": path.resolve(__dirname, "./src") },
  },
  build: {
    /* One stylesheet, which scripts/prerender.mjs moves into the HTML. */
    cssCodeSplit: false,
    modulePreload: { polyfill: false },
  },
});
