import type { EvidenceTier, Source } from "@/lib/types";

export function getTierCounts(sources: Source[]): Record<EvidenceTier, number> {
  const counts: Record<EvidenceTier, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
  for (const source of sources) counts[source.evidenceTier]++;
  return counts;
}
