import Link from "next/link";
import SourceList from "@/components/SourceList";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import ShareCiteBar from "@/components/ShareCiteBar";
import payrolls from "@/data/signals/bls_employment.json";
import creative from "@/data/predictions/displacement/creative-industry.json";
import { creativePayrolls, lostWork } from "@/lib/creative-evidence";
import type { Prediction } from "@/lib/types";
import { DesignerChart, PayrollChart } from "./CreativeCharts";
import CreativeOccupations from "./CreativeOccupations";
import s from "./Creative.module.css";
import styles from "../VisualFirst.module.css";

const months = creativePayrolls(payrolls.series);
const forecast = creative.history;
const latest = forecast[forecast.length-1];

export default function CreativeEvidence({ prediction }: { prediction: Prediction }) {
  const sources = new Map(prediction.sources.map(s=>[s.id,s.url]));
  const url = (id: string) => sources.get(id)!;
  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{prediction.title}</h1>
        <p className={s.deck}>Forecasters expect about <b>{Math.abs(latest.value).toFixed(0)}% {latest.value<0?"fewer":"more"} U.S. design jobs</b> in 2030 than in 2025.</p>
        <nav className={s.jump} aria-label="Creative jobs research">
          <a href="#payrolls">Jobs today</a>
          <a href="#chart">2030 forecast</a>
          <a href="#freelance">Freelance work</a>
          <a href="#occupations">Compare 13 jobs</a>
          <a href="#sources">Sources</a>
          <Link href="/jobs/graphic-designers">Graphic design careers →</Link>
        </nav>
      </header>

      <section id="payrolls" className={s.part} aria-labelledby="payroll-title">
        <h2 id="payroll-title">Which firms are adding jobs?</h2>
        <PayrollChart months={months}/>
        <p className={s.small}>U.S. Bureau of Labor Statistics · <a href={url("bls-ces-design-services")}>Design services</a> · <a href={url("bls-ces-advertising-pr")}>Advertising and PR</a></p>
      </section>

      <section className={s.part} id="chart" aria-labelledby="design-title">
        <h2 id="design-title">The outlook for designers</h2>
        <DesignerChart points={forecast}/>
        <p className={s.small}><a href={url("metaculus-designers-2030")}>Metaculus forecast</a> · Includes changes for any reason.</p>
        <details>
          <summary>How much of the change comes from AI?</summary>
          <p>We don’t know. The forecast counts all U.S. design jobs on company payrolls, including graphic, fashion and interior designers. It leaves out self-employed designers.</p>
        </details>
        <details>
          <summary>What about advertising agencies?</summary>
          <p>In 2023, <a href={url("forrester-creative-2025")}>Forrester</a> predicted automation would cost U.S. ad agencies and related firms 32,000 jobs by 2030 (7.5%). It put nearly a third of those losses down to generative AI.</p>
        </details>
      </section>

      <section id="freelance" className={s.part} aria-labelledby="freelance-title">
        <h2 id="freelance-title">Are freelancers losing work to AI?</h2>
        <p>Yes. About 1 in 3 illustrators in a 2025 survey said AI had cost them work.</p>
        <figure>
          <figcaption>Share of respondents who lost work to AI</figcaption>
          {lostWork.map(({group,share,study,id})=>
            <div key={group+id} className={s.survey}>
              <span>{group}</span><strong>{share}%</strong>
              <div aria-hidden="true"><span style={{width:share+"%"}}/></div>
              <a href={url(id)}>{study}</a>
            </div>)}
        </figure>
        <details>
          <summary>Who answered the surveys?</summary>
          <p>6,844 illustrators answered the 2025 survey. The 2024 survey reached 787 people across several professions. Over 2,400 authors answered in 2023. Half were unsure whether AI had cost them work.</p>
          <p>Different people volunteered each year, so these results can’t show a trend.</p>
        </details>
        <details>
          <summary>What are clients paying for?</summary>
          <p>After AI image tools arrived, clients on one platform posted <a href={url("nber-creative-ai-2024")}>17% fewer image jobs</a>, researchers estimate. Requests for <a href={url("teutloff-freelancer-demand-shifts-2025")}>writing and translation</a> also fell below expectations.</p>
          <p>U.S. clients on <a href={url("upwork-in-demand-skills-2026")}>Upwork</a> spent 95% more on AI image creation and editing in 2025 than in 2024. That’s total spending across all freelancers.</p>
        </details>
        <details>
          <summary>Film, music and games</summary>
          <p>In 2024, <a href="https://animationguild.org/wp-content/uploads/2024/01/Future-Unscripted-The-Impact-of-Generative-Artificial-Intelligence-on-Entertainment-Industry-Jobs-pages-1.pdf#page=10">CVL Economics</a> asked 300 industry leaders which U.S. jobs AI might combine or replace by 2026. It estimated 21.4% in film, TV and animation, 13.4% in games and 8.4% in music and sound.</p>
        </details>
      </section>

      <CreativeOccupations />

      <section className={s.part} id="sources" aria-label="Sources and data">
        <h2>Sources and data</h2>
        <p><a href="/api/v1/creative-jobs" download>Download the chart data (CSV)</a></p>
        <details>
          <summary>Why did the 12% estimate disappear?</summary>
          <p>It mixed job ads, art uploads and industry forecasts. Those figures couldn’t tell us how many jobs AI would replace. We removed the estimate on December 12, 2026.</p>
        </details>
        <details>
          <summary>All {prediction.sources.length} references</summary>
          <SourceList sources={prediction.sources} selectedTiers={[1,2,3,4]} />
        </details>
        <nav className={s.jump} aria-label="Related research">
          <TaskExplorerLink placement="creative-displacement">Compare tasks by job</TaskExplorerLink>
          <Link href="/growth">Job gains, hiring and new firms</Link>
          <Link href="/predictions/freelancer-rate-impact">Freelance rates</Link>
          <Link href="/suggest">Suggest a study</Link>
        </nav>
      </section>
      <ShareCiteBar slug={prediction.slug} title={prediction.title} unit={prediction.unit} sourceCount={prediction.sources.length} timeHorizon={prediction.timeHorizon} />
    </article>
  );
}
