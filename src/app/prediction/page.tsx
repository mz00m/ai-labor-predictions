import { Metadata } from "next";
import { getSourceCount } from "@/lib/search-sources";

import ForecastGrid from "@/components/prediction/ForecastGrid";
import PlaceYourPrediction from "@/components/prediction/PlaceYourPrediction";


export const metadata: Metadata = {
  title: "AI and Work in 2030: Editorial Scenarios",
  description:
    "12 editorial scenarios for AI’s impact on jobs, wages, and adoption by 2030, and a place to make your own prediction.",
  alternates: {
    canonical: "/prediction",
  },
  openGraph: {
    title: "AI and Work in 2030: Editorial Scenarios | jobsdata.ai",
    description:
      "Explore 12 editorial scenarios for AI and work, then place your own prediction.",
    type: "article",
  },
};

export default function PredictionPage() {
  const sourceCount = getSourceCount();

  return (
    <div className="space-y-0">
      {/* Hero */}
      <div className="relative overflow-hidden -mx-6 sm:-mx-10 px-6 sm:px-10 pt-6 sm:pt-10 pb-8">
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#5C61F6]/[0.04] blur-3xl" />
          <div className="absolute -top-16 right-0 w-[350px] h-[350px] rounded-full bg-[#F66B5C]/[0.03] blur-3xl" />
        </div>

        <div className="relative max-w-3xl">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-3">
            Editorial scenarios for 2030
          </p>
          <h1 className="publication-title">
            My 2030 Forecast
          </h1>
          <p className="mt-4 text-lg text-[var(--muted)] leading-relaxed max-w-2xl">
            My central scenario: AI changes what people do at work more than
            it changes how many people work. That could still leave big
            differences across occupations and career stages.
          </p>
          <p className="mt-3 text-lg text-[var(--muted)] leading-relaxed max-w-2xl">
            One possibility is that the first signs show up in hiring rather
            than layoffs. Fewer entry-level openings could matter even if
            nationwide employment or median pay barely moves.
          </p>
          <div className="flex items-center gap-4 mt-6">
            <div className="bg-black/[0.03] rounded-lg px-4 py-2.5">
              <p className="text-heading font-black text-[#2E3650]">12</p>
              <p className="text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Scenarios
              </p>
            </div>
            <div className="bg-black/[0.03] rounded-lg px-4 py-2.5">
              <p className="text-heading font-black text-[#2E3650]">
                {sourceCount}+
              </p>
              <p className="text-2xs font-bold uppercase tracking-wider text-[var(--muted)]">
                Library sources
              </p>
            </div>
          </div>
        </div>
      </div>

      <ForecastGrid />
      <PlaceYourPrediction />

      {/* Methodology footer */}
      <section className="border-t border-card pt-8 pb-4">
        <h2 className="text-xl font-bold text-[#2E3650] mb-2">
          Methodology
        </h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
          The scenarios and their ranges are editorial judgments informed by
          research. The ranges show alternatives the site considers plausible;
          they are not confidence intervals, the outputs of a statistical
          model, or a weighted average of the linked studies. The separate
          research charts show what individual sources found.
        </p>
      </section>
    </div>
  );
}
