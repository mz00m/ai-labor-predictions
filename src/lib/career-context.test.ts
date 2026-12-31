import { describe, expect, it } from "vitest";
import bridge from "@/data/job-onet-codes.json";
import readings from "@/data/career-readings.json";
import questions from "@/data/career-questions.json";
import directory from "@/data/career-directories.json";
import { occupationContext, specialtyContext } from "./career-context";
import { roleGuides } from "./job-evidence";
import { jobTrend } from "./job-trends";
import { occupationReading } from "./assessment/occupation-reading";
import { roleSlug } from "./job-directory";

const parents = new Set(Object.values(bridge));
const specialties = Object.keys(bridge);

describe("occupation reading guides", () => {
  it("keeps engineering reports with the right tasks and previews the more recent reading", () => {
    for (const [parent, code, latest, earlier] of [
      ["17-1012", "17-1012", "marsh-map", "irrigation"],
      ["17-1021", "17-1021", "marsh-map", "seabed"],
      ["17-2021", "17-2021", "autumn-update", "soil"],
      ["17-2051", "17-2051", "pond-contours", "schedule-records"],
      ["17-2081", "17-2081", "marsh-map", "water"],
      ["17-2111", "17-2111", "tool-clearance", "lone-worker"],
      ["17-2112", "17-2112", "tool-clearance", "plant"],
      ["17-2112", "17-2112.03", "tool-clearance", "measurement-lab"],
      ["17-2141", "17-2141", "gauges", "tool-clearance"],
      ["17-2171", "17-2171", "rig-handoff", "well-stages"],
    ] as const) {
      const notes = code === parent ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      const specialty = code === parent ? undefined : code;
      expect(occupationReading(parent, specialty)?.item, code).toEqual(readings[latest]);
      if (!specialty) {
        expect(occupationReading(parent, parent + ".00")?.question, code).toBe(notes.question);
      }
    }
    expect(readings["marsh-map"].source.url).toContain("natrx.io/natrx-assess-innovation");
    expect(readings["schedule-records"].source.url).toContain("asce.org/career-growth/ethics/");
    expect(readings["well-stages"].limit).toContain("36 stages in the same well");
    expect(specialtyContext("17-2112.02").notes?.readings).not.toContainEqual(readings["tool-clearance"]);
    expect(specialtyContext("17-2051.01").notes?.readings).not.toContainEqual(readings["schedule-records"]);
  });

  it("pairs the trade cases with the correct work, preserving separately edited specialties", () => {
    for (const [code, latest, earlier] of [
      ["13-2011", "month-reference", "audit"],
      ["13-2061", "month-reference", "lending"],
      ["13-2099", "agent-register", "month-reference"],
      ["27-1014", "tree-silhouettes", "film"],
      ["27-1019", "marble-fragments", "bristol"],
      ["27-1021", "marble-fragments", "gauges"],
      ["27-1022", "changing-pleats", "fabric"],
      ["27-1024", "creative", "printed-type"],
      ["27-1029", "marble-fragments", "creative"],
      ["39-3092", "costume-copies", "film"],
      ["43-9031", "printed-type", "authors"],
      ["51-6031", "handling-cloth", "denim-sample"],
      ["51-6051", "changing-pleats", "handling-cloth"],
      ["51-6052", "handling-cloth", "denim-sample"],
      ["51-6062", "handling-cloth", "denim-sample"],
      ["51-6092", "handling-cloth", "denim-sample"],
      ["51-7011", "shop-changeovers", "beam-boards"],
      ["51-7042", "shop-changeovers", "beam-boards"],
      ["51-7099", "shop-changeovers", "beam-boards"],
      ["51-8012", "grid-review", "winter-water"],
      ["51-8013", "pumps", "winter-water"],
    ] as const) {
      const notes = occupationContext(code).notes;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(code)?.item, code).toEqual(readings[latest]);
      expect(occupationReading(code, code + ".00"), code).toEqual({
        item: readings[latest], question: notes.question, inherited: true,
      });
    }
    for (const id of ["51-8013.03", "51-8013.04"]) {
      expect(specialtyContext(id).notes?.readings).not.toContainEqual(readings["winter-water"]);
    }
    expect(specialtyContext("13-2099.01").notes?.readings).not.toContainEqual(readings["month-reference"]);
  });

  it("keeps the worked example and reported cases attached to their original sources", () => {
    const example = readings["month-reference"];
    expect(example.source.url).toMatch(/formula-auditing\.xlsx$/);
    expect(example.limit).toContain("$2,500 overstatement");
    expect(readings["winter-water"].source.url).toMatch(/\.pdf#page=22$/);
    expect(readings["tree-silhouettes"].source.url).toContain("botvfx.com/greening-the-city");
    expect(readings["printed-type"].source.url).toContain("productiontype.com/font/vendome-nouveau");
    expect(readings["costume-copies"].author).toBe("Susannah Edelbaum");
    expect(readings["denim-sample"].limit).toContain("one pair");
    expect(readings["marble-fragments"].finding).toContain("Rajasthan");
  });

  it("keeps field procedures and technical readings with the relevant role or specialty", () => {
    for (const [parent, code, latest, earlier] of [
      ["13-1074", "13-1074", "autumn-update", "fruit-handoff"],
      ["13-1075", "13-1075", "meeting-notice", "recognition"],
      ["13-2081", "13-2081", "credit-review", "tax"],
      ["17-1022", "17-1022", "pond-contours", "layout"],
      ["17-3011", "17-3011", "survey-control", "layout"],
      ["17-3019", "17-3019", "survey-control", "layout"],
      ["17-3022", "17-3022", "pond-contours", "layout"],
      ["17-3031", "17-3031", "pond-contours", "layout"],
      ["19-4099", "19-4099.03", "pond-contours", "ponds"],
      ["27-2012", "27-2012.05", "playout-desk", "cameras"],
      ["27-3042", "27-3042", "tape-tests", "setup"],
      ["27-4012", "27-4012", "playout-desk", "cameras"],
      ["39-5011", "39-5011", "shop-captions", "shampoo"],
      ["41-9011", "41-9011", "creative", "fruit-handoff"],
      ["41-9031", "41-9031", "bids", "fruit-handoff"],
      ["45-1011", "45-1011", "fruit-handoff", "lone-worker"],
      ["45-2091", "45-2091", "autumn-update", "fruit-handoff"],
      ["45-2092", "45-2092", "fruit-handoff", "weeds"],
      ["47-4011", "47-4011", "survey-control", "layout"],
      ["51-8092", "51-8092", "tank-rounds", "well"],
      ["51-9191", "51-9191", "tape-tests", "beam-boards"],
    ] as const) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      const preview = occupationReading(parent, code === parent ? undefined : code);
      expect(preview?.item, code).toEqual(readings[latest]);
      expect(preview?.question, code).toBe(notes.question);
    }
    expect(specialtyContext("17-1022.01").notes?.readings[0]).toEqual(readings["survey-control"]);
    expect(occupationContext("27-2012").notes.readings).not.toContainEqual(readings["playout-desk"]);
    expect(occupationContext("19-4099").notes.readings).not.toContainEqual(readings["pond-contours"]);
  });

  it("links the trade reporting to the applicable rule, operator trial or field case", () => {
    expect(readings["credit-review"].source.url).toContain("FR-2026-12-23/pdf/2026-26208.pdf");
    expect(readings["meeting-notice"].source.url).toContain("apps.nlrb.gov/link/document.aspx/");
    expect(readings["shingle-dates"].source.url).toContain("FH-2026-03-Redesignation-Eligibility");
    expect(readings["tank-rounds"].source.url).toContain("inpex.com/english/news/upload/20261214.pdf");
    expect(readings["pond-contours"].finding).toContain("2023");
    expect(readings["pond-contours"].source.url).toContain("sphengineering.com");
  });

  it("keeps handoffs, materials and service examples paired with each occupation", () => {
    for (const [parent, code, latest, earlier] of [
      ["11-2033", "11-2033", "returning-donors", "event-audience"],
      ["11-3071", "11-3071", "parcel-handoff", "inventory"],
      ["11-9081", "11-9081", "frontline", "hotel-keys"],
      ["11-9151", "11-9151", "case-writing", "social-work"],
      ["13-1081", "13-1081", "cargo-check", "inventory"],
      ["13-1131", "13-1131", "returning-donors", "event-audience"],
      ["13-1151", "13-1151", "cargo-check", "apprentice"],
      ["13-1161", "13-1161", "creative", "query-groups"],
      ["13-1199", "13-1199", "parcel-handoff", "agent-register"],
      ["13-1199", "13-1199.07", "cargo-check", "alarms"],
      ["13-2020", "13-2022.00", "pearl", "auction-fees"],
      ["13-2041", "13-2041", "condo-budget", "mortgage-review"],
      ["13-2054", "13-2054", "condo-budget", "bank-defenses"],
      ["13-2071", "13-2071", "condo-budget", "closing-fees"],
      ["15-1232", "15-1232", "matching-menus", "setup"],
      ["21-1021", "21-1021", "homework", "case-writing"],
      ["21-1022", "21-1022", "shift-change", "case-writing"],
      ["21-1023", "21-1023", "case-writing", "consent"],
      ["21-1029", "21-1029", "case-writing", "social-training"],
      ["25-1113", "25-1113", "case-writing", "social-training"],
      ["27-1023", "27-1023", "flower-display", "nursery"],
      ["27-1026", "27-1026", "store-cabin", "design"],
      ["39-6012", "39-6012", "travel", "hotel-keys"],
      ["41-2022", "41-2022", "callbacks", "body-shop"],
      ["41-9099", "41-9099", "customer", "auction-fees"],
      ["43-4081", "43-4081", "travel", "hotel-keys"],
      ["43-5011", "43-5011", "parcel-handoff", "invoices"],
      ["43-5071", "43-5071", "parcel-handoff", "inventory"],
      ["47-2142", "47-2142", "paper-backing", "layout"],
      ["51-5111", "51-5111", "badge-files", "print-orders"],
      ["51-5112", "51-5112", "badge-files", "print-orders"],
      ["51-6021", "51-6021", "shirt-press", "laundry"],
      ["51-6041", "51-6041", "shoe-prototype", "handling-cloth"],
      ["51-6042", "51-6042", "shoe-prototype", "handling-cloth"],
      ["51-6099", "51-6099", "small-letters", "fabric"],
      ["51-7041", "51-7041", "beam-boards", "mill-floor"],
      ["51-9032", "51-9032", "slicing", "slab-cut"],
      ["51-9051", "51-9051", "kiln-fans", "kiln-check"],
      ["51-9194", "51-9194", "badge-files", "design"],
      ["53-1047", "53-1047", "cargo-check", "worker-safety"],
      ["53-7062", "53-7062", "cargo-check", "trailers"],
    ] as const) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      const preview = occupationReading(parent, code === parent ? undefined : code);
      expect(preview?.item, code).toEqual(readings[latest]);
      expect(preview?.question, code).toBe(notes.question);
    }
    expect(specialtyContext("13-1081.02").notes?.readings).not.toContainEqual(readings["cargo-check"]);
    expect(occupationContext("13-1081").notes.readings).not.toContainEqual(readings["parcel-handoff"]);
    expect(occupationReading("51-9051")?.item).toEqual(readings["kiln-fans"]);
    expect(occupationReading("51-9051")?.question).not.toContain("cone");
  });

  it("pairs reported figures with the rule, methods or first-hand account", () => {
    expect(readings["case-writing"].source.url).toContain("Moritz-Center-AI-SW-Survey-Report.pdf#page=11");
    expect(readings["case-writing"].finding).toContain("63.5%");
    expect(readings["hotel-keys"].source.url).toContain("stories.hilton.com/2026-trends/");
    expect(readings["shirt-press"].source.url).toContain("roq.us/roq-impress-system");
    expect(readings["badge-files"].source.url).toContain("troteclaser.com/");
    expect(readings["auction-fees"].source.url).toContain("sothebys.com/en/buy-sell");
    expect(readings["gift-calendar"].source.url).toContain("cfp.net/ethics/");
    expect(occupationContext("13-2020").notes.readings).not.toContainEqual(readings["auction-fees"]);
    expect(readings["condo-budget"].source.url).toContain("singlefamily.fanniemae.com/media/44986/display#page=3");
    expect(readings["condo-budget"].finding).toContain("January 4, 2027");
    expect(readings["review-mentions"].source.url).toContain("glassdoor.com/blog/conversation-starter-holiday-bonuses-2026");
    expect(readings["query-groups"].source.url).toContain("developers.google.com/search/blog/2026/12/");
    expect(readings["parcel-handoff"].source.url).toContain("tondofulfillment.com");
    expect(readings["flower-display"].source.url).toContain("flaglermuseum.org");
    expect(readings["paper-backing"].updated).toBe(true);
    expect(readings["matching-menus"].updated).toBe(true);
  });

  it("preserves both readings and uses the newest by publication date in the assessment", () => {
    for (const [code, first, second, latest] of [
      ["13-1051", "estimates", "steel-estimate", "estimates"],
      ["13-1082", "steel-estimate", "bank-projects", "steel-estimate"],
      ["13-1071", "recognition", "seasonal-applicants", "recognition"],
      ["13-2072", "loan-files", "closing-fees", "loan-files"],
      ["13-2020", "basement-photos", "planning", "basement-photos"],
    ] as const) {
      const notes = occupationContext(code).notes;
      expect(notes.readings).toEqual([readings[first], readings[second]]);
      expect(occupationReading(code)?.item).toEqual(readings[latest]);
      if (code !== "13-2020") {
        expect(occupationReading(code, code + ".00")?.item).toEqual(readings[latest]);
      }
    }
    expect(readings["closing-fees"].source.url).toMatch(/\.pdf#page=10$/);
    expect(readings["steel-estimate"].finding).toContain("8.9 pounds of steel per square foot");
    expect(readings["steel-estimate"].finding).toContain("14.4 pounds per square foot");
  });

  it("keeps recovery and brewing cases specific to their specialties", () => {
    for (const [parent, code, added, latest] of [
      ["13-1199", "13-1199.04", "loan-files", "loan-files"],
      ["35-3023", "35-3023.01", "pour-recipe", "drive-through"],
    ] as const) {
      const notes = specialtyContext(code).notes!;
      expect(notes.readings).toContainEqual(readings[added]);
      expect(occupationContext(parent).notes.readings).not.toContainEqual(readings[added]);
      expect(occupationReading(parent, code)?.item).toEqual(readings[latest]);
    }
    expect(readings["pour-recipe"].source.url).toContain("/2026/12/24/2026-in-review-");
    expect(readings["loan-files"].author).toBe("Sarah Wolak");
  });

  it("keeps earlier dock reporting specific to logistics engineers", () => {
    const parent = occupationContext("13-1081").notes;
    const engineer = specialtyContext("13-1081.01").notes!;
    const dock = readings["receiving-queues"];
    expect(engineer.readings).toEqual([readings["peak-picking"], dock]);
    expect(dock.source.url).toContain("anyware-robotics.com/");
    expect(occupationReading("13-1081", "13-1081.01")?.item).toEqual(readings["peak-picking"]);
    expect(parent.readings).not.toContainEqual(dock);
    expect(specialtyContext("13-1081.02").notes?.readings).not.toContainEqual(dock);
  });

  it("shows the newer report and question for each role and its inherited specialty", () => {
    for (const [code, latest, earlier] of [
      ["13-1121", "check-in-outage", "event-audience"],
      ["13-2031", "cost-of-agents", "agent-register"],
      ["39-5091", "makeup-continuity", "film"],
    ] as const) {
      const notes = occupationContext(code).notes;
      expect(notes.readings).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(code)?.item).toEqual(readings[latest]);
      expect(occupationReading(code, code + ".00")).toEqual({
        item: readings[latest], question: notes.question, inherited: true,
      });
    }
    expect(readings["cost-of-agents"].url).toMatch(/^https:\/\/www\.cfodive\.com\//);
    expect(readings["cost-of-agents"].source.url).toMatch(/\.pdf#page=6$/);
  });

  it("keeps trade reporting and its source together in job guides and the assessment lookup", () => {
    const matches = [
      ["11-9021", "11-9021.00", "field-trial"],
      ["13-1041", "13-1041.04", "bridge-check"],
      ["47-2181", "47-2181.00", "roof-survey"],
      ["47-3016", "47-3016.00", "roof-survey"],
      ["47-4011", "47-4011.01", "leak-test"],
      ["47-4061", "47-4061.00", "rail-welding"],
      ["47-4090", "47-4099.03", "leak-test"],
    ] as const;
    for (const [parent, code, article] of matches) {
      const specific = specialtyContext(code).notes;
      const notes = specific ?? occupationContext(parent).notes;
      const expected = readings[article];
      expect(notes.readings[0], code).toEqual(expected);
      expect(occupationReading(parent, code)).toEqual({
        item: expected, question: notes.question, inherited: !specific,
      });
      if (specific) expect(occupationReading(parent)?.item.url).not.toBe(expected.url);
      else expect(occupationReading(parent)?.item.url).toBe(expected.url);
      if ("source" in expected) expect(expected.source.url).not.toBe(expected.url);
      else expect(article).toBe("field-trial");
    }
  });

  it("preserves earlier reporting and selects the newest article for each assessment", () => {
    const cases = [
      ["11-1011", "11-1011.03", "water", "supplier-carbon"],
      ["11-9199", "11-9199.08", "missing-stock", "shelves"],
      ["17-1022", "17-1022.01", "survey-control", "layout"],
      ["17-3024", "17-3024.01", "fixture-change", "warehouse"],
      ["51-9124", "51-9124.00", "primer-station", "paint"],
    ] as const;
    for (const [parent, code, latest, earlier] of cases) {
      const specific = specialtyContext(code).notes;
      const notes = specific ?? occupationContext(parent).notes;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, code)?.item, code).toEqual(readings[latest]);
      if (specific) expect(occupationContext(parent).notes.readings).not.toContainEqual(readings[latest]);
    }
    expect(readings["primer-station"].source.url).toContain("duerr-delivers-20000th-painting-robot");
  });

  it("keeps occupation reports scoped when the most recent source is shared", () => {
    const cases = [
      ["11-9121", "11-9121.01", "brain-scan", "study-intake", "study-intake"],
      ["11-9171", "11-9171.00", "memorials", "certificate-calls", "certificate-calls"],
      ["11-9179", "11-9179.01", "coaching", "workout-plans", "workout-plans"],
      ["11-9179", "11-9179.02", "frontline", "lash-appointments", "lash-appointments"],
      ["13-1041", "13-1041.08", "filing-review", "invoices", "filing-review"],
      ["13-1081", "13-1081.02", "parcel-handoff", "filing-review", "parcel-handoff"],
      ["15-2051", "15-2051.02", "brain-scan", "study-intake", "study-intake"],
      ["17-2051", "17-2051.01", "signal-timing", "rail", "signal-timing"],
      ["39-4031", "39-4031.00", "funeral", "certificate-calls", "certificate-calls"],
      ["39-9031", "39-9031.00", "coaching", "workout-plans", "workout-plans"],
    ] as const;
    for (const [parent, code, latest, earlier, added] of cases) {
      const specialty = specialtyContext(code).notes;
      const guide = specialty ?? occupationContext(parent).notes;
      expect(guide.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, code), code).toEqual({
        item: readings[latest], question: guide.question, inherited: !specialty,
      });
      if (specialty) expect(occupationContext(parent).notes.readings).not.toContainEqual(readings[added]);
    }
    expect(readings["filing-review"].source.url).toContain("section-111.28");
    expect(readings["certificate-calls"].source.url).toMatch(/\.pdf#page=12$/);
    expect(readings["signal-timing"].source.url).toContain("/20261104-en");
  });

  it("keeps the newer assessment reading alongside the earlier professional guidance in each guide", () => {
    const cases = [
      ["13-2082", "13-2082", "credit-review", "tax-records"],
      ["29-2010", "29-2011.04", "tissue", "slide-checks"],
      ["29-2010", "29-2012.01", "tissue", "slide-checks"],
      ["29-2032", "29-2032", "clinic-review", "scan-review"],
      ["29-2033", "29-2033", "clinic-review", "scan-review"],
      ["29-2034", "29-2034", "aorta", "scan-review"],
      ["29-2035", "29-2035", "brain-scan", "scan-review"],
    ] as const;
    for (const [parent, code, latest, earlier] of cases) {
      const guide = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(guide.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, parent === code ? undefined : code)?.item, code).toEqual(readings[latest]);
    }
    expect(readings["tax-records"].source.url).toContain("p5316.pdf#page=91");
    expect(readings["scan-review"].source.url).toContain("first-radiology-facility-ai-accreditation-program");
    expect(readings["slide-checks"].source.url).toContain("validating-whole-slide-imaging");
  });

  it("credits the reporter on the drive-through article when shared across occupations", () => {
    const report = readings["drive-through"];
    expect(report.author).toBe("Danielle McLean");
    expect(report.url).toContain("831519");
    expect(occupationContext("11-9051").notes.readings).toContainEqual(report);
    expect(specialtyContext("35-3023.01").notes?.readings).toContainEqual(report);
  });

  it("pairs manager and benefits guides with the latest reading in the assessment", () => {
    const cases = [
      ["11-9141", "facilities", "resident-letters", "facilities"],
      ["11-9199", "bank-projects", "frontline", "frontline"],
      ["13-1141", "review-mentions", "plan-details", "review-mentions"],
    ] as const;
    for (const [parent, first, second, latest] of cases) {
      const notes = occupationContext(parent).notes;
      expect(notes.readings, parent).toEqual([readings[first], readings[second]]);
      expect(occupationReading(parent)?.item, parent).toEqual(readings[latest]);
      expect(occupationReading(parent, `${parent}.00`), parent).toEqual({
        item: readings[latest], question: notes.question, inherited: true,
      });
    }
    expect(occupationContext("41-9022").notes.readings).toContainEqual(readings.homes);
    expect(specialtyContext("11-9199.02").notes?.readings).not.toContainEqual(readings.frontline);
    expect(readings["plan-details"].url).toContain("hcamag.com");
    expect(readings["plan-details"].source.url).toContain("insurancebusinessmag.com");
  });

  it("keeps each guide’s pair and uses the newest report for that exact role in the assessment", () => {
    const cases = [
      ["11-3031", "11-3031.03", "investing", "trade-desk", "investing"],
      ["11-9032", "11-9032", "teach", "learning-age", "teach"],
      ["11-9199", "11-9199.01", "agent-register", "drug-records", "drug-records"],
      ["13-1041", "13-1041", "lending", "drug-records", "drug-records"],
      ["13-1041", "13-1041.03", "hiring", "candidate-scores", "hiring"],
      ["13-1041", "13-1041.07", "audit", "drug-records", "drug-records"],
      ["13-1161", "13-1161.01", "search-ads", "query-groups", "search-ads"],
      ["13-2052", "13-2052", "meeting-tools", "gift-calendar", "meeting-tools"],
      ["15-1299", "15-1299.01", "measurement", "search-clicks", "measurement"],
      ["15-2051", "15-2051.01", "measurement", "search-clicks", "measurement"],
      ["25-2011", "25-2011", "teach", "learning-age", "teach"],
      ["25-2012", "25-2012", "teach", "learning-age", "teach"],
      ["25-2052", "25-2055.00", "teach", "learning-age", "teach"],
      ["25-2052", "25-2056.00", "teach", "learning-age", "teach"],
      ["25-3031", "25-3031", "teach", "learning-age", "teach"],
      ["25-9045", "25-9042.00", "teach", "learning-age", "teach"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("distinguishes archival, classroom and finance readings from the newest assessment item", () => {
    const cases = [
      ["11-3031", "11-3031", "finance", "forecast-check", "finance"],
      ["11-3031", "11-3031.01", "agent-register", "close-review", "agent-register"],
      ["11-9033", "11-9033", "college", "essay-drafts", "college"],
      ["11-9039", "11-9039", "college", "essay-drafts", "college"],
      ["19-3093", "19-3093", "archives", "transcript-check", "transcript-check"],
      ["25-1124", "25-1124", "interpreting", "translation-terms", "interpreting"],
      ["25-1125", "25-1125", "archives", "transcript-check", "transcript-check"],
      ["25-4011", "25-4011", "archives", "transcript-check", "transcript-check"],
      ["27-3091", "27-3091", "interpreting", "translation-terms", "interpreting"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps clinical and home care readings with their roles and picks the latest for assessment", () => {
    const cases = [
      ["29-1081", "29-1081", "wounds", "foot-screen", "wounds"],
      ["29-1124", "29-1124", "clinic-review", "radiation-check", "clinic-review"],
      ["29-1151", "29-1151", "vials", "syringe-check", "vials"],
      ["29-1211", "29-1211", "vials", "syringe-check", "vials"],
      ["29-2036", "29-2036", "clinic-review", "radiation-check", "clinic-review"],
      ["31-1120", "31-1121.00", "wounds", "aide-messages", "wounds"],
      ["31-1120", "31-1122.00", "shift-change", "care-plan", "shift-change"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs handoff and record checks with the right roles and selects the latest assessment reading", () => {
    const cases = [
      ["11-9179", "11-9179", "frontline", "salon-bookings", "frontline"],
      ["13-1041", "13-1041.06", "police-reports", "death-records", "police-reports"],
      ["29-1126", "29-1126", "shift-change", "missing-symptom", "shift-change"],
      ["29-1141", "29-1141.01", "shift-change", "bedside-check", "shift-change"],
      ["29-1229", "29-1229.01", "visit", "allergy-answers", "allergy-answers"],
      ["29-2042", "29-2042", "emergency", "dispatch", "dispatch"],
      ["29-2072", "29-2072", "hospital-notes", "missing-symptom", "hospital-notes"],
      ["31-9094", "31-9094", "hospital-notes", "missing-symptom", "hospital-notes"],
      ["53-3011", "53-3011", "emergency", "dispatch", "dispatch"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("credits the original Muscatine reporting alongside the later trade account", () => {
    const report = readings.fire;
    expect(report.date).toBe("2026-12-09");
    expect(report.source.title).toContain("Jocelyn Peshia");
    expect(report.source.url).toBe(
      "https://www.kcrg.com/2026/12/09/stop-think-minute-fire-chief-speaks-out-about-inaccurate-ai-photo-apartment-fire/",
    );
    for (const code of ["11-2032", "11-9161", "33-1021", "33-2011"]) {
      expect(occupationContext(code).notes.readings, code).toContainEqual(report);
      expect(occupationReading(code)?.item, code).toEqual(report);
    }
    expect(specialtyContext("17-2111.02").notes?.readings).toContainEqual(report);
    expect(occupationReading("17-2111", "17-2111.02")?.item).toEqual(report);
  });

  it("keeps the earlier article in the guide and shows the latest in the assessment", () => {
    const cases = [
      ["17-3021", "17-3021.00", "aircraft", "paint-clues"],
      ["29-1299", "29-1299.02", "vision", "eye-alignment"],
      ["29-2081", "29-2081.00", "vision", "lens-position"],
      ["49-2091", "49-2091.00", "aircraft", "flight-noise"],
      ["49-3011", "49-3011.00", "aircraft", "paint-clues"],
      ["51-9083", "51-9083.00", "vision", "lens-position"],
      ["53-6051", "53-6051.01", "receiving-scan", "aircraft"],
    ] as const;
    for (const [parent, code, latest, earlier] of cases) {
      const notes = specialtyContext(code).notes ?? occupationContext(parent).notes;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, code)?.item, code).toEqual(readings[latest]);
    }
    expect(readings["receiving-scan"].source.url).toContain("/section-145.211");
  });

  it("pairs report searches and vehicle installation checks with the right roles", () => {
    const cases = [
      ["17-2161", "17-2161.00", "report-search", "nuclear"],
      ["19-4051", "19-4051.00", "report-search", "nuclear"],
      ["51-8011", "51-8011.00", "report-search", "nuclear"],
      ["49-2096", "49-2096.00", "sensor-view", "calibration"],
      ["49-3022", "49-3022.00", "calibration", "windshield-fit"],
    ] as const;
    for (const [parent, code, latest, earlier] of cases) {
      const notes = specialtyContext(code).notes ?? occupationContext(parent).notes;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, code)?.item, code).toEqual(readings[latest]);
    }
    expect(readings["report-search"].source.url).toContain("constellationenergy.com/");
    expect(readings["sensor-view"].source.url).toContain("nhtsa.gov/events/");
  });

  it("keeps fieldwork and project scheduling evidence with the matching water roles", () => {
    const cases = [
      ["19-4044", "19-4044.00", "flood-gauge", "ponds"],
      ["19-2041", "19-2041.02", "ponds", "stream-work"],
    ] as const;
    for (const [parent, code, latest, earlier] of cases) {
      const notes = specialtyContext(code).notes ?? occupationContext(parent).notes;
      expect(notes.readings, code).toEqual([readings[latest], readings[earlier]]);
      expect(occupationReading(parent, code)?.item, code).toEqual(readings[latest]);
    }
    expect(readings["stream-work"].source.url).toContain("/harroun-park-stream-restoration/");
    expect(readings["flood-gauge"].source.url).toContain("usgs.gov/media/images/");
  });

  it("keeps the inventory pilot tied to the earnings call across every shared guide", () => {
    const codes = Object.entries(questions)
      .filter(([, entry]) => entry.readings.some(id => id === "inventory"))
      .map(([code]) => code);
    expect(codes.sort()).toEqual(["11-3071", "13-1020", "13-1081", "15-2031", "17-2072.01", "41-4012", "43-3061", "43-4151", "43-5061", "43-5071"]);
    expect(readings.inventory.source.url).toContain("/2026/11/05/us-foods-usfd-q3-2026-earnings-call-transcript/");
    expect(readings.inventory.finding).toContain("An analyst asked about six more sites");
  });

  it("selects a distinct workplace question for every specialty, including combined BLS occupations", () => {
    const prompts = new Set<string>();
    const used = new Set<string>();
    for (const [id, code] of Object.entries(bridge)) {
      const detail = specialtyContext(id);
      const parent = occupationContext(code);
      const notes = detail.notes ?? parent.notes;
      expect(notes.question, id).toMatch(/\?$/);
      prompts.add(notes.question);
      expect([1, 2]).toContain(notes.readings.length);
      expect(new Set(notes.readings.map(r => r.url)).size, id).toBe(notes.readings.length);
      expect(detail.hasDirectory).toBe(directory.includes(id));
    }
    expect(prompts.size).toBe(specialties.length);
    for (const [key, row] of Object.entries(questions)) {
      expect(parents.has(key) || key in bridge, key).toBe(true);
      for (const id of row.readings) used.add(id);
    }
    expect(used).toEqual(new Set(Object.keys(readings)));
    expect(directory).toHaveLength(948);
    expect(specialtyContext("11-9199.00").hasDirectory).toBe(false);
    expect(specialtyContext("51-4121.00").hasDirectory).toBe(true);
    expect(directory.every(id => id in bridge)).toBe(true);
    expect(new Set(directory).size).toBe(directory.length);
  });

  it("keeps field reports with the right occupations and the most recent reading in the assessment", () => {
    const cases = [
      ["13-2053", "13-2053", "shingle-dates", "roof-images", "shingle-dates"],
      ["41-3021", "41-3021", "insurance", "agency-work", "agency-work"],
      ["47-4031", "47-4031", "layout", "fence-line", "layout"],
      ["49-3031", "49-3031", "fleets", "coolant-sensor", "coolant-sensor"],
      ["51-9071", "51-9071", "pearl", "pink-rough", "pearl"],
      ["51-9071", "51-9071.06", "pearl", "pink-rough", "pearl"],
      ["51-9123", "51-9123", "paint", "coating-samples", "coating-samples"],
      ["51-9192", "51-9192", "paint", "coating-samples", "coating-samples"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs the correct transit and inspection cases and retains the newest lookup by date", () => {
    const cases = [
      ["17-3027", "17-3027", "gauges", "bore-gauge", "gauges"],
      ["17-3029", "17-3029", "gauges", "inspection-stamps", "gauges"],
      ["53-4041", "53-4041", "metro", "cab-doors", "cab-doors"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps inspection and laundry reports paired and selects the latest for each role", () => {
    const cases = [
      ["17-2199", "17-2199.05", "measurement-lab", "harness-label", "measurement-lab"],
      ["29-1292", "29-1292", "dental-tools", "tangled-tools", "dental-tools"],
      ["31-9093", "31-9093", "dental-tools", "scope-damage", "dental-tools"],
      ["31-9099", "31-9099.02", "surgery", "scope-damage", "surgery"],
      ["51-2090", "51-2090", "plant", "harness-label", "plant"],
      ["51-6011", "51-6011", "laundry", "linen-sorting", "linen-sorting"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps equipment checks with the right specialists and the newest reading in the assessment", () => {
    const cases = [
      ["11-3051", "11-3051.02", "well", "turbine-alarm", "turbine-alarm"],
      ["11-3051", "11-3051.06", "pumps", "hydro-sensor", "pumps"],
      ["17-2199", "17-2199.09", "polymers", "wafer-scan", "wafer-scan"],
      ["17-3026", "17-3026.01", "polymers", "wafer-scan", "wafer-scan"],
      ["19-5011", "19-5011", "lone-worker", "site-contact", "lone-worker"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps older hospital accounts alongside newer reports and distinguishes a draft from a pilot", () => {
    const cases = [
      ["17-2112", "17-2112.01", "lone-worker", "surgical-team", "surgical-team"],
      ["29-1229", "29-1229.03", "surgery", "surgical-team", "surgical-team"],
      ["29-2010", "29-2011.00", "labs", "lab-call", "labs"],
      ["29-2010", "29-2012.00", "labs", "lab-call", "labs"],
      ["29-9093", "29-9093", "surgery", "surgical-team", "surgical-team"],
      ["31-1132", "31-1132", "rounds", "stretcher-routes", "stretcher-routes"],
      ["31-9099", "31-9099", "rounds", "supply-runs", "rounds"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs examples of checking records, readings and measurements with their occupations", () => {
    const cases = [
      ["13-1199", "13-1199.06", "payments", "sweater-order", "payments"],
      ["15-1299", "15-1299.07", "payments", "sweater-order", "payments"],
      ["19-2011", "19-2011", "sky", "archival-orbit", "archival-orbit"],
      ["29-1128", "29-1128", "glucose", "sensor-notes", "glucose"],
      ["29-1291", "29-1291", "visit", "lifestyle-conversation", "visit"],
      ["29-1299", "29-1299.01", "visit", "supplement-record", "visit"],
      ["29-2051", "29-2051", "glucose", "sensor-notes", "glucose"],
      ["29-9099", "29-9099", "visit", "discharge-review", "visit"],
      ["47-2042", "47-2042", "layout", "kitchen-pattern", "layout"],
      ["47-3012", "47-3012", "apprentice", "frame-check", "apprentice"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs field reporting and practitioner guidance with the relevant work and preserves the latest preview", () => {
    const cases = [
      ["29-1125", "29-1125", "rehab", "fishing-trip", "fishing-trip"],
      ["29-2091", "29-2091", "shoe-prototype", "brace-review", "shoe-prototype"],
      ["39-4012", "39-4012", "funeral", "form-correction", "funeral"],
      ["39-4021", "39-4021", "memorials", "service-walkthrough", "memorials"],
      ["53-2022", "53-2022", "airfield", "pavement-photos", "airfield"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps practice examples, industry tests and proposals separate from measured results", () => {
    const cases = [
      ["13-1199", "13-1199.05", "water", "sewer-capacity", "water"],
      ["25-9045", "25-9045", "teach", "fractions-chart", "teach"],
      ["39-7010", "39-7012.00", "travel", "step-free-route", "travel"],
      ["41-3041", "41-3041", "travel", "connection-paperwork", "travel"],
      ["47-4071", "47-4071", "sewer", "drain-camera", "drain-camera"],
      ["49-9063", "49-9063", "tuning", "piano-beats", "tuning"],
      ["51-2061", "51-2061", "watch", "wrist-rate", "watch"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs monitoring, risk assessment and field checks with their own sources", () => {
    const cases = [
      ["11-9199", "11-9199.11", "planning", "brownfield-records", "planning"],
      ["13-2020", "13-2023.00", "planning", "land-zone-sales", "planning"],
      ["15-1299", "15-1299.02", "planning", "land-zone-sales", "planning"],
      ["19-1029", "19-1029.01", "benchmarks", "heart-risk-check", "benchmarks"],
      ["19-1029", "19-1029.03", "benchmarks", "heart-risk-check", "benchmarks"],
      ["29-1229", "29-1229.05", "clinic-review", "heart-risk-check", "clinic-review"],
      ["29-2099", "29-2099", "clinic-review", "home-recording", "clinic-review"],
      ["29-2099", "29-2099.01", "clinic-review", "heart-trace", "clinic-review"],
      ["49-3053", "49-3053", "grass", "mower-boundary", "grass"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps workshop methods, kiln checks and dental lab advice with the correct trades", () => {
    const cases = [
      ["51-7031", "51-7031", "sanding", "inside-curves", "inside-curves"],
      ["51-9081", "51-9081", "tooth", "before-milling", "tooth"],
      ["51-9195", "51-9195.05", "kiln-check", "tile-detail", "kiln-check"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs field evidence with the right engineering, teaching, counseling and food roles", () => {
    const cases = [
      ["17-2061", "17-2061", "chips", "board-budget", "chips"],
      ["17-3012", "17-3012", "facilities", "loop-sheet", "facilities"],
      ["19-2041", "19-2041.01", "backup", "emergency-power", "emergency-power"],
      ["21-1019", "21-1019", "guidance", "shared-background", "guidance"],
      ["25-1054", "25-1054", "physics", "physics-credit", "physics"],
      ["25-9045", "25-9049.00", "literacy", "class-photo", "literacy"],
      ["35-2013", "35-2013", "recipes", "shared-pantry", "recipes"],
      ["45-2041", "45-2041", "cherries", "cherry-cracks", "cherries"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps crew reports and practical trade checks with the right occupations and specialties", () => {
    const cases = [
      ["33-9093", "33-9093", "crew-access", "crew-photo", "crew-access"],
      ["47-2082", "47-2082", "finishing", "moving-corner", "finishing"],
      ["47-2141", "47-2141", "finishing", "trim-spray", "finishing"],
      ["47-2161", "47-2161", "finishing", "plaster-light", "finishing"],
      ["47-2171", "47-2171", "rebar", "rebar-chairs", "rebar"],
      ["47-3014", "47-3014", "finishing", "trim-spray", "finishing"],
      ["47-3016", "47-3016", "roof-survey", "slate-ring", "roof-survey"],
      ["51-9195", "51-9195.04", "tempering", "glass-wave", "tempering"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps bird monitoring, coaching and teaching evidence with the right roles", () => {
    const cases = [
      ["19-1031", "19-1031.03", "forest", "bird-calls", "forest"],
      ["19-1032", "19-1032", "forest", "owl-visits", "forest"],
      ["19-4071", "19-4071", "forest", "bird-calls", "forest"],
      ["25-1193", "25-1193", "coaching", "training-load", "coaching"],
      ["25-2059", "25-2059.01", "coaching", "tape-net", "coaching"],
      ["27-2021", "27-2021", "coaching", "race-debrief", "coaching"],
      ["27-2022", "27-2022", "coaching", "planned-effort", "coaching"],
      ["45-4011", "45-4011", "forest", "camera-rounds", "forest"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("keeps software, fraud and data checks with the right guide and assessment", () => {
    const cases = [
      ["13-2099.04", "scam-interview", "payments"],
      ["15-1242", "database-rehearsal", "database-switch"],
      ["15-1243", "database-rehearsal", "outage"],
      ["15-1243.01", "snapshot-date", "measurement"],
      ["15-1252", "after-first-build", "software-testing"],
      ["15-1253", "checkout-keyboard", "software-testing"],
      ["15-1254", "checkout-keyboard", "software"],
      ["15-1255", "delivery-assumption", "customer"],
      ["15-1299.09", "after-first-build", "bank-projects"],
    ] as const;
    for (const [code, recent, prior] of cases) {
      const parent = code.split(".")[0];
      const notes = code === parent ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[recent], readings[prior]]);
      const selection = occupationReading(parent, code === parent ? undefined : code);
      expect(selection?.item, code).toEqual(readings[recent]);
      expect(selection?.question, code).toBe(notes.question);
      if (code === parent) {
        expect(occupationReading(parent, parent + ".00")?.item).toEqual(readings[recent]);
      }
    }
    expect(readings["after-first-build"].source.url).toContain("302947123");
    expect(readings["checkout-keyboard"].source.url).toContain("w3.org/WAI/");
    expect(specialtyContext("15-1255.01").notes?.readings).not.toContainEqual(readings["delivery-assumption"]);
    expect(occupationReading("15-1299", "15-1299.03")?.item).toEqual(readings.court);
  });

  it("keeps occupation readings, evidence limits and dates with their intended roles", () => {
    const cases = [
      ["13-2099", "13-2099.01", "actuary", "rating-groups", "actuary"],
      ["15-1241", "15-1241.01", "dispatch", "linked-dispatch", "dispatch"],
      ["15-1299", "15-1299.03", "court", "box-tracking", "court"],
      ["15-1299", "15-1299.06", "call-review", "audio-log", "call-review"],
      ["15-2041", "15-2041.01", "brain-scan", "shared-scans", "brain-scan"],
      ["17-2141", "17-2141.01", "hydrogen", "catalyst-wear", "hydrogen"],
      ["29-1217", "29-1217", "brain-scan", "second-reading", "brain-scan"],
      ["29-2010", "29-2011.01", "labs", "lab-interpretation", "labs"],
      ["29-2010", "29-2011.02", "tissue", "cytology-courses", "tissue"],
      ["31-9099", "31-9099.01", "noise", "listening-context", "noise"],
      ["39-2021", "39-2021", "animal-aftercare", "shelter-rounds", "animal-aftercare"],
      ["39-4011", "39-4011", "funeral", "viewing-request", "funeral"],
      ["39-5092", "39-5092", "manicure", "gel-repair", "manicure"],
      ["39-6011", "39-6011", "hotel-keys", "guest-belongings", "hotel-keys"],
      ["39-9099", "39-9099", "hotel-keys", "guest-confidence", "hotel-keys"],
      ["51-3091", "51-3091", "smokehouse", "roast-log", "smokehouse"],
      ["51-9193", "51-9193", "vegetables", "freezer-airflow", "vegetables"],
      ["53-3031", "53-3031", "deliveries", "restock-record", "restock-record"],
      ["53-7073", "53-7073", "well", "well-adjustments", "well-adjustments"],
    ] as const;
    for (const [parent, code, retained, added, latest] of cases) {
      const notes = parent === code ? occupationContext(parent).notes : specialtyContext(code).notes!;
      expect(notes.readings, code).toEqual([readings[retained], readings[added]]);
      const result = occupationReading(parent, parent === code ? undefined : code);
      expect(result?.item, code).toEqual(readings[latest]);
      expect(result?.question, code).toBe(notes.question);
    }
  });

  it("pairs each finding with its own source, credit, date precision and scope limit", () => {
    for (const code of Object.keys(questions)) {
      const notes = code.includes(".") ? specialtyContext(code).notes! : occupationContext(code).notes;
      for (const row of notes.readings) {
        expect(row.date).toMatch(/^20\d\d(?:-(?:0[1-9]|1[0-2])(?:-(?:0[1-9]|[12]\d|3[01]))?)?$/);
        for (const text of [row.outlet, row.kind, row.author, row.topic, row.finding, row.limit]) {
          expect(text.trim().length).toBeGreaterThan(0);
        }
        for (const url of [row.url, ...(row.source ? [row.source.url] : [])]) {
          const destination = new URL(url);
          expect(destination.protocol).toBe("https:");
          expect(destination.pathname, url).not.toBe("/");
          expect(url).not.toContain("utm_");
        }
      }
    }
  });

  it("keeps spray foam and attic guidance with building insulation installers", () => {
    const building = occupationContext("47-2131").notes;
    const scan = readings["foam-scan"];
    expect(building.readings).toEqual([scan, readings["attic-vents"]]);
    expect(occupationReading("47-2131")?.item).toEqual(scan);
    expect(occupationReading("47-2131", "47-2131.00")).toEqual({
      item: scan, question: building.question, inherited: true,
    });
    const mechanical = occupationContext("47-2132").notes;
    for (const item of building.readings) {
      expect(mechanical.readings).not.toContainEqual(item);
    }
  });

  it("keeps fieldwork, updates and original evidence distinct", () => {
    const survey = occupationContext("13-2041").notes.readings.find(r => r.outlet === "Fannie Mae");
    expect(survey?.source?.url).toMatch(/\.pdf#page=\d+$/);
    expect(survey?.source?.title).toContain("7 and 16");
    const readings = occupationContext("43-5053").notes.readings;
    expect(readings.map(r => r.updated)).toEqual([true, true]);
    expect(readings.some(r => r.finding.includes("fiscal 2025"))).toBe(true);
    expect(occupationContext("53-7031").notes.readings.some(r => r.asOf && r.date === "2024-10")).toBe(true);
    expect(occupationContext("51-4121").notes.readings.some(r => r.lead === "robotics")).toBe(true);
  });

  it("covers each BLS occupation once and keeps industry levels, shares and row locators together", () => {
    const pages = new Set<string>();
    const sectors = new Set<number>();
    const factors = new Set<number>();
    let covered = 0;
    for (const code of parents) {
      const entry = occupationContext(code);
      expect([1, 2, 3]).toContain(entry.sectors.length);
      let previous = Infinity;
      for (const row of entry.sectors) {
        expect(row.jobs).toBeGreaterThan(0);
        expect(row.jobs).toBeLessThanOrEqual(previous);
        previous = row.jobs;
        expect(row.share >= 0 && row.share <= 100).toBe(true);
        expect(row.projectedJobs).toBeGreaterThanOrEqual(0);
        expect(sectors.has(row.row)).toBe(false);
        sectors.add(row.row);
      }
      for (const factor of entry.factors) {
        expect(factor.text.length).toBeGreaterThan(0);
        for (const ref of factor.industries) {
          expect(factors.has(ref.row)).toBe(false);
          factors.add(ref.row);
        }
      }
      const outlook = entry.handbook;
      if (outlook) {
        covered++;
        pages.add(outlook.url);
        expect(outlook.paragraphs.length).toBeGreaterThan(0);
        expect(outlook.paragraphs.join(" ")).not.toMatch(/see table/i);
        expect(outlook.modified).toMatch(/^2026-/);
        expect(outlook.title).toBeTruthy();
      }
    }
    expect([parents.size, sectors.size, factors.size, covered, pages.size]).toEqual([831, 2383, 935, 606, 342]);
    expect(occupationContext("33-9092").handbook?.url).toContain("/recreational-protective-service-workers.htm#tab-6");
    expect(occupationContext("15-1242").handbook?.grouped).toBe(true);
    expect(occupationContext("15-1242").handbook).toEqual(occupationContext("15-1243").handbook);
    expect(occupationContext("15-1253").sectors[0]).toMatchObject({ jobs: 77300, share: 41.2, projectedJobs: 84300 });
    expect(occupationContext("15-1253").factors[0].industries[0].row).toBe(78);
    expect(occupationContext("53-3054").sectors.at(-1)).toMatchObject({ share: 0, jobs: 100 });
    expect(occupationContext("51-4071").sectors.at(-1)).toMatchObject({ projectedJobs: 0, jobs: 100 });
  });

  it("keeps all tied means, their dates and bounds without filling in missing skill ratings", () => {
    const rated = specialties.map(id => specialtyContext(id).skills).filter(s => s.length);
    expect(rated.length).toBe(910);
    expect(rated.flat().length).toBe(1355);
    for (const list of rated) {
      for (const skill of list) {
        expect([skill.mean, skill.date]).toEqual([list[0].mean, list[0].date]);
        expect(+skill.lower <= +skill.mean && +skill.mean <= +skill.upper).toBe(true);
      }
    }
    expect(specialtyContext("11-3031.00").skills.length).toBe(7);
    expect(specialtyContext("17-3028.00").skills).toEqual([]);
    expect(specialtyContext("51-3023.00").skills.length).toBeGreaterThan(0);
  });

  it("sends the right evidence with shared occupation figures and supports the military guide without civilian data", () => {
    const result = roleGuides(jobTrend(roleSlug("15-2051")))["15-2051"];
    const detail = result.definitions.find(d => d.code === "15-2051.01")!;
    expect(detail.notes?.question).not.toBe(result.notes.question);
    expect(detail.skills[0]).toMatchObject({ mean: "3.62", date: "08/2024" });
    expect(result.sectors[0].jobs).toBe(69200);
    expect(roleGuides(null)).toEqual({});
  });
});
