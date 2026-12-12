import { paceLabel, paces, rates, years, type Pace } from "./model";
import s from "./feature.module.css";

export type Choice = { pace: Pace; onPace: (p: Pace) => void };
export function PacePicker({ pace, onPace }: Choice) {
  return <div className={s.pace}>
    <span>How fast will AI and robots spread?</span>
    <div className={s.segment} role="group" aria-label="Speed of AI and robotics">
      {paces.map(p=><button key={p} type="button" aria-pressed={p===pace} onClick={()=>onPace(p)}>{paceLabel[p]}</button>)}
    </div>
  </div>;
}

const milestones = [
  ["More robots move goods", "I expect more warehouses to use mobile shelves and more hospitals to send supplies by robot. People still pick out damaged goods and take over when a cart gets stuck."],
  ["Robots handle a wider mix of objects", "I expect a robot arm to pack towels and a coffee mug in the same order. On building sites, machines could lift and fasten standard light fixtures while an electrician checks the fit."],
  ["Machines adapt to unfamiliar rooms", "I expect some robots to scan an old gym and adjust their work around uneven beams. A nurse could guide a robot that helps a patient out of bed, with the patient’s consent."],
];

export default function Progress({ pace, onPace }: Choice) {
  const path = rates[pace];
  return <section id="robots" className={s.chapter}>
    <p className={s.kicker}>Physical AI</p>
    <h2>How fast will robots learn?</h2>
    <p className={s.lead}>A robot that carries a box doesn’t need to know what’s inside. A robot that packs the box has to tell a towel from a wine glass and know how hard to squeeze. I expect that second skill to change warehouse hiring.</p>
    <p><a href="https://www.pi.website/download/pistar06.pdf">Physical Intelligence researchers</a> more than doubled the number of successful tasks per hour in two tests, folding laundry and making espresso, after training robots on their own attempts. That’s a jump between two versions of a system. We don’t know how often gains that big will happen.</p>
    <h3>What I expect in the next 20 years</h3>
    <ol className={s.era}>{years.map((y,i)=><li key={y}><b>{y}</b><div><h3>{milestones[i][0]}</h3><p>{milestones[i][1]}</p></div></li>)}</ol>
    <h3>What machines can do vs. what employers will use</h3>
    <p>Take 100 hours of routine physical tasks, such as picking items, carrying supplies and installing standard parts. The blue bar shows how much of that work I think robots could do reliably. The green bar shows how much employers would actually give them.</p>
    <PacePicker pace={pace} onPace={onPace} />
    <div className={s.speedGraph} aria-live="polite">
      {years.map((y,i)=>{
        const can = path.robots.capable[i];
        const use = can * path.robots.used[i] / 100;
        return <div key={y} className={s.progressRow}><b>{y}</b>
          <div>{[can,use].map((n,j)=><div key={j}>
            <span>{j ? "In use" : "Can do"}</span>
            <span className={s.bar} aria-hidden="true"><i style={{width:n+"%"}}/></span>
            <strong>{Number(n.toFixed(1))} h</strong>
          </div>)}</div>
        </div>;
      })}
    </div>
    <p>In {pace === "central" ? "my forecast" : "the " + (pace==="slow" ? "slower" : "faster") + " forecast"}, the work robots can handle rises from {path.robots.capable[0]} hours in 2031 to {path.robots.capable[1]} in 2036. Costs, repairs, safety rules and training slow the switch. People still spend time checking the result.</p>
    <p className={s.note}>These are my estimates for selected tasks. The 100 hours exclude other parts of a job, such as listening to a patient. <a href="#math">See which hours I counted.</a></p>
    <details className={s.fold}>
      <summary>Compare the pace of software and robotics</summary>
      <p>For each type of work, the first number shows hours the technology can handle out of 100. The second shows hours it handles in practice. I expect software to spread sooner because employers can often use it on computers they already own.</p>
      <table className={s.inputTable}>
        <caption className="sr-only">Capable hours and hours in use, out of 100 candidate hours, rounded</caption>
        <thead><tr><th>Year</th><th>AI software</th><th>Robots</th></tr></thead>
        <tbody>{years.map((y,i)=><tr key={y}><th scope="row">{y}</th>{[path.software,path.robots].map((r,j)=><td key={j}>{r.capable[i]} / {Math.round(r.capable[i]*r.used[i]/100)}</td>)}</tr>)}</tbody>
      </table>
      <p>For software I count routine digital tasks such as checking receipts, drafting notes and writing tests. I count software that runs a robot only once, under robots.</p>
    </details>
    <details className={s.fold}>
      <summary>What robots can do today and why I could be early</summary>
      <p>Some machines already <a href="https://www.hilti.com/content/hilti/W1/US/en/business/business/trends/jaibot.html">drill overhead holes</a> and <a href="https://www.diligentrobots.com/blog/welcoming-diligent-robotics-bringing-our-autonomy-platform-into-hospitals">deliver hospital supplies</a>. The <a href="https://ifr.org/ifr-press-releases/news/global-sales-of-professional-service-robots-surge-24-percent">International Federation of Robotics</a> reported worldwide sales of 117,500 transport and logistics robots in 2025, up 21% in a year.</p>
      <p><a href="https://www.anthropic.com/research/what-work-can-robots-do">Anthropic’s researchers</a> estimated that robots could do 34% of U.S. work hours in a suitable setting. They estimated that robots could compete on cost for just 0.3% of all hours. Their model covers the whole economy. My forecast focuses on selected tasks and assumes costs fall faster than they have in the past.</p>
      <p>Robots can also help employers keep workers. A <a href="https://www.nber.org/papers/w33116">study of Japanese nursing homes</a> linked robot use to higher staffing and better retention. U.S. hospitals could use saved time to give more care.</p>
    </details>
  </section>;
}
