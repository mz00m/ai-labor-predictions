import type { ReactNode } from "react";

type ExplainerVisualProps = {
  title: string;
  caption: string;
  children: ReactNode;
  context?: ReactNode;
  framed?: boolean;
};

/** Consistent visual hierarchy without standardizing away the individual interactions. */
export default function ExplainerVisual({
  title, caption, children, context, framed = false,
}: ExplainerVisualProps) {
  return (
    <div className="my-6 min-w-0 sm:my-9" id="lead-visual">
      <figure aria-labelledby="lead-visual-title" className="border-y border-card py-4 sm:py-5">
        <h2 id="lead-visual-title" className="mb-4 font-serif text-heading-sm font-semibold text-[var(--heading)] sm:text-heading">
          {title}
        </h2>
        <div className={framed
          ? "min-w-0 rounded-xl border border-card bg-[var(--background)] px-3 py-4 sm:px-5 sm:py-5"
          : "min-w-0"
        }>
          {children}
        </div>
        <figcaption className="mt-3 max-w-[70ch] text-md leading-relaxed text-[var(--muted)]">
          {caption}
        </figcaption>
      </figure>
      {context && (
        <details className="mt-2 max-w-[70ch]">
          <summary className="cursor-pointer rounded-sm py-2 text-md font-semibold text-[var(--accent-text)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2">
            The idea behind the graphic
          </summary>
          <div className="mt-1 pb-1 text-md leading-relaxed text-[var(--muted)]">{context}</div>
        </details>
      )}
    </div>
  );
}
