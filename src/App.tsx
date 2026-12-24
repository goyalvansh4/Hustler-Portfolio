import Index from "./pages/Index";
import NotFound from "./pages/NotFound";

/* Two pages, no router: "/" and everything else. The 404 is prerendered to its
   own file, so unknown URLs get a real 404 status from the host. */
export const App = ({ path }: { path: string }) => (path === "/" || path === "/index.html" ? <Index /> : <NotFound />);
