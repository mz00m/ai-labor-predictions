import Link from "next/link";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import { getAllPredictions, getLastUpdated } from "@/lib/data-loader";
import { getSourceCount } from "@/lib/search-sources";
import { getAllOccupationSlugs } from "@/lib/assessment/scorecard";
import { JOB_PROFILES } from "@/data/job-tasks";
import NewsTicker from "@/components/NewsTicker";
import FeaturedReads, { featuredReadsWeek } from "@/components/FeaturedReads";
import FunnelStrip from "@/components/FunnelStrip";
import SectionBar from "@/components/SectionBar";
import HeroTriad from "@/components/HeroTriad";
import SplitFlapWord from "@/components/SplitFlapWord";
import ScrollReveal from "@/components/ScrollReveal";
import {
  PredictionsWatermark,
  TaskVisualizerWatermark,
  EconomyFunnelWatermark,
  HistoryTimelineWatermark,
  SignalsWatermark,
  ProductivityWatermark,
  DemandElasticityWatermark,
  ScorecardWatermark,
} from "@/components/section-watermarks";

const predictions = getAllPredictions();
const lastUpdated = getLastUpdated();
const occupationCount = getAllOccupationSlugs().length;
const taskProfileCount = JOB_PROFILES.length;

function formatUpdatedDate(iso: string): string {
  const [y, m, d] = iso.split("-");
  const months = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  return `Updated ${months[parseInt(m, 10) - 1]} ${parseInt(d, 10)}, ${y}`;
}

export default function Home() {
  const totalSources = getSourceCount();

  return (
    <div className="space-y-0">
      {/* Hero */}
      <div className="relative overflow-hidden -mx-6 sm:-mx-10 px-6 sm:px-10 pt-1 pb-0 sm:pt-2 sm:pb-0">
        {/* Background gradient orbs */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-accent/[0.04] blur-3xl" />
          <div className="absolute -top-16 right-0 w-[350px] h-[350px] rounded-full bg-accent/[0.03] blur-3xl" />
          <div className="absolute top-1/3 left-1/3 w-[280px] h-[280px] rounded-full bg-[#3b82f6]/[0.02] blur-3xl" />
          {/* Subtle grid pattern */}
          <svg className="absolute inset-0 w-full h-full opacity-[0.03]" aria-hidden="true">
            <defs>
              <pattern id="hero-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#hero-grid)" />
          </svg>
        </div>

        {/* Content */}
        <div className="relative">
          <p className="text-base font-bold uppercase tracking-widest text-[var(--accent)] mb-4">
            <Link href="/predictions" className="hover:opacity-70 transition-opacity">{predictions.length} predictions</Link> &middot; <Link href="/research" className="hover:opacity-70 transition-opacity">{totalSources} sources</Link>
            <span className="opacity-50 mx-1">&middot;</span>
            <span className="normal-case font-semibold opacity-70">{formatUpdatedDate(lastUpdated)}</span>
          </p>
          <h1 className="text-[42px] sm:text-7xl font-extrabold tracking-tight text-heading leading-[1.05] max-w-4xl">
            How is AI <span className="text-highlight italic">reshaping</span>
            <br className="hidden sm:block" /> the labor market?
          </h1>
          <p className="mt-4 text-lg text-[var(--muted)] leading-relaxed max-w-2xl">
            Track where AI is changing tasks, hiring, and pay. Some studies find weaker hiring in
            specific early-career roles, but that is different from a nationwide loss of jobs.
          </p>
          <p className="mt-3 text-heading-sm sm:text-3xl font-bold text-heading leading-snug max-w-2xl">
            No clear evidence of widespread AI-driven job loss, <SplitFlapWord />
          </p>

          {/* Hero data triad - numbers emerge from behind the ticker, dissolve upward */}
          <HeroTriad />
        </div>

        {/* News Ticker - overlaps the bottom of the numbers, clipping them */}
        <div className="relative z-[3] -mt-6">
          <NewsTicker />
        </div>

        <section aria-labelledby="start-here" className="relative mt-4 mb-6 rounded-xl border border-card bg-[var(--card)] px-4 py-4 sm:px-6">
          <h2 id="start-here" className="text-xs font-bold uppercase tracking-widest text-[var(--muted)]">Start with your question</h2>
          <div className="mt-2 flex flex-wrap gap-x-6 gap-y-3 text-sm font-semibold text-[var(--accent)]">
            <TaskExplorerLink placement="home" className="link-draw-underline">Which parts of my job could AI change? &rarr;</TaskExplorerLink>
            <Link href="/scorecard" className="link-draw-underline">Look up an occupation &rarr;</Link>
            <Link href="/predictions/early-career-employment-decline" className="link-draw-underline">What about getting a first job? &rarr;</Link>
            <Link href="/research" className="link-draw-underline">What does the research say? &rarr;</Link>
          </div>
        </section>

        {/* Essential Reading - compact strip under ticker */}
        <div className="relative mt-4 pb-6">
          <p className="text-xs font-bold uppercase tracking-widest text-[var(--accent)] mb-2">
            Important Reads This Week{" "}
            <span className="opacity-50">|</span>{" "}
            <span className="normal-case font-semibold">
              <time dateTime={featuredReadsWeek}>Week of {new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>
            </span>
            {" "}<span className="opacity-50">|</span>{" "}
            <a href="/learn/reading-list" className="normal-case font-semibold opacity-60 hover:opacity-100 transition-opacity">
              See all &rarr;
            </a>
          </p>
          <FeaturedReads />
        </div>
      </div>

      {/* Evidence Funnel */}
      <section className="mt-20">
        <FunnelStrip />
      </section>

      {/* Featured Section Bars */}
      <div className="mt-10">
        <SectionBar
          title="How Will AI Affect Your Job?"
          description={`AI doesn't replace whole jobs. It automates specific tasks. Explore which parts of ${taskProfileCount} occupations covering ~64% of US employment are exposed and which remain human-dependent.`}
          href="/task-visualizer"
          tag="Task visualizer"
          accentColor="#3ECFAE"
          watermark={<TaskVisualizerWatermark color="#3ECFAE" />}
          stat={{ value: `${taskProfileCount}`, label: "occupations" }}
          featured
        />

        <SectionBar
          title="Look Up Your Occupation's AI Scorecard"
          description="An instant read on one job: what AI is already doing in it, what stays human, and three things worth doing about it. No signup, no email."
          href="/scorecard"
          tag="Scorecard"
          accentColor="#F59E0B"
          watermark={<ScorecardWatermark color="#F59E0B" />}
          stat={{ value: `${occupationCount}`, label: "occupations" }}
          featured
        />

        <SectionBar
          title={`${predictions.length} Predictions for How AI Will Impact Jobs`}
          description={`Displacement, wages, and adoption: each with trend data, source quality ratings, and a weighted estimate from ${totalSources}+ sources.`}
          href="/predictions"
          tag="Predictions"
          accentColor="#6B7BF7"
          watermark={<PredictionsWatermark color="#6B7BF7" />}
          stat={{ value: `${totalSources}+`, label: "sources" }}
          featured
        />

        <SectionBar
          title="What if AI Creates More Jobs Than It Displaces"
          description="If lower costs bring in more customers, firms can grow even as each worker gets more done. Whether they hire more depends on how much demand grows."
          href="/demand-elasticity"
          tag="Demand elasticity"
          accentColor="#34D399"
          watermark={<DemandElasticityWatermark color="#34D399" />}
          featured
        />
      </div>

      {/* Important Concepts divider */}
      <div className="mt-12 mb-2 -mx-6 sm:-mx-10 px-6 sm:px-10">
        <div className="border-t border-strong" />
        <p className="mt-5 text-xs font-bold uppercase tracking-widest text-[var(--muted)] opacity-60">
          Important Concepts
        </p>
      </div>

      {/* Concept Section Bars */}
      <div>
        <ScrollReveal>
          <SectionBar
            title="Why Hasn’t Faster Work Meant Fewer Jobs?"
            description="Compare what AI could do, what workers are using it for, and what researchers have actually measured in hiring and employment."
            href="/j-curve"
            tag="J-Curve"
            accentColor="#F7C96B"
            watermark={<EconomyFunnelWatermark color="#F7C96B" />}
            stat={{ value: "16", label: "studies" }}
          />
        </ScrollReveal>

        <ScrollReveal delay={80}>
          <SectionBar
            title="What Happens When 1 Worker Equals 2"
            description="Workers using AI are 20-40% faster at individual tasks. Economy-wide productivity growth has accelerated too, from about 1.5% a year to 2.2% — but no one can yet show AI caused it. That attribution gap is the key to what comes next."
            href="/productivity"
            tag="Productivity"
            accentColor="#3B4494"
            watermark={<ProductivityWatermark color="#3B4494" />}
            stat={{ value: "+0.7pp", label: "Productivity growth" }}
          />
        </ScrollReveal>

        <ScrollReveal delay={160}>
          <SectionBar
            title="We've Seen This Before"
            description="Steam, electricity, and computers changed who did what work. The gains and losses arrived at different speeds and often went to different people."
            href="/history"
            tag="History"
            accentColor="#9A9AAF"
            watermark={<HistoryTimelineWatermark color="#9A9AAF" />}
          />
        </ScrollReveal>

        <ScrollReveal delay={240}>
          <SectionBar
            title="Early Indicators"
            description="AI tool downloads are surging. PyPI and npm package data, SDK adoption curves, and developer activity signal where automation is landing before the labor data catches up."
            href="/signals"
            tag="Signals"
            accentColor="#F26D6D"
            watermark={<SignalsWatermark color="#F26D6D" />}
            stat={{ value: "Tracked", label: "signals" }}
          />
        </ScrollReveal>
      </div>
    </div>
  );
}
