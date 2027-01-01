import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
// Keep the underlying tables beside the article in both the chart and the library.
const materials: Partial<Record<string, readonly [string, string][]>> = {
  "autor-new-work-2026": [
    ["Published journal article (May 26, 2026), section 2.3 and table 2", "https://doi.org/10.1146/annurev-economics-092325-041649"],
  ],
  "ny-fed-ai-adoption-2025": [
    ["New York Fed survey data, charts 1 and 3 (Excel)", "https://libertystreeteconomics.newyorkfed.org/wp-content/uploads/sites/2/2025/08/2025_LSE_AI-Data.xlsx"],
  ],
  "a16z-bofa-solopreneur-2026": [
    ["Taylor Bowley, Bank of America Institute, March 16, exhibits 5 and 6 (PDF)", "https://institute.bankofamerica.com/content/dam/economic-insights/small-business-checkpoint-march-2026.pdf#page=3"],
    ["Census Bureau, January 2026 applications, page 2 (PDF)", "https://www.census.gov/econ/bfs/pdf/historic/bfs_2026m01.pdf#page=2"],
    ["How the Census Bureau defines planned wages", "https://www.census.gov/econ/bfs/definitions.html"],
  ],
  "chegg-enrollment-decline": [
    ["June 2024 workforce plan, Item 7.01", "https://www.sec.gov/Archives/edgar/data/1364954/000136495424000066/chgg-20240617.htm"],
  ],
  "chegg-layoffs-2025": [
    ["May 2025 workforce plan, Item 2.05", "https://www.sec.gov/Archives/edgar/data/1364954/000136495425000049/chgg-20250512.htm"],
  ],
  "aldasoro-bis-eu-firms-ai-2026": [
    ["Sales per employee and headcount, tables 2–3 (PDF)", "https://www.bis.org/publications/working-paper-1325-ai-adoption-productivity-and-employment-evidence-european-firms.pdf#page=19"],
  ],
  "cepr-ai-productivity-jobs-europe-2026": [
    ["Original BIS study, tables 2–4 (PDF)", "https://www.bis.org/publications/working-paper-1325-ai-adoption-productivity-and-employment-evidence-european-firms.pdf#page=19"],
  ],
  "indeed-cnbc-radical-transform": [
    ["Share of job postings, page 10 (PDF)", "https://d341ezm4iqaae0.cloudfront.net/hiringlaborg/2025/10/02114336/IndeedHiringLab_AI_Report.pdf#page=10"],
    ["Skills and sample, pages 12–13 (PDF)", "https://d341ezm4iqaae0.cloudfront.net/hiringlaborg/2025/10/02114336/IndeedHiringLab_AI_Report.pdf#page=12"],
  ],
  "korinek-scenario-planning-agi-2023": [
    ["Scenarios and wage paths, pages 32–33 (PDF)", "https://www.imf.org/-/media/files/publications/fandd/article/2023/december/30-33-korinek-final.pdf#page=3"],
  ],
  "queen-mary-turing-freelancer-2025": [
    ["Survey methods and sample", "https://www.qmul.ac.uk/centre-creative-collaboration/projects/creaatif/survey/"],
    ["Survey results, page 2 (PDF)", "https://www.qmul.ac.uk/centre-creative-collaboration/media/arts-and-culture/website-2023/projects-page/Complete-survey-pdfs-download.pdf#page=2"],
  ],
  "gallup-worker-ai-adoption-2025": [
    ["Gallup’s April comparison with Q4", "https://www.gallup.com/workplace/704225/rising-adoption-spurs-workforce-changes.aspx"],
  ],
  "pwc-ai-jobs-barometer-finance-2025": [
    ["PwC’s industry comparison", "https://www.pwc.com/gx/en/news-room/press-releases/2025/ai-linked-to-a-fourfold-increase-in-productivity-growth.html"],
  ],
  "fairwork-cloudwork-report-2025": [
    ["Platform ratings (PDF)", "https://fairwork.oii.ox.ac.uk/wp-content/uploads/sites/11/2025/05/Fairwork-Cloudwork-Report-2025-FINAL.pdf"],
  ],
};

export default function SourceMaterials({ id }: { id: string }) {
  const links = materials[id];
  if (!links) return null;
  return (
    <div className="mt-1 flex flex-wrap items-baseline gap-x-5 text-md">
      {links.map(([label, url]) => (
        <a key={url} href={url} target="_blank" rel="noopener noreferrer"
          className="py-2 font-semibold text-accent-text underline underline-offset-4">
          {label}{"\u00a0"}<ArrowUpRightIcon size={16} weight="bold" className="inline align-baseline" aria-hidden="true" />
        </a>
      ))}
    </div>
  );
}
