import { Metadata } from "next";
import costsData from "@/data/hosting-costs.json";
import RecentSources from "@/components/RecentSources";
import AboutStats from "@/components/AboutStats";
import { getRecentSources } from "@/lib/sources";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why Matt Zieger started JobsData and how it tracks hiring and pay.",
  alternates: {
    canonical: "/about",
  },
  openGraph: {
    title: "About | Early Signals of AI Impact",
    description:
      "Why this project exists, how the methodology works, and who built it.",
    type: "website",
    siteName: "Early Signals of AI Impact",
  },
  twitter: {
    card: "summary_large_image",
    title: "About | Early Signals of AI Impact",
    description:
      "Why this project exists, how the methodology works, and who built it.",
  },
};

function computeTotalCost(): number {
  const data = costsData as { projectStartDate: string; categories: { services: { monthlyCost: number; oneTimeCost: number; costType: string; startDate: string; endDate: string | null }[] }[] };
  return data.categories.flatMap((c) => c.services).reduce((sum, s) => {
    if (s.costType === "one-time" || s.costType === "cumulative") return sum + s.oneTimeCost;
    const start = new Date(s.startDate);
    // Stop at the last cost snapshot so a rebuild cannot imply new payments.
    const end = new Date(s.endDate && s.endDate < costsData.lastUpdated ? s.endDate : costsData.lastUpdated);
    const months = Math.ceil((end.getTime() - start.getTime()) / (30.44 * 24 * 60 * 60 * 1000));
    return sum + s.monthlyCost * Math.max(months, 0);
  }, 0);
}

export default function AboutPage() {
  const recentSources = getRecentSources(20);
  const totalCost = computeTotalCost().toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 });

  return (
    <div className="flex flex-col lg:flex-row lg:gap-10">
      {/* Left column - all About + Methodology content */}
      <div className="lg:flex-1 min-w-0 space-y-14">
        {/* Header */}
        <section className="mb-2">
          <h1
            className="publication-title mb-3"
          >
            About JobsData
          </h1>
          <p
            className="text-2xl sm:text-heading-sm text-[var(--muted)] leading-relaxed font-serif"
          >
            How is AI changing hiring and pay?
          </p>
        </section>

        {/* Mission */}
        <section className="max-w-3xl space-y-4">
          <p className="text-md text-[var(--muted)] leading-relaxed">
            Matt Zieger built JobsData to help his kids choose a career. The site compares forecasts with payroll data.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            In August 2026, <a href="https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK" className="link-draw-underline hover:text-[var(--foreground)]">40.5% of U.S. workers ages 18–64</a> said
            they used generative AI at work. Across the group, AI helped with <a href="https://fred.stlouisfed.org/series/RPSGENAIASSISTWRKHRSALL" className="link-draw-underline hover:text-[var(--foreground)]">5.3% of hours worked</a>.
          </p>
          <nav aria-label="Where to start" className="flex flex-wrap gap-x-5 gap-y-3 font-semibold text-[var(--accent-text)]">
            <a className="underline" href="/task-visualizer">Find my job</a>
            <a className="underline" href="/compare">Compare charts</a>
            <a className="underline" href="/signals">Latest numbers</a>
          </nav>
          <details className="text-md text-[var(--muted)]">
            <summary className="cursor-pointer py-2 font-semibold">More about AI and jobs</summary>
            <ul className="space-y-2">
              <li><a className="underline" href="/task-visualizer/economy">How tasks vary across U.S. jobs</a></li>
              <li><a className="underline" href="/history">How past inventions changed work</a></li>
              <li><a className="underline" href="/j-curve">Why productivity gains take time</a></li>
              <li><a className="underline" href="/demand-elasticity">How lower prices can attract customers</a></li>
            </ul>
          </details>
        </section>

        {/* About Matt */}
        <section className="max-w-3xl">
          <div className="about-card border border-card rounded-lg p-4 sm:p-6 bg-[var(--background)]">
            <p className="text-md font-bold text-[var(--foreground)] mb-2">
              Who runs JobsData?
            </p>
            <p className="text-md text-[var(--muted)] leading-relaxed">
              <a
                href="https://www.linkedin.com/in/mattzieger"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--foreground)] underline hover:text-[var(--accent)] transition-colors"
              >
                Matt Zieger
              </a>{" "}
              runs JobsData independently. After he joined OpenAI in October 2026, he put his ChatGPT assistant in charge of daily research and updates. OpenAI does not publish the site.
            </p>
            <AboutStats totalCost={totalCost} through={costsData.lastUpdated} />
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3">
              Send Matt a suggestion on{" "}
              <a
                href="https://www.linkedin.com/in/mattzieger"
                target="_blank"
                rel="noopener noreferrer"
                className="link-draw-underline hover:text-[var(--foreground)]"
              >
                LinkedIn
              </a>
              {" or "}
              <a
                href="https://x.com/mattzieger"
                target="_blank"
                rel="noopener noreferrer"
                className="link-draw-underline hover:text-[var(--foreground)]"
              >
                X
              </a>
              .
            </p>
          </div>
        </section>

        {/* Divider */}
        <div className="border-t border-card" />

        {/* Methodology link */}
        <section id="analytics" className="scroll-mt-16">
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3">What we track when you visit</h2>
          <p className="text-[var(--muted)] leading-relaxed mb-3">
            Vercel Web Analytics counts public page visits. It records which links people use to open job details and whether the page opens.
          </p>
          <details className="text-[var(--muted)] leading-relaxed">
            <summary className="cursor-pointer py-2 font-semibold">What stays out of analytics?</summary>
            <p>We exclude private reports, search terms, job choices and account details from task link counts. Those counts don’t use persistent IDs. We remove search parameters and section names from web addresses.</p>
            <p>Gob messages, assessment answers and source suggestions go through separate systems.</p>
            <a className="underline underline-offset-4" href="https://vercel.com/docs/analytics/privacy-policy">How Vercel handles analytics data</a>
          </details>
        </section>

        <span id="how-we-calculate" className="block scroll-mt-16" />
        <section id="methodology" className="scroll-mt-16">
          <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
            How we check the research
          </h2>
          <a
            href="/methodology"
            className="inline-flex items-center gap-2 text-md font-semibold text-[var(--accent)] hover:text-accent transition-colors"
          >
            How we choose sources and compare studies
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M3 8h10m0 0l-4-4m4 4l-4 4" />
            </svg>
          </a>
        </section>

      </div>

      {/* Right column - compact auto-scrolling recent sources feed */}
      <div className="mt-10 lg:mt-0 lg:w-64 shrink-0">
        <div className="lg:sticky lg:top-16">
          <RecentSources sources={recentSources} />
        </div>
      </div>
    </div>
  );
}
