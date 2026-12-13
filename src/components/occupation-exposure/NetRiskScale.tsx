import { ArrowRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowRight";
import Link from "next/link";

export default function NetRiskScale() {
  return (
    <div className="max-w-3xl text-sm text-white/80 space-y-2">
      <h3 className="text-base font-bold text-white">How to read the chart</h3>
      <p>
        Each factor scores up to 10 points. The combined score goes up to 100.
        A score of 60 means 60 points. It can’t predict whether you’ll lose your job.
      </p>
      <Link href="/task-visualizer" className="inline-block underline text-indigo-200">
        See which tasks AI could do <ArrowRightIcon size={14} weight="bold" aria-hidden="true" className="inline-block align-[-0.12em]" />
      </Link>
    </div>
  );
}
