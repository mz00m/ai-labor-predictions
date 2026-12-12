import Link from "next/link";
import SourceList from "@/components/SourceList";
import TaskExplorerLink from "@/components/TaskExplorerLink";
import ShareCiteBar from "@/components/ShareCiteBar";
import payrolls from "@/data/signals/bls_employment.json";
import creative from "@/data/predictions/displacement/creative-industry.json";
import { creativePayrolls, monthLabel, lostWork } from "@/lib/creative-evidence";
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
  const current = months[months.length - 1];
  return (
    <article className={styles.detail}>
      <header className={styles.heading}>
        <nav aria-label="Breadcrumb"><Link href="/predictions">← Research charts</Link></nav>
        <h1 className="publication-title">{prediction.title}</h1>
        <p className={s.deck}>Metaculus forecasters expect about <b>{Math.abs(latest.value).toFixed(0)}% {latest.value<0?"fewer":"more"} U.S. design jobs</b> in 2030 than in 2025. The studies here can’t tell us how many jobs AI will replace across all creative fields.</p>
        <nav className={s.jump} aria-label="Creative jobs research">
          <a href="#chart">2030 forecast</a>
          <a href="#payrolls">Payrolls</a>
          <a href="#freelance">Freelance work</a>
          <a href="#occupations">13 occupations</a>
          <a href="#sources">Sources</a>
        </nav>
      </header>

      <section className={s.part} id="chart" aria-labelledby="design-title">
        <h2 id="design-title">How the forecast changed</h2>
        <DesignerChart points={forecast}/>
        <p className={s.small}><a href={url("metaculus-designers-2030")}>Metaculus</a> tracks designers on U.S. payrolls across all industries, including graphic, fashion and interior designers. It excludes the self-employed.</p>
        <details>
          <summary>What about advertising agencies?</summary>
          <p>In 2023, <a href={url("forrester-creative-2025")}>Forrester</a> predicted U.S. ad agencies and related firms would lose 32,000 jobs to automation by 2030. That’s 7.5% of agency jobs, including office and sales staff. It attributed nearly a third of those losses to generative AI.</p>
        </details>
      </section>

      <section id="payrolls" className={s.part} aria-labelledby="payroll-title">
        <h2 id="payroll-title">Who’s adding jobs?</h2>
        <p>In {monthLabel(current.month)}, {current.designPct>0 && current.adPct<0
          ? "design firms had more employees than a year earlier. Advertising and public relations firms had fewer."
          : "the two industries had different rates of job growth."} These counts include everyone on staff, from designers to accountants.</p>
        <PayrollChart months={months}/>
        <p className={s.small}>U.S. Bureau of Labor Statistics · <a href={url("bls-ces-design-services")}>Design services</a> · <a href={url("bls-ces-advertising-pr")}>Advertising and PR</a></p>
      </section>

      <section id="freelance" className={s.part} aria-labelledby="freelance-title">
        <h2 id="freelance-title">Are freelancers losing work to AI?</h2>
        <p>An illustrator who loses a book cover assignment can still have a job. Surveys pick up losses that payroll counts miss.</p>
        <figure>
          <figcaption>Who said AI had cost them work?</figcaption>
          <p className={s.small}>Share of people who answered each survey. The surveys asked different groups of people.</p>
          {lostWork.map(({group,share,study,id})=>
            <div key={group+id} className={s.survey}>
              <span>{group}</span><strong>{share}%</strong>
              <div aria-hidden="true"><span style={{width:share+"%"}}/></div>
              <a href={url(id)}>{study}</a>
            </div>)}
        </figure>
        <details>
          <summary>Who answered the surveys?</summary>
          <p>The Association of Illustrators heard from 6,844 illustrators. The Society of Authors had 787 responses across several professions. More than 2,400 authors answered the Authors Guild survey. Half didn’t know whether AI had cost them work.</p>
          <p>People chose to respond. Their answers can’t tell us how often all workers lose assignments, or whether losses rose between the two illustrator surveys.</p>
        </details>
        <details>
          <summary>What are clients paying for?</summary>
          <p>After AI image generators appeared, researchers estimated a <a href={url("nber-creative-ai-2024")}>17% drop in image creation postings</a> on one freelance platform. <a href={url("teutloff-freelancer-demand-shifts-2025")}>A second study</a> found clients also posted fewer requests for writing and translation than earlier trends suggested.</p>
          <p>Other work grew. In 2025, U.S. clients on <a href={url("upwork-in-demand-skills-2026")}>Upwork</a> paid freelancers 95% more in total for AI image generation and editing than in 2024. That figure combines all completed contracts. It can rise even if individual rates fall.</p>
        </details>
        <details>
          <summary>Film, music and games</summary>
          <p>In a 2024 report, <a href="https://animationguild.org/wp-content/uploads/2024/01/Future-Unscripted-The-Impact-of-Generative-Artificial-Intelligence-on-Entertainment-Industry-Jobs-pages-1.pdf#page=10">CVL Economics</a> drew on a survey of 300 industry leaders to estimate how many U.S. jobs generative AI could combine, replace or eliminate by 2026. It put the figure at 21.4% in film, TV and animation, 13.4% in gaming and 8.4% in music and sound recording. The study didn’t count layoffs.</p>
        </details>
      </section>

      <CreativeOccupations />

      <section className={s.part} id="sources" aria-label="Sources and data">
        <h2>Check the evidence</h2>
        <p><a href="/api/v1/creative-jobs" download>Download the chart data (CSV)</a></p>
        <details>
          <summary>What changed in this chart?</summary>
          <p>The old chart combined job postings, art uploads and forecasts for different industries. Its 12% estimate had no common measure. We retired it on December 12, 2026.</p>
          <p>The 2030 line now tracks a single forecast about designer jobs. The monthly payroll chart counts jobs in two industries. The 2035 projections cover individual occupations and include self-employed workers.</p>
        </details>
        <details>
          <summary>All {prediction.sources.length} references</summary>
          <SourceList sources={prediction.sources} selectedTiers={[1,2,3,4]} />
        </details>
        <nav className={s.jump} aria-label="Related research">
          <TaskExplorerLink placement="creative-displacement">Compare tasks by job</TaskExplorerLink>
          <Link href="/predictions/freelancer-rate-impact">Freelance rates</Link>
          <Link href="/suggest">Suggest a study</Link>
        </nav>
      </section>
      <ShareCiteBar slug={prediction.slug} title={prediction.title} unit={prediction.unit} sourceCount={prediction.sources.length} timeHorizon={prediction.timeHorizon} />
    </article>
  );
}
