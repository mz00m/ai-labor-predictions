import type { HistoricalDataPoint, Source } from "@/lib/types";
import type { ResearchEntry } from "./detail-evidence";

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// A single estimate has no time trend. Spell out what each source actually
// reports, including cases where the legacy number is not a job-loss rate.
export function studyFinding(point: HistoricalDataPoint, slug: string, unit: string) {
  switch (point.sourceIds[0]) {
    case "metaculus-labor-hub-2026":
      if (slug === "tech-sector-displacement") {
        return "In April 2026, Metaculus forecasters expected the number of software developer jobs to fall 15.1% by 2030.";
      }
      break;
    case "salesforce-state-of-service-7th-2025":
      return "In 2025, service teams surveyed by Salesforce estimated AI handled 30% of their cases. They expected that share to reach 50% in 2027.";
    case "pew-workers-ai-exposure-2023":
      return "In 2022, 19% of U.S. workers held jobs that Pew rated most exposed to AI. AI could assist with key tasks or take them over.";
  }
  return `${point.value}${unit}`;
}

export function StudyLink({ source, highlight }: {
  source: Source;
  highlight: (ids: string[]) => void;
}) {
  return (
    <a href={`#source-${source.id}`} className="text-sm text-[var(--accent-text)] underline underline-offset-2"
      onClick={event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        highlight([source.id]);
      }}>
      {source.publisher} · <time dateTime={source.datePublished}>{month.format(new Date(source.datePublished))}</time>
    </a>
  );
}

// Lead with a brief finding when we have checked the study's question and
// population. A source may be relevant to different charts for different reasons.
const briefs: Record<string, Record<string, string>> = {
  "tech-sector-displacement": {
    "raymond-dillon-ai-assisted-programming-2026": "At firms that adopted Copilot after scheduled supplier reviews, hiring slowed most for junior coding roles. Researchers found no clear change in total technical staff.",
    "challenger-october-2026": "Tech companies announced 5,576 job cuts in October 2026, their lowest monthly total that year so far. The count includes all reasons.",
  },
  "customer-service-automation": {
    "ramp-ai-index-nov-2026": "Support teams accounted for 13% of the AI spending Ramp could tie to a department in October, up from less than 1% in June.",
    "economist-ai-jobs-boom-2026": "The Economist reported that customer service employment had fallen about 10% since January 2023.",
  },
  "robots-physical-automation-displacement": {
    "fed-tito-ai-manufacturing-postings-2026": "Factory job ads for production workers almost never asked for generative AI skills in the first half of 2026.",
    "anthropic-robots-physical-work-2026": "Anthropic estimated robots could handle 74% of physical work under the right conditions. Half of all physical work would require a specially built workplace.",
  },
  "freelancer-rate-impact": {
    "openai-upwork-rebundling-freelance-2026": "Clients on Upwork offered about 1.5% more per hour for AI projects than for similar work posted the same month.",
    "upwork-q2-2026-earnings": "The value of work sold through Upwork fell 4% in the second quarter of 2026 compared with a year earlier.",
  },
  "financial-services-displacement": {
    "bls-employment-situation-oct-2026": "The number of U.S. jobs in finance changed little in October.",
    "bls-employment-situation-sep-2026": "From May 2025 to September 2026, the U.S. financial sector lost 129,000 jobs. Insurance accounted for 90,000 of them.",
  },
  "education-sector-displacement": {
    "digital-education-council-ai-he-2026": "In a survey across 35 countries, 88% of students said they used AI to learn and 77% of faculty used it to teach.",
    "inside-higher-ed-june-cuts-2026": "The University of Minnesota approved a budget that would cut 230 jobs through layoffs and unfilled vacancies.",
  },
  "ai-business-formation": {
    "census-bfs-nov-2026": "U.S. business applications rose 2.5% in November. The Census Bureau expected fewer of those businesses to hire within a year than in October’s group.",
    "stripe-economics-ai-index-2026": "Payments to the AI businesses that Stripe tracks more than doubled in the year ending November 8.",
  },
  "workforce-ai-use": {
    "revelio-ai-tracker-september-2026": "Workers who listed an AI skill held 7.2% of U.S. jobs in August, down from 7.6% in July.",
    "nyfed-transform-work-not-cut-jobs-2026": "In a New York Fed survey, 61% of service firms used AI. At the typical firm that used it, only 17% of staff did.",
  },
};

export default function RelatedResearch({ slug, entries, highlight }: {
  slug: string;
  entries: ResearchEntry[];
  highlight: (ids: string[]) => void;
}) {
  if (!entries.length) return null;
  const rows = (items: ResearchEntry[]) => (
    <ol className="divide-y divide-[var(--publication-rule)] text-sm leading-relaxed">
      {items.map(({ source, labels }) => (
        <li key={source.id} className="py-2 [overflow-wrap:anywhere]">
          <p>{briefs[slug]?.[source.id] ?? labels[0] ?? source.title}</p>
          {labels.length > 1 && (
            <details>
              <summary className="cursor-pointer py-1 text-sm text-[var(--accent-text)]">More from this source</summary>
              {labels.slice(1).map(label => <p key={label}>{label}</p>)}
            </details>
          )}
          <StudyLink source={source} highlight={highlight} />
        </li>
      ))}
    </ol>
  );
  return (
    <section aria-labelledby="related-research" className="max-w-[72ch]">
      <h2 id="related-research" className="font-serif text-xl font-bold text-[var(--heading)]">Related research</h2>
      {rows(entries.slice(0, 2))}
      {entries.length > 2 && (
        <details>
          <summary className="cursor-pointer py-2 text-sm font-semibold text-[var(--accent-text)]">
            See {entries.length - 2} more {entries.length === 3 ? "source" : "sources"} by date
          </summary>
          {rows(entries.slice(2))}
        </details>
      )}
    </section>
  );
}
