"use client";

import { dimensions, factors, type DimensionKey } from "@/lib/occupation-profile";

interface Props {
  activeDimension: DimensionKey;
  onSelect: (key: DimensionKey) => void;
  dimensionalityEnabled: boolean;
  onToggleDimensionality: () => void;
  rlFeasibilityEnabled: boolean;
  onToggleRlFeasibility: () => void;
}

const order: DimensionKey[] = ["netRisk100", ...factors];

export default function DimensionPanel({
  activeDimension, onSelect, dimensionalityEnabled, onToggleDimensionality,
  rlFeasibilityEnabled, onToggleRlFeasibility,
}: Props) {
  const scenario = rlFeasibilityEnabled || !dimensionalityEnabled;
  return (
    <>
      <div className="flex flex-wrap items-center gap-1.5">
        {order.map(key => (
          <button
            key={key}
            onClick={() => onSelect(key)}
            aria-pressed={activeDimension === key}
            className={`text-sm font-medium px-3 py-2 rounded-full border transition-colors ${
              activeDimension === key
                ? "border-white bg-white text-black"
                : "border-white/25 text-white/80 hover:border-white/50 hover:text-white"
            }`}
          >
            {key === "technicalExposure" && rlFeasibilityEnabled ? "RL feasibility" : dimensions[key].shortLabel}
          </button>
        ))}
      </div>
      <details className="mt-4 mb-3 text-sm text-white/80">
        <summary className="cursor-pointer text-indigo-200">Test different assumptions</summary>
        <div className="mt-3 p-4 bg-white/5 rounded-lg space-y-4">
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={!dimensionalityEnabled} onChange={onToggleDimensionality} />
            <span>
              <strong className="block text-white">Ignore variety in the work</strong>
              Treat a mix of tasks the same as a single task.
            </span>
          </label>
          <label className="flex items-start gap-3">
            <input type="checkbox" className="mt-1" checked={rlFeasibilityEnabled} onChange={onToggleRlFeasibility} />
            <span>
              <strong className="block text-white">Rate how easily AI could learn the job</strong>
              Use reinforcement learning (RL) estimates in place of Gemini’s rating.
              We use the group average when a job lacks an estimate.
            </span>
          </label>
          <a className="inline-block underline text-indigo-200" href="#methodology-exposure">Research behind the experiment</a>
        </div>
      </details>
      {scenario && (
        <div className="flex flex-wrap items-center justify-between gap-3 p-3 rounded-lg text-sm bg-amber-400/10 text-amber-100" role="status">
          <p>
            Only this chart changes.
            {rlFeasibilityEnabled && " AI learning estimates are on."}
            {!dimensionalityEnabled && " Task variety is off."}
          </p>
          <button className="underline" onClick={() => {
            if (rlFeasibilityEnabled) onToggleRlFeasibility();
            if (!dimensionalityEnabled) onToggleDimensionality();
          }}>Restore map scores</button>
        </div>
      )}
    </>
  );
}
