import { isMatch, parseISO } from "date-fns";

export interface TickerHeadline {
  id: string;
  title: string;
  link: string;
  source: string;
  pubDate: string; // ISO string
  sentiment: "displacement" | "advancement" | "neutral";
}

interface RawHeadline {
  title: string;
  link: string;
  source: string;
  pubDate: string;
}

// ---------------------------------------------------------------------------
// Sentiment classification
// ---------------------------------------------------------------------------

const DISPLACEMENT_KEYWORDS = [
  "layoff", "lay off", "laid off", "laying off",
  "job loss", "jobs lost", "job cuts", "job cut",
  "cutting jobs", "cut jobs", "cuts jobs",
  "eliminate jobs", "eliminating jobs", "eliminated jobs",
  "eliminate roles", "eliminating roles",
  "downsizing", "downsize",
  "restructuring", "workforce reduction",
  "headcount reduction", "headcount cut",
  "replaced by ai", "replace workers", "replacing workers",
  "replacing humans", "replace humans",
  "obsolete", "redundancies",
  "displacement", "displaced",
  "fewer jobs", "fewer workers",
  "hiring freeze", "freezes hiring",
  "mass layoff",
  "job loss",
  "unemployment",
  "decline in jobs",
  "slash", "slashing",
  "automate away",
  "wipe out",
  "at risk",
  "threatens",
];

const ADVANCEMENT_KEYWORDS = [
  "productivity", "productivity gain", "productivity boost",
  "augment", "augmenting", "augmentation",
  "new jobs", "job creation", "job growth", "creating jobs",
  "new roles", "new positions",
  "hiring for ai", "hiring ai",
  "upskilling", "reskilling", "upskill", "reskill",
  "wage premium", "salary increase", "higher wages", "wage growth",
  "opportunity", "opportunities",
  "complement", "complementing",
  "empower", "empowering",
  "efficiency", "efficient",
  "boost", "boosting",
  "investment in ai", "investing in ai",
  "expansion", "expanding",
  "economic growth",
  "ship faster",
  "ai adoption", "adopting ai",
  "breakthrough",
  "transform",
];

export function classifySentiment(
  title: string
): "displacement" | "advancement" | "neutral" {
  const lower = title.toLowerCase();

  let displacementScore = 0;
  let advancementScore = 0;

  for (const kw of DISPLACEMENT_KEYWORDS) {
    if (lower.includes(kw)) displacementScore += 2;
  }
  for (const kw of ADVANCEMENT_KEYWORDS) {
    if (lower.includes(kw)) advancementScore += 2;
  }

  if (displacementScore > advancementScore && displacementScore >= 2)
    return "displacement";
  if (advancementScore > displacementScore && advancementScore >= 2)
    return "advancement";
  return "neutral";
}

// ---------------------------------------------------------------------------
// RSS XML parsing
// ---------------------------------------------------------------------------

function decodeHtmlEntities(text: string): string {
  return text
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&apos;/g, "'");
}

function extractTag(xml: string, tag: string): string {
  // Handle CDATA sections
  const cdataRegex = new RegExp(
    `<${tag}[^>]*>\\s*<!\\[CDATA\\[([\\s\\S]*?)\\]\\]>\\s*</${tag}>`,
    "i"
  );
  const cdataMatch = xml.match(cdataRegex);
  if (cdataMatch) return decodeHtmlEntities(cdataMatch[1].trim());

  // Handle regular text
  const regex = new RegExp(`<${tag}[^>]*>([^<]*)</${tag}>`, "i");
  const match = xml.match(regex);
  return match ? decodeHtmlEntities(match[1].trim()) : "";
}

function articleUrl(link: string): string | null {
  // URL() will repair malformed forms like "https:example.com" on its own.
  if (!/^https?:\/\/[^/]/i.test(link) || /[\s\\<>"\x00-\x1f]/.test(link)) return null;
  try {
    const url = new URL(link);
    if (url.username || url.password || !url.hostname.includes(".")) return null;
    const labels = url.hostname.split(".");
    if (labels.some(label => !/^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label))) return null;
    if (/^\d+$/.test(labels[labels.length - 1])) return null;
    return url.href;
  } catch {
    return null;
  }
}

function publicationTime(raw: string): number {
  // Google News uses RFC dates. JS alone silently rolls Feb 30 into March
  // and even accepts an isolated number as a date.
  const rss = raw.match(
    /^(?:(?:Mon|Tue|Wed|Thu|Fri|Sat|Sun),\s+)?(\d{1,2} [A-Za-z]{3} \d{4}) (\d{2}:\d{2}(?::\d{2})?) (GMT|UTC?|[ECMP][SD]T|[+-](?:[01]\d|2[0-3])[0-5]\d)$/i
  );
  if (rss && isMatch(rss[1], "d MMM yyyy") && isMatch(rss[2], rss[2].length === 5 ? "HH:mm" : "HH:mm:ss")) {
    return Date.parse(raw);
  }
  const iso = /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2}(?:\.\d+)?)?(?:Z|[+-]\d{2}:?\d{2}))?$/;
  if (iso.test(raw) && Number.isFinite(parseISO(raw).getTime())) return Date.parse(raw);
  return NaN;
}

// Search feeds can match article bodies or publisher names. Require both
// signals in the actual headline after removing Google's publisher suffix.
const AI_TERMS = [
  /\b(?:a\.?i|gen ?ai|artificial intelligence|machine learning|large language models?|llms?)\b/i,
  /\b(?:chatgpt|openai|anthropic|claude code|github copilot)\b/i,
];
const LABOR_TERMS = [
  /\b(?:jobs?|jobless(?:ness)?|jobseekers?|careers?|occupations?|workers?|workforces?|workplaces?|workdays?|workweeks?)\b/i,
  /\b(?:employees?|employers?|(?:un|under)?employment|labou?r|unions?|headcount|staff(?:ing)?)\b/i,
  /\b(?:hiring|hires?|recruit(?:er|ers|ing|ment)?|layoffs?|lay(?:s|ing)? off|laid off)\b/i,
  /\b(?:payrolls?|salar(?:y|ies)|wages?|productivity|upskilling|reskilling)\b/i,
  /\b(?:(?:at|of|remote|office|professional) work|how we work|work hours|entry level|white collar|blue collar)\b/i,
  /\b(?:cut|cuts|eliminates?) (?:[\d,]+ )?(?:roles|positions)\b/i,
];

export function isAiLaborHeadline(title: string): boolean {
  const text = title.replace(/[-‐‑–—\s]+/g, " ");
  return AI_TERMS.some(term => term.test(text)) && LABOR_TERMS.some(term => term.test(text));
}

export function parseGoogleNewsRss(xml: string, now = Date.now()): RawHeadline[] {
  const headlines: RawHeadline[] = [];

  for (const fragment of xml.split(/<item\b[^>]*>/i).slice(1)) {
    const end = fragment.search(/<\/item\s*>/i);
    if (end < 0) continue;
    const item = fragment.slice(0, end);
    const rawTitle = extractTag(item, "title");
    const source = extractTag(item, "source");
    if (!rawTitle || !/[\p{L}\p{N}]/u.test(source)) continue;
    if (/^(?:unknown(?: source)?|n\/a|news|google news|anonymous|unattributed)$/i.test(source)) continue;

    const suffix = " - " + source;
    const title = (rawTitle.endsWith(suffix) ? rawTitle.slice(0, -suffix.length) : rawTitle).trim();
    const link = articleUrl(extractTag(item, "link"));
    if (!title || !link) continue;

    const published = publicationTime(extractTag(item, "pubDate"));
    if (!Number.isFinite(published) || published > now) continue;
    headlines.push({ title, link, source, pubDate: new Date(published).toISOString() });
  }

  return headlines;
}

// ---------------------------------------------------------------------------
// Deduplication
// ---------------------------------------------------------------------------

export function deduplicateHeadlines(headlines: RawHeadline[]): RawHeadline[] {
  const seen = new Map<string, RawHeadline>();
  const links = new Set<string>();
  for (const h of headlines) {
    const normalized = h.title
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "")
      .slice(0, 80);
    if (!seen.has(normalized) && !links.has(h.link)) {
      links.add(h.link);
      seen.set(normalized, h);
    }
  }
  return Array.from(seen.values());
}

// ---------------------------------------------------------------------------
// Date filtering
// ---------------------------------------------------------------------------

export function isWithinDays(dateStr: string, days: number, now = Date.now()): boolean {
  const age = now - Date.parse(dateStr);
  return age >= 0 && age < days * 86_400_000;
}

// ---------------------------------------------------------------------------
// Stable ID generation
// ---------------------------------------------------------------------------

export function generateId(title: string): string {
  let hash = 0;
  for (let i = 0; i < title.length; i++) {
    const char = title.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0; // Convert to 32bit integer
  }
  return `ticker-${Math.abs(hash).toString(36)}`;
}
