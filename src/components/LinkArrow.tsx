export default function LinkArrow({ className }: { className?: string }) {
  return (
    <svg
      aria-hidden="true" viewBox="0 0 16 16" width="1em" height="1em"
      fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round"
      strokeLinejoin="round" className={`inline-block shrink-0 align-[-0.1em] ${className ?? ""}`}
    >
      <path d="M3 13 13 3M4 3h9v9" />
    </svg>
  );
}
