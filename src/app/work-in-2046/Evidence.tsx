import registry from "@/data/confirmed-sources.json";
import { jobs, number, roles } from "./model";
import s from "./feature.module.css";

function Study({ id, children }: { id: keyof typeof registry.sources; children: string }) {
  return <a href={registry.sources[id].url}>{children}</a>;
}

export default function Evidence() {
  return <section id="evidence" className={s.chapter}>
    <p className={s.kicker}>Evidence and assumptions</p>
    <h2>Why I expect the first job to change</h2>
    <p className={s.lead}>The evidence is strongest for individual tasks. It gets thinner as we move from one task to a whole shift, a hiring decision or a city. Here is where I made those leaps.</p>
    <div className={s.findings}>
      <section>
        <h3>A fast answer can leave the hard part untouched</h3>
        <p>A <Study id="alibaba-genai-customer-service-2026">randomized trial with 5,940 first-year customer service agents</Study> found that AI access cut time identifying an issue by 7.9%. The whole chat took just 1.1% less time. It was still up to the agent to resolve the problem.</p>
        <p>A <Study id="nber-demirer-musolff-yang-writing-shipping-code-2026">study of software developers</Study> estimated a much larger increase in recorded code changes than in actual releases. That is why I model work delivered to customers. My large long-run decline in support staffing requires software that can actually settle a claim.</p>
      </section>
      <section id="learning">
        <h3>Doing better now and learning for later</h3>
        <p>In a <Study id="brosch-ai-apprentices-2026">trial with 673 German IT apprentices</Study>, access to AI improved performance on two unfamiliar tasks by roughly 26 to 31 percentage points against a group without internet access. The test measured what they could do right then.</p>
        <p>In a <Study id="nber-autor-ai-expertise-patent-2026">three-month experiment with 133 U.S. patent lawyers</Study>, junior lawyers gained more on assisted drafts. On a later editing exercise without AI, researchers found a benefit for senior lawyers but no clear average gain for juniors. I would pay to find out which way of practicing carries over to the next case.</p>
      </section>
      <section>
        <h3>A missing hire is easy to miss</h3>
        <p>In a <Study id="raymond-dillon-ai-assisted-programming-2026">working paper on coding assistants</Study>, researchers used the timing of vendor reviews to study adoption. After a year they estimated 29% lower quarterly technical hiring for firms whose adoption the reviews influenced. They found no detectable change in total technical headcount or separations over that period.</p>
        <p>There is another explanation for a falling junior share. A <Study id="chandar-kleinteeselink-labor-demand-2026">41-country comparison of multinational employers</Study> found that growth in senior employment could change the mix even with no clear fall in the number of juniors. That is why my test tracks who actually starts a job.</p>
      </section>
      <section>
        <h3>The whole economy may look different</h3>
        <p>In the <Study id="stanford-del-indicators-november-2026">Stanford payroll sample</Study>, employment for 22- to 25-year-olds in the most exposed jobs was down 4.2% in October 2026 from a year earlier. Age is an imperfect guide to experience. The <Study id="nyfed-job-postings-ai-2026">New York Fed</Study> found the gap in vacancy trends began before ChatGPT.</p>
        <p><Study id="yale-budgetlab-tracker-dec-2026">Yale’s December tracker</Study> found no clear national break. A <Study id="humlum-vestergaard-denmark-2025">Danish study</Study> found little early change in hours or earnings. And <a href="/map#employer-evidence">95.7% of U.S. businesses using AI</a> reported no change in total employment due to AI in the Census survey. My forecast assumes changes will accumulate over years.</p>
      </section>
      <section>
        <h3>Saving time can mean going home on time</h3>
        <p>A <a href="https://doi.org/10.1097/AJN.0000000000000349">six-month hospital pilot</a> of voice charting reported a drop in incidental overtime from 97 to 48.5 hours per month on one unit. The pilot could not isolate the tool’s effect. A <a href="https://doi.org/10.1056/CAT.23.0404">separate physician study</a> examined draft documentation and supplies no estimate of administrative jobs lost.</p>
        <p>Electrical work offers a useful comparison. <a href="https://www.bls.gov/ooh/construction-and-extraction/electricians.htm">BLS describes four or five years of apprenticeship</a> for most electricians. On a site with missing information the trainee can see when the plan fails. Office teams may have to preserve that opportunity deliberately.</p>
      </section>
      <section>
        <h3>Will customers buy the extra work?</h3>
        <p><Study id="bessen-ai-jobs-demand-2018">James Bessen’s manufacturing histories</Study> show employment can grow as production gets cheaper, then fall when buyers have enough. <Study id="gans-goldfarb-oring-automation-2026">Gans and Goldfarb</Study> explain how a remaining essential task can limit what automation saves.</p>
        <p>That distinction drives my biggest judgment call. A small business may finally afford its own software. A household with a correctly paid bill has little reason to buy a second billing conversation.</p>
      </section>
    </div>

    <div className={s.sourceBlock} id="local-sources">
      <h3>What the Allegheny records tell us</h3>
      <p><a href="https://data.census.gov/table/ACSDT5Y2024.C24010?g=050XX00US42003">Census ACS table C24010</a> counts jobs by the occupation of people who live in the county. The <a href="https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/asrh/cc-est2025-agesex-42.csv">Census age file</a> covers all residents. The share age 65 or older rose from 19.5% in July 2020 to 21.9% in July 2025.</p>
      <p>The <a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/projections/occupational/wda/trwda_ltop.pdf">Pennsylvania outlook for the Three Rivers area</a> projects office support jobs at Allegheny workplaces falling from 93,960 in 2022 to 89,270 in 2032, alongside 9,977 openings a year as people leave the workforce or change occupations. Openings include replacements. The workplace totals include commuters. I use these trends to judge direction, keeping them separate from the resident counts.</p>
      <p>Pay comparisons come from the <a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/county-profiles/allegheny%20county.pdf">December 2026 county profile</a>, page 2. The state updates that file. It reports averages across different occupations within each group.</p>
    </div>

    <div id="math" className={s.sourceBlock}>
      <h3>How I calculated the forecasts</h3>
      <p><strong>United States.</strong> Multiply the number of comparable units of work by the paid time each requires. Divide by annual hours per worker, which I hold constant. If each unit takes 20% less time, a team needs 25% more demand to keep employment level. Checks, overhead and rework count as paid time.</p>
      <p>My inputs are judgments about demand, technology and staffing. They include forces beyond AI. I gave the largest time savings to routine transactions, the smallest to direct care and the strongest demand growth to software. The figures illustrate one path. The demand control changes only the selected job and year. The minute-by-minute stories illustrate work left for an individual, separate from time per unit across a whole occupation.</p>
      <p><strong>Allegheny.</strong> I combined the Census categories into nine groups, keeping groups that share a Census count together. I chose a relative weight for each group in each year. For 2046 I used 131 for healthcare and 72 for office support, starting from 100 each. Multiply each original count by its weight, then divide by the sum of all nine weighted counts. That gives each share. Applying it to the selected workforce gives a headcount. The county weights are independent of the four national forecasts.</p>
      <p>For 2031, I used the state’s 2032 outlook as a check on direction. I then assumed slower growth in computing, continuing growth in care, and deeper cuts to routine office work. Local migration, funding or a major employer moving could overwhelm those assumptions. The alternate workforce totals are sensitivity checks. I have no statistical confidence intervals for these scenarios.</p>
      <details className={s.fold}>
        <summary>All U.S. assumptions and the independent BLS comparison</summary>
        <p>Each cell under a forecast year shows work volume per 100 units in 2025, then the percentage of paid time still required per unit. A value of 110 × 85% gives 93.5 jobs per 100, displayed as 94.</p>
        <table className={s.inputTable}><thead><tr><th>Work</th><th>2031</th><th>2036</th><th>2046</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name}</th>{jobs[r].volume.map((v,i)=><td key={i}>{v} × {jobs[r].time[i]}%</td>)}</tr>)}</tbody>
        </table>
        <p><a href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">BLS employment projections, table 1.2</a> supply the 2025 national estimates. These are the agency’s own 2035 projections. I did not apply an additional automation discount to those projections.</p>
        <table className={s.inputTable}><thead><tr><th>Occupation</th><th>2025</th><th>2035</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name} <small>{jobs[r].soc}</small></th><td>{number(jobs[r].base)}</td><td>{number(jobs[r].bls2035)}</td></tr>)}</tbody>
        </table>
        <p>I use software developers alone for this calculation. The linked JobsData occupation profile also covers software quality assurance analysts and testers.</p>
      </details>
    </div>
    <details className={s.fold}>
      <summary>How I reviewed the JobsData library</summary>
      <p>On December 12, 2026, I screened the 845 records marked verified in the <a href="/research">research library</a>. They had 747 distinct source URLs and 835 detailed notes. Some records cover the same study. I searched the titles, excerpts, findings, methods and limitations by topic, then checked selected original studies and official tables for the claims here. I did not read every full paper.</p>
      <p>I also screened the site’s 20 chart files and its tool and human skill notes. The tool notes are dated, so they informed the examples only. I used the <Study id="atlantic-frum-brynjolfsson-jobs-shock-2026">Frum and Brynjolfsson episode description</Study> as background. I drew no numerical estimates from the interview.</p>
      <p>The <a href="/work-in-2046/reading-index.csv" download>reading index</a> records keyword matches, including conflicting evidence. Matches can overlap. This is an editorial synthesis, without a pooled estimate or a vote across papers. The numbers and examples are my own.</p>
    </details>
  </section>;
}
