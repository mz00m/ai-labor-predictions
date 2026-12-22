import { firmYear, newFirmFact } from "@/lib/new-firms";
import registry from "@/data/confirmed-sources.json";
import index from "./reading-index-stats.json";
import { jobs, number, roles } from "./model";
import { adoptionSources } from "./adoption";
import { robotEvidence, softwareEvidence } from "./capability";
import s from "./feature.module.css";

function Study({ id, children }: { id: keyof typeof registry.sources; children: string }) {
  return <a href={registry.sources[id].url}>{children}</a>;
}

export default function Evidence() {
  return <section id="evidence" className={s.chapter}>
    <p className={s.kicker}>Research</p>
    <h2>Who’s hiring and who’s cutting back?</h2>
    <p className={s.lead}>Among U.S. businesses using AI, <a href="https://www.census.gov/hfp/btos/downloads/AI_Supplement_Table_2026.xlsx">95.7% reported no change in staffing because of AI</a> over six months. Another 2.3% said AI increased their staff and 2% said it reduced staff.</p>
    <p className={s.note}>The Census Bureau surveyed employers from November 2025 to February 2026. <a href="/map#employer-evidence">See how hiring and tasks changed.</a></p>
    <div className={s.findings}>
      <section>
        <h3>Some service firms hired more</h3>
        <p>The <Study id="nyfed-transform-work-not-cut-jobs-2026">New York Fed</Study> surveyed businesses in New York and northern New Jersey in August 2026. Among service firms using AI, <strong>13% said AI led them to hire more people</strong> and 15% said they hired fewer.</p>
      </section>
      <section>
        <h3>Hiring slowed for junior developers</h3>
        <p>A <Study id="raymond-dillon-ai-assisted-programming-2026">study of companies that adopted GitHub Copilot after vendor reviews</Study> found the biggest hiring slowdown in junior coding roles.</p>
        <p>A year after the switch, researchers estimated that these firms hired <strong>29% fewer technical workers</strong> that quarter than they would have without the tool. The estimate was uncertain. Total technical staffing showed no clear change.</p>
      </section>
      <section>
        <h3>New businesses added jobs</h3>
        <p>In the year to March {firmYear}, <a href="/growth#firms">{newFirmFact.count} new U.S. firms</a> created <strong>{newFirmFact.jobs} jobs</strong>. The Census figures don’t tell us what role AI played.</p>
      </section>
      <section id="learning">
        <h3>Did beginners learn more?</h3>
        <p>In a <Study id="nber-autor-ai-expertise-patent-2026">trial with 133 U.S. patent lawyers</Study>, AI helped junior lawyers improve their drafts the most. Later, only senior lawyers showed clear gains editing on their own.</p>
      </section>
    </div>
    <nav className={s.jump} aria-label="Latest U.S. figures">
      <a href="/growth#jobs">Job gains by industry →</a><a href="/growth#hiring">Hiring →</a><a href="/growth#firms">New firms →</a>
    </nav>
    <details className={s.fold}>
      <summary>How much time do workers actually save?</summary>
      <p>In November 2026, <a href="https://fred.stlouisfed.org/series/RPSGENAIUSAGESHAREWORK">38.2% of employed U.S. adults ages 18–64</a> in a survey used generative AI on the job. Respondents who reported working hours said AI helped with <a href="https://fred.stlouisfed.org/series/RPSGENAIASSISTWRKHRSALL">4.7% of work hours</a> and estimated they saved an average of <a href="https://fred.stlouisfed.org/series/RPSGENAITSALL">1.5% of work hours</a>.</p>
      <p><strong>Customer service.</strong> In a <Study id="alibaba-genai-customer-service-2026">randomized trial with 5,940 first-year agents</Study>, AI access cut the time to identify the customer’s problem by 7.9%. The whole chat took just 1.1% less time. My forecast assumes that AI will eventually handle many routine refunds from start to finish.</p>
      <p><strong>Software.</strong> A <Study id="nber-demirer-musolff-yang-writing-shipping-code-2026">study of developers</Study> found that code changes grew much faster than the number of updates users received. Testing and fixing a change still take time.</p>
      <p><strong>Nursing.</strong> When nurses began dictating notes in a <a href="https://doi.org/10.1097/AJN.0000000000000349">six-month trial</a>, unplanned overtime on one unit fell from 97 to 48.5 hours a month. Other changes may have helped. A <a href="https://doi.org/10.1056/CAT.23.0404">study of doctors’ notes</a> gave no estimate of administrative jobs lost.</p>
    </details>
    <details className={s.fold}>
      <summary>What about young workers in other fields?</summary>
      <p>In <Study id="stanford-del-indicators-december-2026">Stanford’s payroll data</Study>, employment among 22- to 25-year-olds in jobs most exposed to AI fell 4.2% in the year to November 2026. The data can’t isolate AI’s contribution. Age alone tells us little about work experience. The <Study id="nyfed-job-postings-ai-2026">New York Fed</Study> found that openings in these kinds of jobs were already losing ground before ChatGPT.</p>
      <p>A <Study id="chandar-kleinteeselink-labor-demand-2026">study across 41 countries</Study> found that junior workers made up a smaller share of staff mainly because companies added senior workers. <Study id="yale-budgetlab-tracker-dec17-2026">Yale’s December tracker</Study> found no clear nationwide shift linked to AI. In <Study id="humlum-vestergaard-denmark-2025">Denmark</Study>, researchers found little early change in hours or pay.</p>
      <p>Training could change the outcome. In a <Study id="brosch-ai-apprentices-2026">trial with 673 German IT apprentices</Study>, those with AI scored about 26 to 31 percentage points higher on two unfamiliar tasks than those without internet access. Researchers didn’t test what they remembered later.</p>
      <p>Most <a href="https://www.bls.gov/ooh/construction-and-extraction/electricians.htm">electricians learn on the job for four or five years</a>. I expect more office teams to borrow that approach and pay beginners to practice with a supervisor.</p>
    </details>

    <div id="math" className={s.sourceBlock}>
      <h2>How the forecast works</h2>
      <p>I estimate what machines can do, how much employers use them and how many hours people still need to work.</p>
      <details className={s.fold}>
        <summary>How quickly could software improve?</summary>
        <p><a href={softwareEvidence.url}>METR</a> tests AI on coding tasks. One April 2026 model had an estimated 80% chance of completing a task that takes an expert about three hours. That describes the difficulty of the task. It doesn’t mean someone can leave the software running unattended for three hours.</p>
        <p>At a lower success rate of 50%, the time an expert would need for tasks AI could finish roughly doubled every four months from 2023. Over a longer period, the doubling took about six months. For my 80% estimate, I start with a doubling every seven months and let the pace slow. The faster scenario starts at four months.</p>
        <p>Results for tasks longer than 16 hours are especially uncertain. I stop counting further gains at 320 hours. The model can’t tell us how soon a breakthrough beyond that point might happen.</p>
        <p>I split eligible computer work into four groups by difficulty. Tasks centered on 1, 8, 40 and 160 expert hours get 25%, 35%, 25% and 15% of the time. In each group, I divide the model’s estimated task length by that length plus the group’s typical hours. The split and the formula are my assumptions. <a href={softwareEvidence.dataUrl}>METR data, adapted</a> · <a href="https://creativecommons.org/licenses/by/4.0/">CC BY 4.0</a></p>
      </details>
      <details className={s.fold} id="robots">
        <summary>How quickly could robots leave the factory?</summary>
        <p><a href={robotEvidence.url}>Anthropic researchers</a> rated 7,594 physical tasks. Weighted by estimated time, robots could handle 22% in structured workplaces such as hospitals and 2% in less predictable settings such as city streets. Another 50% needed a specially designed setting. The researchers rated the remaining 26% beyond robots’ reach. My model starts with the first two groups, or 24% of physical work.</p>
        <p>My forecast starts with roughly four and a half years to move half the factory-only work into ordinary workplaces. I assume the hardest tasks take three times as long. I cut the rate of improvement in half every eight years for both robots and software. You can change those assumptions.</p>
        <p>In two <a href="https://www.pi.website/download/pistar06.pdf">lab tests</a>, robots more than doubled their successful attempts per hour at folding laundry and making espresso after extra training. Gains on two tasks don’t establish an annual growth rate for robotics.</p>
      </details>
      <details className={s.fold}>
        <summary>What makes employers adopt AI?</summary>
        <p>In the <a href={adoptionSources.btos}>Census Bureau’s business survey</a>, 17.3% of U.S. employers outside farming reported using AI in the two weeks ending November 16, 2025. That share rose to <a href="/predictions/ai-adoption-rate">24.6% in the two weeks ending November 15, 2026</a>. I use those two readings to set the starting pace. My model assumes adoption slows as the share approaches 95%. The wording changed slightly in October 2026.</p>
        <p>For robots, I carry forward the <a href={adoptionSources.abs}>2020–22 survey</a> estimate of 1.3%. It covers robots in production, including older machines. About 23% of firms answered “don’t know”. I start with a 10% yearly increase in the odds of adoption and set an upper limit of 50% of employers. Both are guesses.</p>
        <p>Employers consider last year’s technology. Half the initial setup cost stays fixed. The rest falls as the technology gets cheaper. I let the odds of adoption rise faster as the machines do more, costs fall and installation takes less time.</p>
        <p>A <a href={adoptionSources.ces}>Census study</a> found that 18% of firms used AI from November 2025 to January 2026. They employed 32% of workers. I use that relationship to estimate how many people work for AI users. For robots I weight survey rates by <a href={adoptionSources.susb}>employment in each firm size group</a>. Initially I assume that firms using the tools can afford to automate 20% of the computer work and 8% of the physical work within reach. Lower running costs make more tasks affordable.</p>
        <p>At a three-year rollout, firms take on about 28% of the remaining affordable work each year. A one-year rollout gets them about 63% of the way there in the first year. The same rollout setting affects both technologies.</p>
      </details>
      <details className={s.fold}>
        <summary>How do hours turn into a staffing estimate?</summary>
        <p>I use the <a href="https://www.bls.gov/oes/special-requests/oesm25nat.zip">May 2025 national payroll counts</a> for 22 occupation groups. JobsData estimates the mix of tasks in each group using <a href="https://www.onetcenter.org/database.html">O*NET</a>. The government doesn’t measure these exact hours.</p>
        <p>I count all information processing, three quarters of communication, half of analysis and creative work, and a quarter of technical and management work as potential tasks for software. Robots could take on three quarters of manual work. I leave time spent caring for or working directly with people to humans.</p>
        <p>Across those jobs, that gives software about 32 of every 100 hours to work with, and robots about 23. I count only new automation. If machines already did 20 of 100 tasks and later do 60, they took over 40 of the 80 tasks people were still doing.</p>
        <p>My forecast assumes demand rises 0.3% a year. For context, <a href="https://www.bls.gov/emp/tables/emp-by-detailed-occupation.htm">BLS projects</a> total employment growth of about 3.5% over ten years using a broader measure. I don’t add that projection to my estimate.</p>
        <p>For every ten hours machines take over, I assume people spend two checking the result. I expect employers to put four of the eight hours left into extra work. That leaves four fewer paid hours. You can change each share. This calculation doesn’t forecast wages, new industries or who finds another job.</p>
      </details>
      <details className={s.fold} id="career-math">
        <summary>Which tasks and how much demand in the five careers?</summary>
        <p>The first two numbers give my estimates of hours out of 100 that software or robots might handle. The last three show how much core work customers will request for every 100 comparable tasks today, before any extra work made possible by AI.</p>
        <table className={s.inputTable} aria-label="Hours that could change and future demand per 100 current tasks">
          <thead><tr><th>Job</th><th>AI</th><th>Robots</th><th>2031</th><th>2036</th><th>2046</th></tr></thead>
          <tbody>{roles.map(r=><tr key={r}><th scope="row">{jobs[r].name}</th><td>{jobs[r].digital}</td><td>{jobs[r].physical}</td>{jobs[r].volume.map((v,i)=><td key={i}>{v}</td>)}</tr>)}</tbody>
        </table>
        <p>The demand control changes each career’s growth rate relative to the 0.3% starting assumption. The local slider in a job example affects just that calculation. Each sample workday illustrates my middle forecast.</p>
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
        <summary>How I reviewed the JobsData library</summary>
        <p>On December 12, 2026, I searched 845 records marked verified in the <a href="/research">research library</a>. They contained 746 distinct source links and 835 detailed notes. Some covered the same study. I searched titles, excerpts, findings, methods and limitations by topic, then checked selected original papers and official tables. I didn’t read every paper in full.</p>
        <p>I also reviewed 20 chart files and notes on tools and human skills. The older tool notes informed examples only. I used the <Study id="atlantic-frum-brynjolfsson-jobs-shock-2026">Frum and Brynjolfsson episode description</Study> for background only.</p>
        <p>The December 13 <a href="/work-in-2046/reading-index.csv" download>reading index</a> includes corrections and additions since that review. Of its {index.records} records, {index.withNotes} have detailed notes and {index.withUrl} have public links. Those links point to {index.distinctUrls} distinct URLs. A study can match several topics. The forecasts are my own.</p>
      </details>
    </div>
  </section>;
}
