import { pageMetadata } from "@/lib/share-pages";

import GrowthSnapshot from "@/components/growth/GrowthSnapshot";
import ForecastGrid from "@/components/prediction/ForecastGrid";
import PlaceYourPrediction from "@/components/prediction/PlaceYourPrediction";


export const metadata = pageMetadata("/prediction");

export default function PredictionPage() {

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
            JobsData estimates
          </p>
          <h1 className="publication-title">
            How could AI change work by 2030?
          </h1>
          <p className="mt-4 text-lg text-[var(--muted)] leading-relaxed max-w-2xl">
            I expect AI to change more tasks than jobs.
          </p>
        </div>
      </div>

      <GrowthSnapshot />
      <p className="my-6 text-base"><a className="font-semibold underline text-accent-text" href="/work-in-2046#outlook">See which jobs could grow or shrink through 2046 →</a></p>
      <ForecastGrid />
      <PlaceYourPrediction />

      {/* Methodology footer */}
      <section className="border-t border-card pt-8 pb-4">
        <h2 className="text-xl font-bold text-[#2E3650] mb-2">
          Where do these estimates come from?
        </h2>
        <p className="text-sm text-[var(--muted)] leading-relaxed max-w-2xl">
          The ranges reflect our reading of the research. <a className="underline" href="/track-record#jobsdata">How will we check these predictions?</a>
        </p>
      </section>
    </div>
  );
}
