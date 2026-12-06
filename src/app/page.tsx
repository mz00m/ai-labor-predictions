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
      {/* One answer and one primary way in */}
      <header className="relative border-b border-card pb-10 pt-5 sm:pb-14 sm:pt-8">
        <p className="mb-4 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
          AI and jobs · {formatUpdatedDate(lastUpdated)}
        </p>
        <h1 className="max-w-4xl text-[42px] font-extrabold leading-[1.06] tracking-tight text-heading sm:text-7xl">
          AI is changing work. <span className="text-highlight">Widespread job losses aren’t clear yet.</span>
        </h1>
        <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[var(--muted)]">
          Some studies find weaker hiring or employment for young workers in AI-exposed occupations.
          That is not the same as measuring nationwide job losses caused by AI.
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="#what-we-know" className="rounded-lg bg-[var(--foreground)] px-5 py-3 text-sm font-bold text-[var(--background)] focus-visible:outline-2 focus-visible:outline-offset-4">
            See what the evidence says &darr;
          </Link>
          <TaskExplorerLink placement="home" className="link-draw-underline py-2 text-sm font-semibold text-[var(--accent-text)]">
            Explore how AI could change your job &rarr;
          </TaskExplorerLink>
        </div>
      </header>

      <section id="what-we-know" aria-label="What the evidence says" className="mt-9 scroll-mt-24">
        <FunnelStrip />
      </section>

      <div className="mt-10 border-t border-card pt-6">
        <p className="mb-2 flex flex-wrap items-baseline gap-x-2 text-xs font-bold uppercase tracking-widest text-[var(--accent)]">
          Important Reads This Week
          <span className="normal-case font-semibold">
            <time dateTime={featuredReadsWeek}>Week of {new Date(featuredReadsWeek + "T12:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" })}</time>
          </span>
          <Link href="/learn/reading-list" className="normal-case font-semibold underline underline-offset-4">See all &rarr;</Link>
        </p>
        <FeaturedReads />
      </div>

      <details className="mt-8 rounded-xl border border-card p-4 sm:px-6">
        <summary className="cursor-pointer font-semibold">More benchmarks and headlines</summary>
        <p className="mt-3 text-sm text-[var(--muted)]">How much do we know? Not enough <SplitFlapWord /></p>
        <HeroTriad />
        <NewsTicker />
      </details>

      {/* Featured Section Bars */}
      <div className="mt-10">
        <SectionBar
          title="How Will AI Affect Your Job?"
          description={`Explore the tasks in ${taskProfileCount} occupations and see where modeled AI exposure is higher or lower.`}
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
          description={`Compare displacement, wages, and adoption. See the underlying studies and what each measure can tell you.`}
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
            description="Compare a dated snapshot of developer downloads with separately dated U.S. payroll data. Downloads don’t measure jobs lost or tools deployed."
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
