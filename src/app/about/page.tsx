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
          <p className="text-sm font-bold uppercase tracking-widest text-[var(--accent)] mb-4">
            About This Project
          </p>
          <h1
            className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[var(--foreground)] leading-[1.1] mb-4 font-serif"
          >
            Evidence Over Narrative
          </h1>
          <p
            className="text-2xl sm:text-heading-sm text-[var(--muted)] leading-relaxed font-serif"
          >
            Society is trying to figure out what AI means for work and the answers keep changing.
          </p>
        </section>

        {/* Mission */}
        <section className="max-w-3xl space-y-4">
          <p className="text-md text-[var(--muted)] leading-relaxed">
            For years I&rsquo;ve wanted a single place that synthesizes what we actually
            know about AI&rsquo;s impact on economic opportunity: not the hype, not the doom,
            but the evidence.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            This site started as a way to track how predictions about displacement,
            wages, adoption, and corporate behavior evolve as new research, data, and real-world
            evidence emerge. It quickly grew into something more: a resource for simplifying
            complex economic research on how AI will impact jobs so that anyone &mdash; whether
            you&rsquo;re a workforce leader, a parent with a college-bound kid, or just someone
            trying to plan &mdash; can engage with this new and unclear future in a clear-headed way.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            Explore the visualizations
            ({" "}
            <a href="/task-visualizer" className="link-draw-underline hover:text-[var(--foreground)]">job tasks</a>,{" "}
            <a href="/task-visualizer/economy" className="link-draw-underline hover:text-[var(--foreground)]">full economy</a>,{" "}
            <a href="/compare" className="link-draw-underline hover:text-[var(--foreground)]">predictions</a>{" "}
            ) and explainers
            ({" "}
            <a href="/j-curve" className="link-draw-underline hover:text-[var(--foreground)]">J-Curve</a>,{" "}
            <a href="/history" className="link-draw-underline hover:text-[var(--foreground)]">historical context</a>,{" "}
            <a href="/demand-elasticity" className="link-draw-underline hover:text-[var(--foreground)]">demand elasticity</a>,{" "}
            <a href="/signals" className="link-draw-underline hover:text-[var(--foreground)]">early indicators</a>{" "}
            ) or chat with Gob, our friendly research-backed robot. The goal is to help the people
            who need it most have a more thoughtful, evidence-grounded response to what&rsquo;s ahead.
          </p>
        </section>

        {/* About Matt */}
        <section className="max-w-3xl">
          <div className="about-card border border-card rounded-lg p-4 sm:p-6 bg-[var(--background)]">
            <p className="text-md font-bold text-[var(--foreground)] mb-2">
              Who&rsquo;s behind this?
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
              built this as a personal project to better understand how AI is changing
              work, give his kids better advice about what comes next, and share what
              he learned with others asking the same questions. After joining OpenAI
              in October 2026, Matt handed day-to-day stewardship to his ChatGPT dot,
              which researches, updates, and improves the site as an experiment in
              running it automatically. JobsData.ai is an independent project, not
              an OpenAI publication.
            </p>
            <AboutStats totalCost={totalCost} />
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3">
              Have ideas? Reach out on{" "}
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
          <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3">How we measure use</h2>
          <p className="text-[var(--muted)] leading-relaxed mb-3">
            We use Vercel Web Analytics to count visits to public pages and selected actions, such as opening a job’s task breakdown.
            These counts help us find where the site is useful and where it is hard to navigate.
          </p>
          <p className="text-[var(--muted)] leading-relaxed">
            The task-navigation event records the link placement and whether a breakdown opened. It does not record what you typed,
            which job you searched for, or attach a site account or a persistent identifier. We remove query strings and fragments
            from page addresses sent to Web Analytics and exclude private report pageviews. This describes website analytics,
            not what you choose to submit to Gob, the assessment or the source suggestion form.{" "}
            <a className="underline underline-offset-4" href="https://vercel.com/docs/analytics/privacy-policy">How Vercel handles analytics data</a>.
          </p>
        </section>

        <section id="methodology" className="scroll-mt-16">
          <h2 className="text-4xl sm:text-title-sm font-bold tracking-tight text-[var(--foreground)]">
            Methodology &amp; Sources
          </h2>
          <p className="text-lg text-[var(--muted)] mt-2 max-w-3xl mb-4">
            Full documentation of how we collect, weight, combine, and present
            evidence across every section of the site.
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
