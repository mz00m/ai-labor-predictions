import titles from "@/data/job-titles.json";

export type JobTitle = { title:string; slug:string; category:string };
export const jobTitles: JobTitle[] = titles.map(({slug,title,category})=>({slug,title,category}));

// Everyday names that don't appear in the published occupation titles.
const aliases: Record<string, string[]> = {
  "graphic-designers": ["graphic design","visual designer","brand designer"],
  "web-developers": ["ux", "user experience designer","ux designer","ui designer","web designer"],
  "hand-laborers-and-material-movers": ["warehouse worker", "order picker", "stock clerk"],
  "customer-service-representatives": ["support agent", "call center", "customer support"],
  "registered-nurses": ["nurse", "rn", "nursing"],
  "licensed-practical-and-licensed-vocational-nurses": ["lpn", "lvn"],
  "nursing-assistants": ["cna", "nurse aide"],
  "physicians-and-surgeons": ["doctor", "physician", "surgeon"],
  "accountants-and-auditors": ["cpa", "accounting"],
  // O*NET reports Bookkeeper under 43-3031. An apprenticeship query points to
  // the related occupation guide, not an active placement or a starting wage.
  "bookkeeping-accounting-and-auditing-clerks": ["bookkeeper", "bookkeepers", "book keeping"],
  "welders-cutters-solderers-and-brazers": ["welding apprentice", "welding apprenticeship", "apprentice welder"],
  "software-developers": ["software engineer", "coder", "qa tester", "programmer analyst", "swe", "front end developer", "backend developer"],
  "information-security-analysts": ["cybersecurity"],
  "computer-support-specialists": ["tech support", "it support", "help desk"],
  "human-resources-specialists": ["hr", "recruiter"],
  "human-resources-managers": ["hr manager"],
  "project-management-specialists": ["project manager"],
  "postsecondary-teachers": ["professor", "college teacher"],
  "kindergarten-and-elementary-school-teachers": ["teacher", "primary school teacher"],
  "waiters-and-waitresses": ["server"],
  "food-and-beverage-serving-and-related-workers": ["barista"],
  "heavy-and-tractor-trailer-truck-drivers": ["trucker", "truck driver"],
  "lawyers": ["attorney"],
  "real-estate-brokers-and-sales-agents": ["realtor"],
};

export function normalize(input: string) {
  return input.normalize("NFKD").toLowerCase()
    .replace(/\p{M}/gu, "")
    .replace(/\b(?:[a-z]\.){2,}[a-z]?\.?/g, acronym => acronym.replace(/\./g, ""))
    .replace(/[’']/g, "")
    .replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim();
}

const records = titles.map(({slug, title, category, aliases: reported}) => ({
  job: {slug, title, category},
  title: normalize(title),
  names: reported.map(normalize),
  category: normalize(category),
}));

// A direct title or familiar name should always beat a specialty or category.
// Keep the official group name on screen even when someone enters an alias.
export function findJobs(input: string, limit = 7): JobTitle[] {
  const query = normalize(input);
  if (!query) return [];
  const words = query.split(" ").sort((a, b) => b.length - a.length);
  function matches(value: string) {
    const tokens = value.split(" ");
    return words.every(w => {
      const match = tokens.findIndex(t => t.startsWith(w));
      if (match < 0) return false;
      tokens.splice(match, 1);
      return true;
    });
  }
  return records.flatMap(({job, title, names, category}) => {
    const everyday = aliases[job.slug] ?? [];
    const rank = title === query ? 0 : everyday.includes(query) ? 1
      : title === query+"s" ? 2 : names.includes(query) ? 3
      : title.startsWith(query) ? 4 : matches(title) ? 5
      : everyday.some(matches) ? 6 : names.some(matches) ? 7
      : matches(category) ? 8 : -1;
    return rank < 0 ? [] : [{ job, rank }];
  }).sort((a,b) => a.rank-b.rank || a.job.title.length-b.job.title.length ||
    a.job.title.localeCompare(b.job.title,"en-US")).slice(0,limit).map(r=>r.job);
}


// A typo is a suggestion, never an exact result. Restrict it to one longer
// word (so short acronyms do not get guessed) and a single edit.
function oneEditApart(a: string, b: string) {
  if (a === b || Math.abs(a.length - b.length) > 1) return false;
  if (a.length > b.length) [a, b] = [b, a];
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

export function suggestJobs(input: string): JobTitle[] {
  const q = normalize(input);
  if (q.length < 5 || !/^[a-z]+$/.test(q)) return [];
  return records.filter(({ job, title, names }) =>
    [title, ...names, ...(aliases[job.slug] ?? [])]
      .some(value => !value.includes(" ") && oneEditApart(q, value))
  ).map(({ job }) => job).slice(0, 3);
}
