import { relatedNames } from "./job-hints";
import titles from "@/data/job-titles.json";
import reported from "@/data/job-roles.json";
import onetCodes from "@/data/job-onet-codes.json";
import { jobTitles, roles, normalize, profileName, officialJob, type JobTitle } from "./job-directory";
export { jobTitles, normalize, type JobTitle } from "./job-directory";

export type JobResult = JobTitle & {
  code?: string;
  specialty?: string;
  specialtyTitle?: string;
  match: "title" | "alias" | "related" | "spelling" | "code";
};
export type Search = { results: JobResult[]; direct: boolean };
type Occupation = JobTitle & { code?: string };
const profiles = new Map(titles.map(job => [job.slug, job]));
const codes = new Map(Object.entries(onetCodes));

// Go from more specific titles to broader candidates. These are search
// hints, never evidence for a salary, risk score or personal prediction.
const familiar: Record<string, string[]> = {
  "27-1024": ["graphic design", "visual designer", "brand designer"],
  "15-1255": ["ux", "ui", "ui ux designer", "ux ui designer", "user experience designer", "ux designer", "ui designer", "web designer"],
  "53-7062": ["warehouse worker", "warehouse associate"],
  "53-7065": ["order picker", "stock clerk"],
  "43-4051": ["support agent", "call center", "customer support", "customer service rep", "csr"],
  "29-1141": ["nurse", "rn", "nursing", "icu nurse", "er nurse", "enfermero registrado", "enfermera registrada"],
  "29-2061": ["lpn", "lvn"],
  "29-1171": ["np", "fnp", "fnp bc", "family nurse practitioner"],
  "31-1131": ["cna", "nurse aide", "certified nursing assistant"],
  "physicians-and-surgeons": ["doctor", "physician", "surgeon", "md"],
  "29-1071": ["pa", "physicians assistant"],
  "29-1123": ["pt"],
  "29-1122": ["ot", "otr", "otr l"],
  "13-2011": ["cpa", "accounting", "accountant", "tax accountant", "public accountant", "certified public accountant"],
  "43-3031": ["bookkeeper", "book keeper", "book keeping"],
  "29-2072": ["medical coding", "medical coder", "medical coders", "medical coding specialist", "medical coding specialists"],
  "51-4121": ["welder", "welding", "mig welder", "tig welder"],
  "15-1252": ["software engineer", "ingeniero de software", "ingeniera de software", "software applications developer", "software dev", "coder", "programmer analyst", "swe", "backend developer", "back end developer", "full stack developer", "fullstack developer", "full stack engineer", "mobile developer", "app developer", "devops engineer"],
  "15-1254": ["front end developer", "frontend developer", "front end engineer", "frontend engineer"],
  "15-1253": ["qa tester", "software qa tester", "qa", "qa engineer", "software tester", "sdet", "software qa"],
  "15-1212": ["cybersecurity", "cyber security", "cybersecurity analyst", "infosec"],
  "15-1232": ["tech support", "it support", "help desk", "helpdesk", "help desk technician"],
  "15-1244": ["sysadmin", "sys admin"],
  "13-1071": ["hr", "recruiter", "hr specialist"],
  "11-3121": ["hr manager"],
  "13-1082": ["project manager", "pm"],
  "11-2021": ["product manager", "pm"],
  "15-2051": ["data analyst", "bi analyst"],
  "13-2051": ["financial analyst", "financial investment analyst"],
  "postsecondary-teachers": ["professor", "college teacher"],
  "kindergarten-and-elementary-school-teachers": ["teacher", "primary school teacher"],
  "35-3031": ["server"],
  "35-3023": ["barista", "barista de cafe"],
  "53-3032": ["trucker", "truck driver", "long haul trucker", "long haul truck driver", "cdl driver"],
  "23-1011": ["attorney", "district attorney", "assistant district attorney", "da"],
  "41-9022": ["realtor", "real estate agent"],
  "51-3021": ["butcher", "butchers"],
  "11-2022": ["vp of sales", "sales vp", "sales director"],
  "21-1012": ["school guidance counselor", "career counselor", "career coach"],
  "25-2031": ["high school teacher", "high school math teacher"],
  "25-2012": ["kindergarten teacher"],
  "25-2021": ["elementary school teacher", "k 5 teacher"],
  "25-3031": ["substitute teacher"],
  "25-4022": ["school librarian"],
  "49-9021": ["hvac", "hvac tech", "hvac technician", "hvac r tech", "hvacr technician"],
  "43-5031": ["911 dispatcher", "911 operator", "9 1 1 operator", "emergency dispatcher"],
  "13-1121": ["wedding planner", "event planner", "wedding event planner"],
  "17-2051": ["civil structural engineer", "civil transportation engineer"],
  "19-4092": ["forensic laboratory technician", "forensic lab technician"],
  "21-1022": ["hospital social worker", "medical social worker"],
  "29-1229": ["ent doctor", "ear nose and throat doctor", "oncologist"],
  "29-1249": ["neurosurgeon"],
  "15-1251": ["computer programmer"],
  "37-2021": ["pest exterminator"],
  "45-2092": ["crop farm worker"],
  "11-9051": ["cafe manager"],
  "35-9031": ["maitre d", "maitre dhotel"],
  "35-1011": ["pastry chef"],
  "35-2014": ["restaurant cook", "line cook", "cook restaurant"],
  "27-2041": ["music conductor"],
  "37-3011": ["landscaping worker"],
  "49-9071": ["maintenance repair worker"],
  "51-7011": ["cabinetmaker"],
  "53-7051": ["forklift operator", "forklift driver"],
  "13-1031": ["insurance claims adjuster"],
  "39-6011": ["baggage porter"],
  "29-2052": ["pharmacy tech", "tecnico de farmacia", "tecnica de farmacia", "tecnico en farmacia"],
  "29-1221": ["pediatrician", "medico pediatra", "pediatra"],
  "41-2011": ["cajero", "cajera"],
};

// Broad job words and ambiguous initials need a choice. These are
// examples to narrow the search, not alternative titles for one occupation.
const choices = new Map(Object.entries({
  "customer support": ["43-4051", "15-1232", "15-1231"],
  "tech support": ["15-1232", "15-1231"],
  "computer tech": ["15-1232", "49-2011", "15-1231"],
  "computer technician": ["15-1232", "49-2011"],
  "tech": ["15-1232", "29-2052", "49-3023"],
  "maintenance tech": ["49-9071", "49-9041", "49-9021"],
  "lift operator": ["53-7051", "53-7021", "53-7199"],
  "office support": ["43-9061", "43-6014", "43-4171"],
  "factory worker": ["51-2090", "51-9198", "51-9061"],
  "veterinary staff": ["29-1131", "29-2056", "31-9096"],
  "dental professional": ["29-1021", "29-1292", "31-9091"],
  "eye doctor": ["29-1241", "29-1041"],
  "doctor de los ojos": ["29-1241", "29-1041"],
  "tecnico de it": ["15-1232", "15-1231"],
  "tecnica en computacion": ["15-1232", "15-1231", "49-2011"],
  "chofer de camion": ["53-3032", "53-3033"],
  "driver de camion": ["53-3032", "53-3033"],
  "personal de almacen": ["53-7065", "53-7062", "53-7051"],
  "trabajador de fabrica": ["51-2090", "51-9198", "51-9061"],
  "operario de limpieza": ["37-2011", "37-2012"],
  "auxiliar de salud": ["31-1120", "31-1131", "31-9092"],
  "gerente de negocio": ["11-1021", "11-1011"],
  "maestra de ninos pequenos": ["25-2011", "25-2012", "25-2021"],
  "maestro de ninos pequenos": ["25-2011", "25-2012", "25-2021"],
  "maestra de educacion especial": ["25-2052", "25-2058", "25-2057"],
  "profesor de matematicas": ["25-1022", "25-2031", "25-2022"],
  md: ["29-1215", "29-1216", "29-1214", "29-1229"],
  pcp: ["29-1215", "29-1216", "29-1171"],
  ap: ["43-3031", "43-3021", "11-9032"],
  sre: ["15-1252", "15-1244", "15-1241"],
  "l and d": ["13-1151", "29-1141", "11-3131"],
  "care assistant": ["31-1120", "31-1131"],
  "rn assistant": ["31-1131", "31-1120"],
  "registered nurse assistant": ["31-1131", "31-1120"],
  "surgical tech": ["29-2055", "29-9093"],
  "surgical technician": ["29-2055", "29-9093"],
  "engineering manager": ["11-9041", "11-3021"],
  architect: ["17-1011", "17-1012", "15-1241", "15-1243"],
  scientist: ["19-1042", "19-2031", "15-2051"],
  writer: ["27-3043", "27-3042", "27-3023"],
  dispatcher: ["43-5031", "43-5032"],
  "cdl driver": ["53-3032", "53-3051", "53-3052"],
  "machine operator": ["51-9161", "51-4031", "51-9199"],
  "glass installer": ["47-2121", "49-3022"],
  "tile setter": ["47-2044", "47-2053"],
  "manager de tienda": ["41-1011", "11-1021"],
  "ayudante de construccion": ["47-2061", "47-3019", "47-3012"],
  "empleada de limpieza": ["37-2012", "37-2011"],
  "analista": ["15-2051", "13-2051", "13-1111"],
  "bus driver": ["53-3052", "53-3051"],
  "delivery driver": ["53-3033", "53-3031"],
  "line worker": ["49-9051", "49-9052", "51-2090"],
  "farm worker": ["45-2092", "45-2093", "45-2091"],
  "social worker": ["21-1021", "21-1022", "21-1023"],
  "laboratory technician": ["29-2010", "19-4031", "19-4099", "17-3029"],
  "special education teacher": ["25-2052", "25-2058", "25-2057"],
  "warehouse worker": ["53-7062", "53-7065", "53-7051"],
  doctor: ["29-1215", "29-1216", "29-1214"],
  // O*NET lists medical biller and medical billing specialist under both
  // occupations. Keep the billing/records distinction explicit rather than
  // sending a combined job title to an arbitrary occupation.
  "medical billing": ["43-3021", "29-2072"],
  "medical biller": ["43-3021", "29-2072"],
  "medical billers": ["43-3021", "29-2072"],
  "medical billing specialist": ["43-3021", "29-2072"],
  "medical billing specialists": ["43-3021", "29-2072"],
  "medical billing and coding": ["43-3021", "29-2072"],
  "medical billing and coding specialist": ["43-3021", "29-2072"],
  "medical billing and coding specialists": ["43-3021", "29-2072"],
  "office assistant": ["43-6014", "43-9061"],
  ea: ["43-6011", "13-2082"],
  ma: ["31-9092", "43-6013", "13-1111", "39-5091"],
  cst: ["29-2055", "17-3031", "15-1232"],
  "er tech": ["29-2042", "31-1131", "31-9099"],
  "library assistant or technician": ["43-4121", "25-4031"],
  "librarian assistant or technician": ["43-4121", "25-4031"],
  "recursos humanos": ["13-1071", "11-3121"],
  "profesora de ingles": ["25-2031", "25-3011", "25-1123"],
  "profesor de ingles": ["25-2031", "25-3011", "25-1123"],
  "ingeniero de sistemas": ["15-1211", "15-1252", "15-1241"],
  "ingeniera de sistemas": ["15-1211", "15-1252", "15-1241"],
  mantenimiento: ["49-9071", "37-2011", "49-9041"],
  ta: ["25-9045", "25-9044"],
  "aide": ["31-1131", "31-1120", "25-9045"],
  enfermera: ["29-1141", "29-2061", "29-1171"],
  enfermero: ["29-1141", "29-2061", "29-1171"],
  maestro: ["25-2021", "25-2022", "25-2031", "27-2041"],
  maestra: ["25-2021", "25-2022", "25-2031", "25-2011"],
  medico: ["29-1215", "29-1216", "29-1214", "29-1229"],
  "conductor de autobus": ["53-3052", "53-3051"],
  chofer: ["53-3054", "53-3032", "53-3033", "53-3052"],
  camionero: ["53-3032", "53-3033"],
  programador: ["15-1251", "15-1252", "15-1254"],
  tecnico: ["29-2052", "49-3023", "15-1232"],
  asistente: ["43-6014", "31-9092", "31-9091"],
  psicologo: ["19-3033", "19-3034"],
  partera: ["29-1161", "29-9099"],
  mecanico: ["49-3023", "49-3031", "49-3011"],
  entrenador: ["27-2022", "39-9031"],
  pintora: ["47-2141", "27-1013"],
  camarera: ["35-3031", "37-2012"],
  coach: ["27-2022", "39-9031", "21-1012"],
  technician: ["29-2052", "49-3023", "29-2056", "15-1232"],
  assistant: ["43-6014", "31-9092", "43-6011", "31-9091"],
  operator: ["53-7051", "53-7021", "51-9161", "27-4031"],
  agent: ["41-9022", "41-3021", "41-3041", "13-1011"],
  technologist: ["29-2010", "29-2034", "29-2035"],
  "general manager": ["11-1021", "11-9051", "11-9081"],
  pa: ["29-1071", "43-6014", "43-6011"],
  ba: ["13-1111", "15-1211", "15-2051"],
  pm: ["13-1082", "11-2021"],
  pt: ["29-1123", "39-9031", "29-2052"],
  engineer: ["17-2051", "17-2141", "17-2071", "15-1252"],
  nurse: ["29-1141", "29-1171", "29-2061", "29-1151"],
  "product designer": ["27-1021", "15-1255"],
  "data engineer": ["15-1243", "15-2051", "15-1252"],
  "ml engineer": ["15-2051", "15-1221", "15-1299"],
  "machine learning engineer": ["15-2051", "15-1221", "15-1299"],
  "product manager": ["11-2021", "11-3021", "13-1082"],
  "customer success manager": ["11-2022", "43-4051", "43-1011"],
}));

// Index one copy of each title and its words. The optional long tail is
// indexed separately for exact lookups only, never scanned on each keystroke.
type Term = { text: string; words: string[]; job: Occupation; tier: number };
const exact = new Map<string, Term[]>();
const vocabulary = new Map<string, Term[]>();
const byLength = new Map<number, Term[]>();
function append<K, V>(index: Map<K, V[]>, key: K, entry: V) {
  const list = index.get(key);
  if (list) list.push(entry);
  else index.set(key, [entry]);
}
function index(job: Occupation, name: string, tier: number) {
  const text = normalize(name);
  if (!text) return;
  const entry = { job, text, tier, words: text.split(" ") };
  append(exact, text, entry);
  for (const prefix of new Set(entry.words.map(w => w.slice(0, 2)))) append(vocabulary, prefix, entry);
  if (text.length >= 4) append(byLength, text.length, entry);
  // Provide the singular of published plural titles for spelling suggestions.
  if (tier <= 1 && /[^s]s$/.test(text)) index(job, text.slice(0, -1), 3);
}
for (const job of jobTitles) {
  const group = profiles.get(job.slug)!;
  const title = profileName(job);
  index({ ...job, title, code: group.codes.length === 1 ? group.codes[0] : undefined }, title, 0);
}
for (const [code, names] of Object.entries(reported)) {
  const job = roles.get(code)!;
  index(job, job.title, 1);
  for (const name of names) {
    index(job, name, 4);
    const pair = /^(.*?) \((.+)\)$/.exec(name);
    if (pair) { index(job, pair[1], 5); index(job, pair[2], 5); }
  }
}
for (const [key, names] of Object.entries(familiar)) {
  const job = roles.get(key) ?? profiles.get(key);
  if (!job) throw new Error("Unknown job search hint " + key);
  for (const name of names) index(job, name, 2);
}

type Specialty = { code: string; title: string; terms: string };
export function specialtyIndex(rows: Record<string, string[]>) {
  const result = new Map<string, Specialty[]>();
  for (const [code, [title, terms]] of Object.entries(rows)) {
    append(result, codes.get(code)!, { code, title, terms });
  }
  return result;
}

for (const [key, names] of Object.entries(relatedNames)) {
  const job = roles.get(key);
  if (!job) throw new Error("Unknown search suggestion " + key);
  for (const name of names) index(job, name, 2.5);
}

export type AlternateIndex = [string, Occupation][];
export function alternateIndex(aliases: Record<string, string>) {
  const result: AlternateIndex = [];
  for (const [code, names] of Object.entries(aliases)) {
    const job = roles.get(code)!;
    // Legacy lay-title homonyms for boat/industrial operators, podiatrists
    // and schedulers can misdirect readers even inside longer descriptions.
    const ignored: Record<string, string> = {
      "53-7199": "taxista", "29-1081": "medico", "43-4171": "programador", "43-6011": "programador",
    };
    result.push([ignored[code] ? names.replace("|" + ignored[code] + "|", "|") : names, job]);
  }
  return result;
}

// One substitution, insertion, deletion or adjacent transposition.
function near(a: string, b: string) {
  if (a.length > b.length) return near(b, a);
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  if (a.length < b.length) return a.slice(i) === b.slice(i + 1);
  return a.slice(i + 1) === b.slice(i + 1) ||
    (a[i] === b[i + 1] && a[i + 1] === b[i] && a.slice(i + 2) === b.slice(i + 2));
}

// The long-tail title dictionaries are loaded only by the full career
// search. Build their fuzzy indexes lazily, and use indexed candidates
// instead of scanning every alternative on each keystroke. All these
// matches are suggestions, not an automatic redirect or a new occupation.
type AliasTerm = { phrase: string; words: string[]; job: Occupation };
type FuzzyAlternates = { byLength: Map<number, AliasTerm[]>; byWord: Map<string, AliasTerm[]> };
const alternateFuzzyCache = new WeakMap<AlternateIndex, FuzzyAlternates>();
function singularWord(word: string) {
  if (word.length > 4 && /[^aeiou]ies$/.test(word)) return word.slice(0, -3) + "y";
  return word.length > 3 && /s$/.test(word) && !/(?:ss|us|is)$/.test(word) ? word.slice(0, -1) : word;
}
function aliasWords(phrase: string) {
  return phrase.split(" ").filter(Boolean).map(singularWord);
}
function fuzzyAlternates(extras: AlternateIndex) {
  const cached = alternateFuzzyCache.get(extras);
  if (cached) return cached;
  const byLength = new Map<number, AliasTerm[]>();
  const byWord = new Map<string, AliasTerm[]>();
  for (const [names, job] of extras) {
    for (const title of names.split("|")) {
      if (title.length < 5 || title.length > 80) continue;
      const words = aliasWords(title);
      const phrase = words.join(" ");
      const entry = { phrase, words, job };
      append(byLength, phrase.length, entry);
      // Only index meaningful whole words; the length index covers a typo
      // in the first word, including a transposition.
      for (const word of new Set(words.filter(w => w.length >= 3))) append(byWord, word, entry);
    }
  }
  const result = { byLength, byWord };
  alternateFuzzyCache.set(extras, result);
  return result;
}

function matchAlternateTitles(input: string, extras: AlternateIndex, add: (job: Occupation, rank: number, match: JobResult["match"]) => void) {
  if (input.length < 7 || input.length > 80 || broad.test(input)) return;
  const words = aliasWords(input);
  if (words.length < 2 && input.length < 9) return;
  const index = fuzzyAlternates(extras);
  const phrase = words.join(" ");
  const key = words.slice().sort().join(" ");
  // Singular/plural and reordered complete title words are an equivalent
  // alias. Partial last words help autocomplete, but are only suggestions.
  const complete = words.slice(0, -1).filter(w => w.length >= 3);
  const buckets = complete.map(w => index.byWord.get(w) ?? []);
  const candidates = buckets.slice().sort((a, b) => a.length - b.length)[0] ?? [];
  for (const entry of candidates) {
    if (entry.words.length !== words.length) continue;
    if (entry.phrase === phrase) add(entry.job, 13.6, "alias");
    else if (entry.words.slice().sort().join(" ") === key) add(entry.job, 14.2, "alias");
    else if (words.length > 1 && words[words.length - 1].length >= 3 &&
      words.slice(0, -1).every((word, i) => entry.words[i] === word) &&
      entry.words[words.length - 1].startsWith(words[words.length - 1])) {
      add(entry.job, 30, "related");
    }
  }
  // A single insertion, deletion, substitution or adjacent transposition
  // in a full alternate title. Compare canonical forms so a plural plus a
  // typo still works. Length buckets keep the bounded lookup inexpensive.
  for (const length of [phrase.length, phrase.length - 1, phrase.length + 1]) {
    for (const entry of index.byLength.get(length) ?? []) {
      if (entry.phrase === phrase) add(entry.job, 13.6, "alias");
      else if (near(phrase, entry.phrase)) add(entry.job, 15, "spelling");
    }
  }
}

// Only use relaxed wording for a prompt the exact index could not
// answer. Never turn an inferred title, workplace or credential into a
// direct jump. Leave occupational qualifiers such as "assistant" intact.
// A generic prefix such as “base” in “base pay” is not a job name.
export function knownJobTerm(input: string) {
  const name = normalize(input);
  return exact.has(name) || choices.has(name);
}

function variants(text: string) {
  const base = text
    .replace(/^(?:will ai take over|will ai replace|will robots replace|how much do|how much does|i work as|i am|im in|im|my job is|i work in|i work at|as) (?:an? |the )?/, "")
    .replace(/^(?:soy|trabajo como|trabajo de|trabajo en|mi trabajo es|que futuro tiene el trabajo de|la ia me va a quitar mi trabajo de) (?:una? |el |la )?/, "")
    .replace(/ (?:jobs?|earn|make|for a living|full time|part time|night shift|day shift|k 5|en estados unidos)$/, "")
    .replace(/^(?:(?:certified|journeyman|licensed|freelance|ase|cdl [ab]|master|senior|junior|adjunct|full time|part time|aprendiz de|oficial de) )+/, "")
    .replace(/ (?:bsn|atc|journeyman|con licencia|certificad[oa]|registrad[oa])$/, "")
    .replace(/ certificad[oa] /g, " ")
    .replace(/\basst\b/g, "assistant").replace(/\bhs\b/g, "high school")
    .replace(/\bdept\b/g, "department").replace(/\bintl\b/g, "international")
    .replace(/\bfork lift\b/g, "forklift");
  // A reader may add a workplace after their title or ask about two
  // different jobs. Keep both alternatives and ask them to choose.
  const options = new Set([base]);
  const boundary = / (?:at|with|in|for|doing|working|en|con|que|para|como) /;
  const parts = base.split(/ (?:or|o) /).slice(0, 3);
  for (const raw of parts) {
    const part = parts.length > 1 ? raw.replace(/^(?:an?|the|un|una|el|la) /, "") : raw;
    options.add(part);
    if (parts.length > 1 && !knownJobTerm(part) && /(?:ers|ors|ists|ians|ants|ents)$/.test(part)) {
      options.add(part.slice(0, -1));
    }
    const title = part.split(boundary, 1)[0];
    if (!/^(?:tecnic[oa]|asistente|auxiliar|consultor|especialista|profesor|profesora)$/.test(title)) {
      options.add(title);
    }
    const tail = part.split(/ (?:as|como) (?:an? |una? )?/);
    if (tail.length > 1) options.add(tail[tail.length - 1]);
  }
  for (const term of [...options]) {
    if (/\b(?:de|en|del|la|el|con|para)\b/.test(term) || /(?:dora|era|ica|ora|aria|tera|loga|tra)$/.test(term)) {
      // Use a second form only for the leading title, not its subject.
      options.add(term.replace(/^([a-z]+(?:dor|sor|tor))as?\b/, "$1").replace(/^([a-z]+(?:er|ari|ic|log|tr))a\b/, "$1o"));
    }
  }
  options.delete(text);
  return [...options].filter(s => s.length >= 3 || choices.has(s) || /^(?:rn|hr|pt|ot|it|qa|pa|ma|md)$/.test(s)).slice(0,8);
}

const broad = /^(nurse|nursing|teacher|doctor|physician|surgeon|driver|designer|engineer|analyst|therapist|assistant|worker|technician|manager|consultant|accounting|sales|support|marketing|data analyst|business analyst|programmer|developer|coder|mechanic|cook|server|clerk|pt|pa|pm|md|hr|qa|it|tech|ot|retail|construction|warehouse worker|truck driver|professor|barista|product manager|realtor)$/;

export function searchJobs(input: string, limit = 8, extras?: AlternateIndex, profilesOnly = false, special?: Map<string, Specialty[]>): Search {
  const query = normalize(input);
  const empty = { results: [], direct: false };
  if (!query || limit < 1 || input.length > 180) return empty;
  const byCode = /^(?:soc\s*|bls\s*|o\*?net(?:-soc)?\s*)?(\d{2})-?(\d{4})(\.\d{2})?$/i.exec(input.trim());
  if (byCode) {
    const key = byCode[1] + "-" + byCode[2];
    const job = roles.get(byCode[3] ? codes.get(key + byCode[3]) ?? "" : key);
    if (!job || (profilesOnly && !profiles.has(job.slug))) return empty;
    const detail = special?.get(job.code!)?.find(d => d.code === key + byCode[3]);
    return { results: [{ ...job, match: "code", specialty: detail?.code, specialtyTitle: detail?.title }], direct: true };
  }
  if (/^[\d .-]+$/.test(query)) return empty;
  const matches = new Map<string, { job: Occupation; rank: number; match: JobResult["match"] }>();
  function add(job: Occupation, rank: number, match: JobResult["match"]) {
    if (profilesOnly && !profiles.has(job.slug)) return;
    const key = profilesOnly ? job.slug : job.code ?? job.slug;
    if ((matches.get(key)?.rank ?? Infinity) > rank) matches.set(key, { job, rank, match });
  }
  function lookup(text: string, offset: number) {
    for (const t of exact.get(text) ?? []) {
      const kind = t.tier === 2.5 || offset ? "related" : t.tier <= 1 ? "title" : "alias";
      add(t.job, t.tier + offset, kind);
    }
    const needle = "|" + text + "|";
    if (extras) for (const [names, job] of extras) {
      if (names.includes(needle)) add(job, 4.5 + offset, "alias");
    }
  }
  lookup(query, 0);
  const framed = query
    .replace(/^(i work as|i am|im|id like to become|how safe is my job as|what about|is ai going to replace|will ai replace|how much do|how much does) (an? |the )?/, "")
    .replace(/^(trabajo de|soy|quiero ser|cuanto gana|me dedico a|corre riesgo mi trabajo de|la ia va a sustituir a) (un |una |los |las )?/, "")
    .replace(/ (earn|make|working remotely|en eeuu|bilingue|remoto)$/, "");
  const stripped = framed.replace(/^(?:(?:sr|senior|jr|junior|remote|entry level|lead|staff|principal|master|new grad|associate|licensed|mid level|first year|apprentice|temporary|k 12|residential|c|net|e commerce) )+/, "")
    .replace(/ (?:i|ii|iii|iv|[1234]|remote|entry level)$/, "");
  if (!matches.size && /\b(?:costo del|precio del|cost of|google|download|descargar|salary calculator|rental|certification exam|gratis en linea)\b/.test(query)) return empty;
  if (/^(jobs?|careers?|work|hiring|vacancies)$/.test(stripped)) return empty;
  if (stripped !== query && stripped) lookup(stripped, 6);
  const narrower = choices.get(query) ?? choices.get(stripped);
  narrower?.forEach((code, i) => {
    const row = roles.get(code);
    if (row) add(row, 2.1 + i / 10, "related");
  });
  if (!matches.size && !profilesOnly) {
    for (const phrase of variants(stripped)) {
      const hints = choices.get(phrase);
      hints?.forEach((code, i) => add(roles.get(code)!, 11 + i / 10, "related"));
      for (const t of exact.get(phrase) ?? []) add(t.job, 11 + t.tier / 10, "related");
      if (!hints && phrase.length >= 5 && extras) {
        const needle = "|" + phrase + "|";
        for (const [names, job] of extras) if (names.includes(needle)) add(job, 11.8, "related");
      }
    }
  }
  const parenthetical = /\(([^()]+)\)\s*$/.exec(input);
  if (!matches.size && parenthetical) {
    const base = normalize(input.slice(0, parenthetical.index));
    lookup(base, 12);
    choices.get(base)?.forEach((c,i) => add(roles.get(c)!, 12 + i / 10, "related"));
    if (!matches.size) lookup(normalize(parenthetical[1]), 12);
  }
  // Word order varies, particularly in resumes. Only relax a query when
  // there's no literal match and keep relaxed results opt-in.
  const keywords = stripped.split(" ").filter(w => !/^(of|and|in|a|an|the|college)$/.test(w));
  const literal = matches.size > 0;
  if (!literal && keywords.length > 1) {
    if (keywords.includes("professor")) {
      const subject = keywords.filter(w => w !== "professor").join(" ");
      for (const job of roles.values()) if (job.code?.startsWith("25-") &&
        normalize(job.title).includes(subject + " teachers postsecondary")) add(job, 12, "related");
    }
    const terms = [keywords.join(" ")];
    // Drop a workplace modifier only for a suggestion. Never silently
    // substitute the profession supervised or assisted by the searcher.
    if (/^(restaurant|office|warehouse|hotel|cafe|woodshop|telephone|airline|auto|census|resume|wedding|college|hospital|industrial|commercial|retail|school|medical|senior|residential)$/.test(keywords[0])) {
      terms.push(keywords.slice(1).join(" "));
    }
    for (const term of terms) {
      const words = term.split(" ");
      if (!term || (words.length === 1 && (broad.test(term) || term.length < 7))) continue;
      for (const t of exact.get(term) ?? []) add(t.job, 13 + t.tier, "related");
    }
  }
  const best = matches.size === 1 ? [...matches.values()][0] : undefined;
  const unique = best && (best.rank === 2 || best.rank === 3) && !narrower && !broad.test(query);
  const exactTitle = [...matches.values()].some(m => m.rank <= 1);
  // Show alternatives for broad terms, including an exact but ambiguous
  // abbreviated title. A single-letter fragment should not match every word.
  if ((!literal || broad.test(query) || profilesOnly) && query.length >= 2 && (!narrower || query.length > 2)) {
    const words = keywords.length ? keywords : query.split(" ");
    const candidates = words.filter(w => w.length > 1).map(w => vocabulary.get(w.slice(0, 2)) ?? [])
      .sort((a, b) => a.length - b.length)[0] ?? [];
    for (const t of candidates) {
      const single = (w: string) => w.replace(/([^s])s$/, "$1");
      if (!words.every(w => t.words.some(token => single(w) === single(token) || (w.length >= 2 && token.startsWith(w))))) continue;
      const whole = words.every(w => t.words.includes(w));
      const rank = whole && t.words.length === words.length ? 12.5 + t.tier / 10
        : (t.text.startsWith(query) ? 20 : 40) + t.tier + (whole ? 0 : 10);
      add(t.job, rank, "related");
    }
  }
  if (!profilesOnly && !literal && query.length >= 5 && query.length <= 80) {
    for (const phrase of new Set([query, stripped, ...variants(stripped)])) {
      if (phrase.length < 5) continue;
      for (const n of [phrase.length, phrase.length - 1, phrase.length + 1]) {
        for (const t of byLength.get(n) ?? []) if (near(phrase, t.text)) add(t.job, 12 + t.tier / 10, "spelling");
      }
    }
  }
  if (!literal && extras && !profilesOnly) {
    matchAlternateTitles(stripped, extras, add);
  }
  // A recognizable occupation inside a longer description is a suggestion.
  // Don't strip an assistant, trainee, manager or other occupational suffix.
  if (!matches.size && keywords.length >= 2 && keywords.length <= 9) {
    const words = stripped.split(" ");
    const qualifier = /^(?:en|at|with|de|del|para|for|on|in|doing|working|comercial|laboralista|residencial|artesanal|automotriz|farm|unloading|fotovoltaicos|comunitaria|y|middle|high|o|or)$/;
    const fragment = (term: string) => {
      const penalty = term.includes(" ") ? 0 : 10;
      choices.get(term)?.forEach((c, i) => add(roles.get(c)!, 60 + penalty + i / 10, "related"));
      if (broad.test(term)) return;
      for (const t of exact.get(term) ?? []) {
        if (t.tier > 4 || (term.length < 4 && t.tier !== 2)) continue;
        add(t.job, 65 + t.tier - Math.min(15, term.length / 3), "related");
      }
    };
    for (let i = 1; i < words.length; i++) {
      if (qualifier.test(words[i])) fragment(words.slice(0, i).join(" "));
      if (/^(or|o)$/.test(words[i])) fragment(words.slice(i+1).join(" "));
      if (i <= 3 && !words.slice(0, i).some(w => /^(no|for|without|sin|except|about|and|or|para|of|de|del|con)$/.test(w))) {
        fragment(words.slice(i).join(" "));
      }
    }
  }
  if (profilesOnly) {
    for (const job of jobTitles) if (normalize(job.category).startsWith(query)) add(job, 90, "related");
  }
  const results = [...matches.values()].sort((a,b) => a.rank - b.rank ||
    a.job.title.length - b.job.title.length || a.job.title.localeCompare(b.job.title, "en-US"))
    .slice(0, limit).map(({ job, match }) => {
      if (job.code && special && (match === "alias" || match === "related")) {
        const details = special.get(job.code)?.filter(d => d.terms.includes("|" + query + "|"));
        if (details?.length === 1) {
          return { ...job, match, specialty: details[0].code, specialtyTitle: details[0].title };
        }
      }
      return { ...job, match };
    });
  return { results, direct: exactTitle || (Boolean(unique) && (query.length >= 4 || /^(rn|cpa|lpn|lvn|swe|ceo|cto|cfo|emt)$/.test(query)) && !broad.test(stripped)) };
}

// Map, scorecard and exposure filters can only resolve existing profiles.
export function findJobs(input: string, limit = 7): JobTitle[] {
  // Do not silently replace a real but unavailable occupation with a
  // similarly spelled scored profile in tools that select the first hit.
  const official = officialJob(input);
  if (official && !profiles.has(official.slug)) return [];
  const names = exact.get(normalize(input));
  if (names?.length && names.every(t => !profiles.has(t.job.slug))) return [];
  return searchJobs(input, limit, undefined, true).results.map(job => {
    const { title, slug, category } = profiles.get(job.slug)!;
    return { title, slug, category };
  });
}
