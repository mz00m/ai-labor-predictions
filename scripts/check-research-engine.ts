// Catch drift between the dependency-free Python agent and site calculations.
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { getAllPredictions } from "../src/lib/data-loader";
import { computeAggregate } from "../src/lib/prediction-stats";

const charts = getAllPredictions();
const python = `
import json
from research.corpus import aggregate,load
print(json.dumps({slug:[aggregate(c,c["history"]),
                   aggregate(c,[p for p in c["history"] if not p.get("isProxy")])]
                  for slug,c in load()[1].items()}))
`;
const computed = JSON.parse(execFileSync("python3", ["-c", python], {
  encoding: "utf8", timeout: 30000,
}));
assert.equal(Object.keys(computed).length, charts.length);
charts.forEach((chart) => {
  const direct = chart.history.filter(point => !point.isProxy);
  const expected = [chart.history, direct].map(history => history.length
    ? computeAggregate({ ...chart, history }, [1, 2, 3, 4]).mean : null);
  assert.deepEqual(computed[chart.slug], expected, chart.slug);
});
console.log(`Matched full and direct-only estimates for ${charts.length} charts.`);
