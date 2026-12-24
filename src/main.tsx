/* Base styles first, so each component's own stylesheet can override them. */
import "./index.css";
import "./styles/enter.css";
import { createRoot, hydrateRoot } from "react-dom/client";
import { App } from "./App";

const root = document.getElementById("root")!;
const app = <App path={location.pathname} />;

/* Production HTML is prerendered (scripts/prerender.mjs); the dev server is not. */
if (root.hasChildNodes()) hydrateRoot(root, app);
else createRoot(root).render(app);

/* Analytics can wait until the page has settled. */
if (import.meta.env.PROD) {
  addEventListener("load", () => setTimeout(() => import("@vercel/analytics").then(({ inject }) => inject()), 3000), { once: true });
}
