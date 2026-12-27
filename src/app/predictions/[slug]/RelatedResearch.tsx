import type { HistoricalDataPoint, Source } from "@/lib/types";
import type { ResearchEntry } from "./detail-evidence";

const month = new Intl.DateTimeFormat("en-US", { month: "short", year: "numeric", timeZone: "UTC" });

// A single estimate has no time trend. Spell out what each source actually
// reports, including cases where the legacy number is not a job-loss rate.
export function studyFinding(point: HistoricalDataPoint, slug: string, unit: string) {
  switch (point.sourceIds[0]) {
    case "metaculus-labor-hub-2026":
      if (slug === "tech-sector-displacement") {
        return "Metaculus forecasters predicted 15.1% fewer jobs in U.S. software occupations by 2030 in their April 2026 forecast.";
      }
      break;
    case "salesforce-state-of-service-7th-2025":
      return "Support teams told Salesforce that AI handled 30% of cases in 2025. They expected 50% in 2027.";
    case "pew-workers-ai-exposure-2023":
      return "Pew found that 19% of U.S. workers in 2022 held jobs where AI could help with or take over key tasks.";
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
  "genai-work-adoption": {
    "indeed-yougov-ai-use-2026": "Indeed found that 48% of employed U.S. respondents used AI tools at work at least two or three times a month in the second quarter of 2026, up from 43% a year earlier. The chart above asks about any use of generative AI for work.",
  },
  "tech-sector-displacement": {
    "bls-programmer-employment-observed": "BLS counted an estimated 120,370 computer programmer jobs in May 2023. This figure covers one occupation in one month.",
    "raymond-dillon-ai-assisted-programming-2026": "At firms that adopted Copilot after supplier reviews, hiring slowed most for junior programmers. Overall tech staffing changed little.",
    "challenger-october-2026": "Tech companies announced 5,576 job cuts in October 2026, their lowest monthly total that year so far. The count includes all reasons.",
  },
  "customer-service-automation": {
    "alibaba-genai-customer-service-2026": "In a trial with 5,940 new Taobao agents, AI suggestions shortened chats by 1.1%. The researchers found no clear change in how often customers came back about the same issue within three days.",
    "alibaba-agentic-ai-hitl-2026": "In a separate Taobao trial, AI resolved 35% of eligible chats without human help. Fewer than one in ten chats qualified. For eligible chats, customer ratings fell 0.41 points on a five-point scale.",
    "klarna-20f-chat-2025": "Klarna said AI handled 80% of its customer service chats in 2025. It did not say how many the AI resolved on its own. Klarna reported no decline in satisfaction in its internal surveys.",
    "klarna-prospectus-chat-june-2025": "Klarna said AI handled 69% of chats in the year ending June 2025. This period overlaps with the calendar year by six months.",
    "klarna-reversal-2025": "Klarna’s CEO said the company wanted to improve human support. The 22% decline reported in the article refers to company-wide headcount. The article gives no figure for a change in customer satisfaction.",
    "ramp-ai-index-nov-2026": "Support teams accounted for 13% of the AI spending Ramp could tie to a department in October, up from less than 1% in June.",
    "economist-ai-jobs-boom-2026": "The Economist reported that customer service employment had fallen about 10% since January 2023.",
  },
  "robots-physical-automation-displacement": {
    "oecd-2023": "Across the OECD countries studied, an average of 27% of 2019 employment was in occupations in the highest quarter of automation risk. The study ranked occupations by the skills they require.",
    "dobranschi-automation-gender-2026": "Across 16 countries, the link between robots and employment depended on the comparison. When researchers tracked each industry within a country over time, their estimate allowed for both job gains and losses.",
    "fed-tito-ai-manufacturing-postings-2026": "Factory job ads for production workers almost never asked for generative AI skills in the first half of 2026.",
    "anthropic-robots-physical-work-2026": "Anthropic estimated robots could handle 74% of physical work under the right conditions. Half of all physical work would require a specially built workplace.",
  },
  "freelancer-rate-impact": {
    "openai-upwork-rebundling-freelance-2026": "Clients on Upwork offered about 1.5% more per hour for AI projects than for similar work posted the same month.",
    "upwork-q2-2026-earnings": "The value of work sold through Upwork fell 4% in the second quarter of 2026 compared with a year earlier.",
  },
  "white-collar-professional-displacement": {
    "bls-employment-situation-nov-2026": "BLS revised October’s job gains in professional and business services from 70,000 to 57,000 and the change in information from a loss of 1,000 to a gain of 2,000. In November the two industries added an estimated 17,000 and 1,000 jobs, respectively. Both months were preliminary on December 4, 2026. These U.S. payroll figures cover all occupations in the industry groups and cannot isolate AI’s effect.",
  },
  "financial-services-displacement": {
    "bls-employment-situation-nov-2026": "BLS revised October’s gain in financial activities from 7,000 to 8,000 jobs. For November it estimated a loss of 5,000 jobs. Both months were preliminary on December 4, 2026. These U.S. payroll figures cover all occupations in the industry group and cannot isolate AI’s effect.",
    "wells-fargo-headcount-q3-2026": "Wells Fargo reported 194,369 employees company-wide on September 30, 2026, 16,452 fewer than a year earlier. The filing does not isolate the effect of AI.",
    "jpmorgan-chase-headcount-q3-2026": "JPMorgan Chase reported 322,964 employees company-wide on September 30, 2026, 4,811 more than a year earlier. The filing does not isolate the effect of AI.",
    "bls-employment-situation-oct-2026": "The number of U.S. jobs in finance changed little in October.",
    "bls-employment-situation-sep-2026": "From May 2025 to September 2026, the U.S. financial sector lost 129,000 jobs. Insurance accounted for 90,000 of them.",
  },
  "education-sector-displacement": {
    "digital-education-council-ai-he-2026": "In a survey across 35 countries, 88% of students said they used AI to learn and 77% of faculty used it to teach.",
    "inside-higher-ed-june-cuts-2026": "The University of Minnesota approved a budget that would cut 230 jobs through layoffs and unfilled vacancies.",
  },
  "ai-business-formation": {
    "agarwal-born-small-2026": "In a UK study, one standard deviation more industry exposure to AI corresponded to about 2% fewer directors per new company in 2025 through August 2026. The study could not establish whether registrations rose. Director counts tell us little about hiring.",
    "census-bfs-nov-2026": "U.S. business applications rose 2.5% in November. The Census Bureau expected fewer of those businesses to hire within a year than in October’s group.",
    "stripe-economics-ai-index-2026": "Payments to the AI businesses that Stripe tracks more than doubled in the year ending November 8.",
  },
  "workforce-ai-use": {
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
