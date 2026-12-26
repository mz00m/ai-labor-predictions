import Link from "next/link";
import { ALL_TOOLS } from "@/data/tools";
import { OCCUPATION_TOOLS } from "@/data/tools/occupational";

const dateFormat = new Intl.DateTimeFormat("en-US", { dateStyle: "medium", timeZone: "UTC" });

function CatalogDates({ entries }: { entries: { lastVerified: string }[] }) {
  const counts = new Map<string, number>();
  for (const { lastVerified } of entries) {
    counts.set(lastVerified, (counts.get(lastVerified) ?? 0) + 1);
  }
  return (
    <ul className="mt-2 text-sm tabular-nums">
      {[...counts].sort(([a], [b]) => a.localeCompare(b)).map(([date, count]) => (
        <li key={date} className="flex justify-between gap-2 border-t border-gray-200 py-2">
          <time dateTime={date}>{dateFormat.format(new Date(date))}</time>
          <span>{count} {count === 1 ? "entry" : "entries"}</span>
        </li>
      ))}
    </ul>
  );
}

const link = "font-medium text-[var(--accent-text)] underline underline-offset-4";
const heading = "text-2xl font-semibold text-gray-900";

export default function MethodologyPage() {
  return (
    <article className="mx-auto max-w-3xl space-y-10 px-5 py-12 text-base leading-relaxed text-gray-700 sm:px-10">
      <header>
        <Link href="/assessment" className={link}>&larr; Back to the AI Action Plan</Link>
        <h1 className="publication-title mt-5">How we build your AI plan</h1>
        <p className="publication-deck mt-4">
          AI uses your answers to suggest a task to try and estimate what you might save.
          Check the result against your own work before changing a process or buying software.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className={heading}>What goes into the report</h2>
        <ol className="list-decimal space-y-3 pl-5 marker:font-semibold">
          <li><strong>Profile.</strong> Claude summarizes your work, including any examples you provide.
            Its readiness rating from 1 to 10 reflects how it interprets your answers. The score
            doesn’t compare you with other workers or measure your skills.</li>
          <li><strong>Tasks.</strong> The model uses your description and activities adapted from
            {" "}<a className={link} href="https://www.onetonline.org/">O*NET</a> to identify where AI could help.
            Check that each task actually belongs to your role.</li>
          <li><strong>Tools.</strong> We filter the catalog by industry and organization size and use
            task keywords to narrow the list when enough matches remain. The model gets up to
            18 entries, at most three per category. It can also suggest products outside that list.</li>
        </ol>
        <p>
          You can request a roadmap, a cost and savings analysis, or an assessment of risks and skills.
          The model can draw on selected studies from the <Link className={link} href="/research">JobsData source library</Link>.
          Check any citation against the original study before relying on it. A finding from another
          workplace may have little bearing on your own.
        </p>
      </section>

      <section className="space-y-3" id="industry-news">
        <h2 className={heading}>Where the industry news comes from</h2>
        <p>
          The title lookup runs in your browser. It uses the same occupation and specialty
          guides as <Link href="/jobs" className={link}>Your career</Link>. If several roles fit,
          choose one to explore. Some specialties share the wider occupation’s reading.
          The preview shows one dated item and links to the original reporting.
        </p>
        <p>
          A story can suggest a task to test. It can’t tell you how many hours you’ll save.
          The reading you choose stays separate from your answers. You may see newer
          reporting when you reopen a saved plan. The saved estimates stay the same.
        </p>
      </section>

      <section className="space-y-3" id="estimates">
        <h2 className={heading}>How we add up hours</h2>
        <p>
          We convert the model’s task estimates to weekly hours, add the low and high values
          separately and round the totals. Daily estimates assume five workdays.
          We leave out estimates without a clear time period, such as minutes per proposal.
        </p>
        <div className="border-l-2 border-indigo-400 bg-gray-50 p-4">
          <strong>Example.</strong> Saving 12 minutes each workday adds up to one hour a week.
          Add an estimated one to two hours a week drafting reports and the total is two to three
          hours. If both estimates include preparing the same notes, that double counts some time.
        </div>
        <p>
          The range describes a scenario. It has no statistical confidence level. Try a few
          comparable tasks with and without AI. Include setup, review and corrections.
          Time saved only cuts spending if an actual expense falls. Include subscription fees,
          training and any extra licenses when you compare costs.
        </p>
      </section>

      <section className="space-y-3 scroll-mt-20" id="tools">
        <h2 className={heading}>How old are the tool listings?</h2>
        <p>
          Each catalog records when its entries were last checked. These counts cover the full
          lists. An individual report uses only a selection. Prices and features may have changed
          since the dates below.
        </p>
        <h3 className="font-semibold text-gray-900">Separate checks of plan prices and terms</h3>
        <p>
          We checked the plans below separately. These dates apply only to the terms shown.
          Prices are in U.S. dollars. Check local terms, taxes and any extra usage fees.
        </p>
        <ul className="divide-y divide-gray-200">
          {ALL_TOOLS.map(({ id, priceCheck: check }) => check && (
            <li key={id} className="py-3">
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <a className={link} href={check.url}>{check.plan}</a>
                <time className="text-sm text-gray-600" dateTime={check.date}>{dateFormat.format(new Date(check.date))}</time>
              </div>
              <p className="mt-1">{check.terms}</p>
            </li>
          ))}
        </ul>
        <h3 className="font-semibold text-gray-900">Full catalog reviews</h3>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <h3 className="font-semibold text-gray-900">AI Action Plan · {ALL_TOOLS.length} entries</h3>
            <CatalogDates entries={ALL_TOOLS} />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900"><Link className={link} href="/scorecard">Job scorecards</Link> · {OCCUPATION_TOOLS.length} entries</h3>
            <CatalogDates entries={OCCUPATION_TOOLS} />
          </div>
        </div>
        <p>
          Job scorecards show examples for the occupation first, then its broader job group. The order doesn’t indicate quality. Their exposure
          score describes the occupation. Your plan’s readiness rating is specific to your answers.
          For either list, confirm the current price and terms with the vendor and check your
          employer’s rules before trying a product.
        </p>
      </section>

      <section className="space-y-3 scroll-mt-20" id="privacy">
        <h2 className={heading}>What happens to your information</h2>
        <p>
          Use public or redacted examples only. We process uploaded files in memory and discard
          the originals. Automatic checks can miss personal information. We send information
          from your submission to Anthropic’s Claude API for analysis. We cannot promise that
          the provider retains nothing.
        </p>
        <p>
          We may save your email, answers, upload metadata, document or website summaries and
          the report so you can return to it. Details from your examples may appear in the plan.
          Review it before sharing.
        </p>
      </section>
      <Link href="/assessment/start" className={link}>Start an AI Action Plan &rarr;</Link>
    </article>
  );
}
