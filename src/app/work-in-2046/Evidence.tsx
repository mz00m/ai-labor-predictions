import registry from "@/data/confirmed-sources.json";
import { jobs, number, roles, years, rates, paceLabel, paces } from "./model";
import s from "./feature.module.css";

function Study({ id, children }: { id: keyof typeof registry.sources; children: string }) {
  return <a href={registry.sources[id].url}>{children}</a>;
}

export default function Evidence() {
  return <section id="evidence" className={s.chapter}>
    <p className={s.kicker}>Research</p>
    <h2>Are employers already cutting jobs?</h2>
    <p className={s.lead}>Most say AI hasn’t changed their staff size. In a <a href="/map#employer-evidence">U.S. Census Bureau survey</a>, 95.7% of businesses using AI reported no change due to AI in the previous six months. But a steady staff count can hide a slowdown in hiring.</p>
    <div className={s.findings}>
      <section>
        <h3>Fewer people got hired</h3>
        <p>One <Study id="raymond-dillon-ai-assisted-programming-2026">working paper</Study> studied companies that started using an AI coding tool because of a scheduled review of their software suppliers.</p>
        <p>A year later, researchers estimated those companies hired <strong>29% fewer technical workers</strong> that quarter than they would have without the tool. The slowdown hit junior coding roles hardest. Researchers found no clear change in total technical staff or how many people left.</p>
      </section>
      <section id="learning">
        <h3>Did beginners learn more?</h3>
        <p>In a <Study id="nber-autor-ai-expertise-patent-2026">trial with 133 U.S. patent lawyers</Study>, junior lawyers saw the biggest improvement in their drafts with AI. When they later edited without AI, only senior lawyers showed a clear average gain.</p>
        <p><strong>Can a new hire spot a mistake on their own?</strong> That’s the skill I’d test before handing someone more responsibility.</p>
      </section>
    </div>
    <details className={s.fold}>
      <summary>How much time do workers actually save?</summary>
      <p><strong>Customer service.</strong> In a <Study id="alibaba-genai-customer-service-2026">randomized trial with 5,940 first-year agents</Study>, AI access cut the time to identify the customer’s problem by 7.9%. The whole chat took just 1.1% less time. My forecast assumes that AI will eventually handle many routine refunds from start to finish.</p>
      <p><strong>Software.</strong> A <Study id="nber-demirer-musolff-yang-writing-shipping-code-2026">study of developers</Study> found that code changes grew much faster than the number of updates users received. Testing and fixing a change still take time.</p>
      <p><strong>Nursing.</strong> When nurses began dictating notes in a <a href="https://doi.org/10.1097/AJN.0000000000000349">six-month trial</a>, unplanned overtime on one unit fell from 97 to 48.5 hours a month. Other changes may have helped. A <a href="https://doi.org/10.1056/CAT.23.0404">study of doctors’ notes</a> gave no estimate of administrative jobs lost.</p>
    </details>
    <details className={s.fold}>
      <summary>What about young workers in other fields?</summary>
      <p>In <Study id="stanford-del-indicators-november-2026">Stanford’s payroll data</Study>, employment among 22- to 25-year-olds in jobs most exposed to AI fell 4.2% in the year to October 2026. Age tells us little about a person’s experience. The <Study id="nyfed-job-postings-ai-2026">New York Fed</Study> found that openings in these kinds of jobs were already losing ground before ChatGPT.</p>
      <p>A <Study id="chandar-kleinteeselink-labor-demand-2026">study across 41 countries</Study> found that junior workers made up a smaller share of staff mainly because companies added senior workers. <Study id="yale-budgetlab-tracker-dec-2026">Yale’s December tracker</Study> found no clear nationwide shift linked to AI. In <Study id="humlum-vestergaard-denmark-2025">Denmark</Study>, researchers found little early change in hours or pay.</p>
      <p>Training could change the outcome. In a <Study id="brosch-ai-apprentices-2026">trial with 673 German IT apprentices</Study>, those with AI scored about 26 to 31 percentage points higher on two unfamiliar tasks than those without internet access. Researchers didn’t test what they remembered later.</p>
      <p>Most <a href="https://www.bls.gov/ooh/construction-and-extraction/electricians.htm">electricians learn on the job for four or five years</a>. I expect more office teams to borrow that approach and pay beginners to practice with a supervisor.</p>
    </details>

    <div className={s.sourceBlock} id="local-sources">
      <h3>Why do the Allegheny job counts differ?</h3>
      <p>The <a href="https://data.census.gov/table/ACSDT5Y2024.C24010?g=050XX00US42003">Census</a> counts employed people who <strong>live</strong> in the county. Pennsylvania counts jobs at <strong>workplaces</strong> in the county. Someone who drives in from another county to work at a Pittsburgh hospital appears only in the workplace count.</p>
      <details className={s.fold}>
        <summary>Local figures for age, job openings and pay</summary>
        <p>Among <a href="https://www2.census.gov/programs-surveys/popest/datasets/2020-2025/counties/asrh/cc-est2025-agesex-42.csv">all county residents</a>, the share aged 65 or older rose from 19.5% in July 2020 to 21.9% in July 2025.</p>
        <p><a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/projections/occupational/wda/trwda_ltop.pdf">Pennsylvania projects</a> that office support jobs at county workplaces will fall from 93,960 in 2022 to 89,270 in 2032. Employers still expect to fill positions as people retire or change careers. The state projects 9,977 openings a year.</p>
        <p>Pay figures are averages across several occupations. See page 2 of the <a href="https://www.pa.gov/content/dam/copapwp-pagov/en/dli/documents/cwia/products/county-profiles/allegheny%20county.pdf">county profile</a>. I used the December 2026 edition. The state updates this file.</p>
      </details>
    </div>

    <div id="math" className={s.sourceBlock}>
      <h3>How I estimated future jobs</h3>
      <p>Suppose a team handles 100 returns in a day. If each return takes 20% less time, the team can handle 125 in the same day. Whether the store still needs the whole team depends on how many returns come in.</p>
      <p>I estimated how much work customers will need and how long each task will take. Both are my judgments. AI, an aging population and changes in spending all play a part. The farther ahead I look, the less certain I am.</p>
      <details className={s.fold}>
        <summary>Which parts of each job could machines do?</summary>
        <p>For each job, I divided 100 paid hours in 2025 into three groups. I put each hour in just one group. These are my assumptions about the tasks that could change between now and 2046.</p>
        <table className={s.inputTable} aria-label="Paid hours per 100 by type of task">
          <thead><tr><th scope="col">Job</th><th scope="col">AI software</th><th scope="col">Robots</th><th scope="col">Other work</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name}</th><td>{jobs[r].digital}</td><td>{jobs[r].physical}</td><td>{100-jobs[r].physical-jobs[r].digital}</td></tr>)}</tbody>
        </table>
        <p>I gave software more hours where tasks follow written rules, like issuing refunds. Robots get more where people move goods in predictable spaces. I left most patient care in the third group because it often needs a nurse’s attention. The handles on a box are easier to predict than a patient’s next move.</p>
        <p>When a robot inspects a return, I count the physical work under stocking and orders. A customer service rep benefits from that information, but I don’t count the inspection again. I used the same rule for software that controls a robot.</p>
      </details>
      <details className={s.fold}>
        <summary>How fast do the machines improve?</summary>
        <p>For each year, the first number is the percentage of the selected tasks a machine could do reliably. The second is the percentage <strong>of that capable work</strong> employers choose to automate. I weight tasks by the time they take. Both rates are my estimates.</p>
        <table className={s.inputTable} aria-label="Ability and adoption rates in percent">
          <thead><tr><th scope="col">Speed</th><th scope="col">Year</th><th scope="col">Software</th><th scope="col">Robots</th></tr></thead>
          <tbody>{paces.map(p=>years.map((y,i)=><tr key={p+y}><th scope="row">{paceLabel[p]}</th><td>{y}</td>{[rates[p].software,rates[p].robots].map((v,j)=><td key={j}>{v.capable[i]} / {v.used[i]}</td>)}</tr>))}</tbody>
        </table>
        <p>In my middle forecast, a robot can do 60 of 100 hours of suitable tasks by 2036. Employers use robots for 45% of those 60 hours, or 27 hours. I allow 20% of that time for people to check work and fix mistakes. That saves 21.6 hours for every 100 hours of those tasks. Software follows the same calculation.</p>
        <p>I expect progress to speed up as fleets share what they learn. The faster case assumes equipment becomes cheap to install and handles unfamiliar objects sooner. In the slower case, breakdowns, high prices and safety concerns limit use. I use one rate for each technology across all five jobs. That simplification may overstate progress in hospitals or understate it in big warehouses.</p>
      </details>
      <details className={s.fold}>
        <summary>How do hours saved turn into jobs?</summary>
        <p>Each row shows how much work I expect for every 100 similar tasks in 2025. I hold demand steady across the three speeds to isolate the effect of technology. Cheaper services could attract more customers than I expect.</p>
        <table className={s.inputTable} aria-label="Expected amount of work compared with 100 in 2025">
          <thead><tr><th scope="col">Work</th><th scope="col">2031</th><th scope="col">2036</th><th scope="col">2046</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name}</th>{jobs[r].volume.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody>
        </table>
        <p>Take 100 items picked or stocked in 2025. By 2046 I expect 145 items, each needing about 57% as much human time. Multiply 145 by 57% and you get about 83 jobs for every 100 in 2025. That’s a decline of 17%. I use the full numbers before rounding.</p>
        <p>I count all paid time, including checks and corrections, and hold annual hours per worker steady. The slider changes demand only for the job and year you choose. The sample shifts illustrate the work people might do. I calculated the job totals separately.</p>
        <p>I expect cheaper software to attract new buyers. A shopper who gets a refund has little reason to ask for help twice. <Study id="bessen-ai-jobs-demand-2018">James Bessen</Study> shows how demand shaped factory employment. <Study id="gans-goldfarb-oring-automation-2026">Gans and Goldfarb</Study> explain how one slow step can limit time savings.</p>
      </details>
      <details className={s.fold}>
        <summary>Compare the official U.S. projections</summary>
        <p>I started from the <a href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">Bureau of Labor Statistics</a> estimates for 2025. The agency’s own forecasts for 2035 appear here for comparison only.</p>
        <table className={s.inputTable} aria-label="U.S. jobs in 2025 and 2035 according to the Bureau of Labor Statistics">
          <thead><tr><th scope="col">Occupation</th><th scope="col">2025</th><th scope="col">2035</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name} <small>{jobs[r].soc}</small></th><td>{number(jobs[r].base)}</td><td>{number(jobs[r].bls2035)}</td></tr>)}</tbody>
        </table>
        <p>I count software developers separately from testers. Stockers and order fillers include workers in stores and warehouses. The linked job profiles cover broader groups.</p>
      </details>
      <details className={s.fold}>
        <summary>How I calculated Allegheny County’s job mix</summary>
        <p>I grouped employed residents into nine categories, keeping occupations the Census counts together in the same group. For 2031 I checked the direction of change against Pennsylvania’s 2032 outlook. After that I expect continued growth in care, slower growth in computing and fewer routine office jobs.</p>
        <p>Each group starts with a weight of 100. For 2046 I chose 124 for healthcare and 72 for office support. These weights already include my expected pace of automation. For a different pace, I adjust each weight by the hours still needed compared with my middle forecast. I multiply each group’s original count by its weight, then divide by the total of all nine results. That gives the group’s share. I multiply that share by the number of employed residents you select.</p>
        <p>I made these local estimates separately from the U.S. forecasts. A hospital closure or new arrivals could change the outcome. The larger and smaller workforce options let you try different totals. I can’t assign odds to them.</p>
      </details>
      <details className={s.fold}>
        <summary>How I reviewed the JobsData library</summary>
        <p>On December 12, 2026, I searched 845 records marked verified in the <a href="/research">research library</a>. They contained 747 distinct source links and 835 detailed notes. Some covered the same study. I searched titles, excerpts, findings, methods and limitations by topic, then checked selected original papers and official tables. I didn’t read every paper in full.</p>
        <p>I also reviewed 20 chart files and notes on tools and human skills. The older tool notes informed examples only. I used the <Study id="atlantic-frum-brynjolfsson-jobs-shock-2026">Frum and Brynjolfsson episode description</Study> for background only.</p>
        <p>The <a href="/work-in-2046/reading-index.csv" download>reading index</a> lists overlapping keyword matches, including conflicting findings. I weighed that evidence and made my own predictions.</p>
      </details>
    </div>
  </section>;
}
