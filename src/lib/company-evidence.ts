export const companyTopics = ["Job gains", "Hiring", "New firms", "Job cuts", "AI in use", "Headcount"] as const;
export type CompanyTopic = typeof companyTopics[number];

export const hiringStages = ["Hired", "Recruiting", "Hiring plan"] as const;
export type HiringStage = typeof hiringStages[number];

interface Evidence {
  company: string;
  sector: string;
  aliases?: string;
  topics: CompanyTopic[];
  hiring?: HiringStage;
  finding: string;
  context: string;
  // Publication date of each original statement or filing. The periods
  // measured are in the text and can differ from the publication date.
  sources: { date: string; label: string; url: string }[];
}

export const companyEvidence: Evidence[] = [
  {
    company: "NVIDIA",
    sector: "AI chips",
    aliases: "engineering chip design research and development R&D semiconductors Poolside",
    topics: ["Job gains", "Hiring", "Headcount"],
    hiring: "Hired",
    finding: "NVIDIA’s workforce grew by about 6,000 in the year to January 2026.",
    context: "About 3,900 of those gains were in research and development. In August 2026, NVIDIA also hired staff from AI company Poolside.",
    sources: [
      { date: "2026-12-09", label: "Poolside hires", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000101/nvda-20261025.htm" },
      { date: "2026-02-25", label: "2026 workforce", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm" },
      { date: "2025-02-26", label: "2025 workforce", url: "https://www.sec.gov/Archives/edgar/data/1045810/000104581025000023/nvda-20250126.htm" },
    ],
  },
  {
    company: "Snowflake",
    sector: "Data and AI software",
    aliases: "cloud sales marketing engineering research development administration",
    topics: ["Job gains", "Headcount"],
    finding: "Snowflake’s sales and marketing team grew by 317 people in a year.",
    context: "From October 2025 to October 2026, its research and development team also grew by 204. General and administrative staff fell by 45.",
    sources: [
      { date: "2026-12-04", label: "SEC filing, pages 61–62", url: "https://www.sec.gov/Archives/edgar/data/1640147/000164014726000051/snow-20261031.htm" },
    ],
  },
  {
    company: "Block",
    sector: "Payments",
    aliases: "Square Cash App Jack Dorsey",
    topics: ["Headcount", "Job cuts"],
    finding: "Block cut its workforce by more than 40% in 2026.",
    context: "CEO Jack Dorsey said AI tools let smaller teams do more. Block reported that it completed the cuts in the second quarter.",
    sources: [
      { date: "2026-11-03", label: "SEC filing, note 19", url: "https://www.sec.gov/Archives/edgar/data/1512673/000162828026069524/xyz-20260930.htm" },
      { date: "2026-02-26", label: "CEO letter", url: "https://www.sec.gov/Archives/edgar/data/1512673/000119312526076557/d108590dex991.htm" },
    ],
  },
  {
    company: "Alphabet",
    sector: "Search and cloud services",
    aliases: "Google Gemini DeepMind Wiz artificial intelligence security",
    topics: ["Job gains", "Headcount"],
    finding: "Google’s parent had 14,590 more employees in September 2026 than a year earlier.",
    context: "Alphabet also bought cloud security firm Wiz during that time. Buying a company can raise staff counts without new hiring.",
    sources: [
      { date: "2026-10-29", label: "September 2026 report", url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204426000084/goog-20260930.htm" },
      { date: "2025-10-30", label: "September 2025 report", url: "https://www.sec.gov/Archives/edgar/data/1652044/000165204425000091/goog-20250930.htm" },
    ],
  },
  {
    company: "Meta",
    aliases: "Facebook Instagram WhatsApp engineers software technical marketing sales",
    sector: "Social media",
    topics: ["Headcount", "Job cuts"],
    finding: "Meta had 66,775 employees in September 2026, down 15% in a year.",
    context: "Meta reported cutting about 8,000 positions in May. Its filing also describes plans to invest in AI specialists. It doesn’t say how many jobs AI replaced.",
    sources: [
      { date: "2026-10-22", label: "Quarterly SEC filing", url: "https://www.sec.gov/Archives/edgar/data/1326801/000162828026066773/meta-20260930.htm" },
    ],
  },
  {
    company: "Micron",
    sector: "Memory chips",
    aliases: "AI data centers semiconductor manufacturing",
    topics: ["Job gains", "Headcount"],
    finding: "Micron grew by about 8,000 employees in its 2026 fiscal year.",
    context: "The chipmaker reported strong AI demand from data centers. Its global workforce rose from about 53,000 in August 2025 to 61,000 in September 2026.",
    sources: [
      { date: "2026-10-09", label: "2026 workforce", url: "https://www.sec.gov/Archives/edgar/data/723125/000072312526000023/mu-20260903.htm" },
      { date: "2025-10-03", label: "2025 workforce", url: "https://www.sec.gov/Archives/edgar/data/723125/000072312525000028/mu-20250828.htm" },
    ],
  },
  {
    company: "Periodic Labs",
    sector: "AI and materials science",
    aliases: "startup physics lab technicians physicists engineers research scientists California Menlo Park new business robotics",
    topics: ["New firms", "AI in use"],
    finding: "Periodic Labs launched in September 2025 to use AI in materials research.",
    context: "A year later, the company reported running labs around the clock in Menlo Park, California. It uses AI to analyze experiments on materials such as magnets.",
    sources: [
      { date: "2026-09-15", label: "Lab update", url: "https://periodic.com/news/building-labs-that-learn" },
      { date: "2025-09-30", label: "Launch announcement", url: "https://periodic.com/news/introducing-periodic-labs" },
    ],
  },
  {
    company: "Intuit",
    sector: "Tax software",
    aliases: "TurboTax QuickBooks accounting engineers developer",
    topics: ["Job gains", "Hiring", "Headcount", "Job cuts"],
    hiring: "Hiring plan",
    finding: "Intuit’s workforce grew by about 400 in the year to July 2026.",
    context: "Staff rose from 18,200 to 18,600, still below July 2024’s 18,800. In 2024, Intuit announced 1,800 departures and plans to hire about as many people as it invested in AI.",
    sources: [
      { date: "2026-09-09", label: "2026 report", url: "https://www.sec.gov/Archives/edgar/data/896878/000089687826000037/intu-20260731.htm" },
      { date: "2025-09-03", label: "2025 report", url: "https://www.sec.gov/Archives/edgar/data/896878/000089687825000035/intu-20250731.htm" },
      { date: "2024-09-04", label: "2024 report", url: "https://www.sec.gov/Archives/edgar/data/896878/000089687824000039/intu-20240731.htm" },
      { date: "2024-07-10", label: "Hiring plan", url: "https://www.intuit.com/blog/news-social/investing-in-our-future/" },
    ],
  },
  {
    company: "Amazon",
    sector: "Retail and logistics",
    aliases: "warehouse distribution centers Proteus robotics",
    topics: ["AI in use", "Hiring"],
    hiring: "Hiring plan",
    finding: "Amazon plans to add 25,000 workers at European fulfillment centers as it expands robotics.",
    context: "Its new Proteus robot moves heavy carts. Amazon had deployed a million robots worldwide by June 2025. The hiring target covers several years in Europe.",
    sources: [
      { date: "2026-06-04", label: "European hiring plan", url: "https://www.aboutamazon.com/news/operations/amazon-proteus-robot-europe-investment-employee-support" },
      { date: "2025-06-30", label: "Global robot count", url: "https://www.aboutamazon.com/news/operations/amazon-million-robots-ai-foundation-model" },
    ],
  },
  {
    company: "Atlassian",
    sector: "Workplace software",
    aliases: "Jira Trello Confluence",
    topics: ["Job cuts"],
    finding: "Atlassian announced plans to cut about 1,600 jobs, roughly 10% of staff.",
    context: "The company said it wanted to fund AI and sales, reorganize teams and improve profits. It said AI was changing which skills it needed.",
    sources: [
      { date: "2026-03-11", label: "CEO announcement", url: "https://www.atlassian.com/blog/announcements/atlassian-team-update-march-2026" },
    ],
  },
  {
    company: "AMI Labs",
    sector: "AI research",
    aliases: "Advanced Machine Intelligence startup research scientists New York Paris Montreal Singapore new business",
    topics: ["New firms"],
    finding: "AMI Labs launched in four cities in March 2026.",
    context: "Teams in New York, Paris, Montreal and Singapore are building AI that can reason about the physical world.",
    sources: [
      { date: "2026-03-10", label: "Launch announcement", url: "https://amilabs.xyz/updates" },
    ],
  },
  {
    company: "Chegg",
    sector: "Education",
    aliases: "tutoring students homework",
    topics: ["Job cuts"],
    finding: "Chegg announced plans to cut about 388 jobs worldwide in October 2025.",
    context: "Chegg said AI search summaries and chatbots drew students away from its site and reduced subscriptions.",
    sources: [
      { date: "2026-03-09", label: "Annual SEC filing", url: "https://www.sec.gov/Archives/edgar/data/1364954/000136495426000021/chgg-20251231.htm" },
      { date: "2025-10-27", label: "Restructuring plan", url: "https://www.sec.gov/Archives/edgar/data/1364954/000136495425000112/chgg-20251021.htm" },
    ],
  },
  {
    company: "CoreWeave",
    sector: "AI infrastructure",
    aliases: "cloud AI data centers operations accounting finance accountants",
    topics: ["Hiring", "Headcount"],
    hiring: "Hired",
    finding: "CoreWeave hired people in accounting, finance and operations.",
    context: "The AI cloud company brought in staff to improve its financial reporting. At the end of 2025, it had 2,189 employees, including 1,967 in the U.S.",
    sources: [
      { date: "2026-03-02", label: "Annual SEC filing", url: "https://www.sec.gov/Archives/edgar/data/1769628/000176962826000104/crwv-20251231.htm" },
    ],
  },
  {
    company: "Klarna",
    sector: "Payments",
    aliases: "customer service support agents chatbot fintech",
    topics: ["AI in use", "Hiring", "Headcount"],
    hiring: "Recruiting",
    finding: "Klarna resumed recruiting customer service agents in 2025.",
    context: "AI handled 80% of customer chats that year. Across the company, full-time staff fell from about 3,422 to 2,831 between December 2024 and December 2025.",
    sources: [
      { date: "2026-02-26", label: "Annual SEC filing", url: "https://www.sec.gov/Archives/edgar/data/2003292/000200329226000007/klar-20251231.htm" },
      { date: "2025-05-09", label: "CEO comments in Entrepreneur", url: "https://www.entrepreneur.com/business-news/klarna-ceo-reverses-course-by-hiring-more-humans-not-ai/491396" },
    ],
  },
  {
    company: "Bank of America",
    sector: "Banking",
    aliases: "BofA BAC banking financial services recruitment",
    topics: ["Hiring", "Headcount"],
    hiring: "Hired",
    finding: "Bank of America hired over 18,000 people in 2025.",
    context: "Its global workforce stayed near 213,000 from one year-end to the next. Hiring can replace people who leave.",
    sources: [
      { date: "2026-02-25", label: "Annual SEC filing", url: "https://www.sec.gov/Archives/edgar/data/70858/000007085826000157/bac-20251231.htm" },
    ],
  },
  {
    company: "Salesforce",
    sector: "Business software",
    aliases: "customer service Agentforce call center",
    topics: ["AI in use", "Headcount"],
    finding: "Salesforce said its global support team shrank from 9,000 people to about 5,000.",
    context: "As AI took on cases, Salesforce said it stopped routinely filling vacant support jobs and moved hundreds of employees to other teams.",
    sources: [
      { date: "2025-09-02", label: "Company comments in Fortune", url: "https://fortune.com/2025/09/02/salesforce-ceo-billionaire-marc-benioff-ai-agents-jobs-layoffs-customer-service-sales/" },
    ],
  },
  {
    company: "IBM",
    sector: "Technology services",
    aliases: "human resources HR employee benefits AskHR automation",
    topics: ["AI in use"],
    finding: "IBM says its AI assistant handled 94% of common HR questions without passing them to a person.",
    context: "Employees can use AskHR to request time off and get employment letters.",
    sources: [
      { date: "2025-08-21", label: "IBM case study", url: "https://www.ibm.com/case-studies/ibm-askhr" },
    ],
  },
  {
    company: "Walmart",
    sector: "Retail",
    aliases: "store managers scheduling",
    topics: ["AI in use"],
    finding: "Walmart team leads estimated that planning a shift took 30 minutes with AI, down from 90.",
    context: "The tool helps store teams prioritize tasks. The time savings came from an early trial.",
    sources: [
      { date: "2025-06-24", label: "Walmart announcement", url: "https://corporate.walmart.com/news/2025/06/24/walmart-unveils-new-ai-powered-tools-to-empower-1-5-million-associates" },
    ],
  },
  {
    company: "Morgan Stanley",
    sector: "Wealth management",
    aliases: "finance banking financial advisers advisor investment",
    topics: ["AI in use"],
    finding: "Morgan Stanley said 98% of its financial advisor teams adopted its AI assistant.",
    context: "Advisors use it to look up the firm’s research when answering client questions.",
    sources: [
      { date: "2024-06-26", label: "Morgan Stanley announcement", url: "https://www.morganstanley.com/press-releases/ai-at-morgan-stanley-debrief-launch" },
    ],
  },
  {
    company: "Accenture",
    sector: "Consulting",
    aliases: "programmer engineering software coding developer GitHub Copilot",
    topics: ["AI in use"],
    finding: "Developers in an Accenture study submitted about 9% more code changes with GitHub Copilot.",
    context: "GitHub counted requests to review code. It makes the tool and helped run the study.",
    sources: [
      { date: "2024-05-13", label: "GitHub study", url: "https://github.blog/news-insights/research/research-quantifying-github-copilots-impact-in-the-enterprise-with-accenture/" },
    ],
  },
];

export const companyHighlights = [
  { topic: "Job gains", company: "Micron", text: "Micron grew by about 8,000 employees in fiscal 2026." },
  { topic: "Hiring", company: "Bank of America", text: "Bank of America hired over 18,000 people in 2025." },
  { topic: "New firms", company: "AMI Labs", text: "AMI Labs launched in four cities in March 2026." },
  { topic: "Job cuts", company: "Meta", text: "Meta cut about 8,000 jobs in May 2026." },
] as const;

export function companyId(name: string) {
  return name.toLowerCase().replaceAll(" ", "-");
}

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function findCompanies(query: string, topic?: CompanyTopic, stage?: HiringStage) {
  const terms = normalize(query).split(" ");
  return companyEvidence.filter(row => {
    if (topic && !row.topics.includes(topic)) return false;
    if (topic === "Hiring" && stage && row.hiring !== stage) return false;
    const text = normalize([
      row.company, row.aliases, row.sector, row.finding, row.context, row.hiring, ...row.topics,
      row.topics.includes("Job gains") ? "jobs added growth growing" : "",
      row.topics.includes("New firms") ? "new companies startups businesses" : "",
      row.topics.includes("Job cuts") ? "layoffs" : "",
    ].join(" "));
    return terms.every(term => text.includes(term));
  });
}
