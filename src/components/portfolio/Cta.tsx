import type { MouseEvent } from "react";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import clsx from "clsx";
import type { Action } from "@/data/cta";
import { scrollToId } from "@/lib/smooth-scroll";

/* A link either way: in-page targets scroll smoothly once the script is here
   and still jump without it. */
export const Cta = ({ label, href, quiet, small, className }: Action & { quiet?: boolean; small?: boolean; className?: string }) => {
  const internal = href.startsWith("#");
  const handle = (e: MouseEvent) => {
    if (!internal) return;
    e.preventDefault();
    scrollToId(href.slice(1));
  };
  return (
    <a
      href={href}
      onClick={handle}
      {...(internal ? {} : { target: "_blank", rel: "noreferrer" })}
      className={clsx("btn", quiet && "btn--quiet", small && "btn--sm", className)}
    >
      {label}
      {internal ? <ArrowDown size={18} aria-hidden /> : <ArrowUpRight size={18} aria-hidden />}
      {!internal && <span className="sr-only">(opens in a new tab)</span>}
    </a>
  );
};
