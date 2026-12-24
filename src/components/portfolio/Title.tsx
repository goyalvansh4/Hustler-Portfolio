import { Fragment } from "react";

/** A section title. Its words come up one after the other (enter.css). */
export const Title = ({ children }: { children: string }) => (
  <h2 className="title" data-enter="words">
    {children.split(" ").map((word, i) => (
      <Fragment key={i}>{i > 0 && " "}<span className="word"><span>{word}</span></span></Fragment>
    ))}
  </h2>
);
