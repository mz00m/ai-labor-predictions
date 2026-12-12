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
    question: "155.5 million U.S. jobs by occupation and income",
    description: "Each bar is an occupation group sized by employment. Color shows income tier. Click any bar to see a task-by-task automation breakdown for that job.",
  },
  {
    id: "explorer",
    label: "Year Explorer",
    question: "When do modeled AI costs fall below wages?",
    description: "Each bar shows the share of modeled task time that crosses the cost threshold. Change the cost decline assumption to test sensitivity. Demand assumptions and surveyed expectations provide context; they don’t turn cost parity into a jobs forecast.",
  },
  {
    id: "strata",
    label: "By Income",
    question: "Cost crossover hits different income levels on different timelines",
    description: "The automation wave chart shows where pressure concentrates first, across different cost assumptions, not statistical confidence intervals. Each income tier below is broken out with its top occupation groups, projected cost crossover at 2028/2032/2036, demand elasticity, and CFO replace/enhance signals. Click any occupation row to explore its individual tasks.",
  },
  {
    id: "adaptability",
    label: "Adaptability",
    question: "AI exposure and worker adaptability are positively correlated, but not for everyone",
    description: "Manning and Aguirre combine occupation-level exposure and estimated transition resources. These averages are not a measure of any individual’s savings, skills, or chance of finding another job.",
  },
  {
    id: "gender",
    label: "By Gender",
    question: "Women's occupational concentration puts them in higher-exposure roles",
    description: "Women are concentrated in clerical, admin, and healthcare support roles with high information-processing task loads. This gap reflects where women work today, not inherent vulnerability. Occupational mobility moderates the actual impact. Click any bar to explore that job's tasks.",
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
        caption={activeSection === "overview"
          ? "Bars show the number of workers, and color shows the income tier. Select a bar to explore its tasks."
          : "Exposure and modeled cost crossover are not observed job losses."}
        context={activeSection === "overview" ? undefined : <p>{currentSection.description}</p>}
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
      <div className="mt-12 pt-8 border-t border-card">
        <h3 className="text-md font-semibold text-[var(--foreground)] mb-2">
          About this analysis
        </h3>
        <div className="text-sm text-[var(--muted)] space-y-2 max-w-2xl">
          <p>
            Employment data from the Bureau of Labor Statistics Occupational Employment and Wage
            Statistics (OEWS), May 2025. Income tiers based on median annual wage: lower income
            (under $38.5K), middle income ($38.5K-$75K), higher income (over $75K).
          </p>
          <p>
            Task composition for each occupation group is estimated from O*NET Generalized Work
            Activities data, aggregated across detailed occupations within each major SOC group.
            Automation projections use the same compute-cost-versus-human-wage crossover model as
            the{" "}
            <a href="/task-visualizer" className="underline hover:text-[var(--foreground)]">
              individual job task visualizer
            </a>
            , with category-level cost decline rates derived from observed AI inference cost trends.
          </p>
          <p>
            This simulation covers broad occupation groups. Its assumptions differ from the five-factor scores on the{" "}
            <a className="underline" href="/map#methodology">regional map and job profiles</a>.
            The{" "}
            <a href="https://budgetlab.yale.edu/research/labor-market-ai-exposure-what-do-we-know" className="underline">Yale Budget Lab</a>{" "}
            compared six measures of AI exposure across 778 occupations.
            Differences between measures are one reason to treat estimates of exposure cautiously.
          </p>
          <p>
            Gender composition from BLS Current Population Survey 2025 annual averages (Table 11).
          </p>
          <p>
            <strong className="text-[var(--foreground)]">Critical caveat:</strong> Task automation
            does not equal job loss. These projections show economic incentive to automate, not
            actual displacement. Real-world adoption is moderated by: organizational inertia (1-5
            year deployment lags), regulatory barriers (especially healthcare, legal, finance),
            O-ring complementarity (partial automation may increase remaining-task value), induced
            demand (cheaper services expand markets), and new task creation.
          </p>
        </div>
      </div>
    </div>
  );
}
