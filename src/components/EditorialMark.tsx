const strokes = {
  tasks: "M4 6h6v6H4z M14 6h6v6h-6z M4 16h6 M14 16h6",
  pay: "M4 19h16 M7 15v-4 M12 15V8 M17 15V5",
  future: "M5 17h4v-4h5V9h5 M16 6l3 3-3 3",
  paths: "M5 18v-6a4 4 0 0 1 4-4h10 M12 8v6a4 4 0 0 0 4 4h3 M16 5l3 3-3 3 M16 15l3 3-3 3",
} as const;

export default function EditorialMark({ name, className }: { name: keyof typeof strokes; className?: string }) {
  return <svg className={className} aria-hidden="true" focusable="false" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.55" strokeLinecap="round" strokeLinejoin="round"><path d={strokes[name]} /></svg>;
}
