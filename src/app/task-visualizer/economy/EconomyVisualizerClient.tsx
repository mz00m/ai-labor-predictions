"use client";

import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import WorkforceOverview from "@/components/task-visualizer/economy/WorkforceOverview";
import AutomationWaveChart from "@/components/task-visualizer/economy/AutomationWaveChart";
import YearSliderExplorer from "@/components/task-visualizer/economy/YearSliderExplorer";
import IncomeStrataImpact from "@/components/task-visualizer/economy/IncomeStrataImpact";
import GenderImpact from "@/components/task-visualizer/economy/GenderImpact";
import AdaptiveCapacity from "@/components/task-visualizer/economy/AdaptiveCapacity";
import ShareSectionBar from "@/components/ShareSectionBar";
import ExplainerVisual from "@/components/explainer/ExplainerVisual";

type Section = "overview" | "gender" | "explorer" | "strata" | "adaptability";

const SECTIONS: { id: Section; label: string; question: string; description: string }[] = [
  {
    id: "overview",
    label: "The Workforce",
    question: "Where are the 155.5 million jobs?",
    description: "Longer bars mean more jobs. Colors show pay. Select a bar for a sample job.",
  },
  {
    id: "explorer",
    label: "Year Explorer",
    question: "Where could AI cut costs most?",
    description: "Change the year or the rate at which AI prices fall. Higher scores mean AI costs less compared with wages.",
  },
  {
    id: "strata",
    label: "By Income",
    question: "Which pay groups could see the biggest savings?",
    description: "Higher scores mean AI costs less compared with wages. Select a row for a sample job.",
  },
  {
    id: "adaptability",
    label: "Adaptability",
    question: "Who might struggle to change jobs?",
    description: "Manning and Aguirre compared occupations by how much AI could change the work and what resources workers have to switch jobs.",
  },
  {
    id: "gender",
    label: "By Gender",
    question: "Why do the scores differ for women and men?",
    description: "More women work in office and administrative jobs. We give everyone in the same job group the same score.",
  },
];

const VALID_SECTIONS = new Set<string>(SECTIONS.map((s) => s.id));

export default function EconomyVisualizerClient() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const tabParam = searchParams.get("tab");
  const initialTab = tabParam && VALID_SECTIONS.has(tabParam) ? (tabParam as Section) : "overview";
  const [activeSection, setActiveSection] = useState<Section>(initialTab);

  // Sync URL when tab changes
  useEffect(() => {
    const currentTab = searchParams.get("tab");
    if (activeSection === "overview" && !currentTab) return;
    if (currentTab === activeSection) return;

    const params = new URLSearchParams(searchParams.toString());
    if (activeSection === "overview") {
      params.delete("tab");
    } else {
      params.set("tab", activeSection);
    }
    const qs = params.toString();
    router.replace(`/task-visualizer/economy${qs ? `?${qs}` : ""}`, { scroll: false });
  }, [activeSection, searchParams, router]);

  const currentSection = SECTIONS.find((s) => s.id === activeSection) ?? SECTIONS[0];
  const shareUrl = `https://jobsdata.ai/task-visualizer/economy${activeSection !== "overview" ? `?tab=${activeSection}` : ""}`;

  return (
    <div>
      <ExplainerVisual
        title={currentSection.question}
        caption={currentSection.description}
      >
      <div className="mb-4 flex flex-wrap gap-1" role="group" aria-label="Economy chart views">
        {SECTIONS.map((section) => (
          <button
            key={section.id}
            type="button"
            aria-pressed={activeSection === section.id}
            onClick={() => setActiveSection(section.id)}
            data-active={activeSection === section.id || undefined}
            className={`viz-tab shrink-0 text-sm font-medium px-4 py-2.5 transition-colors ${
              activeSection === section.id
                ? "text-[var(--foreground)]"
                : "text-[var(--muted)] hover:text-[var(--foreground)]"
            }`}
          >
            {section.label}
          </button>
        ))}
      </div>

      {["explorer", "strata", "gender"].includes(activeSection) && (
        <p className="mb-4 max-w-2xl text-sm text-[var(--muted)]">
          The cost score runs from 0 to 100. A task scores 50 if AI costs the same as wages and more if AI costs less. The score can’t predict layoffs.
        </p>
      )}

      {/* Section content */}
      {activeSection === "overview" && <WorkforceOverview />}
      {activeSection === "gender" && <GenderImpact />}
      {activeSection === "adaptability" && <AdaptiveCapacity />}
      {activeSection === "explorer" && <YearSliderExplorer />}
      {activeSection === "strata" && (
        <>
          <AutomationWaveChart />
          <div className="mt-8">
            <IncomeStrataImpact />
          </div>
        </>
      )}

      </ExplainerVisual>

      {/* Social sharing */}
      {currentSection && (
        <ShareSectionBar
          url={shareUrl}
          title={currentSection.question}
          description={currentSection.description}
        />
      )}

      {/* Bottom methodology note */}
      <details className="mt-8 border-t border-card pt-4">
        <summary className="cursor-pointer text-md font-semibold mb-2">Sources and calculations</summary>
        <div className="text-sm text-[var(--muted)] space-y-2 max-w-2xl">
          <p>
            The <a className="underline" href="https://www.bls.gov/oes/2025/may/oes_nat.htm">Bureau of Labor Statistics (BLS)</a> reports jobs and pay for May 2025. We group occupations by median annual pay below $38,500, from $38,500 to $75,000, and above $75,000.
          </p>
          <p>
            We estimate time by task from O*NET activity data. We compare AI costs with pay for each task, then average the scores by time spent and jobs in each group. See the{" "}
            <a href="/task-visualizer" className="underline hover:text-[var(--foreground)]">
              job explorer
            </a>{" "}for individual tasks.
          </p>
          <p>
            We use different scores on the{" "}
            <a className="underline" href="/map#methodology">regional map and job profiles</a>.
            The{" "}
            <a href="https://budgetlab.yale.edu/research/labor-market-ai-exposure-what-do-we-know" className="underline">Yale Budget Lab</a>{" "}
            compared six measures of AI exposure across 778 occupations.
          </p>
          <p>
            For the gender comparison, we weight group scores by employed people from <a className="underline" href="https://www.bls.gov/cps/cpsaat11.htm">BLS Table 11</a>. The 2025 survey excludes October.
          </p>
        </div>
      </details>
    </div>
  );
}
