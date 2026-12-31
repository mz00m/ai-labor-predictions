import { pageMetadata } from "@/lib/share-pages";
import RecentSources from "@/components/RecentSources";
import AboutStats from "@/components/AboutStats";
import { getRecentSources } from "@/lib/sources";

export const metadata = pageMetadata("/about");

export const revalidate = 300;

export default function AboutPage() {
  const recentSources = getRecentSources(20);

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
            How is AI changing work, and who stands to benefit?
          </p>
        </section>

        {/* Mission */}
        <section className="max-w-3xl space-y-4">
          <p className="text-sm font-semibold text-[var(--muted)]">By <a href="#matt" className="underline underline-offset-4">Matt Zieger</a></p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            For years I’ve wanted one place to follow the research on AI and economic opportunity.
            I started JobsData to keep a record of which jobs researchers expected to grow,
            which they thought might disappear and what they predicted would happen to pay.
            I wanted to see how those forecasts held up as the numbers came in.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            JobsData brings together research papers, employer surveys, job postings and payroll
            records. You can <a className="underline underline-offset-4" href="/compare">compare studies</a>,
            check who each one covered and follow the links to the original research.
            The <a className="underline underline-offset-4" href="/track-record">forecast tracker</a> puts
            earlier projections alongside actual employment figures.
          </p>
          <p className="text-md text-[var(--muted)] leading-relaxed">
            If you’re choosing a career or helping someone else choose one, you can{" "}
            <a className="underline underline-offset-4" href="/jobs">look up a job</a> to see what it pays,
            which tasks AI could help with and where those skills might take you next.
            I also built the site for educators, workforce leaders, funders and policymakers
            deciding which skills and training programs to invest in.
          </p>
          <details className="text-md text-[var(--muted)]">
            <summary className="cursor-pointer py-2 font-semibold">How much work do people do with AI?</summary>
            <p className="leading-relaxed">
              In November 2026, <a href="https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK" className="underline underline-offset-4">38.2% of U.S. workers ages 18–64</a> said
              they used generative AI at work. Workers reported that AI helped with{" "}
              <a href="https://fred.stlouisfed.org/series/RPSGENAIASSISTWRKHRSALL" className="underline underline-offset-4">4.7% of hours worked</a>.
            </p>
            <a className="inline-block mt-2 underline" href="/predictions/genai-work-adoption">AI use over time</a>
          </details>
          <details className="text-md text-[var(--muted)]">
            <summary className="cursor-pointer py-2 font-semibold">More about AI and jobs</summary>
            <ul className="space-y-2">
              <li><a className="underline" href="/task-visualizer">Which tasks could AI do?</a></li>
              <li><a className="underline" href="/signals">AI tool downloads and U.S. jobs</a></li>
              <li><a className="underline" href="/task-visualizer/economy">How tasks vary across U.S. jobs</a></li>
              <li><a className="underline" href="/history">How past inventions changed work</a></li>
              <li><a className="underline" href="/j-curve">Why productivity gains take time</a></li>
              <li><a className="underline" href="/demand-elasticity">How lower prices can attract customers</a></li>
            </ul>
          </details>
        </section>

        {/* About Matt */}
        <section id="matt" className="max-w-3xl scroll-mt-20">
          <div className="about-card border border-card rounded-lg p-4 sm:p-6 bg-[var(--background)]">
            <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3">
              Who runs JobsData?
            </h2>
            <p className="text-md text-[var(--muted)] leading-relaxed">
              <a
                href="https://www.linkedin.com/in/mattzieger"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold text-[var(--foreground)] underline hover:text-[var(--accent)] transition-colors"
              >
                Matt Zieger
              </a>{" "}
              started JobsData in February 2026 to help give his kids better career advice as they
              approach college and to make sense of the deluge of daily research on how AI might
              impact jobs and the economy.
            </p>
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3">
              At the time, Matt was Chief Programs Officer at GitLab Foundation. He led the{" "}
              <a className="underline underline-offset-4" href="https://www.gitlabfoundation.org/futureofwork">
                AI for Economic Opportunity Fund
              </a>{" "}and co-founded{" "}
              <a className="underline underline-offset-4" href="https://www.opportunityai.org/about">
                Opportunity AI
              </a>, a network of funders focused on how AI affects jobs and economic mobility.
            </p>
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3">
              In October 2026, Matt joined OpenAI. As an experiment, he handed daily research
              and site updates to his ChatGPT Dot. JobsData remains Matt’s independent project
              and is not affiliated with or endorsed in any way by OpenAI. Seriously.
            </p>
            <div className="mt-5 pt-4 border-t border-card">
              <AboutStats />
            </div>
            <p className="text-md text-[var(--muted)] leading-relaxed mt-3">
              Send Matt (and his agent) a suggestion on{" "}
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
            Vercel Web Analytics counts public page visits. It records which links people use to open job details and whether the page opens. If you choose to answer a feedback prompt, we count your vote, the broad section, and any optional reason you select.
          </p>
          <details className="text-[var(--muted)] leading-relaxed">
            <summary className="cursor-pointer py-2 font-semibold">What stays out of analytics?</summary>
            <p>We exclude private reports, search terms, job choices and account details from task link counts. Those counts don’t use persistent IDs. We remove search parameters and section names from web addresses.</p>
            <p>Page feedback does not ask for names, emails or written comments. Feedback choices contain no search terms, selected job or chart details; feedback is counted by broad page section. Gob messages, assessment answers and source suggestions go through separate systems.</p>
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
