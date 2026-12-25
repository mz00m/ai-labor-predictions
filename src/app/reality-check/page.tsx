import Link from "next/link";
import { pageMetadata } from "@/lib/share-pages";
import { comparisons, cps, evidence as e, furtherReading as furman, readings, replication, checked } from "@/lib/reality-check";
import EmploymentComparison from "./EmploymentComparison";
import s from "./reality.module.css";

export const metadata = pageMetadata("/reality-check");

const dataset = {
  "@context": "https://schema.org", "@type": "Dataset",
  name: "AI jobs reality check — U.S. employment by age, sex and education",
  url: "https://jobsdata.ai/reality-check", dateModified: checked,
  description: "Employment rates from the U.S. Current Population Survey for 2019 and December 2025 through November 2026. Includes labor force participation and unemployment contributions, in percentage points.",
  creator: { "@type": "Organization", name: "JobsData", url: "https://jobsdata.ai" },
  citation: [cps, e.eig.url],
  distribution: { "@type": "DataDownload", contentUrl: "https://jobsdata.ai/api/v1/reality-check", encodingFormat: "application/json" },
};

function Citation({ entry }: { entry: typeof e[keyof typeof e] }) {
  return <a className={s.citation} href={entry.url}>{entry.publisher} · {entry.locator}</a>;
}

export default function RealityCheck() {
  return <article className={s.page}>
    <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(dataset).replace(/</g, "\\u003c") }} />
    <header className={s.head}>
      <div className={s.mast}><span>AI jobs reality check</span><time dateTime={checked}>Dec 25, 2026</time></div>
      <h1 className="publication-title">Is AI taking jobs from young workers?</h1>
      <p>Among Americans ages 22–29, the share employed fell most for women without a bachelor’s degree, from 67.7% to 65.4%. It rose slightly for men with a degree, the group most exposed to AI. These comparisons can’t tell us what role AI played.</p>
    </header>

    <EmploymentComparison groups={comparisons} />

    <div className={s.sources}>
      <p>Inspired by <a href={e.eig.url}>{e.eig.title}</a> by Ben Glasner, Nathan Goldschlag and Cardiff Garcia at the Economic Innovation Group, December 24, 2026. We checked their findings against the original Census data.</p>
      <details>
        <summary>How we checked the numbers</summary>
        <p>JobsData reproduced the 16 rates in Figure 4 from 24 monthly <a href={cps}>Census survey files</a>. We counted everyone in each civilian, noninstitutional population group, including people who were out of work and weren’t looking. A bachelor’s degree or higher counts as a degree here.</p>
        <p>We applied the final person weight (PWSSWGT) within each month, then averaged monthly shares for January–December 2019 and December 2025–November 2026. We subtracted the rates before rounding. The change in the employed share equals the change in participation minus the change in the unemployed share of the population.</p>
        <p>These are survey estimates. We haven’t calculated sampling intervals. Changes describe groups of people over time. They do not follow the same individuals or establish a cause.</p>
        <p><a href={replication}>Replication code</a> · <a href="/api/v1/reality-check">Group estimates and sample counts (JSON)</a></p>
      </details>
    </div>

    <section className={s.section} id="exposure">
      <h2>Why payrolls and employment rates differ</h2>
      <div className={s.pair}>
        <div>
          <h3>Start with people</h3>
          <p>The Economic Innovation Group (EIG) counted people ages 22–29, including those without jobs. Among those working, men with a bachelor’s or higher had the highest average AI exposure score. Their employment rate rose slightly from 2019.</p>
          <dl className={s.score}>
            {comparisons.filter(r => r.exposure !== null).sort((a,b) => b.exposure! - a.exposure!).map(r =>
              <div key={r.sex + r.bachelors}><dt>{r.sex} {r.bachelors ? "with a bachelor’s or higher" : "without a bachelor’s"}</dt><dd>{r.exposure!.toFixed(3)}</dd></div>)}
          </dl>
          <p className={s.note}>Scores run from 0 to 1 and measure task overlap with AI, regardless of whether anyone used it. EIG calculated them for December 2025 through November 2026.</p>
          <Citation entry={e.eig} />
        </div>
        <div>
          <h3>Start with employers</h3>
          <p>Stanford tracked payrolls at the same U.S. firms from November 2025 to November 2026. Among workers ages 22–25, employment fell more in the occupations most exposed to AI.</p>
          <dl className={s.score}>
            <div><dt>Most exposed jobs</dt><dd>−4.2%</dd></div>
            <div><dt>Least exposed jobs</dt><dd>−1.3%</dd></div>
          </dl>
          <p>The gap was <strong>2.9 percentage points</strong>. Payrolls can shrink when firms hire fewer people or when more people leave.</p>
          <p className={s.note}>One study compares the share of people working. The other compares changes in payroll counts. The ages and time periods also differ. Neither isolates AI’s effect.</p>
          <Citation entry={e.stanford} />
        </div>
      </div>
      <details className={s.research}>
        <summary>Three studies that test the explanation</summary>
        <p><strong>When did the decline start?</strong> In U.S. occupations with high measured AI use, the ratio of workers ages 20–24 to those ages 35–44 was already 15% below its 2014–19 average in 2022. By 2025 it was 20% below. The study grouped past jobs using later Claude usage. It couldn’t clearly distinguish a further decline after ChatGPT’s release. <Citation entry={e.timing} /></p>
        <p><strong>What if exposure changed?</strong> A second U.S. study compared the first halves of 2023 and 2026. Employment among 18–29-year-olds fell more in occupations where AI capabilities advanced more. The authors couldn’t establish a clear difference between workers with and without a degree. <Citation entry={e.exposure} /></p>
        <p><strong>What if the older group grew?</strong> In South Korea, workers ages 20–29 lost share in more exposed occupations as the number of workers ages 35–54 rose. The researchers found no clear decline in the younger group’s headcount. <Citation entry={e.korea} /></p>
        <p className={s.note}>These preprints examine associations. <Link href="/predictions/early-career-employment-decline">Explore the early-career evidence</Link></p>
      </details>
    </section>

    <section className={s.section} id="baselines">
      <h2>Did computer and software jobs fall 5% or 10%?</h2>
      <p>In <a href={furman.industry.url}>{furman.industry.title}</a>, Jason Furman of Econvitals uses two benchmarks to assess employment in nine U.S. computer and software industries.</p>
      <div className={s.pair}>
        <div>
          <h3>About 5% below the peak</h3>
          <p>Employment peaked in December 2022. Furman reported in December 2026 that these industries had about 5% fewer jobs than at that peak.</p>
        </div>
        <div>
          <h3>About 10% below trend</h3>
          <p>For August–October 2026, Furman compared payrolls with the path suggested by pre-pandemic growth, adjusted for overall private employment. The gap includes jobs the trend projected but employers may never have added.</p>
        </div>
      </div>
      <p className={s.note}>Furman used <a href="https://www.bls.gov/ces/">BLS payroll data</a> for workers of all ages. Figure 1 shows the trend comparison. Neither number tells us how many people lost jobs because of AI.</p>
      <details className={s.research}>
        <summary>Two more perspectives from Jason Furman at Econvitals</summary>
        <p><a href={furman.aging.url}>{furman.aging.title}</a> (November 25, 2026). Furman shows how an older population can lower the national employment rate even when rates within age groups barely change. His age groups differ from EIG’s.</p>
        <p><a href={furman.firstJob.url}>{furman.firstJob.title}</a> (November 1, 2026). In this personal essay, Furman recalls his early work at the Council of Economic Advisers and asks how junior staff will learn if AI takes over their training tasks.</p>
      </details>
    </section>

    <section className={s.section} id="employers">
      <h2>How often do employers blame AI?</h2>
      <p>In a 2026 OECD survey, <strong>39% of employers using AI</strong> said they grew their workforce in the past year. Another 11% said they cut staff. The answer depends on who you count.</p>
      <ol className={s.steps}>
        <li><b>11%</b>of adopters reported reducing staff.</li>
        <li><b>9%</b>of that smaller group said AI played a major role.</li>
        <li><b>≈1%</b>of all adopters said AI played a major role in cuts.</li>
      </ol>
      <p className={s.note}>11% × 9% ≈ 1%. These shares count employers. A small firm and a large firm can report very different numbers of jobs lost. The survey missed businesses that closed.</p>
      <details className={s.research}>
        <summary>Were beginners hit harder?</summary>
        <p>Among employers that attributed <em>any</em> role to AI in staff reductions, 47% said early-career workers were hit harder. That represented 1.7% of all adopters. This broader question includes both major and minor roles for AI. The comparison excludes Japan and the subgroup is small.</p>
      </details>
      <Citation entry={e.oecd} />
    </section>

    <section className={s.section} id="indicators">
      <h2>Seven checks on the U.S. job market</h2>
      <p>Open a measure for its time period, calculation and original source. Each answers a different question.</p>
      <div className={s.indicators}>
        {readings.map(r => <details key={r.id} id={r.id} className={s.measure}>
          <summary>
            <span><b>{r.label}</b><small>{r.kind}</small></span>
            <span><strong>{r.display}</strong><small>{r.unit}</small></span>
            <span>{r.period}</span>
          </summary>
          <div>
            <p>{r.finding} {r.limit}</p>
            <p className={s.note}>{r.calculation}</p>
            <a href={r.source.url}>{r.source.publisher} · {r.source.locator} · {r.source.datePublished}</a>
          </div>
        </details>)}
      </div>
    </section>
    <section className={s.section} id="gains">
      <h2>Can a matching tool help people find work?</h2>
      <p>In Switzerland, researchers randomly varied whether placement staff could see an algorithm’s recommendation across 2,000 refugee cases. Adult case members spent <strong>2.19 percentage points more of their first three years employed</strong> when staff could use the tool.</p>
      <p className={s.note}>The control group worked 22.3% of months on average. The 95% confidence interval for the increase was 0.05 to 4.33 points. This trial tested a particular placement tool. It can’t tell us how many new jobs the economy gained.</p>
      <Citation entry={e.swiss} />
    </section>
    <nav className={s.more} aria-label="Further evidence">
      <Link href="/growth">Job gains and hiring</Link>
      <Link href="/predictions/overall-us-displacement">U.S. employment</Link>
      <Link href="/research">Research library</Link>
      <a href="/api/v1/reality-check">Data and sources (JSON)</a>
    </nav>
  </article>;
}
