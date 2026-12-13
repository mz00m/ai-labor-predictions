export const companyTopics = ["AI in use", "Hiring", "Headcount", "Job cuts"] as const;
export type CompanyTopic = typeof companyTopics[number];

interface Evidence {
  company: string;
  sector: string;
  aliases?: string;
  topics: CompanyTopic[];
  finding: string;
  context: string;
  // Publication date of each original statement or filing. The periods
  // measured are in the text and can differ from the publication date.
  sources: { date: string; label: string; url: string }[];
}

export const companyEvidence: Evidence[] = [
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
    company: "Intuit",
    sector: "Tax software",
    aliases: "TurboTax QuickBooks accounting engineers developer",
    topics: ["Hiring", "Headcount", "Job cuts"],
    finding: "In 2024, Intuit announced 1,800 departures and plans to hire about as many people.",
    context: "It wanted new skills in engineering, product and sales as it invested in AI. Its July headcount fell from 18,800 in 2024 to 18,200 in 2025, then rose to 18,600 in 2026.",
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
    company: "Klarna",
    sector: "Payments",
    aliases: "customer service support agents chatbot fintech",
    topics: ["AI in use", "Hiring", "Headcount"],
    finding: "AI handled 80% of Klarna’s customer service chats in 2025.",
    context: "Klarna resumed hiring human agents that year. Across the company, full-time staff fell from about 3,422 to 2,831 between December 2024 and December 2025.",
    sources: [
      { date: "2026-02-26", label: "Annual SEC filing", url: "https://www.sec.gov/Archives/edgar/data/2003292/000200329226000007/klar-20251231.htm" },
      { date: "2025-05-09", label: "CEO comments in Entrepreneur", url: "https://www.entrepreneur.com/business-news/klarna-ceo-reverses-course-by-hiring-more-humans-not-ai/491396" },
    ],
  },
  {
    company: "Salesforce",
    sector: "Business software",
    aliases: "customer service Agentforce call center",
    topics: ["AI in use", "Hiring", "Headcount"],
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

function normalize(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

export function findCompanies(query: string, topic?: CompanyTopic) {
  const terms = normalize(query).split(" ");
  return companyEvidence.filter(row => {
    if (topic && !row.topics.includes(topic)) return false;
    const text = normalize([
      row.company, row.aliases, row.sector, row.finding, row.context, ...row.topics,
      row.topics.includes("Job cuts") ? "layoffs" : "",
    ].join(" "));
    return terms.every(term => text.includes(term));
  });
}
