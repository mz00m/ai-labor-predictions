import Link from "next/link";
import { displayRating, type ChartOccupation } from "@/lib/occupation-profile";

export default function ComparisonTable({ data }: { data: ChartOccupation[] }) {
  // Mid-ranks prevent occupations with identical scores appearing to move
  // up or down purely because of their original order in the source file.
  function rank(occ: ChartOccupation, key: "technicalExposure" | "netRisk100") {
    return data.reduce((total, other) => {
      const diff = other.scores[key] - occ.scores[key];
      return total + (diff > 0 ? 1 : diff === 0 ? 0.5 : 0);
    }, 0.5);
  }
  const rows = data.map(occ => ({
    occ,
    shift: rank(occ, "technicalExposure") - rank(occ, "netRisk100"),
  })).sort((a,b) => Math.abs(b.shift) - Math.abs(a.shift)).slice(0, 20);
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-right tabular-nums">
          <thead>
            <tr className="border-b border-card text-[var(--muted)]">
              <th className="text-left py-3">Occupation</th>
              <th className="px-2">Exposure</th>
              <th className="px-2">Score</th>
              <th>Shift</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ occ, shift }) => (
              <tr key={occ.raw.slug} className="border-b border-card">
                <td className="text-left py-3">
                  <Link className="text-[var(--accent-text)] hover:underline" href={`/occupation-exposure/${occ.raw.slug}`}>{occ.raw.title}</Link>
                </td>
                <td className="px-2">{displayRating(occ.scores.technicalExposure, "technicalExposure")}</td>
                <td className="px-2">{displayRating(occ.scores.netRisk100, "netRisk100")}</td>
                <td className="whitespace-nowrap">{shift > 0 ? "↑" : shift < 0 ? "↓" : ""}{Math.abs(shift)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="mt-3 text-sm text-[var(--muted)]">
        An up arrow means the occupation ranks higher on the five-factor score than on exposure alone.
        The number shows how many places it moved. Ties share the average rank.
      </p>
    </>
  );
}
