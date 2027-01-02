import { describe, expect, it } from "vitest";
import { asCSV, asCSL, catalogPage, countPublicSourceLinks, createCatalog, pageUrl, parseCatalogQuery, type CatalogInputSource } from "./research-catalog";
import { catalogBibliography } from "./research-catalog-bibliography";
import confirmedSources from "@/data/confirmed-sources.json";
import { reviewedFacets, isValidResearchFacets } from "./research-facets";

const input: CatalogInputSource = {
  id: "first", title: 'Values like "people"', verified: true,
  publisher: "Primary", datePublished: "2026-11-03", usedIn: ["adoption", "bad-link", "adoption"],
  evidenceTier: 1, url: "https://doi.org/10.3402/abc123",
};
const charts = new Set(["adoption"]);
const query = (s = "") => parseCatalogQuery(new URLSearchParams(s));

describe("public catalog filters", () => {
  it("counts distinct public source links, not repeated library records", () => {
    expect(countPublicSourceLinks([
      input, { ...input, id: "duplicate" },
      { ...input, url: "https://example.org/second" },
      { ...input, url: "https://example.org/unverified", verified: false },
      { ...input, url: "https://example.org/synthetic", synthetic: true },
      { ...input, url: "https://example.org/removed", _action: "REMOVE" },
      { ...input, url: "" },
    ])).toBe(2);
    const sources = Object.values(confirmedSources.sources);
    expect(countPublicSourceLinks(sources)).toBe(new Set(sources.filter(s => s.verified && !("synthetic" in s && s.synthetic) && !("_action" in s && s._action === "REMOVE")).map(s => s.url).filter(Boolean)).size);
  });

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

  it("retains the April new-work source record while exporting the verified May journal citation", () => {
    const source = confirmedSources.sources["autor-new-work-2026"];
    const record = createCatalog([source], charts, {}, catalogBibliography)[0].record;
    expect(record).toMatchObject({
      published: "2026-04-24",
      sourceUrl: "https://mitstonecenter.substack.com/p/what-makes-new-work-different-from",
      publicationType: "article",
      citation: { published: "2026-05-26", publisher: "Annual Review of Economics" },
      identifiers: { doi: "10.1146/annurev-economics-092325-041649" },
    });
    expect(record.authors).toEqual([
      { given: "David", family: "Autor" }, { given: "Caroline", family: "Chin" },
      { given: "Anna", family: "Salomons" }, { given: "Bryan", family: "Seegmiller" },
    ]);
    expect(asCSL(record)).toMatchObject({
      issued: { "date-parts": [[2026, 5, 26]] }, DOI: "10.1146/annurev-economics-092325-041649",
    });
  });

  it("identifies the organization theory as a preprint and preserves Physical AI's month precision", () => {
    const catalog = createCatalog(Object.values(confirmedSources.sources), charts, {}, catalogBibliography);
    const imas = catalogPage(catalog, query("id=imas-koh-legg-organizing-intelligence-2026")).items[0];
    expect(imas).toMatchObject({ published: "2026-10-31", addedToCatalog: "2026-12-27", publicationType: "preprint" });
    expect(imas.authors).toEqual([{ given: "Alex", family: "Imas" }, { given: "Andrew", family: "Koh" }, { given: "Shane", family: "Legg" }]);
    expect(imas.identifiers).toMatchObject({ arxiv: "2611.05417", doi: "10.48550/arXiv.2611.05417" });
    const morse = catalogPage(catalog, query("id=morse-nain-physical-ai-2026")).items[0];
    expect(asCSL(morse)).toMatchObject({ issued: { "date-parts": [[2026, 12]] } });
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
      "linkedin-hood-ai-labor-market-nov-2026", "asa-bullhorn-ai-placement-mix-nov2026",
    ];
    for (const format of ["json", "csv", "csl-json"]) {
      const { items, total } = catalogPage(catalog, query(`${filters}&format=${format}&limit=1000`));
      expect(total).toBeGreaterThanOrEqual(expected.length);
      const ids = items.map(source => source.id);
      expect(ids).toEqual(expect.arrayContaining(expected));
      expect(ids).not.toContain("statcan-hiring-separations-ai-exposure-2026");
      expect(ids).not.toContain("bls-employment-situation-mar-2026");
      expect(ids).not.toContain("maasoum-lichtinger-seniority-2025");
      expect(ids).not.toContain("strada-entry-level-hiring-ai-2026");
      expect(ids).not.toContain("revelio-rpls-global-nov2026");
      expect(ids).not.toContain("challenger-november-2026");
      expect(ids).not.toContain("challenger-ai-job-cuts-2025");
      expect(ids).not.toContain("levanon-tech-announced-cuts-dec-2026");
      for (const item of items) expect(item.facets).toMatchObject({ geography: "us", method: "observed" });
      if (format === "csv") for (const id of expected) expect(asCSV(items)).toContain(`"${id}"`);
      if (format === "csl-json") expect(items.map(asCSL).map((item) => item.id).sort()).toEqual([...ids].sort());
    }
    expect(catalogPage(catalog, query("topic=hiring&geography=ca&method=observed&limit=1000")).items.map((r) => r.id))
      .toContain("statcan-hiring-separations-ai-exposure-2026");
    expect(catalogPage(catalog, query("topic=hiring&geography=us&method=survey&limit=1000")).items.map((r) => r.id))
      .toContain("strada-entry-level-hiring-ai-2026");
    expect(catalogPage(catalog, query("topic=hiring&geography=international&method=observed&limit=1000")).items.map((r) => r.id))
      .toContain("raymond-dillon-ai-assisted-programming-2026");
    expect(catalogPage(catalog, query("topic=hiring&geography=us&method=announcements&limit=1000")).items.map(r => r.id)).toContain("challenger-november-2026");
    const next = new URL(pageUrl(query(`${filters}&limit=1&format=csv`), 1));
    for (const [k, v] of new URLSearchParams(filters)) expect(next.searchParams.get(k)).toBe(v);
    for (const invalid of ["topic=unknown", "geography=usa", "method=survey&method=observed"]) {
      expect(() => query(invalid)).toThrow(RangeError);
    }
  });
});

describe("registry traceability", () => {
  const entries = Object.values(confirmedSources.sources);
  const catalog = createCatalog(entries, charts, {}, catalogBibliography);
  const records = new Map(catalog.map(({ record }) => [record.id, record]));

  it("keeps the seniority and accounting working papers distinct in results and citations", () => {
    const seniority = records.get("maasoum-lichtinger-seniority-2025")!;
    const accounting = records.get("boke-gallemore-glaeser-accounting-ai-2024")!;
    expect(seniority.identifiers.ssrn).toBe("5425555");
    expect(accounting.identifiers.ssrn).toBe("5039640");
    expect(asCSL(seniority)).toMatchObject({ DOI: "10.2139/ssrn.5425555" });
    expect(catalogPage(catalog, query("q=Hosseini+5425555")).items).toEqual([seniority]);
    expect(catalogPage(catalog, query("q=maasoum-lichtinger-seniority-2025")).items).toEqual([seniority]);
  });

  it("identifies the working paper and journal versions of the customer support study", () => {
    expect(asCSL(records.get("huang-cs-2024")!)).toMatchObject({ type: "manuscript", DOI: "10.3386/w31161" });
    expect(asCSL(records.get("brynjolfsson-li-raymond-qje-2025")!)).toMatchObject({ type: "article-journal", DOI: "10.1093/qje/qjae044" });
  });

  it("exports exact author order and precision for the December evidence additions", () => {
    expect(records.get("glasner-goldschlag-garcia-young-workers-2026-12")?.authors).toEqual([{ given: "Ben", family: "Glasner" }, { given: "Nathan", family: "Goldschlag" }, { given: "Cardiff", family: "Garcia" }]);
    expect(records.get("heo-jang-korea-youth-share-2026")?.authors).toEqual([{ given: "Jiseon", family: "Heo" }, { given: "Myeonghyeon", family: "Jang" }]);
    const camacho = records.get("camacho-pelaez-first-rung-2026")!;
    expect(camacho.authors).toEqual([{ given: "Leonardo", family: "Camacho Peláez" }]);
    expect(catalogPage(catalog, query("q=Camacho+Pel%C3%A1ez")).items.map(r => r.id)).toContain(camacho.id);
    expect(asCSL(camacho)).toMatchObject({ author: [{ given: "Leonardo", family: "Camacho Peláez" }] });
    expect(asCSL(records.get("air-workplace-ai-employee-study-oct-2026")!)).toMatchObject({ issued: { "date-parts": [[2026, 11]] }, author: [{ literal: "American Institutes for Research" }] });
    expect(asCSL(records.get("ahri-australian-work-outlook-dec-2026")!)).toMatchObject({ issued: { "date-parts": [[2026, 12]] } });
    expect(asCSL(records.get("eisfeldt-genai-firm-values-2026")!)).toMatchObject({ type: "article-journal", DOI: "10.1111/jofi.70089" });
    expect(asCSL(records.get("zhang-ramani-adversarial-hiring-2026")!)).toMatchObject({ author: [{ given: "Arjun", family: "Ramani" }, { given: "Whitney", family: "Zhang" }], issued: { "date-parts": [[2026, 12, 23]] } });
  });

  it("keeps insurer chat quality and historical wage dispersion studies as context, not forecast input", () => {
    const id = "granas-insurer-chatbots-2026";
    const granas = records.get(id)!;
    expect(confirmedSources.sources[id]).toMatchObject({ contextOnly: true, usedIn: [], evidenceTier: 1, verified: true });
    expect(granas).toMatchObject({ published: "2026-12-22", facets: { geography: "no", method: "qualitative", topics: ["tasks", "context"] } });
    expect(granas.provenance.linkedCharts).toEqual([]);
    expect(asCSL(granas)).toMatchObject({ type: "article-journal", DOI: "10.1080/10447318.2026.2774635", author: [
      { given: "Silje Bechmann", family: "Granås" }, { given: "Anna Grøndahl", family: "Larsen" },
      { given: "Asbjørn", family: "Følstad" }, { given: "Marita Bjaaland", family: "Skjuve" },
      { given: "Gunn Marit", family: "Kinden" }, { given: "Arda", family: "Goknil" }, { given: "Nena", family: "van As" },
    ] });
    expect(catalogPage(catalog, query("q=10.1080%2F10447318.2026.2774635&geography=no&method=qualitative")).items).toEqual([granas]);
    expect(catalogPage(catalog, query("q=10.1080%2F10447318.2026.2774635&method=observed")).items).toEqual([]);
    const fanId = "fan-restrepo-partial-automation-2026";
    const fan = records.get(fanId)!;
    expect(confirmedSources.sources[fanId]).toMatchObject({ contextOnly: true, usedIn: [], verified: true });
    expect(fan).toMatchObject({ published: "2026-12", facets: { geography: "us", method: "mixed", topics: ["pay", "tasks", "context"] } });
    expect(fan.provenance.linkedCharts).toEqual([]);
    expect(asCSL(fan)).toMatchObject({ type: "manuscript", DOI: "10.3386/w36136", issued: { "date-parts": [[2026, 12]] } });
    expect(catalogPage(catalog, query("q=10.3386%2Fw36136&geography=us&topic=pay")).items).toEqual([fan]);
  });

  it("indexes the Jetsons Paradox as commentary rather than empirical employment evidence", () => {
    const essay = records.get("dana-jetsons-paradox-2026")!;
    expect(confirmedSources.sources["dana-jetsons-paradox-2026"]).toMatchObject({ contextOnly: true, usedIn: [], evidenceTier: 3, verified: true });
    expect(essay).toMatchObject({ title: "The Jetsons Paradox", sourceUrl: "https://jasondana2.substack.com/p/the-jetsons-paradox", published: "2026-12-08", evidenceTier: 3, facets: { method: "commentary", geography: "none" } });
    expect(essay.provenance.linkedCharts).toEqual([]);
    expect(catalogPage(catalog, query("q=Jason+Dana&method=commentary")).items.map(r => r.id)).toContain(essay.id);
    expect(catalogPage(catalog, query("q=Jetsons&method=observed")).items).toEqual([]);
  });

  it("retires mismatched titles and keeps only live catalog IDs among reviewed tags", async () => {
    const { reviewedFacets } = await import("./research-facets");
    expect(records.has("nber-spatial-ai-2024")).toBe(false);
    expect(records.has("nber-csuite-survey-2025")).toBe(false);
    expect(Object.keys(reviewedFacets).filter(id => !records.has(id))).toEqual([]);
    expect(catalogPage(catalog, query("geography=dk&topic=pay")).items.map(r => r.id)).toContain("humlum-vestergaard-denmark-2025");
    expect(catalogPage(catalog, query("geography=br&topic=hiring")).items.map(r => r.id)).toContain("wistuba-brazil-hires-separations-2026");
  });

  it("requires a valid, explicit classification for every public registry entry and no stale tags", () => {
    const publicIds = new Set(catalog.map(({record}) => record.id));
    expect(Object.keys(reviewedFacets).filter(id => !publicIds.has(id))).toEqual([]);
    const missingIds = [...publicIds].filter(id => !Object.prototype.hasOwnProperty.call(reviewedFacets, id) || !isValidResearchFacets(reviewedFacets[id]));
    expect(missingIds, "Missing or invalid research facets; classify before publishing").toEqual([]);
    for (const { record } of catalog) expect(isValidResearchFacets(record.facets), record.id).toBe(true);
  });

  it("distinguishes unknown geography from multiple-country evidence and general theory", () => {
    const unknown = catalogPage(catalog, query("geography=unknown&limit=1000")).items;
    const theory = catalogPage(catalog, query("geography=none&method=theory&limit=1000")).items;
    expect(unknown.length).toBeGreaterThan(0);
    expect(unknown.every(r => r.facets?.geography === "unknown")).toBe(true);
    expect(theory.some(r => r.id === "imas-koh-legg-organizing-intelligence-2026")).toBe(true);
    expect(unknown.some(r => r.id === "imas-koh-legg-organizing-intelligence-2026")).toBe(false);
    expect(asCSV(unknown)).toContain('"unknown"');
    expect(isValidResearchFacets({ topics: [], geography: "unknown", method: "unknown" })).toBe(false);
    expect(isValidResearchFacets({ topics: ["employment", "employment"], geography: "us", method: "observed" })).toBe(false);
    expect(isValidResearchFacets({ topics: ["employment"], geography: "usa", method: "observed" })).toBe(false);
  });

  it("keeps chart links bidirectional for every live source and the March BLS release consistent", async () => {
    const { getAllPredictions } = await import("./data-loader");
    const byChart = new Map<string, Set<string>>();
    for (const prediction of getAllPredictions()) {
      const ids = new Set([
        ...prediction.sources.map(source => source.id),
        ...prediction.history.flatMap(point => point.sourceIds),
        ...(prediction.overlays ?? []).flatMap(point => point.sourceIds),
      ]);
      byChart.set(prediction.slug, ids);
      for (const id of ids) expect(records.has(id), id).toBe(true);
      for (const source of prediction.sources.filter(source => /^bls-.*-mar-2026$/.test(source.id))) {
        expect(source.url).toBe("https://www.bls.gov/news.release/archives/empsit_04032026.htm");
        expect(source.datePublished).toBe("2026-04-03");
        expect(source.excerpt).toMatch(/seasonal(ly)? adjust/);
        expect(records.get(source.id)?.sourceUrl).toBe(source.url);
      }
    }
    for (const source of entries.filter(s => records.has(s.id))) {
      const slugs = [...byChart].filter(([, ids]) => ids.has(source.id)).map(([slug]) => slug);
      expect([...source.usedIn].sort(), source.id).toEqual(slugs.sort());
    }
  });
});
