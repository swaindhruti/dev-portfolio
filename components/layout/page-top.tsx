import type { ReactNode } from "react";

/** The light, rounded head of the inner pages. Each title line slides up on its own. */
export function PageTop({ title, lead, children }: { title: string[]; lead?: string; children?: ReactNode }) {
  return (
    <header className="top gr" data-ground="light">
      <canvas className="fill lines" data-el="lines" aria-hidden="true" />
      <div className="grain" />
      <div className="wrap" style={{ position: "relative" }}>
        <h1 className="st">
          {title.map((line, i) => (
            <span key={line} className="up">
              <span>
                {line}
                {i < title.length - 1 ? " " : null}
              </span>
            </span>
          ))}
        </h1>
        {lead ? <p className="lead">{lead}</p> : null}
        {children}
      </div>
    </header>
  );
}
