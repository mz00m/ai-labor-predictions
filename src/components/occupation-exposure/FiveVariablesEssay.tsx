import Link from "next/link";

const link = "text-[var(--accent-text)] underline underline-offset-4";

export default function FiveVariablesEssay() {
  return (
    <article id="essay" className="max-w-[740px] mx-auto scroll-mt-40 sm:scroll-mt-24">
      <h2 className="text-2xl font-bold text-[var(--foreground)] mb-3">
        If AI saves an hour, what happens to the job?
      </h2>
      <div className="space-y-4 text-base leading-relaxed text-[var(--muted)]">
        <p>
          Suppose AI drafts a nurse’s shift notes. The nurse still checks the details and cares for patients.
          A hospital could use that hour to see more patients or cut overtime.
        </p>
        <p>
          To compare jobs, we ask five questions. Try them with your{" "}
          <Link href="/task-visualizer" className={link}>daily tasks</Link>.
        </p>
        <ol className="list-decimal space-y-2 pl-6 text-[var(--foreground)]">
          <li>Which tasks could AI do?</li>
          <li>How soon would employers use it?</li>
          <li>How easily could workers switch jobs?</li>
          <li>Would lower prices bring in more customers?</li>
          <li>Where would people still need to step in?</li>
        </ol>
        <p>
          <a href="#treemap" className={link}>Compare scores</a> or check{" "}
          <Link href="/predictions/overall-us-displacement" className={link}>what’s happened to U.S. jobs</Link>.
        </p>
        <details>
          <summary className="cursor-pointer font-semibold text-[var(--accent-text)]">Examples and research</summary>
          <ul className="mt-3 space-y-3">
            <li>
              <strong>Adoption.</strong> Buying software is the first step. See how{" "}
              <a className={link} href="https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4945566">developers used Copilot</a>,
              what people <a className={link} href="https://www.anthropic.com/research/economic-index-march-2026-report">ask Claude to do</a> and{" "}
              <Link href="/signals" className={link}>which businesses use AI</Link>.
            </li>
            <li>
              <strong>Changing jobs.</strong>{" "}
              <a className={link} href="https://www.nber.org/papers/w34705">Manning and Aguirre</a> studied
              how savings, skills and nearby employers affect a worker’s options.
            </li>
            <li>
              <strong>Demand.</strong> ATMs made branches cheaper to run. Banks{" "}
              <a className={link} href="https://www.jstor.org/stable/j.ctvc77hh1">opened more branches</a>.
              See the <a className={link} href="https://www.bls.gov/ooh/office-and-administrative-support/tellers.htm">outlook for tellers</a>,
              <Link className={link} href="/history"> other examples</Link> and{" "}
              <Link className={link} href="/demand-elasticity">how lower prices affect hiring</Link>.
            </li>
            <li>
              <strong>Who does the work?</strong> A chatbot can answer a{" "}
              <Link className={link} href="/predictions/customer-service-automation">customer’s question</Link> or
              suggest a reply to an employee. Compare{" "}
              <a className={link} href="https://www.nber.org/papers/w34836">what executives report</a> with
              predictions from <a className={link} href="https://aleximas.substack.com/p/how-will-ai-driven-automation-actually">Imas and Shukla</a> and
              the <a className={link} href="https://www.nber.org/papers/w34639">O-ring model</a>.
            </li>
            <li>
              <strong>Other effects.</strong> AI could change <Link className={link} href="/productivity">output per hour</Link>,
              <Link className={link} href="/predictions/high-skill-wage-premium"> pay for AI skills</Link> and the{" "}
              <a className={link} href="https://www.nber.org/papers/w30389">kinds of jobs people do</a>.
            </li>
          </ul>
          <p className="mt-3">
            <a className={link} href="#methodology">How we score jobs</a> · <Link className={link} href="/research">Research library</Link>
          </p>
        </details>
      </div>
    </article>
  );
}
