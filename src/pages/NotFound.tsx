import { Blink } from "@/components/blink/Blink";
import { profile } from "@/data/profile";
import "@/styles/not-found.css";

const NotFound = () => (
  <main className="lost" data-world="tint">
    <div className="wrap">
      <h1 className="title">I looked everywhere.</h1>
      <p className="lead">There’s no page at this address. The link may be old, or have a typo in it.</p>
      <div className="lost__actions">
        <a className="btn" href="/">Go to the homepage</a>
        <a className="btn btn--quiet" href={`mailto:${profile.email}?subject=${encodeURIComponent("Broken link on your portfolio")}`}>Report the link</a>
      </div>
    </div>
    <div className="lost__stage" aria-hidden>
      <div className="lost__blink"><Blink mood="dig" /></div>
      <p className="lost__code display">404</p>
    </div>
  </main>
);

export default NotFound;
