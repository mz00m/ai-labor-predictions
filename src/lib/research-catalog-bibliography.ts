import type { BibliographyEntry } from "./research-catalog";

type Name = [given: string, family: string];
const people = (names: Name[]) => names.map(([given, family]) => ({ given, family }));
const nber = (number: string, title: string, date: string, names: Name[]): BibliographyEntry => ({
  title, authors: people(names), date, publisher: "National Bureau of Economic Research",
  type: "working-paper", doi: `10.3386/${number}`, metadataSource: `https://www.nber.org/papers/${number}`,
});
const arxiv = (number: string, title: string, date: string, names: Name[]): BibliographyEntry => ({
  title, authors: people(names), date, publisher: "arXiv", type: "preprint",
  metadataSource: `https://arxiv.org/abs/${number}`,
});

// Publisher-checked metadata. Do not infer authors or journal names from catalog IDs or evidence tiers.
// Where multiple entries point at one work, the complete upstream citation is intentionally identical.
const humlum = nber("w33777", "Still Waters, Rapid Currents: Early Labor Market Transformation under Generative AI", "2025-05",
  [["Anders", "Humlum"], ["Emilie", "Vestergaard"]]);
const hampole = nber("w33509", "Artificial Intelligence and the Labor Market", "2025-02",
  [["Menaka", "Hampole"], ["Dimitris", "Papanikolaou"], ["Lawrence D.W.", "Schmidt"], ["Bryan", "Seegmiller"]]);
const yotzov = nber("w34836", "Firm Data on AI", "2026-02", [
  ["Ivan", "Yotzov"], ["Jose Maria", "Barrero"], ["Nicholas", "Bloom"], ["Philip", "Bunn"], ["Chanya", "Chawla"],
  ["Steven J.", "Davis"], ["Kevin M.", "Foster"], ["Aaron", "Jalca"], ["Brent H.", "Meyer"], ["Paul", "Mizen"],
  ["Michael A.", "Navarrete"], ["Samil", "Oh"], ["Katia", "Garcia Loredo"], ["Monique", "Reid"], ["Pawel", "Smietanka"],
  ["Gregory", "Thwaites"], ["Ben Zhe", "Wang"],
]);

const generativeAIAtWork: BibliographyEntry = {
  title: "Generative AI at Work",
  authors: people([["Erik", "Brynjolfsson"], ["Danielle", "Li"], ["Lindsey", "Raymond"]]),
  publisher: "The Quarterly Journal of Economics", date: "2025-05", type: "article",
  doi: "10.1093/qje/qjae044", metadataSource: "https://academic.oup.com/qje/article/140/2/889/7990658",
};
const marchJobs: BibliographyEntry = {
  title: "The Employment Situation — March 2026", authors: [{ literal: "U.S. Bureau of Labor Statistics" }],
  publisher: "U.S. Bureau of Labor Statistics", date: "2026-04-03", type: "statistical-release",
  metadataSource: "https://www.bls.gov/news.release/archives/empsit_04032026.htm",
};

export const catalogBibliography = new Map<string, BibliographyEntry>([
  ["granas-insurer-chatbots-2026", {
    title: "Predefined vs. LLM-Based Responses in Conversational AI: A Study of Customer Service Dialogues in the Wild",
    authors: people([["Silje Bechmann", "Granås"], ["Anna Grøndahl", "Larsen"], ["Asbjørn", "Følstad"], ["Marita Bjaaland", "Skjuve"], ["Gunn Marit", "Kinden"], ["Arda", "Goknil"], ["Nena", "van As"]]),
    publisher: "International Journal of Human–Computer Interaction", date: "2026-12-22", type: "article",
    doi: "10.1080/10447318.2026.2774635",
    metadataSource: "https://www.tandfonline.com/doi/full/10.1080/10447318.2026.2774635",
  }],
  ["fan-restrepo-partial-automation-2026", nber("w36136", "A Theory of Partial Automation: Will Jobs be Commoditized or Winner-Take-All?", "2026-12", [["Tianyu", "Fan"], ["Pascual", "Restrepo"]])],
  ["autor-new-work-2026", {
    title: "What Makes New Work Different from More Work?",
    authors: people([["David", "Autor"], ["Caroline", "Chin"], ["Anna", "Salomons"], ["Bryan", "Seegmiller"]]),
    publisher: "Annual Review of Economics", date: "2026-05-26", type: "article",
    doi: "10.1146/annurev-economics-092325-041649",
    metadataSource: "https://www.annualreviews.org/content/journals/10.1146/annurev-economics-092325-041649",
  }],
  ["air-workplace-ai-employee-study-oct-2026", { title: "First Look: Findings from AI in the Workplace Employee Study: 2026", authors: [{ literal: "American Institutes for Research" }], publisher: "American Institutes for Research", date: "2026-11", type: "report", metadataSource: "https://www.air.org/sites/default/files/2026-12/AI-workplace-survey-Oct26-findings-November-2026.pdf" }],
  ["ahri-australian-work-outlook-dec-2026", { title: "Quarterly Australian Work Outlook — December Quarter 2026", authors: [{ literal: "Australian HR Institute" }], publisher: "Australian HR Institute / Rippling", date: "2026-12", type: "report", metadataSource: "https://www.ahri.com.au/wp-content/uploads/AHRI-WorkOutlook-Report-December-2026.pdf#page=16" }],
  ["bls-metro-employment-nov-2026", { title: "Metropolitan Area Employment and Unemployment — November 2026", authors: [{ literal: "U.S. Bureau of Labor Statistics" }], publisher: "U.S. Bureau of Labor Statistics", date: "2026-12-30", type: "statistical-release", metadataSource: "https://www.bls.gov/news.release/metro.htm" }],
  ["frank-rock-beane-labaschin-ai-exposure-2026", { title: "Exposed does not mean hosed: understanding AI potential at work", authors: [{ given: "Morgan R.", family: "Frank" }, { given: "Daniel", family: "Rock" }, { given: "Matthew", family: "Beane" }, { given: "Benjamin", family: "Labaschin" }], publisher: "arXiv", date: "2026-12-07", type: "preprint", metadataSource: "https://arxiv.org/abs/2612.11288v1", doi: "10.48550/arXiv.2612.11288" }],
  ["sharp-teutloff-chandar-petel-bommasani-ai-usage-2026", { title: "Unlocking AI Usage Data for Labor Market Research: Design Choices and Tradeoffs", authors: [{ given: "Matthew", family: "Sharp" }, { given: "Ole", family: "Teutloff" }, { given: "Bharat", family: "Chandar" }, { given: "Mateo", family: "Petel" }, { given: "Rishi", family: "Bommasani" }], publisher: "arXiv", date: "2026-12-22", type: "preprint", metadataSource: "https://arxiv.org/abs/2612.15240v2", doi: "10.48550/arXiv.2612.15240" }],
  ["eisfeldt-genai-firm-values-2026", { title: "Generative AI and Firm Values", authors: [{ given: "Andrea L.", family: "Eisfeldt" }, { given: "Gregor", family: "Schubert" }, { given: "Miao Ben", family: "Zhang" }, { given: "Bledi", family: "Taska" }], publisher: "The Journal of Finance", date: "2026-10-08", type: "article", metadataSource: "https://doi.org/10.1111/jofi.70089", doi: "10.1111/jofi.70089" }],
  ["glasner-goldschlag-garcia-young-workers-2026-12", { title: "Ten Facts about the Job Market for Twenty-Somethings", authors: [{ given: "Ben", family: "Glasner" }, { given: "Nathan", family: "Goldschlag" }, { given: "Cardiff", family: "Garcia" }], publisher: "Economic Innovation Group (Agglomerations)", date: "2026-12-24", type: "article", metadataSource: "https://agglomerations.eig.org/p/ten-facts-about-the-job-market-for" }],
  ["heo-jang-korea-youth-share-2026", { title: "Youth Employment Shares and Prime-Age Educational Upgrading in AI-Exposed Occupations in Korea", authors: [{ given: "Jiseon", family: "Heo" }, { given: "Myeonghyeon", family: "Jang" }], publisher: "arXiv", date: "2026-12-24", type: "preprint", metadataSource: "https://arxiv.org/abs/2612.40114v1", doi: "10.48550/arXiv.2612.40114" }],
  ["camacho-pelaez-first-rung-2026", { title: "The Missing First Rung: Young Workers in AI-Exposed Occupations Before and After ChatGPT", authors: [{ given: "Leonardo", family: "Camacho Peláez" }], publisher: "arXiv", date: "2026-12-23", type: "preprint", metadataSource: "https://arxiv.org/abs/2612.39375v1", doi: "10.48550/arXiv.2612.39375" }],
  ["imas-koh-legg-organizing-intelligence-2026", {
    title: "Organizing Intelligence",
    authors: people([["Alex", "Imas"], ["Andrew", "Koh"], ["Shane", "Legg"]]), publisher: "arXiv", date: "2026-10-31", type: "preprint", doi: "10.48550/arXiv.2611.05417",
    metadataSource: "https://arxiv.org/abs/2611.05417",
  }],
  ["morse-nain-physical-ai-2026", {
    title: "Physical AI",
    authors: people([["Adair", "Morse"], ["Amrita", "Nain"]]), publisher: "AEA conference working paper", date: "2026-12", type: "working-paper",
    metadataSource: "https://www.aeaweb.org/conference/2027/program/paper/QebeE5Br",
  }],
  ["ons-bics-ai-employment-oct2026", {
    title: "Business insights and impact on the UK economy: 8 October 2026",
    authors: [{ literal: "Office for National Statistics" }], publisher: "UK Office for National Statistics", date: "2026-10-08", type: "statistical-release",
    metadataSource: "https://www.ons.gov.uk/businessindustryandtrade/business/businessservices/bulletins/businessinsightsandimpactontheukeconomy/8october2026",
  }],
  ["statcan-planned-ai-use-q3-2026", {
    title: "Analysis on planned use of artificial intelligence by businesses in Canada, third quarter of 2026",
    authors: people([["Bernard", "Li"], ["Robert", "Fair"], ["Chris", "Johnston"]]), publisher: "Statistics Canada", date: "2026-10-01", type: "statistical-release",
    metadataSource: "https://www150.statcan.gc.ca/n1/pub/11-621-m/11-621-m2026013-eng.htm",
  }],
  ["levanon-bgi-university-ai-operations-postings-2026", {
    title: "Putting AI to Work Running the University: Evidence from Job Ads",
    authors: people([["Gad", "Levanon"]]), publisher: "Labor Matters / Burning Glass Institute", date: "2026-12-11", type: "article",
    metadataSource: "https://gadlevanon.substack.com/p/putting-ai-to-work-running-the-university",
  }],
  ["falck-fuest-guo-ai-labor-market-2026", {
    title: "AI and the Labor Market: Productivity Driver or Job Killer?",
    authors: people([["Oliver", "Falck"], ["Clemens", "Fuest"], ["Yuchen", "Guo"]]), publisher: "EconPol Europe / ifo Institute", date: "2026-11-09", type: "report",
    metadataSource: "https://www.ifo.de/en/econpol/publications/2026/working-paper/ai-and-labor-market-productivity-driver-or-job-killer",
  }],
  ["world-bank-poland-ai-workforce-readiness-dec2026", {
    title: "Poland in the Age of Artificial Intelligence: Is the Workforce Ready?",
    authors: people([["Maddalena", "Honorati"], ["Piotr", "Lewandowski"], ["Karol", "Madoń"]]),
    publisher: "World Bank", date: "2026-12-14", type: "working-paper", doi: "10.1596/1813-9450-11522",
    metadataSource: "https://documents.worldbank.org/en/publication/documents-reports/documentdetail/099228012142620793",
  }],
  ["nyfed-ai-exposure-pessimism-dec2026", {
    title: "AI Exposure and the Rise of Labor Market Pessimism",
    authors: people([["Annika", "Johnson"], ["Gizem", "Kosar"], ["Eungik", "Lee"], ["Nick", "Montalbano"], ["Wilbert", "van der Klaauw"]]),
    publisher: "Federal Reserve Bank of New York", date: "2026-12-16", type: "article", doi: "10.59576/lse.20261216",
    metadataSource: "https://libertystreeteconomics.newyorkfed.org/2026/12/ai-exposure-and-the-rise-of-labor-market-pessimism/",
  }],
  ["strada-entry-level-hiring-fall-2026", {
    title: "Entry-Level Hiring in the AI Era: From AI Agents to a Shifting Career Ladder",
    authors: people([["Molly", "Cook Escobar"], ["Andrew", "Hanson"], ["Heather", "McKay"], ["Stephen", "Moret"]]),
    publisher: "Strada Institute for the Future of Work", date: "2026-12-17", type: "report",
    metadataSource: "https://www.strada.org/stories/entry-level-hiring-in-the-ai-era-from-ai-agents-to-a-shifting-career-ladder",
  }],
  ["boston-fed-ai-expectations-dec2026", {
    title: "AI and the Economy: What Do People Expect?",
    authors: people([["Alexander M.", "Dietrich"], ["Sophie", "Handley"], ["John", "Leer"], ["Kristian Ove R.", "Myrseth"], ["Michaela Elfsbacka", "Schmöller"], ["Raphael S.", "Schoenle"], ["Jenny", "Tang"]]),
    publisher: "Federal Reserve Bank of Boston", date: "2026-12-16", type: "report",
    metadataSource: "https://www.bostonfed.org/publications/current-policy-perspectives/2026/ai-and-economy-what-do-people-expect.aspx",
  }],
  ["bls-employment-situation-mar-2026", marchJobs],
  ["bls-unemployment-rate-mar-2026", marchJobs],
  ["bls-information-sector-mar-2026", marchJobs],
  ["huang-cs-2024", nber("w31161", "Generative AI at Work", "2023-04",
    [["Erik", "Brynjolfsson"], ["Danielle", "Li"], ["Lindsey R.", "Raymond"]])],
  ["brynjolfsson-li-raymond-qje-2025", generativeAIAtWork],
  ["brynjolfsson-li-raymond-qje-wages-2025", generativeAIAtWork],
  ["maasoum-lichtinger-seniority-2025", {
    title: "Generative AI as Seniority-Biased Technological Change: Evidence from U.S. Résumé and Job Posting Data",
    authors: people([["Seyed M.", "Hosseini"], ["Guy", "Lichtinger"]]),
    date: "2025-08-31", publisher: "SSRN", type: "working-paper", doi: "10.2139/ssrn.5425555",
    metadataSource: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5425555",
  }],
  ["boke-gallemore-glaeser-accounting-ai-2024", {
    title: "Artificial Intelligence and White-Collar Work: Evidence from the Accounting Profession",
    authors: people([["Jens", "Böke"], ["Daniela", "De la Parra"], ["John", "Gallemore"], ["Stephen", "Glaeser"]]),
    date: "2024-11-30", publisher: "SSRN", type: "working-paper", doi: "10.2139/ssrn.5039640",
    metadataSource: "https://papers.ssrn.com/sol3/papers.cfm?abstract_id=5039640",
  }],
  ["bhardwaj-young-workers-cps-2026", arxiv("2612.08082", "Young Workers and Generative-AI-Exposed Occupations: Evidence from the Current Population Survey, 2015–2026", "2026-11-16", [["Manu", "Bhardwaj"]])],
  ["manning-aguirre-adaptive-2026", nber("w34705", "How Adaptable Are American Workers to AI-Induced Job Displacement?", "2026-01",
    [["Sam J.", "Manning"], ["Tomás", "Aguirre"]])],
  ["acemoglu-macro-2024", nber("w32487", "The Simple Macroeconomics of AI", "2024-05", [["Daron", "Acemoglu"]])],
  ["bick-blandin-deming-nber-2025", nber("w32966", "The Rapid Adoption of Generative AI", "2024-09",
    [["Alexander", "Bick"], ["Adam", "Blandin"], ["David J.", "Deming"]])],
  ["nber-llm-small-effects-2025", humlum],
  ["humlum-vestergaard-denmark-2025", humlum],
  ["papanikolaou-schmidt-ai-labor-2025", hampole],
  ["nber-hampole-ai-labor-2025", hampole],
  ["nber-bloom-firm-data-adoption-2026", yotzov],
  ["nber-bloom-firm-data-ai-2026", yotzov],
  ["yotzov-firm-data-ai-2026", yotzov],
  ["nber-firm-data-ai-2026", yotzov],
  ["eloundou-openai-2024", {
    ...arxiv("2303.10130", "GPTs are GPTs: An Early Look at the Labor Market Impact Potential of Large Language Models", "2023-03-17",
      [["Tyna", "Eloundou"], ["Sam", "Manning"], ["Pamela", "Mishkin"], ["Daniel", "Rock"]]),
    doi: "10.48550/arXiv.2303.10130",
  }],
  ["peng-copilot-2023", arxiv("2302.06590", "The Impact of AI on Developer Productivity: Evidence from GitHub Copilot", "2023-02-13",
    [["Sida", "Peng"], ["Eirini", "Kalliamvakou"], ["Peter", "Cihon"], ["Mert", "Demirer"]])],
  ["brynjolfsson-chandar-chen-2026-08", {
    title: "Canaries in the Coal Mine? Six Facts about the Recent Employment Effects of Artificial Intelligence",
    authors: people([["Erik", "Brynjolfsson"], ["Bharat", "Chandar"], ["Ruyu", "Chen"]]),
    date: "2026-08-12", type: "working-paper", publisher: "Stanford Digital Economy Lab",
    metadataSource: "https://digitaleconomy.stanford.edu/publication/canaries-in-the-coal-mine-six-facts-about-the-recent-employment-effects-of-artificial-intelligence/",
  }],
  ["zhang-ramani-adversarial-hiring-2026", { title: "Adversarial Hiring", authors: [{ given: "Arjun", family: "Ramani" }, { given: "Whitney", family: "Zhang" }], publisher: "arXiv", date: "2026-12-23", type: "preprint", metadataSource: "https://arxiv.org/abs/2612.38607v1", doi: "10.48550/arXiv.2612.38607" }],
  ["barbareschi-bozzi-miserocchi-ai-hiring-access-2026", {
    title: "Humans, Generative AI, and Disparities in Access to Employment",
    authors: people([["Silvia", "Barbareschi"], ["Angelica", "Bozzi"], ["Francesca", "Miserocchi"]]),
    date: "2026-11-10", type: "working-paper", metadataSource: "https://silviabarbareschi.com/Barbareschi_JMP.pdf",
  }],
  ["cleveland-fed-cline-kaymak-ai-job-finding-2026", {
    title: "Job Finding and Unemployment in the Age of AI", authors: people([["Alexander", "Cline"], ["Barış", "Kaymak"]]),
    date: "2026-11-09", type: "report", doi: "10.26509/frbc-ec-202626",
    publisher: "Federal Reserve Bank of Cleveland", metadataSource: "https://www.clevelandfed.org/publications/economic-commentary/ec-202626-job-finding-and-unemployment-in-the-age-of-ai",
  }],
  ["dalton-kahn-mueller-postings-vacancies-2026", nber("w35697", "Do Online Job Postings Capture Job Vacancies?", "2026-09",
    [["Michael", "Dalton"], ["Lisa B.", "Kahn"], ["Andreas I.", "Mueller"]])],
  ["iza-westby-modestino-cheng-software-entry-2026", {
    title: "Generative AI and the Redefinition of Entry-Level Software Work",
    authors: people([["Samuel", "Westby"], ["Alicia Sasser", "Modestino"], ["Peiran", "Cheng"]]),
    date: "2026-06", type: "working-paper", publisher: "IZA Institute of Labor Economics",
    metadataSource: "https://www.iza.org/en/publications/dp/18723",
  }],
]);
