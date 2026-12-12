import styles from "./HiringTrials.module.css";

const trials = [
  {
    title: "Writing a job ad",
    sample: "An online labor platform offered some new employers an AI draft of their job ad. Researchers tracked 180,324 accounts for 14 days in 2023.",
    unit: "employers",
    control: "No draft offered",
    treatment: "AI draft offered",
    ceiling: 40,
    precision: 1,
    // Table 3 gives the control mean and treatment effect for each outcome.
    outcomes: [
      ["Posted a job", 29.7, 35.3],
      ["Made an offer", 8.0, 8.3],
      ["Made a hire", 6.6, 6.7],
    ],
    finding: "Offering a draft raised the posting rate by 5.6 percentage points. The study found no statistically clear change in hiring within 14 days.",
    source: "Wiles & Horton, Table 3",
    url: "https://www.emmawiles.com/storage/jobot.pdf#page=26",
  },
  {
    title: "Interviewing applicants",
    sample: "In 2025, a Philippine recruiter assigned 53,660 applications for entry-level customer service jobs to human or AI voice interviews. Humans decided who got an offer.",
    unit: "applications",
    control: "Human interview",
    treatment: "AI interview",
    ceiling: 10,
    precision: 2,
    outcomes: [
      ["Received an offer", 8.70, 9.73],
      ["Started work", 5.65, 6.71],
      ["Still in job at 30 days", 4.98, 5.89],
    ],
    finding: "Assigning an AI interviewer raised the job start rate by 1.06 percentage points. The comparison excludes applicants who could choose their interviewer.",
    source: "Jabarian & Henkel, Figure 1",
    url: "https://arxiv.org/pdf/2607.28222v2#page=17",
  },
] as const;

export default function HiringTrials() {
  return (
    <section className={styles.section} id="hiring-trials" aria-labelledby="hiring-trials-title">
      <h2 id="hiring-trials-title">When does AI change hiring?</h2>
      <p>Two randomized trials tested different steps in recruitment. Each rate includes all accounts or applications assigned to that group, even those that never advanced.</p>
      <div className={styles.trials}>
        {trials.map(trial => (
          <figure key={trial.title}>
            <h3>{trial.title}</h3>
            <p>{trial.sample}</p>
            <table>
              <caption>Share of {trial.unit} · Scale 0–{trial.ceiling}%</caption>
              <thead>
                <tr>
                  <th scope="col">Stage</th>
                  <th scope="col">{trial.control}</th>
                  <th scope="col">{trial.treatment}</th>
                </tr>
              </thead>
              <tbody>
                {trial.outcomes.map(([stage, control, treatment]) => (
                  <tr key={stage}>
                    <th scope="row">{stage}</th>
                    {[control, treatment].map((rate, index) => (
                      <td key={index}>
                        {rate.toFixed(trial.precision)}%
                        <span aria-hidden="true" style={{ width: (rate / trial.ceiling) * 100 + "%" }} />
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
            <p>{trial.finding}</p>
            <figcaption><a href={trial.url}>{trial.source}</a></figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}
