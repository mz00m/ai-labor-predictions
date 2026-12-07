"use client";

import { useId, useState } from "react";

/** A definition inside prose that works with touch and keyboard, without an overlay. */
export default function InlineDefinition({ label, tip }: { label: string; tip: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();

  return (
    <span>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(value => !value)}
        className="inline cursor-pointer text-[var(--accent-text)] underline decoration-dotted underline-offset-4 hover:decoration-solid"
      >
        {label}
      </button>
      <span id={id} hidden={!open} className="text-[var(--muted)]"> ({tip})</span>
    </span>
  );
}
