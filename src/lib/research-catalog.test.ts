import { describe, expect, it } from "vitest";
import { asCSV, asCSL, catalogPage, createCatalog, pageUrl, parseCatalogQuery, type CatalogInputSource } from "./research-catalog";
import { catalogBibliography } from "./research-catalog-bibliography";
import confirmedSources from "@/data/confirmed-sources.json";

const input: CatalogInputSource = {
  id: "first", title: 'Values like "people"', verified: true,
  publisher: "Primary", datePublished: "2026-11-03", usedIn: ["adoption", "bad-link", "adoption"],
  evidenceTier: 1, url: "https://doi.org/10.3402/abc123",
};
const charts = new Set(["adoption"]);
const query = (s = "") => parseCatalogQuery(new URLSearchParams(s));

describe("public catalog filters", () => {
  it("excludes unverified, synthetic and removed records before search and sorts stably", () => {
    const catalog = createCatalog([
      input, { ...input, id: "second" }, { ...input, id: "newest", datePublished: "2026-11-25" },
      { ...input, id: "removed", _action: "REMOVE" },
      { ...input, id: "synthetic", synthetic: true },
      { ...input, id: "unverified", verified: false },
    ], charts, {});
    const first = catalogPage(catalog, query("limit=2"));
    expect(first.total).toBe(3);
    expect(first.items.map((r) => r.id)).toEqual(["newest", "first"]);
    expect(first.nextOffset).toBe(2);
    expect(catalogPage(catalog, query("limit=2&offset=2")).items.map((r) => r.id)).toEqual(["second"]);
    expect(catalogPage(catalog, query("id=removed")).items).toEqual([]);
  });

  it("searches indexed evidence and publisher metadata without leaking the index", () => {
    const catalog = createCatalog([
      input, { ...input, id: "month", datePublished: "2026-11" },
      { ...input, id: "other", evidenceTier: 4 },
    ], charts, { first: "Heterogeneous Treatment Effects", month: "Effects", other: "Heterogeneous Treatment Effects" });
    const { items } = catalogPage(catalog, query("q=HeTeRoGeNeOuS%20primary&tier=1&from=2026-11-03&to=2026-11-03&slug=adoption"));
    expect(items.map((r) => r.id)).toEqual(["first"]);
    expect(JSON.stringify(items)).not.toContain("Treatment Effects");
    expect(items[0].provenance.linkedCharts).toEqual([{ slug: "adoption", url: "https://jobsdata.ai/predictions/adoption" }]);
    expect(catalogPage(catalog, query("id=month&from=2026-11-28&to=2026-11-28")).items[0].published).toBe("2026-11");
    expect(catalogPage(catalog, query("id=month&from=2026-12-01")).items).toEqual([]);
    expect(asCSL(catalogPage(catalog, query("id=month")).items[0]).issued).toEqual({ "date-parts": [[2026, 11]] });
  });

  it("validates query options and preserves filters in next links", () => {
    for (const bad of ["limit=0", "limit=1001", "offset=-1", "tier=5", "tier=1,", "id=foo%2Fbar",
      "format=zip", "from=2026-02-30", "from=2026-11-12&to=2026-11-11", "q=one&q=two"]) {
      expect(() => query(bad)).toThrow(RangeError);
    }
    const next = new URL(pageUrl(query("q=child+care&tier=1,2&format=csv&limit=25"), 25));
    expect(next.searchParams.get("q")).toBe("child care");
    expect(next.searchParams.get("tier")).toBe("1,2");
    expect(next.searchParams.get("offset")).toBe("25");
    expect(next.searchParams.get("format")).toBe("csv");
  });
});

describe("public citations and export", () => {
  it("does not guess authors or article type from tiers and validates DOI hosts", () => {
    const catalog = createCatalog([input, { ...input, id: "lookalike", url: "https://doi.org.example.com/10.3402/abc123" },
      { ...input, id: "not-public", url: "file:///secrets.txt", accessNote: "No public URL." }], charts, {});
    const records = new Map(catalog.map(({ record }) => [record.id, record]));
    expect(records.get("first")?.identifiers.doi).toBe("10.3402/abc123");
    expect(records.get("lookalike")?.identifiers.doi).toBeNull();
    expect(records.get("not-public")?.sourceUrl).toBeNull();
    expect(records.get("first")?.publicationType).toBeNull();
    expect(asCSL(records.get("first")!)).not.toHaveProperty("author");
  });

  it("keeps verified upstream citations distinct from JobsData labels", () => {
    const source = { ...confirmedSources.sources["bick-blandin-deming-nber-2025"], title: "An editorial label for the adoption research" };
    const catalog = createCatalog([source], charts, {}, catalogBibliography);
    const record = catalog[0].record;
    expect(record.title).not.toBe(record.citation.title);
    expect(record.citation.title).toBe("The Rapid Adoption of Generative AI");
    expect(record.identifiers).toMatchObject({ doi: "10.3386/w32966", nber: "w32966" });
    expect(record.authors).toContainEqual({ given: "Alexander", family: "Bick" });
    expect(asCSL(record)).toMatchObject({ issued: { "date-parts": [[2024, 9]] }, DOI: "10.3386/w32966" });
  });

  it("escapes CSV quoting and neutralizes formula-like text", () => {
    const catalog = createCatalog([{ ...input, title: '=DANGEROUS("text")' }], charts, {});
    const csv = asCSV([catalog[0].record]);
    expect(csv).toContain(`"'=DANGEROUS(""text"")"`);
    expect(csv).toContain("\r\n");
  });

  it("exposes the same active source set as the shipped registry", () => {
    const catalog = createCatalog(Object.values(confirmedSources.sources), charts, {}, catalogBibliography);
    expect(catalog).toHaveLength(confirmedSources.verifiedCount);
    expect(catalog.some(({ record }) => record.provenance.accessNote && !record.sourceUrl)).toBe(true);
  });
});

describe("curated research facets", () => {
  it("returns U.S. observed hiring from 2024 without substituting job counts, ads, intentions, or Canadian studies", () => {
    const catalog = createCatalog(Object.values(confirmedSources.sources), charts, {}, catalogBibliography);
    const filters = "topic=hiring&geography=us&method=observed&from=2024-01-01";
    const expected = [
      "bls-jolts-oct-2026", "bls-jolts-december-2025",
      "tucker-qwi-early-career-hires-2026", "epi-class-of-2026-hires-rate-2026",
      "linkedin-hood-ai-labor-market-nov-2026",
    ];
    for (const format of ["json", "csv", "csl-json"]) {
      const { items, total } = catalogPage(catalog, query(`${filters}&format=${format}`));
      expect(total).toBe(expected.length);
      expect(items.map((source) => source.id).sort()).toEqual([...expected].sort());
      if (format === "csv") for (const id of expected) expect(asCSV(items)).toContain(`"${id}"`);
      if (format === "csl-json") expect(items.map(asCSL).map((item) => item.id).sort()).toEqual([...expected].sort());
    }
    expect(catalogPage(catalog, query("topic=hiring&geography=ca&method=observed")).items.map((r) => r.id))
      .toEqual(["statcan-hiring-separations-ai-exposure-2026"]);
    expect(catalogPage(catalog, query("topic=hiring&geography=us&method=survey")).items.map((r) => r.id))
      .toContain("strada-entry-level-hiring-ai-2026");
    expect(catalogPage(catalog, query("topic=hiring&geography=international&method=observed")).items.map((r) => r.id))
      .toContain("raymond-dillon-ai-assisted-programming-2026");
    const next = new URL(pageUrl(query(`${filters}&limit=1&format=csv`), 1));
    for (const [k, v] of new URLSearchParams(filters)) expect(next.searchParams.get(k)).toBe(v);
    for (const invalid of ["topic=unknown", "geography=usa", "method=survey&method=observed"]) {
      expect(() => query(invalid)).toThrow(RangeError);
    }
  });
});
