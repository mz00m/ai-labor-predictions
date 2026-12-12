import Link from "next/link";

export default function NetRiskScale() {
  return (
    <div className="max-w-3xl text-sm text-white/80 space-y-2">
      <h3 className="text-base font-bold text-white">How to read the chart</h3>
      <p>
        Each tile represents an occupation. Larger tiles represent more U.S. jobs. The five-factor
        score runs from 0 to 100. Each individual factor runs from 0 to 10. Redder tiles indicate
        more pressure to automate under the selected assumptions.
      </p>
      <p>
        A high score can’t tell you how likely you are to lose your job. The map’s share of people
        in occupations flagged for automation follows a separate rule.
      </p>
      <Link href="/task-visualizer" className="inline-block underline text-indigo-200">
        Explore a scenario for your daily tasks →
      </Link>
    </div>
  );
}
