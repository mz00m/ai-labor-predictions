import { ArrowUpRightIcon } from "@phosphor-icons/react/dist/ssr/ArrowUpRight";
// Keep the underlying tables beside the article in both the chart and the library.
const materials: Partial<Record<string, readonly [string, string][]>> = {
  "aldasoro-bis-eu-firms-ai-2026": [
    ["Sales per employee and headcount, tables 2–3 (PDF)", "https://www.bis.org/publications/working-paper-1325-ai-adoption-productivity-and-employment-evidence-european-firms.pdf#page=19"],
  ],
  "cepr-ai-productivity-jobs-europe-2026": [
    ["Original BIS study, tables 2–4 (PDF)", "https://www.bis.org/publications/working-paper-1325-ai-adoption-productivity-and-employment-evidence-european-firms.pdf#page=19"],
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
