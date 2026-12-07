import Link from "next/link";
import { Metadata } from "next";
import { SOURCE_COUNT_DISPLAY } from "@/lib/constants";

export const metadata: Metadata = {
  title: "Get a Personal AI Action Plan | jobsdata.ai",
  description: `A free assessment that uses your answers and research to suggest where AI might help, what to test first, and how to measure the result.`,
  alternates: {
    canonical: "/assessment",
  },
  openGraph: {
    title: "Get a Personal AI Action Plan",
    description:
      "A free, research-backed assessment that maps where AI fits your actual work — task-by-task analysis, tool recommendations, and ROI projections.",
    type: "website",
    siteName: "jobsdata.ai",
  },
};

const PROCESS_STEPS = [
  {
    step: "01",
    title: "Tell us about your work",
    description:
      "Your role, industry, daily tasks, and the tools you already use. Our guided questionnaire adapts to show you what matters for your specific work.",
  },
  {
    step: "02",
    title: "Share what you can",
    description:
      "Job descriptions, process docs, or just a link to your company website. Use only public or redacted examples. We keep your answers and plan, not the original files.",
  },
  {
    step: "03",
    title: "Get your personalized action plan",
    description:
      "A downloadable PDF with specific ways AI can save you time on your actual tasks, plus a clear plan for what to try first, what to learn next, and where the biggest wins are.",
  },
];

const REPORT_SECTIONS = [
  { title: "Your AI Opportunity Summary", description: "Where the biggest time savings are in your work" },
  { title: "Task-by-Task Analysis", description: "Each of your key tasks scored for AI potential" },
  { title: "Tool Recommendations", description: "What to use, what it does, and what to expect" },
  { title: "Your Action Plan", description: "What to start today, this quarter, and this year" },
  { title: "Skills to Build", description: "The capabilities that will make you more effective with AI" },
  { title: "Time & Value Projections", description: "Modeled time estimates to test, not savings you should assume" },
];

const TRUST_POINTS = [
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
      </svg>
    ),
    title: "Uploaded files are not retained",
    description: "Uploaded file contents are processed in memory and discarded. Email, answers, file names, extracted summaries and your report can be stored so you can return.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" />
      </svg>
    ),
    title: "Use non-sensitive examples",
    description: "Automated redaction checks documents for common identifiers but may miss sensitive information. Use public or redacted samples.",
  },
  {
    icon: (
      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" />
      </svg>
    ),
    title: "Research-backed recommendations",
    description: `Built on ${SOURCE_COUNT_DISPLAY} sources including a 2026 field experiment on how 515 accelerator startups found new uses for AI.`,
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
            Make a practical <span className="text-accent">AI action plan</span>
          </h1>

          <p className="mt-5 text-prose text-gray-500 leading-relaxed max-w-2xl">
            Get one practical pilot to try first, with a task-by-task analysis behind it.
            For individuals, nonprofits and small teams. Recommendations are AI-generated; your pilot measures what actually works.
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
              Free!
            </span>
          </div>
          <div className="mt-4">
            <Link
              href="/assessment/methodology"
              className="text-base text-gray-400 hover:text-accent transition-colors"
            >
              How it works: {SOURCE_COUNT_DISPLAY} sources, 64 tools, 4-step AI pipeline &rarr;
            </Link>
          </div>

          <p className="mt-4 text-sm text-gray-600">About 10 minutes to fill out. Email verification is required to retrieve your plan. Uploads are optional.</p>
        </div>
      </section>

      {/* Who this is for */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          Who this is for
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-4 max-w-2xl">
          You know AI is changing work. You just need a starting point.
        </h2>
        <p className="text-lg text-gray-500 leading-relaxed max-w-3xl mb-10">
          Whether you&apos;re an individual contributor looking to level up, a manager trying to
          help your team work smarter, or a small business owner who wears ten hats, this
          gives you a clear, practical plan based on what you actually do every day.
        </p>

        <p className="text-sm text-gray-400 mb-4">Real testimonials from users.</p>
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
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-4">Start with a task, not a tool</h2>
        <p className="max-w-2xl text-lg leading-relaxed text-gray-600">
          A <a href="https://sites.insead.edu/facultyresearch/research/doc.cfm?did=75343" className="text-accent hover:underline">field experiment by Kim, Kim and Koning</a> studied what happened when startups received examples of how other firms used AI in their operations. It motivates the task-first approach here. It doesn’t establish that this assessment will save you time or increase revenue.
        </p>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          How it works
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          Three steps to knowing exactly where to start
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
          A plan built around your actual work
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
                <p className="text-base text-gray-400">{section.description}</p>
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
          Your data stays yours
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

        <p className="text-sm text-gray-400 mt-6">
          Featured research:{" "}
          <a
            href="https://sites.insead.edu/facultyresearch/research/doc.cfm?did=75343"
            target="_blank"
            rel="noopener noreferrer"
            className="text-accent hover:underline"
          >
            Kim, Kim &amp; Koning (2026), INSEAD &amp; Harvard Business School
          </a>
          {" "}&middot; Field experiment, 515 high-growth accelerator startups
        </p>
      </section>

      {/* Industries */}
      <section className="max-w-6xl mx-auto px-6 sm:px-10 py-16">
        <span className="text-sm font-medium uppercase tracking-widest text-accent/60 mb-4 block">
          Works across industries
        </span>
        <h2 className="font-serif text-heading sm:text-heading-2xl font-semibold text-gray-900 mb-10 max-w-2xl">
          Tailored to how work actually gets done in your field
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
          Companies that figured out where to use AI
          <br />
          <span className="text-accent">made nearly twice the revenue.</span>
        </h2>
        <p className="text-lg text-gray-500 mb-8 max-w-xl mx-auto">
          The ones that didn&apos;t had the exact same tools. Find out where AI fits in your work. It takes 5 minutes. It&apos;s free.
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
