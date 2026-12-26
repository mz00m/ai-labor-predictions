import Link from "next/link";
import { Article } from "@/components/jobs/CareerContext";
import { occupationContext } from "@/lib/career-context";
import styles from "@/components/jobs/CareerContext.module.css";
import { pageMetadata } from "@/lib/share-pages";

export const metadata = pageMetadata("/assessment");

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Tell us about your work",
    description:
      "Describe the tasks you repeat and the tools you use.",
  },
  {
    step: "02",
    title: "Add an example if you like",
    description:
      "Use a public job description or a document with private details removed.",
  },
  {
    step: "03",
    title: "Download your plan",
    description:
      "See which task to try first and how to check whether AI saves time.",
  },
];

const REPORT_SECTIONS = [
  { title: "Where to start", description: "Which tasks might save you the most time" },
  { title: "Task-by-Task Analysis", description: "How AI could help with each task" },
  { title: "Tool Recommendations", description: "What to use, what it does, and what to expect" },
  { title: "Optional roadmap", description: "Which changes to try first and which can wait" },
  { title: "Optional risk review", description: "What could go wrong and which skills to practice" },
  { title: "Optional cost estimates", description: "What the tools might cost and where you might save" },
];

const TRUST_POINTS = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    title: "We discard the original files",
    description: "We may save your email, answers, file names, document summaries and plan.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
      </svg>
    ),
    title: "Use non-sensitive examples",
    description: "Remove private details before uploading. Automatic checks can miss them.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    title: "AI processing",
    description: "We send details from your submission to Anthropic’s Claude API to generate your plan.",
  },
];

const TESTIMONIAL_SCENARIOS = [
  {
    role: "Data Analyst",
    industry: "Educational Institution",
    quote: "The task analysis was the most helpful for me! Risks and change management had a ton of gold in there too. I really like the flow and the inclusion of next steps to make it actionable.",
  },
  {
    role: "Program Lead",
    industry: "Technical Advisory Firm",
    quote: "This could be a huge asset to NGO leaders -- I can picture using the report as a catalyst for getting going, for the many that are stuck trying to figure out how to start.",
  },
  {
    role: "Chief Operating Officer",
    industry: "Workforce Development Organization",
    quote: "It hits points we have already discussed and are acting on but gives my team some new information to cross reference against. It also provides structure to our approach which will help our management experience. Very helpful!",
  },
  {
    role: "Program Staff",
    industry: "Museum",
    quote: "This is really great. I haven't known where to start and have been a little skeptical, but this makes it really easy!",
  },
];

export default function AssessmentLanding() {
  const { question, readings } = occupationContext("29-1141").notes;
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        {/* Background */}
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          <div className="absolute -top-40 -left-40 w-[600px] h-[600px] rounded-full bg-accent/[0.05] blur-[100px]" />
          <div className="absolute -top-20 right-0 w-[400px] h-[400px] rounded-full bg-[#3b82f6]/[0.04] blur-[80px]" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-full h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent" />
        </div>

        <div className="relative max-w-6xl mx-auto px-6 sm:px-10 pt-20 pb-16">
          <h1 className="font-serif text-title sm:text-7xl font-bold tracking-tight text-gray-900 leading-[1.05] max-w-3xl">
            Which task would you <span className="text-accent">try with AI?</span>
          </h1>

          <p className="mt-5 text-prose text-gray-500 leading-relaxed max-w-2xl">
            Read what’s changing in your occupation. Then describe your work to get a plan for testing one task and checking the results.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-start sm:items-center gap-4">
            <Link
              href="/assessment/start"
              className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-[#4F52D4] text-white font-semibold text-lg px-7 py-3 rounded-lg transition-colors"
            >
              Start the free assessment
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
              </svg>
            </Link>
            <span className="inline-flex items-center gap-2 text-md font-medium text-green-600 bg-green-50 border border-green-200 rounded-full px-4 py-2">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
              </svg>
              About 10 minutes
            </span>
          </div>
          <div className="mt-4">
            <Link
              href="/assessment/methodology"
              className="text-base text-gray-600 hover:text-accent transition-colors"
            >
              How we build your plan &rarr;
            </Link>
          </div>

          <p className="mt-4 text-sm text-gray-600">Read industry news without an email. Verify your email to retrieve a plan. Uploads are optional.</p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 sm:px-10 pt-9 pb-3">
        <h2 className="font-serif text-heading font-semibold text-gray-900">An example from nursing</h2>
        <div className={styles.section + " !mt-3 max-w-3xl text-base leading-relaxed text-gray-700"}>
          <Article item={readings[0]} />
          <div className={styles.ask}>
            <h3>A question to ask at work</h3>
            <p>{question}</p>
          </div>
          <Link className={styles.directory} href="/jobs/registered-nurses">Read the registered nurse guide →</Link>
        </div>
      </section>

      {/* Who this is for */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          Who this is for
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-4 max-w-2xl">
          Plan for yourself or your team
        </h2>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
          {TESTIMONIAL_SCENARIOS.map((t) => (
            <div
              key={t.role}
              className="bg-gray-50 border border-gray-100 rounded-xl p-5"
            >
              <p className="text-base text-gray-600 leading-relaxed italic mb-3">
                &quot;{t.quote}&quot;
              </p>
              <p className="text-sm text-accent font-semibold">{t.role}</p>
              <p className="text-xs text-gray-400">{t.industry}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-12">
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-4">Why start with one task?</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-gray-600">
          In a <a href="https://sites.insead.edu/facultyresearch/research/doc.cfm?did=75343" className="text-[var(--accent-text)] underline underline-offset-4">field experiment by Kim, Kim and Koning</a>,
          startups that saw examples of how other firms used AI reported completing about 12% more tasks
          over eight weeks than the comparison group. The study didn’t measure hours saved or test this plan.
        </p>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-gray-600">
          INSEAD and Harvard Business School, March 30, 2026 · Table 3, panel B.
          Of 515 startups, 507 submitted progress reports. The adjusted estimate was 2.28 extra tasks
          per startup (standard error 1.03) against a comparison group average of 18.52.
        </p>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          How it works
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          Three steps to your plan
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {PROCESS_STEPS.map((step) => (
            <div
              key={step.step}
              className="relative bg-gray-50 border border-gray-100 rounded-xl p-6 hover:border-accent/30 transition-colors"
            >
              <div className="text-xs font-mono font-bold text-accent mb-3">
                STEP {step.step}
              </div>
              <h3 className="text-prose font-bold text-gray-900 mb-2">{step.title}</h3>
              <p className="text-md text-gray-500 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* What you get */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          What you get
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          Inside your plan
        </h2>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {REPORT_SECTIONS.map((section) => (
            <div
              key={section.title}
              className="flex gap-3 bg-gray-50 border border-gray-100 rounded-lg p-4"
            >
              <div className="mt-0.5 text-accent flex-shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" />
                </svg>
              </div>
              <div>
                <h3 className="text-md font-semibold text-gray-900 mb-0.5">{section.title}</h3>
                <p className="text-base text-gray-600">{section.description}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Trust / Security */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          Data security
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          What we save
        </h2>

        <div className="grid md:grid-cols-3 gap-6">
          {TRUST_POINTS.map((point) => (
            <div key={point.title} className="flex gap-4">
              <div className="text-accent flex-shrink-0 mt-1">{point.icon}</div>
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{point.title}</h3>
                <p className="text-base text-gray-500 leading-relaxed">{point.description}</p>
              </div>
            </div>
          ))}
        </div>

      </section>

      {/* Industries */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          Works across industries
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          Choose your field
        </h2>

        <div className="flex flex-wrap gap-2">
          {[
            "Nonprofits",
            "Restaurants & Hospitality",
            "Manufacturing",
            "Healthcare & Medical",
            "Retail",
            "Professional Services",
            "Accounting & Finance",
            "Legal",
            "Education",
            "Construction & Trades",
            "Real Estate",
            "Media & Marketing",
            "Logistics & Transportation",
            "Government",
          ].map((industry) => (
            <span
              key={industry}
              className="text-sm text-gray-400 bg-gray-50 rounded px-3 py-1"
            >
              {industry}
            </span>
          ))}
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16 text-center">
        <h2 className="font-serif text-4xl sm:text-5xl font-semibold text-gray-900 mb-4">
          Which task would you try first?
        </h2>
        <p className="text-lg text-gray-500 mb-8 max-w-xl mx-auto">
          Start with a task you do every week.
        </p>
        <Link
          href="/assessment/start"
          className="inline-flex items-center justify-center gap-2 bg-accent hover:bg-[#4F52D4] text-white font-semibold text-lg px-8 py-3 rounded-lg transition-colors"
        >
          Start the free assessment
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3" />
          </svg>
        </Link>
      </section>
    </div>
  );
}
