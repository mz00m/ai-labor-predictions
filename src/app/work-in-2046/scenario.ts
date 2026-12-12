import { capabilities, capabilityPresets, type CapabilityInputs } from "./capability";
import { adoption, adoptionPresets, type AdoptionInputs } from "./adoption";
import { economy, economicDefaults, type EconomyInputs } from "./economy";

export type Inputs = CapabilityInputs & AdoptionInputs & EconomyInputs;
export const paces = ["slow", "central", "fast"] as const;
export type Pace = typeof paces[number];
export const scenarioNames = [...paces, "delayed"] as const;
export type Name = typeof scenarioNames[number];
export const paceLabel = { slow: "Slower", central: "My forecast", fast: "Faster", delayed: "Fast AI, slow rollout" } as const;
function mix(speed: Pace, uptake: Pace): Inputs {
  return { ...capabilityPresets[speed], ...adoptionPresets[uptake], ...economicDefaults };
}
export const presets = {
  central: mix("central","central"), fast: mix("fast","fast"),
  slow: mix("slow","slow"), delayed: mix("fast","slow"),
};

export const bounds: Record<keyof Inputs, [number, number, number]> = {
  digitalMonths: [3,36,1], physicalMonths: [6,240,6], slowdownYears: [1,30,1],
  softwareCostDecline: [0,80,1], robotCostDecline: [0,40,1], rolloutYears: [0.5,10,0.5],
  annualGrowth: [-1,3,0.1], rework: [0,100,1], rebound: [0,100,1],
};
export const inputKeys = Object.keys(bounds) as (keyof Inputs)[];
export function parseScenario(params: URLSearchParams): Inputs {
  const preset = scenarioNames.find(key=>key===params.get("pace")) ?? "central";
  const input = { ...presets[preset] };
  for (const key of inputKeys) {
    const value = params.get(key);
    const [lo,hi,step] = bounds[key];
    const n = Number(value);
    if (value?.trim() && n>=lo && n<=hi) input[key]=Number((Math.round(n/step)*step).toFixed(3));
  }
  return input;
}
export function nameOf(input: Inputs) {
  return scenarioNames.find(p=>inputKeys.every(k=>presets[p][k]===input[k]));
}
export function writeScenario(params: URLSearchParams, input: Inputs) {
  const preset = nameOf(input);
  params.delete("pace");
  if (preset && preset!=="central") params.set("pace",preset);
  for (const key of inputKeys) {
    params.delete(key);
    if (!preset && input[key]!==presets.central[key]) params.set(key,String(input[key]));
  }
}
export function runScenario(input: Inputs) {
  const frontier = capabilities(input);
  const rollout = adoption(frontier, input);
  const paths = frontier.map((ability,i)=>({ ...ability, ...rollout[i] }));
  return { input, paths, totals: economy(paths,input) };
}
export type Scenario = ReturnType<typeof runScenario>;
export const presetRuns = {
  slow: runScenario(presets.slow), central: runScenario(presets.central),
  fast: runScenario(presets.fast), delayed: runScenario(presets.delayed),
};
