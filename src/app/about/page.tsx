import { Metadata } from "next";
import costsData from "@/data/hosting-costs.json";
import RecentSources from "@/components/RecentSources";
import AboutStats from "@/components/AboutStats";
import { getRecentSources } from "@/lib/sources";

export const metadata: Metadata = {
  title: "About",
  description:
    "Why this project exists, how the methodology works, and who built it. A synthesis of AI-and-labor data for workforce, education, philanthropy, and policy leaders.",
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
    const end = s.endDate ? new Date(s.endDate) : new Date();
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
            Does using AI at work change what people earn or who gets hired?
          </p>
        </section>

        {/* Mission */}
        <section className="max-w-3xl space-y-4">
          <p className="text-md text-[var(--muted)] leading-relaxed">
            Matt Zieger started JobsData to give his kids better career advice. He wanted to see how
            predictions about hiring and wages held up as new payroll figures came in.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            In August 2026, <a href="https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK" className="link-draw-underline hover:text-[var(--foreground)]">40.5% of U.S. workers ages 18–64</a> said
            they used generative AI at work. Across all workers surveyed, AI helped with <a href="https://fred.stlouisfed.org/series/RPSGENAIASSISTWRKHRSALL" className="link-draw-underline hover:text-[var(--foreground)]">5.3% of hours worked</a>.
            Neither figure tells us whether an employer cut jobs.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            Start with <a href="/task-visualizer" className="link-draw-underline hover:text-[var(--foreground)]">the tasks in your job</a>.
            You can also <a href="/compare" className="link-draw-underline hover:text-[var(--foreground)]">compare research charts</a> or
            see <a href="/task-visualizer/economy" className="link-draw-underline hover:text-[var(--foreground)]">how work differs across the U.S. economy</a>.
            Ask Gob, the site’s AI assistant, to help you find a study.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            To see why forecasts differ, look at <a href="/history" className="link-draw-underline hover:text-[var(--foreground)]">past inventions</a>,
            {" "}<a href="/j-curve" className="link-draw-underline hover:text-[var(--foreground)]">why productivity gains take time</a> and
            {" "}<a href="/demand-elasticity" className="link-draw-underline hover:text-[var(--foreground)]">how lower prices can bring in more customers</a>.
            The <a href="/signals" className="link-draw-underline hover:text-[var(--foreground)]">latest indicators</a> show what’s changing now.
          </p>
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
              built the site as a personal project. After he joined OpenAI in October 2026,
              he turned the daily research and site updates over to his ChatGPT dot as an experiment.
              JobsData.ai remains independent. OpenAI does not publish it.
            </p>
            <AboutStats totalCost={totalCost} />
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
            We use Vercel Web Analytics to count visits to public pages and see which links help people
            find a job’s task breakdown. We record where the link appeared and whether the breakdown opened.
            That count excludes your search terms, the job you chose, account details and persistent identifiers.
          </p>
          <p className="text-[var(--muted)] leading-relaxed">
            We strip search parameters and section names from the web addresses we send to Vercel.
            We exclude visits to private reports. These limits apply to website analytics only.
            Messages you send to Gob, assessment answers and source suggestions are separate.{" "}
            <a className="underline underline-offset-4" href="https://vercel.com/docs/analytics/privacy-policy">How Vercel handles analytics data</a>.
          </p>
        </section>

        <span id="how-we-calculate" className="block scroll-mt-16" />
        <section id="methodology" className="scroll-mt-16">
          <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
            How we check the research
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-3xl mb-4">
            Two studies can ask different questions about the same job. See how we choose sources and when we keep estimates separate.
          </p>
          <a
            href="/methodology"
            className="inline-flex items-center gap-2 text-md font-semibold text-[var(--accent)] hover:text-accent transition-colors"
          >
            Read the full methodology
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
