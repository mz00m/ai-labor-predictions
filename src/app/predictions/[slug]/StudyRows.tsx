import type { HistoricalDataPoint, Source } from "@/lib/types";
import { StudyLink, studyFinding } from "./RelatedResearch";
import styles from "../VisualFirst.module.css";

interface StudyRowsProps {
  slug: string;
  points: HistoricalDataPoint[];
  sources: Source[];
  highlight?: (ids: string[]) => void;
}

// Distinct estimates need a population and period of their own. Never put
// jobs, dollars and skills on one axis, even when every unit is a percent.
export default function StudyRows({ slug, points, sources, highlight }: StudyRowsProps) {
  return (
    <ul className={styles.studies}>
      {[...points].sort((a,b) => b.date.localeCompare(a.date)).map((point, index) => {
        const refs = sources.filter(s => point.sourceIds.includes(s.id));
        const heading = point.finding?.label ?? refs[0]?.publisher;
        const summary = point.finding?.summary ?? studyFinding(point, slug, "%");
        return (
          <li className={styles.study} key={point.sourceIds.join(",") + index}>
            <strong>{heading}</strong>
            <div>
              <p>{summary}</p>
              {refs.map(source => highlight
                ? <StudyLink key={source.id} source={source} highlight={highlight} />
                : <a key={source.id} href={source.url || "/predictions/" + slug + "#source-" + source.id}>
                    {source.publisher} · {source.datePublished}
                  </a>
              )}
            </div>
          </li>
        );
      })}
    </ul>
  );
}
