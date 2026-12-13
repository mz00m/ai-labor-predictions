import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";

export default function LinkArrow({ className }: { className?: string }) {
  return (
    <ArrowUpRightIcon
      aria-hidden="true" weight="bold" size="1em"
      className={`inline-block shrink-0 align-[-0.1em] ${className ?? ""}`}
    />
  );
}
