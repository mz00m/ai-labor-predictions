"use client";

import { useState, useEffect, useRef, useCallback } from "react";

/* ------------------------------------------------------------------ */
/*  Data: Micro studies (task-specific / individual worker / firm)     */
/* ------------------------------------------------------------------ */

interface MicroStudy {
  id: string;
  authors: string;
  year: number;
  title: string;
  domain: string;
  effectPct: number;
  effectLabel: string;
  finding: string;
  citation: string;
  url: string;
  note?: string;
  /** Controlled task-level estimate, harmonized to % time saved per task.
   *  Present only for studies included in the headline median. */
  timeSavedPct?: number;
}

const MICRO_STUDIES: MicroStudy[] = [
  {
    id: "ju-aral-2025",
    authors: "Ju & Aral",
    year: 2025,
    title: "Human-AI Ad Teams",
    domain: "Advertising",
    effectPct: 50,
    effectLabel: "+50%",
    finding: "Human-AI teams produced about 50% more ads per worker than human-human teams (current version of the paper; earlier drafts reported 60% and 73%). Human-human teams remained superior for images.",
    citation: "arXiv:2503.18238",
    url: "https://arxiv.org/abs/2503.18238",
    note: "AI replaces a human teammate rather than assisting one; not in the controlled-study median",
  },
  {
    id: "peng-copilot-2023",
    authors: "Peng, Kalliamvakou, Cihon & Demirer",
    year: 2023,
    title: "GitHub Copilot RCT",
    domain: "Software dev",
    effectPct: 55.8,
    effectLabel: "+55.8%",
    finding: "Developers completed a coding task 55.8% faster with GitHub Copilot assistance.",
    citation: "arXiv:2302.06590",
    url: "https://arxiv.org/abs/2302.06590",
    timeSavedPct: 55.8,
  },
  {
    id: "gambacorta-2024",
    authors: "Gambacorta, Qiu, Shan & Rees",
    year: 2024,
    title: "CodeFuse / Ant Group",
    domain: "Software dev",
    effectPct: 55,
    effectLabel: "+55%",
    finding: "55% total increase in lines of code; 20% directly attributable to AI generation. Junior employees saw larger gains; senior employees saw no significant effect.",
    citation: "BIS Working Paper 1208",
    url: "https://www.bis.org/publ/work1208.htm",
  },
  {
    id: "yeverechyahu-2024",
    authors: "Yeverechyahu, Mayya & Oestreicher-Singer",
    year: 2024,
    title: "GitHub Copilot Observational",
    domain: "Software dev",
    effectPct: 34,
    effectLabel: "+28–40%",
    finding: "28–40% increase in open-source contributions, mainly through work building on others' code (debugging, small edits).",
    citation: "arXiv:2409.08379",
    url: "https://arxiv.org/abs/2409.08379",
  },
  {
    id: "noy-zhang-2023",
    authors: "Noy & Zhang",
    year: 2023,
    title: "Writing Tasks RCT",
    domain: "Writing",
    effectPct: 40,
    effectLabel: "−40% time",
    finding: "Workers completed writing tasks 40% faster and produced output rated 18% higher in quality. Lower-performing workers saw the largest gains.",
    citation: "Science 381(6654): 187–192",
    url: "https://www.science.org/doi/10.1126/science.adh2586",
    timeSavedPct: 40,
  },
  {
    id: "gs-ai-nxiety-2026",
    authors: "Goldman Sachs Research",
    year: 2026,
    title: "Earnings Season AI-nxiety Survey",
    domain: "Firm-level (all sectors)",
    effectPct: 30,
    effectLabel: "~30%",
    finding: "Companies that quantified productivity impacts of AI on specific tasks reported a median productivity gain of around 30%.",
    citation: "GS US Economics Analyst, Mar 2026",
    url: "",
    note: "Earnings-call survey; private report",
  },
  {
    id: "demirer-musolff-yang-2026",
    authors: "Demirer, Musolff & Yang",
    year: 2026,
    title: "Writing Code vs. Shipping Code",
    domain: "Software dev",
    effectPct: 30,
    effectLabel: "+30% releases",
    finding: "Across 500,000+ GitHub developers, autocomplete, sync agents and async agents raised commits cumulatively by about 30%, 180% and 240%, but the 240% commit effect falls to 80% for projects and 30% for actual releases. New apps roughly doubled across four marketplaces with no rise in total usage.",
    citation: "NBER Working Paper 35275",
    url: "https://www.nber.org/papers/w35275",
    note: "Matched event study (observational), not a controlled experiment; not in the controlled-study median",
  },
  {
    id: "cui-microsoft-2025",
    authors: "Cui, Demirer, Jaffe, Musolff, Peng & Salz",
    year: 2025,
    title: "AI coding assistants at three companies",
    domain: "Software dev",
    effectPct: 26,
    effectLabel: "+26%",
    finding: "In three randomized trials with 4,867 developers, the pooled estimate was 26.08% more completed tasks (standard error of 10.3 percentage points). Results varied across the three companies. The study did not measure hiring.",
    citation: "Cui and colleagues, August 2025 revision",
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4945566",
    timeSavedPct: 20.7,
  },
  {
    id: "worledge-default-judgments-2026",
    authors: "Worledge et al.",
    year: 2026,
    title: "Default Judgment Review / Stanford",
    domain: "Legal",
    effectPct: 25.9,
    effectLabel: "−26% time",
    finding: "Reviewers checking debt-collection default judgments with a citation-grounded AI assistant were 25.9% faster per requirement and 6.0% more accurate than unaided reviewers. Gains were largest on requirements that demand document search.",
    citation: "arXiv:2607.01256",
    url: "https://arxiv.org/abs/2607.01256",
    note: "Randomized study with law students in a court-review simulation",
    timeSavedPct: 25.9,
  },
  {
    id: "dellacqua-bcg-2023",
    authors: "Dell'Acqua et al.",
    year: 2023,
    title: "\"Jagged Frontier\" / BCG Consultants",
    domain: "Consulting",
    effectPct: 25.1,
    effectLabel: "+25.1%",
    finding: "In a trial with 758 consultants, GPT-4 users completed 12.2% more tasks and worked 25.1% faster on tasks the model handled well. On a separate management problem, they were less likely to give the correct answer.",
    citation: "HBS Working Paper 24-013, revised March 2026",
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4573321",
    timeSavedPct: 25.1,
  },
  {
    id: "murphy-hill-microsoft-cli-2026",
    authors: "Murphy-Hill, Butler & Savelieva",
    year: 2026,
    title: "Microsoft CLI Coding Agents Rollout",
    domain: "Software dev",
    effectPct: 24,
    effectLabel: "+24%",
    finding: "Engineers who adopted Claude Code or GitHub Copilot CLI merged 24% more pull requests than a synthetic counterfactual over four months, with no clear fade. Weeks with 5+ days of use showed +50%; Copilot CLI users gained more than Claude Code users.",
    citation: "arXiv:2607.01418",
    url: "https://arxiv.org/abs/2607.01418",
    note: "Observational; merged PRs as output proxy; not in the controlled-study median",
  },
  {
    id: "paradis-google-2024",
    authors: "Paradis et al.",
    year: 2024,
    title: "Google Internal RCT",
    domain: "Software dev",
    effectPct: 21,
    effectLabel: "−21% time",
    finding: "21% reduction in time spent per task (wide confidence interval, n=96). More experienced developers saw bigger effects.",
    citation: "arXiv:2410.12944",
    url: "https://arxiv.org/abs/2410.12944",
    note: "Time reduction; experienced devs benefited more",
    timeSavedPct: 21,
  },
  {
    id: "metr-2026",
    authors: "METR",
    year: 2026,
    title: "METR Open-Source Devs (Updated)",
    domain: "Software dev",
    effectPct: 18,
    effectLabel: "−18% time",
    finding: "For the subset of original developers who participated in the later study, METR now estimates an 18% reduction in task completion time (CI: 38% faster to 9% slower). Among newly-recruited developers the estimated time reduction is 4% (CI: 15% faster to 9% slower). METR calls both estimates an unreliable signal.",
    citation: "METR Blog, Feb 2026",
    url: "https://metr.org/blog/2026-02-24-uplift-update/",
    note: "Updated from initial finding; both confidence intervals include zero",
    timeSavedPct: 18,
  },
  {
    id: "fang-ecommerce-2025",
    authors: "Fang, Yuan, Zheng, Donati & Sarvary",
    year: 2025,
    title: "E-Commerce Field Experiments",
    domain: "E-commerce",
    effectPct: 16,
    effectLabel: "+16%",
    finding: "AI chatbots for customer service increased sales by 16%; AI-generated product descriptions increased sales by 2.05%.",
    citation: "arXiv:2510.12049",
    url: "https://arxiv.org/abs/2510.12049",
  },
  {
    id: "brynjolfsson-li-raymond-2025",
    authors: "Brynjolfsson, Li & Raymond",
    year: 2025,
    title: "Customer Support Productivity",
    domain: "Customer service",
    effectPct: 15,
    effectLabel: "+15%",
    finding: "15% increase in customer support issues resolved per hour on average; 30–35% gains for less experienced agents; minimal gains for highly skilled agents.",
    citation: "QJE 140(2): 889–942",
    url: "https://academic.oup.com/qje/article/140/2/889/7990658",
    timeSavedPct: 13,
  },
  {
    id: "dellacqua-pg-2025",
    authors: "Dell'Acqua et al.",
    year: 2025,
    title: "\"Cybernetic Teammate\" / P&G",
    domain: "Product dev",
    effectPct: 16.4,
    effectLabel: "−16% time",
    finding: "Individuals with AI worked 16.4% faster and produced solutions rated 0.37 SD higher in quality, matching two-person teams without AI. AI also narrowed expertise gaps between technical and commercial specialists.",
    citation: "HBS Working Paper 25-043 / NBER 33641",
    url: "https://www.nber.org/papers/w33641",
    note: "Time saved plus quality improvement; gap reduction",
    timeSavedPct: 16.4,
  },
  {
    id: "autor-patent-drafting-2026",
    authors: "Autor, Rodchenko, Martin, Iscenko, Strand, Pearl & Ferere",
    year: 2026,
    title: "Patent Lawyers / 3-Month RCT",
    domain: "Legal",
    effectPct: 8.9,
    effectLabel: "−9% time",
    finding: "Patent lawyers with an AI drafting assistant produced drafts rated 0.34–0.38 SD higher and finished the 10-day task about 10 minutes faster on a 112-minute baseline. Juniors gained speed; seniors performed better on an unaided redlining task at the end of the trial. Juniors showed no average improvement on that task.",
    citation: "NBER Working Paper 35720",
    url: "https://www.nber.org/papers/w35720",
    note: "Self-reported time; 90-day time saving not significant; not in the controlled-study median",
  },
  {
    id: "judgegpt-pakistan-2026",
    authors: "Goessmann, Mehmood & Ash",
    year: 2026,
    title: "JudgeGPT / Pakistan Trial Courts RCT",
    domain: "Judiciary",
    effectPct: 6.3,
    effectLabel: "+6.3%",
    finding: "1,559 Pakistani judges were randomized to a custom AI assistant with or without targeted training. At median district exposure, AI plus targeted training corresponds to 6.3% more cases resolved per year, with appeals slightly down and writing quality slightly up.",
    citation: "NBER conference paper, Jul 2026",
    url: "https://conference.nber.org/conf_papers/f247308.pdf",
    note: "District-level case throughput, not time per task; not in the controlled-study median",
  },
  {
    id: "ni-alibaba-genai-2026",
    authors: "Ni, Wang, Feng, Lu, Wang & Zhou",
    year: 2026,
    title: "Alibaba Customer Service / GenAI Assistant",
    domain: "Customer service",
    effectPct: 4.1,
    effectLabel: "−4.1% time",
    finding: "In a trial with 5,940 first-year Taobao agents, access to an AI assistant cut issue identification time by 7.9% and total chat duration by 1.1%. Ratings improved most for agents with the lowest prior ratings and fell for the highest-rated fifth.",
    citation: "arXiv:2603.29888v3, Dec 2026",
    url: "https://arxiv.org/abs/2603.29888v3",
    note: "The bar shows the estimated reduction in chat duration if agents went from using suggestions in no chats to using them in every chat. The controlled-study median excludes this estimate.",
  },
  {
    id: "wang-alibaba-agentic-2026",
    authors: "Wang, Zhu, Feng, Lu & Jia",
    year: 2026,
    title: "Alibaba Customer Service / Agentic AI",
    domain: "Customer service",
    effectPct: 3.2,
    effectLabel: "−3% time",
    finding: "Workers supervising an autonomous AI agent saw average chat duration fall 3.2% (16.8% in AI-eligible chats). The agent fully resolved 35% of eligible chats, but ratings fell sharply when it failed, especially after customer frustration.",
    citation: "arXiv:2605.14830",
    url: "https://arxiv.org/abs/2605.14830",
    note: "AI handles chats autonomously rather than assisting; not in the controlled-study median",
  },
  {
    id: "bloom-firm-data-ai-2026",
    authors: "Bloom, Barrero, Davis et al.",
    year: 2026,
    title: "Firm Data on AI (Earlier Four-Country Survey)",
    domain: "Firm-level (all sectors)",
    effectPct: 1.4,
    effectLabel: "+1.4%",
    finding: "Survey of ~6,000 executives across US, UK, Germany & Australia. Firms expect AI to boost productivity by +1.4% over the next 3 years (US: +2.3%). 89% report no productivity impact so far. Net output expected to rise 0.8% after accounting for a 0.7% employment reduction.",
    citation: "NBER Working Paper 34836",
    url: "https://www.atlantafed.org/-/media/Project/Atlanta/FRBA/Documents/research-and-data/publications/working-papers/2026/03/24/03-firm-data-on-ai.pdf",
    note: "February 2026 vintage, preserved in March; firm-level expectations, not observed effects",
  },
  {
    id: "otis-kenya-2023",
    authors: "Otis, Clarke, Delecourt, Holtz & Koning",
    year: 2024,
    title: "Kenyan Entrepreneurs / GPT-4",
    domain: "Entrepreneurship",
    effectPct: 0,
    effectLabel: "Unclear",
    finding: "The trial found no statistically significant average effect on business revenue or profit. The estimated effect for initially weaker businesses was nearly a quarter of a standard deviation below that for stronger ones.",
    citation: "Otis and colleagues, October 2025 revision",
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=4671369",
    note: "Average effect uncertain",
  },
  {
    id: "babina-pre-genai-2023",
    authors: "Babina, Fedyk, He & Hodson",
    year: 2023,
    title: "Pre-GenAI Firm-Level Analysis",
    domain: "Firm-level (all sectors)",
    effectPct: 0,
    effectLabel: "0% TFP",
    finding: "Firms investing in AI saw ~20% higher sales but zero relationship between AI investment and total factor productivity (TFP). Gains may reflect market power or product differentiation rather than efficiency.",
    citation: "Working paper (2023)",
    url: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=3293275",
    note: "Pre-GenAI era; sales up but TFP unchanged",
  },
  {
    id: "atlassian-ai-collab-2025",
    authors: "Atlassian",
    year: 2025,
    title: "AI Collaboration Report",
    domain: "Firm-level (all sectors)",
    effectPct: 0,
    effectLabel: "96% no ROI",
    finding: "Survey of Fortune 100 companies and 12,000+ knowledge workers found 96% of businesses have not seen dramatic improvements from AI. Only 4% report true ROI despite widespread adoption.",
    citation: "Atlassian AI Collaboration Report, 2025",
    url: "https://www.atlassian.com/blog/ai-collaboration-report-2025",
    note: "Org-level vs individual productivity gap",
  },
  {
    id: "hbr-workslop-2025",
    authors: "Niederhoffer, Rosen Kellerman, Lee, Liebscher, Rapuano & Hancock",
    year: 2025,
    title: "AI Workslop / BetterUp Survey",
    domain: "Knowledge work",
    effectPct: -2,
    effectLabel: "\u22122 hrs/incident",
    finding: "40% of knowledge workers have received \u2018AI workslop\u2019: low-quality AI-generated output passed off as finished work. Each incident costs ~2 hours to fix, eroding trust and team productivity.",
    citation: "Harvard Business Review, 2025",
    url: "https://hbr.org/2025/09/ai-generated-workslop-is-destroying-productivity",
    note: "Time lost per workslop incident; net negative productivity",
  },
];

/* ------------------------------------------------------------------ */
/*  Data: Macro studies (economy-wide / aggregate)                     */
/* ------------------------------------------------------------------ */

interface MacroStudy {
  id: string;
  authors: string;
  year: number;
  title: string;
  metric: string;
  effectPct: number;
  effectLabel: string;
  finding: string;
  citation: string;
  url: string;
  direction: "positive" | "negative" | "neutral";
}

const MACRO_STUDIES: MacroStudy[] = [
  {
    id: "bick-blandin-deming-2024",
    authors: "Bick, Blandin & Deming",
    year: 2024,
    title: "Large U.S. Worker Survey",
    metric: "Time savings",
    effectPct: 1.4,
    effectLabel: "~1.4%",
    finding: "~40% of working-age Americans use generative AI; self-reported time savings average 5–6% of work hours among users, implying aggregate savings of ~1.4% across all workers (~6.72 extra minutes/day).",
    citation: "NBER Working Paper 32966",
    url: "https://www.nber.org/papers/w32966",
    direction: "positive",
  },
  {
    id: "stlouis-fed-2025",
    authors: "St. Louis Fed",
    year: 2025,
    title: "Labor Productivity Estimate",
    metric: "Labor productivity",
    effectPct: 1.2,
    effectLabel: "+1.1–1.3%",
    finding: "Generative AI may have increased labor productivity by up to 1.1–1.3% since ChatGPT's release (based on self-reported time savings, likely overstated).",
    citation: "St. Louis Fed, 2025",
    url: "https://www.stlouisfed.org/on-the-economy/2025/feb/how-much-has-gen-ai-increased-labor-productivity",
    direction: "positive",
  },
  {
    id: "bls-productivity-q3-2026-revised",
    authors: "BLS",
    year: 2026,
    title: "Nonfarm Business Sector Labor Productivity",
    metric: "Labor productivity",
    effectPct: 2.4,
    effectLabel: "+2.4% y/y",
    finding: "U.S. nonfarm business output per hour rose 2.4% from Q3 2025 and at a 4.9% annualized rate from Q2 2026. This release does not isolate AI’s contribution.",
    citation: "BLS Productivity and Costs, Q3 2026 revised (Dec 2026)",
    url: "https://www.bls.gov/news.release/archives/prod2_12082026.htm",
    direction: "positive",
  },
  {
    id: "pwbm-2025",
    authors: "Penn Wharton Budget Model",
    year: 2025,
    title: "TFP Growth Projection",
    metric: "TFP growth",
    effectPct: 0.01,
    effectLabel: "+0.01pp",
    finding: "AI's contribution to total factor productivity growth projected at approximately 0.01 percentage points in 2025, essentially negligible.",
    citation: "PWBM 2025",
    url: "https://budgetmodel.wharton.upenn.edu/issues/2025/9/8/projected-impact-of-generative-ai-on-future-productivity-growth",
    direction: "neutral",
  },
  {
    id: "agrawal-ai-science-2026",
    authors: "Agrawal, McHale & Oettl",
    year: 2026,
    title: "AI in Science (Calibrated Growth Model)",
    metric: "Output growth path",
    effectPct: 0.2,
    effectLabel: "+4% / 20yr",
    finding: "Calibrated task-based augmentation model finds output only 4% above the constant-growth path after 20 years and 19% after 40 years. Acceleration is gradual because output is constrained by the slowest-improving tasks (weak-links framework). Productivity effects depend on the stock of AI expertise among scientists.",
    citation: "NBER Working Paper 34953 / Economics of Science (UChicago Press, 2026)",
    url: "https://www.nber.org/papers/w34953",
    direction: "neutral",
  },
  {
    id: "jones-cognitive-ceiling-2026",
    authors: "Jones (via Agrawal et al.)",
    year: 2026,
    title: "Cognitive Labor Automation Ceiling",
    metric: "Output ceiling",
    effectPct: 0,
    effectLabel: "50% max",
    finding: "Even infinite automation of all cognitive labor (roughly one-third of GDP) would raise output by only 50% in a weak-links framework, because non-cognitive inputs remain bottlenecks. Extends Agrawal et al.'s finding that growth is constrained by the slowest-improving tasks.",
    citation: "Jones (2026), cited in NBER WP 34953",
    url: "https://www.nber.org/papers/w34953",
    direction: "neutral",
  },
  {
    id: "frbsf-productivity-regime-2026",
    authors: "Abdelrahman & Foerster (SF Fed)",
    year: 2026,
    title: "High-Productivity Regime Probability",
    metric: "Regime probability",
    effectPct: 0,
    effectLabel: "57% / 21%",
    finding: "A regime-switching model puts the odds that the US has entered a high-productivity-growth era at about 57% using labor productivity and 21% using TFP (Q4 2025). Workers have better tools from AI investment, but broader efficiency gains have not arrived. The 1990s boom looked just as ambiguous in real time.",
    citation: "FRBSF Economic Letter 2026-14",
    url: "https://www.frbsf.org/research-and-insights/publications/economic-letter/2026/05/have-we-entered-era-of-high-productivity-growth/",
    direction: "neutral",
  },
  {
    id: "stlouisfed-earnings-calls-2026",
    authors: "Ozkan, Kalyani & Sullivan (St. Louis Fed)",
    year: 2026,
    title: "AI Productivity Talk on Earnings Calls",
    metric: "Executive expectations",
    effectPct: 0,
    effectLabel: "95% future",
    finding: "Across ~490,000 earnings calls, AI's share of productivity talk rose to about 15% by end-2025, but 95% of AI-productivity statements describe future gains. Utilization-adjusted TFP grew only 0.07% over the four quarters to Q1 2026.",
    citation: "St. Louis Fed On the Economy, Jul 2026",
    url: "https://www.stlouisfed.org/on-the-economy/2026/jul/ai-productivity-what-firms-say-earnings-calls",
    direction: "neutral",
  },
  {
    id: "lashkari-futuretech-ai-scale-2026",
    authors: "Lashkari, Li, Qiu & Thompson",
    year: 2026,
    title: "AI and Scale (Computer Vision)",
    metric: "GDP level",
    effectPct: 1.7,
    effectLabel: "+1.7% by 2035",
    finding: "Calibrated task-based model of computer-vision automation: adoption rises to 23% of firms (60% employment-weighted) by 2035 and real output 1.7% above its 2023 level, about 16 basis points of growth a year. Output reaches about +7% by 2075; real wages rise throughout.",
    citation: "MIT FutureTech Working Paper, 2026",
    url: "https://futuretech.mit.edu/publication/ai-and-scale-a-quantitative-task-based-theory-of-automation-2",
    direction: "positive",
  },
  {
    id: "blumenfeld-hazell-software-channel-2026",
    authors: "Blumenfeld, Hazell, Lian & Schaab",
    year: 2026,
    title: "Software Engineering Channel (market-implied)",
    metric: "GDP level",
    effectPct: 3.6,
    effectLabel: "+3.6% GDP level",
    finding: "Stock-market reactions imply AI raised expected software-engineering productivity by the equivalent of a permanent 32.6% gain (Nov 2022–Dec 2025), worth 3.6% of GDP (6.5% if it also lifts R&D productivity). The effect more than doubled by mid-2026 as coding agents improved.",
    citation: "NBER Working Paper 35793",
    url: "https://www.nber.org/papers/w35793",
    direction: "positive",
  },
];

/* ------------------------------------------------------------------ */
/*  Colors                                                             */
/* ------------------------------------------------------------------ */

function barColor(pct: number): string {
  if (pct > 30) return "#16a34a";
  if (pct > 10) return "#22c55e";
  if (pct > 0) return "#4ade80";
  if (pct === 0) return "#9ca3af";
  return "#ef4444";
}

function macroBarColor(direction: string): string {
  if (direction === "positive") return "#22c55e";
  if (direction === "negative") return "#ef4444";
  return "#9ca3af";
}

/* ------------------------------------------------------------------ */
/*  Study Modal                                                        */
/* ------------------------------------------------------------------ */

function StudyModal({
  study,
  onClose,
  type,
}: {
  study: MicroStudy | MacroStudy;
  onClose: () => void;
  type: "micro" | "macro";
}) {
  const backdropRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    const dialog = backdropRef.current;
    const close = dialog?.querySelector("button");
    const source = dialog?.querySelector("a");
    close?.focus({ preventScroll: true });

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !close) return;
      if (!source || (e.shiftKey && document.activeElement === close)) {
        e.preventDefault();
        (source ?? close).focus();
      } else if (!e.shiftKey && document.activeElement === source) {
        e.preventDefault();
        close.focus();
      }
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = overflow;
      if (previousFocus instanceof HTMLElement) previousFocus.focus({ preventScroll: true });
    };
  }, [onClose]);

  const isMicro = type === "micro";
  const micro = isMicro ? (study as MicroStudy) : null;
  const macro = !isMicro ? (study as MacroStudy) : null;
  const color = isMicro
    ? barColor(micro!.effectPct)
    : macroBarColor(macro!.direction);

  return (
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[100] flex items-center justify-center p-4"
      style={{ backgroundColor: "rgba(0,0,0,0.5)" }}
      onClick={(e) => {
        if (e.target === backdropRef.current) onClose();
      }}
    >
      <div
        className="relative bg-white rounded-lg shadow-xl max-w-lg w-full max-h-[90vh] overflow-y-auto"
        role="dialog"
        aria-modal="true"
        aria-label={`${study.authors} study details`}
      >
        <button
          onClick={onClose}
          className="absolute top-3 right-3 w-8 h-8 flex items-center justify-center rounded-full hover:bg-black/[0.06] text-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          aria-label="Close"
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M1 1l12 12M13 1L1 13" />
          </svg>
        </button>

        <div className="px-6 pt-6 pb-5">
          <div className="flex items-start justify-between gap-4 pr-8">
            <div>
              <h3 className="text-2xl font-bold text-[var(--foreground)]">
                {study.authors} ({study.year})
              </h3>
              <p className="text-base text-[var(--muted)] mt-0.5">
                {study.title}
              </p>
            </div>
            <span
              className="inline-flex items-center px-3 py-1 rounded-full text-md font-bold text-white shrink-0"
              style={{ backgroundColor: color }}
            >
              {isMicro ? micro!.effectLabel : macro!.effectLabel}
            </span>
          </div>

          {isMicro && (
            <div className="mt-3">
              <span
                className="inline-block text-xs font-bold uppercase tracking-widest px-2 py-1 rounded"
                style={{ color: "#2e6da4", backgroundColor: "rgba(46,109,164,0.08)" }}
              >
                {micro!.domain}
              </span>
            </div>
          )}

          {!isMicro && (
            <div className="mt-3">
              <span
                className="inline-block text-xs font-bold uppercase tracking-widest px-2 py-1 rounded"
                style={{ color, backgroundColor: `${color}15` }}
              >
                {macro!.metric}
              </span>
            </div>
          )}

          <div className="mt-4 pt-4 border-t border-card">
            <p className="text-base text-[var(--foreground)] leading-relaxed">
              {study.finding}
            </p>
          </div>

          {"note" in study && study.note && (
            <p className="text-sm text-[var(--muted)] mt-3 italic">
              {study.note}
            </p>
          )}

          <div className="mt-4 pt-4 border-t border-card">
            <p className="text-xs text-[var(--muted)]">
              {study.citation}
            </p>
          </div>

          <div className="mt-4">
            <a
              href={study.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-base font-bold text-[var(--foreground)] hover:text-[var(--accent)] underline underline-offset-2"
            >
              View Paper &rarr;
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Micro Study Bar Chart                                              */
/* ------------------------------------------------------------------ */

function MicroBar({
  study,
  maxAbsPct,
  onClick,
}: {
  study: MicroStudy;
  maxAbsPct: number;
  onClick: () => void;
}) {
  const widthPct = Math.max(Math.abs(study.effectPct) / maxAbsPct * 100, 2);
  const isNeg = study.effectPct < 0;
  const color = barColor(study.effectPct);

  return (
    <button
      className="group flex items-center gap-3 w-full text-left py-1.5 px-2 rounded-md hover:bg-black/[0.02] transition-colors"
      onClick={onClick}
      title={`${study.authors} (${study.year}): ${study.effectLabel}`}
    >
      {/* Label */}
      <div className="w-[140px] sm:w-[180px] shrink-0 text-right">
        <span className="text-sm text-[var(--foreground)] font-medium leading-tight">
          {study.authors}
        </span>
        <span className="text-2xs text-[var(--muted)] ml-1">
          ({study.year})
        </span>
      </div>

      {/* Bar area */}
      <div className="flex-1 flex items-center" style={{ minHeight: 24 }}>
        {isNeg ? (
          <div className="flex items-center justify-end w-full">
            <span
              className="text-xs font-bold mr-1.5 opacity-60 group-hover:opacity-100 transition-opacity"
              style={{ color }}
            >
              {study.effectLabel}
            </span>
            <div
              className="h-5 rounded-sm transition-opacity group-hover:opacity-100"
              style={{
                width: `${widthPct}%`,
                backgroundColor: color,
                opacity: 0.7,
              }}
            />
          </div>
        ) : (
          <div className="flex items-center w-full">
            <div
              className="h-5 rounded-sm transition-opacity group-hover:opacity-100"
              style={{
                width: `${widthPct}%`,
                backgroundColor: color,
                opacity: study.effectPct === 0 ? 0.4 : 0.7,
                minWidth: study.effectPct === 0 ? 4 : undefined,
              }}
            />
            <span
              className="text-xs font-bold ml-1.5 opacity-60 group-hover:opacity-100 transition-opacity"
              style={{ color }}
            >
              {study.effectLabel}
            </span>
          </div>
        )}
      </div>

      {/* Domain tag */}
      <span className="hidden sm:inline text-2xs text-[var(--muted)] w-[80px] shrink-0 truncate">
        {study.domain}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Macro Study Bar                                                    */
/* ------------------------------------------------------------------ */

function MacroBar({
  study,
  onClick,
}: {
  study: MacroStudy;
  onClick: () => void;
}) {
  const color = macroBarColor(study.direction);
  const icon =
    study.direction === "positive"
      ? "\u2191"
      : study.direction === "negative"
        ? "\u2193"
        : "\u2194";

  return (
    <button
      className="group flex items-center gap-3 w-full text-left py-2 px-2 rounded-md hover:bg-black/[0.02] transition-colors"
      onClick={onClick}
      title={`${study.authors} (${study.year}): ${study.effectLabel}`}
    >
      {/* Direction icon */}
      <span
        className="text-xl font-bold shrink-0 w-5 text-center"
        style={{ color }}
      >
        {icon}
      </span>

      {/* Label */}
      <div className="min-w-0 flex-1 sm:w-[170px] sm:flex-none">
        <span className="text-sm text-[var(--foreground)] font-medium leading-tight">
          {study.authors}
        </span>
        <span className="text-2xs text-[var(--muted)] ml-1">
          ({study.year})
        </span>
      </div>

      {/* Effect badge */}
      <span
        className="max-w-[52%] shrink-0 rounded-full px-2 py-0.5 text-sm font-bold [overflow-wrap:anywhere] sm:max-w-none"
        style={{ color, backgroundColor: `${color}15` }}
      >
        {study.effectLabel}
      </span>

      {/* Metric tag */}
      <span className="hidden sm:inline text-2xs text-[var(--muted)] flex-1 truncate">
        {study.metric}
      </span>

      {/* Short finding */}
      <span className="hidden md:inline text-xs text-[var(--muted)] max-w-[200px] truncate">
        {study.finding.slice(0, 80)}{study.finding.length > 80 ? "..." : ""}
      </span>
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Section                                                       */
/* ------------------------------------------------------------------ */

export default function ResearchEvidence() {
  const [modal, setModal] = useState<{
    study: MicroStudy | MacroStudy;
    type: "micro" | "macro";
  } | null>(null);

  const openModal = useCallback(
    (study: MicroStudy | MacroStudy, type: "micro" | "macro") => {
      setModal({ study, type });
    },
    []
  );

  const closeModal = useCallback(() => setModal(null), []);

  const maxAbsMicro = Math.max(...MICRO_STUDIES.map((s) => Math.abs(s.effectPct)));

  // Summary stats
  const positiveCount = MICRO_STUDIES.filter((s) => s.effectPct > 0).length;
  const negativeCount = MICRO_STUDIES.filter((s) => s.effectPct < 0).length;
  const neutralCount = MICRO_STUDIES.filter((s) => s.effectPct === 0).length;
  // Headline median: controlled task-level studies only, on one scale (% time saved).
  // Surveys and firm-level results stay on the chart but are not comparable.
  const controlled = MICRO_STUDIES.flatMap((s) =>
    s.timeSavedPct === undefined ? [] : [s.timeSavedPct]
  ).sort((a, b) => a - b);
  const mid = Math.floor(controlled.length / 2);
  const medianEffect = Math.round(
    controlled.length % 2 ? controlled[mid] : (controlled[mid - 1] + controlled[mid]) / 2
  );

  return (
    <section id="research-evidence" className="mt-12">
      {/* Section header */}
      <div className="mb-8">
        <h2 className="text-4xl sm:text-title-sm font-extrabold tracking-tight text-[var(--foreground)]">
          How much time does AI save?
        </h2>
        <p className="text-lg text-[var(--muted)] mt-2 max-w-2xl">
          Across {controlled.length} controlled studies, people spent {medianEffect}% less time on a task with AI (the median). Open a study to see what people did.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* ── Micro Tile ── */}
        <div className="border border-card rounded-lg bg-white p-5 sm:p-6">
          {/* Tile header */}
          <div className="mb-5">
            <h3 className="text-2xl font-bold text-[var(--foreground)]">
              At work
            </h3>
            <p className="text-base text-[var(--muted)] mt-1">
              {MICRO_STUDIES.length} studies of workers and businesses. Some measure time saved. Others measure output.
            </p>
          </div>

          {/* Summary badges */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
              {positiveCount} positive
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-red-50 text-red-600">
              {negativeCount} negative
            </span>
            {neutralCount > 0 && (
              <span className="text-xs font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-500">
                {neutralCount} no clear gain or loss
              </span>
            )}
          </div>

          {/* Horizontal bar chart */}
          <div className="space-y-0">
            {MICRO_STUDIES.map((study) => (
              <MicroBar
                key={study.id}
                study={study}
                maxAbsPct={maxAbsMicro}
                onClick={() => openModal(study, "micro")}
              />
            ))}
          </div>

          {/* Axis label */}
          <div className="flex justify-between text-2xs text-[var(--muted)] mt-2 px-2">
            <span className="ml-[140px] sm:ml-[180px]">0%</span>
            <span>Productivity change &rarr;</span>
          </div>
        </div>

        {/* ── Macro Tile ── */}
        <div className="border border-card rounded-lg bg-white p-5 sm:p-6">
          {/* Tile header */}
          <div className="mb-5">
            <h3 className="text-2xl font-bold text-[var(--foreground)]">
              Across the economy
            </h3>
            <p className="text-base text-[var(--muted)] mt-1">
              {MACRO_STUDIES.length} studies of how much an economy produces with the resources it has.
            </p>
          </div>

          {/* Summary */}
          <div className="flex flex-wrap gap-2 mb-4">
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-emerald-50 text-emerald-700">
              {MACRO_STUDIES.filter((s) => s.direction === "positive").length} small gains
            </span>
            <span className="text-xs font-bold px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              {MACRO_STUDIES.filter((s) => s.direction === "neutral").length} little change
            </span>
          </div>

          {/* Macro studies list */}
          <div className="space-y-0">
            {MACRO_STUDIES.map((study) => (
              <MacroBar
                key={study.id}
                study={study}
                onClick={() => openModal(study, "macro")}
              />
            ))}
          </div>

          {/* Key takeaway box */}
          <div className="mt-5 p-3 rounded-md bg-amber-50/50 border border-amber-200/30">
            <p className="text-sm text-amber-900 leading-relaxed">
              People saved 13–56% of their time on specific tasks in the controlled studies. U.S. nonfarm businesses produced 2.4% more per hour in the year to Q3 2026. We don’t know how much AI contributed.
            </p>
          </div>
        </div>
      </div>

      {/* Source attribution */}
      <p className="text-base text-[var(--muted)] mt-4">
        {MICRO_STUDIES.length + MACRO_STUDIES.length} studies, including working papers and peer-reviewed research
      </p>

      {/* Modal */}
      {modal && (
        <StudyModal
          study={modal.study}
          type={modal.type}
          onClose={closeModal}
        />
      )}
    </section>
  );
}
