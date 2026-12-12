"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { usePathname, useSearchParams } from "next/navigation";
import MapCanvas, { GeoFeature } from "./MapCanvas";
import MapSearch, { SearchResult } from "./MapSearch";
import ExplorerSidebar, {
  CountySidebarData,
  MsaSidebarData,
  NationalSummary,
  StateSidebarData,
  TopOccupationsByCategory,
} from "./ExplorerSidebar";
import SectorHeatmap from "./SectorHeatmap";
import ShareMenu, { ShareContext } from "./ShareMenu";
import { formatJobs, prettyCategory, SectorAggregate } from "./types";

import { createMapScale, type ScaleMode } from "./mapScale";
import MapLegend from "./MapLegend";
import PlaceComparison from "./PlaceComparison";
import { metricFor, modelScore, legendLabels, type Place, type ViewMode, type Metric } from "./regionalMetrics";

/* ---------- Input data shapes ---------- */

interface SectorBreakdownRow {
  automationJobs: number;
  category: string;
  totalEmployment: number;
  share: number;
  weightedNetRisk100: number;
  pctHighRiskTime?: number;
  pctMediumRiskTime?: number;
  pctLowRiskTime?: number;
  occupationCount?: number;
}

export type ArchetypeKey = "automation-risk" | "reorganize" | "grow" | "less-change";
export type ArchetypeMix = Record<ArchetypeKey, number>;

interface StateRiskRow {
  fips: string;
  abbr: string;
  title: string;
  totalEmployment: number;
  matchedEmployment: number;
  /** Sum of employment scored either directly or via SOC major-group fallback. */
  fullEmployment?: number;
  coverage: number;
  /** Coverage after major-group fallback (~97-100%). */
  fullCoverage?: number;
  /** Matched-only employment-weighted risk (legacy). */
  weightedNetRisk100: number;
  weightedNetRisk: number;
  /** Honest headline: matched + SOC major-group fallback for unscored ~half of state employment. */
  weightedNetRisk100Full?: number;
  weightedPctHighRiskTime: number;
  topRiskOccupations: { slug: string; title: string; employment: number; netRisk100: number }[];
  occupationCount: number;
  /** Per-BLS-major-group sector breakdown for the heatmap. */
  sectors?: SectorBreakdownRow[];
  /** OpenAI Jobs Transition Framework employment-share by archetype. */
  archetypeMix?: ArchetypeMix;
  /** Pre-rendered narrative sentence. */
  narrative?: string;
}
interface StateRiskFile { states: StateRiskRow[] }

interface StatePath {
  id: string; name: string; d: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
}
interface StatePathsFile { states: StatePath[]; width: number; height: number }

interface MsaPath {
  id: string; name: string; type: string; primState: string;
  counties: string[]; d: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
}
interface MsaPathsFile { cbsas: MsaPath[]; width: number; height: number }

interface CountyPath {
  id: string; name: string; d: string;
  centroid: [number, number];
  bbox: [number, number, number, number];
}
interface CountyPathsFile { counties: CountyPath[]; width: number; height: number }

interface MsaSummaryRow {
  cbsa: string;
  title: string;
  primState: string;
  type: string;
  totalEmployment: number;
  matchedEmployment: number;
  fullEmployment?: number;
  /** Matched-only coverage (legacy ~50%). */
  coverage?: number;
  /** Coverage after SOC major-group fallback (~88-99%). */
  fullCoverage?: number;
  /** Matched-only employment-weighted risk. */
  weightedNetRisk100: number;
  /** Honest headline: matched + SOC major-group fallback risk. */
  weightedNetRisk100Full?: number;
  occupationCount: number;
  topRiskOccupations: { slug: string; title: string; employment: number; netRisk100: number }[];
  sectors?: SectorBreakdownRow[];
  archetypeMix?: ArchetypeMix;
  narrative?: string;
}
interface MsaSummaryFile { areas: MsaSummaryRow[] }

interface CountyRiskRow {
  fips: string;
  name: string;
  stateFips: string;
  totalEmployment: number;
  employmentMoe: number;
  weightedNetRisk100: number;
  topGroups: { slug: string; share: number; netRisk100: number }[];
  archetypeMix?: ArchetypeMix;
}
interface CountyRiskFile { year: number; counties: CountyRiskRow[] }

interface CrosswalkFile {
  countyToCbsa: Record<string, string>;
  cbsas: { cbsa: string; title: string; type: string; counties: { fips: string; name: string; role: string }[] }[];
}

interface OccupationLite { slug: string; title: string }

interface MsaOccRow {
  cbsa: string;
  title: string;
  primState: string;
  type: string;
  totalEmployment: number;
  topOccupations: {
    slug: string; soc?: string; title: string;
    employment: number; medianWage?: number | null;
    netRisk100: number; category: string; share: number;
  }[];
}
interface MsaOccFile { areas: MsaOccRow[] }

interface CountyOccRow {
  fips: string;
  name: string;
  stateFips: string;
  totalEmployment: number;
  employmentMoe: number;
  weightedNetRisk100: number;
  occupationGroups: { automationJobs: number; slug: string; employment: number; share: number; netRisk100: number }[];
  archetypeMix?: ArchetypeMix;
  narrative?: string;
  /** Parent CBSA code if the county is inside a metro. */
  parentCbsa?: string | null;
  /** Where the imputation came from: "metro" = parent MSA OEWS;
   *  "nonmetro-state" = state's BOS (Balance of State) OEWS. */
  imputedDetailedSource?: "metro" | "nonmetro-state" | null;
  /** Imputed detailed-SOC top occupations — derived from MSA OEWS for metro
   *  counties, or state non-metro BOS OEWS for non-metro counties. */
  imputedDetailedOccupations?: {
    slug: string;
    title: string;
    category?: string;
    soc?: string;
    msaShare?: number;
    estimatedEmployment: number;
    estimatedShare: number;
    netRisk100: number;
  }[] | null;
}
interface CountyOccFile { counties: CountyOccRow[] }

interface Props {
  stateRisk: StateRiskFile;
  statePaths: StatePathsFile;
  msaPaths: MsaPathsFile;
  msaSummary: MsaSummaryFile;
  countyRisk: CountyRiskFile;
  crosswalk: CrosswalkFile;
  /** Per-capita individual ChatGPT message ranks by state. */
  chatgptUse?: ChatgptUseFile;
  occupations: OccupationLite[];
  /** Top representative occupations per BLS major-group slug — used by the
   *  county sidebar's expandable drill-through. */
  topOccupationsByCategory: TopOccupationsByCategory;
  /** National sector breakdown, used as the default scope of the heatmap. */
  nationalSectors: SectorAggregate[];
  nationalTotalJobs: number;
}

interface ChatgptUseState {
  stateCode: string;
  stateName: string;
  rank: number;
  useIntensity: number;
  topTopics?: { topic: string; share: number }[];
}
interface ChatgptUseFile {
  source: string;
  quarter: string;
  stateCount: number;
  states: ChatgptUseState[];
}

/* ---------- Helpers ---------- */

const MAP_WIDTH = 975;
const MAP_HEIGHT = 610;
function computeTransform(
  bbox: [number, number, number, number],
  pad = 18,
): { transform: string; scale: number } {
  const [x0, y0, x1, y1] = bbox;
  const w = Math.max(1, x1 - x0);
  const h = Math.max(1, y1 - y0);
  // Account for padding in target frame
  const target = {
    w: MAP_WIDTH - pad * 2,
    h: MAP_HEIGHT - pad * 2,
  };
  // Cap scale so small features don't blow up too much (counties/MSAs).
  const scale = Math.min(target.w / w, target.h / h, 8);
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  const tx = MAP_WIDTH / 2 - cx * scale;
  const ty = MAP_HEIGHT / 2 - cy * scale;
  return {
    transform: `translate(${tx.toFixed(2)}px, ${ty.toFixed(2)}px) scale(${scale.toFixed(3)})`,
    scale,
  };
}

/* ---------- Lazy loader ---------- */

// Module-level cache so the JSON survives view-toggles inside a single tab.
const lazyCache: Map<string, Promise<unknown>> = new Map();

function useLazyJson<T>(url: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    let cancelled = false;
    setLoading(true);
    setError(null);
    let p = lazyCache.get(url) as Promise<T> | undefined;
    if (!p) {
      p = fetch(url).then((r) => {
        if (!r.ok) throw new Error(`fetch ${url} ${r.status}`);
        return r.json() as Promise<T>;
      });
      lazyCache.set(url, p);
    }
    p.then((j) => {
        if (cancelled) return;
        setData(j);
        setLoading(false);
      })
      .catch((e) => {
        if (cancelled) return;
        setError(String(e));
        setLoading(false);
        lazyCache.delete(url);
      });
    return () => {
      cancelled = true;
    };
  }, [url]);

  return { data, loading, error };
}

/* ---------- Component ---------- */

export default function RegionalExplorer({
  stateRisk,
  statePaths,
  msaPaths,
  msaSummary,
  countyRisk,
  crosswalk,
  chatgptUse,
  occupations,
  topOccupationsByCategory,
  nationalSectors,
  nationalTotalJobs,
}: Props) {
  const pathname = usePathname();
  const countyPeriod = `${countyRisk.year - 4}–${countyRisk.year}`;
  const searchParams = useSearchParams();
  const rawView = searchParams.get("view");
  const view: ViewMode = rawView === "country" || rawView === "metro" ? rawView : "county";
  const id = searchParams.get("id") || null;
  const selection = useMemo(() => ({ view, id }), [view, id]);
  const metric = metricFor(view, searchParams.get("metric"));
  const rawScale = searchParams.get("scale");
  const scaleMode: ScaleMode = rawScale === "absolute" || rawScale === "stretched" ? rawScale : "quantile";
  const peerId = searchParams.get("peer");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  /* Lookups */
  const stateByFips = useMemo(() => {
    const m = new Map<string, StateRiskRow>();
    for (const s of stateRisk.states) m.set(s.fips, s);
    return m;
  }, [stateRisk]);

  const stateBoxes = useMemo(() => {
    const m = new Map<string, StatePath>();
    for (const s of statePaths.states) m.set(s.id, s);
    return m;
  }, [statePaths]);

  // Index ChatGPT-use by state abbreviation, then resolve from FIPS via stateByFips.abbr.
  const chatgptByAbbr = useMemo(() => {
    const m = new Map<string, ChatgptUseState>();
    if (chatgptUse) {
      for (const s of chatgptUse.states) m.set(s.stateCode, s);
    }
    return m;
  }, [chatgptUse]);

  const msaSummaryByCbsa = useMemo(() => {
    const m = new Map<string, MsaSummaryRow>();
    for (const r of msaSummary.areas) m.set(r.cbsa, r);
    return m;
  }, [msaSummary]);

  const msaPathByCbsa = useMemo(() => {
    const m = new Map<string, MsaPath>();
    for (const r of msaPaths.cbsas) m.set(r.id, r);
    return m;
  }, [msaPaths]);

  const countyRiskByFips = useMemo(() => {
    const m = new Map<string, CountyRiskRow>();
    for (const c of countyRisk.counties) m.set(c.fips, c);
    return m;
  }, [countyRisk]);

  const cbsaInfo = useMemo(() => {
    const m = new Map<string, CrosswalkFile["cbsas"][number]>();
    for (const c of crosswalk.cbsas) m.set(c.cbsa, c);
    return m;
  }, [crosswalk]);

  /* Lazy-loaded layers (county paths + per-MSA / per-county occ files). */
  const countyPathsUrl = view === "county" ? "/data/us-counties-svg-paths.json" : null;
  const { data: countyPaths } = useLazyJson<CountyPathsFile>(countyPathsUrl);

  const msaOccUrl = selection.view === "metro" && selection.id && msaSummaryByCbsa.has(selection.id) ? "/data/msa-occupation-employment.json" : null;
  const { data: msaOccFile, loading: msaOccLoading } = useLazyJson<MsaOccFile>(msaOccUrl);
  const msaOccByCbsa = useMemo(() => {
    const m = new Map<string, MsaOccRow>();
    if (msaOccFile) for (const r of msaOccFile.areas) m.set(r.cbsa, r);
    return m;
  }, [msaOccFile]);

  const countyOccUrl = selection.view === "county" && selection.id ? "/data/county-occupation-employment.json" : null;
  const { data: countyOccFile, loading: countyOccLoading } = useLazyJson<CountyOccFile>(countyOccUrl);
  const countyOccByFips = useMemo(() => {
    const m = new Map<string, CountyOccRow>();
    if (countyOccFile) for (const r of countyOccFile.counties) m.set(r.fips, r);
    return m;
  }, [countyOccFile]);

  /* Active layer features + value lookup */
  const layer = useMemo<{
    features: GeoFeature[];
    background?: GeoFeature[];
    valueOf: (id: string) => number | null;
    nameOf: (id: string) => string;
  }>(() => {
    if (view === "country") {
      const features: GeoFeature[] = statePaths.states.map((s) => ({
        id: s.id,
        name: s.name,
        d: s.d,
        centroid: s.centroid,
        bbox: s.bbox,
      }));
      return {
        features,
        valueOf: (id) => {
          const s = stateByFips.get(id);
          if (!s) return null;
          if (metric === "chatgptUse") {
            const u = chatgptByAbbr.get(s.abbr);
            if (!u) return null;
            // Color index only: 100 = #1, 0 = lowest rank.
            return Math.round(u.useIntensity * 100);
          }
          if (metric === "atRiskShare") {
            return s.archetypeMix
              ? Math.round(s.archetypeMix["automation-risk"] * 1000) / 10
              : null;
          }
          if (metric === "pctHigh") return s.weightedPctHighRiskTime;
          // fall back to the matched-only score if the field isn't present.
          return modelScore(s);
        },
        nameOf: (id) => stateByFips.get(id)?.title ?? id,
      };
    }
    if (view === "metro") {
      // Micropolitan shapes without estimates get a separate, unscored fill.
      const features: GeoFeature[] = msaPaths.cbsas
        .map((c) => ({
          id: c.id,
          name: c.name,
          d: c.d,
          centroid: c.centroid,
          bbox: c.bbox,
        }));
      // Use state polygons as faded background so the country silhouette stays visible
      // behind the metro patches.
      const background: GeoFeature[] = statePaths.states.map((s) => ({
        id: `state-${s.id}`,
        name: s.name,
        d: s.d,
        centroid: s.centroid,
        bbox: s.bbox,
      }));
      return {
        features,
        background,
        valueOf: (id) => {
          const m = msaSummaryByCbsa.get(id);
          if (!m) return null;
          if (metric === "atRiskShare") {
            return m.archetypeMix
              ? Math.round(m.archetypeMix["automation-risk"] * 1000) / 10
              : null;
          }
          return modelScore(m);
        },
        nameOf: (id) => msaSummaryByCbsa.get(id)?.title ?? msaPathByCbsa.get(id)?.name ?? id,
      };
    }
    // county view
    const features: GeoFeature[] = countyPaths
      ? countyPaths.counties.map((c) => ({
          id: c.id,
          name: c.name,
          d: c.d,
          centroid: c.centroid,
          bbox: c.bbox,
        }))
      : [];
    const background: GeoFeature[] = statePaths.states.map((s) => ({
      id: `state-${s.id}`,
      name: s.name,
      d: s.d,
      centroid: s.centroid,
      bbox: s.bbox,
    }));
    return {
      features,
      background,
      valueOf: (id) => {
        const c = countyRiskByFips.get(id);
        if (!c) return null;
        if (metric === "atRiskShare") {
          return c.archetypeMix
            ? Math.round(c.archetypeMix["automation-risk"] * 1000) / 10
            : null;
        }
        return c.weightedNetRisk100;
      },
      nameOf: (id) => countyRiskByFips.get(id)?.name ?? id,
    };
  }, [
    view,
    statePaths,
    msaPaths,
    countyPaths,
    stateByFips,
    msaSummaryByCbsa,
    msaPathByCbsa,
    countyRiskByFips,
    chatgptByAbbr,
    metric,
  ]);

  const scale = useMemo(() => createMapScale(
    layer.features.map(f => layer.valueOf(f.id)), scaleMode,
  ), [layer, scaleMode]);
  const colorBy = useCallback((key: string) => scale.color(layer.valueOf(key)), [scale, layer]);
  const legendLabel = view === "county" && metric === "atRiskShare"
    ? "Modeled automation share of employed residents"
    : legendLabels[metric];
  const activePeer = peerId && id && peerId !== id && layer.valueOf(id) !== null && layer.valueOf(peerId) !== null
    ? peerId : null;

  const choices = useMemo(() => {
    const list = view === "country"
      ? stateRisk.states.map(s => ({ id: s.fips, name: s.title }))
      : view === "metro"
        ? msaSummary.areas.map(m => ({ id: m.cbsa, name: m.title }))
        : countyRisk.counties.map(c => ({ id: c.fips, name: c.name }));
    return list.sort((a,b) => a.name.localeCompare(b.name, "en-US"));
  }, [view, stateRisk, msaSummary, countyRisk]);

  /* Selected feature bbox -> transform */
  const transform = useMemo(() => {
    if (!selection.id) return undefined;
    if (selection.view === "country") return computeTransform(stateBoxes.get(selection.id)?.bbox ?? [0, 0, MAP_WIDTH, MAP_HEIGHT]).transform;
    if (selection.view === "metro") return computeTransform(msaPathByCbsa.get(selection.id)?.bbox ?? [0, 0, MAP_WIDTH, MAP_HEIGHT]).transform;
    if (selection.view === "county") {
      const f = countyPaths?.counties.find((c) => c.id === selection.id);
      if (!f) return undefined;
      return computeTransform(f.bbox).transform;
    }
    return undefined;
  }, [selection, stateBoxes, msaPathByCbsa, countyPaths]);

  // The address is the single source of truth, including restored links.
  // Next syncs useSearchParams with the native History API without requesting
  // a new copy of the entire map on every metric or peer change.
  const change = useCallback((patch: {
    view?: ViewMode; id?: string | null; peer?: string | null; metric?: Metric; scale?: ScaleMode;
  }) => {
    const next = new URL(window.location.href);
    const params = next.searchParams;
    const nextView = patch.view ?? view;
    const nextId = patch.id === undefined ? id : patch.id;
    const nextPeer = patch.peer === undefined ? activePeer : patch.peer;
    params.set("view", nextView);
    params.set("metric", metricFor(nextView, patch.metric ?? metric));
    params.set("scale", patch.scale ?? scaleMode);
    if (nextId) params.set("id", nextId);
    else params.delete("id");
    if (nextId && nextPeer && nextPeer !== nextId && nextView === view && layer.valueOf(nextId) !== null) {
      params.set("peer", nextPeer);
    } else params.delete("peer");
    setHoverId(null);
    setTooltip(null);
    window.history.replaceState(null, "", next);
  }, [view, id, activePeer, scaleMode, metric, layer]);

  const focusState = useCallback((key: string) => change({ view: "country", id: key }), [change]);
  const focusMsa = useCallback((key: string) => change({ view: "metro", id: key }), [change]);
  const focusCounty = useCallback((key: string) => change({ view: "county", id: key }), [change]);
  const reset = () => change({ id: null });

  const onMapSelect = useCallback((key: string) => change({ id: key }), [change]);

  // Avoid rebuilding thousands of county options on every pointer movement.
  const comparison = useMemo(() => {
    // Resolve only the two displayed breakdowns. County rows live in the lazy detail file.
    const comparisonPlace = (key: string | null): Place | undefined => {
      if (!key) return;
      if (view === "county") {
        const row = countyOccByFips.get(key);
        if (!row) return;
        return {
          id: key, name: row.name, total: row.totalEmployment, base: row.totalEmployment,
          score: row.weightedNetRisk100, employmentMoe: row.employmentMoe,
          groups: row.occupationGroups.map(g => ({ category: g.slug, automationJobs: g.automationJobs })),
        };
      }
      const row = view === "country" ? stateByFips.get(key) : msaSummaryByCbsa.get(key);
      if (!row?.sectors) return;
      return {
        id: key, name: row.title, total: row.totalEmployment, base: row.matchedEmployment,
        score: modelScore(row), groups: row.sectors,
      };
    };
    const place = comparisonPlace(id);
    const peer = comparisonPlace(activePeer);
    return place && <PlaceComparison view={view} place={place} peer={peer} choices={choices}
      onChange={value => change({ peer: value })} />;
  }, [view, id, activePeer, stateByFips, msaSummaryByCbsa, countyOccByFips, choices, change]);

  /* Search */
  const searchResults = useMemo(() => {
    return {
      states: stateRisk.states.map((s) => ({ id: s.fips, name: s.title, abbr: s.abbr })),
      msas: msaSummary.areas.map(m => ({ id: m.cbsa, name: m.title, primState: m.primState })),
      counties: countyRisk.counties.map((c) => ({ id: c.fips, name: c.name })),
      occupations: occupations.map((o) => ({ slug: o.slug, name: o.title })),
    };
  }, [stateRisk, msaSummary, countyRisk, occupations]);

  const onSearchSelect = useCallback(
    (r: SearchResult) => {
      if (r.kind === "state") focusState(r.id);
      else if (r.kind === "msa") focusMsa(r.id);
      else if (r.kind === "county") focusCounty(r.id);
      // occupation case: handled inline (Link). No-op here.
    },
    [focusState, focusMsa, focusCounty],
  );

  /* Hover -> tooltip following cursor */
  const onHover = useCallback(
    (id: string | null, evt: React.MouseEvent | null) => {
      setHoverId(id);
      if (!id || !evt || !containerRef.current) {
        setTooltip(null);
        return;
      }
      const rect = containerRef.current.getBoundingClientRect();
      setTooltip({ x: evt.clientX - rect.left, y: evt.clientY - rect.top });
    },
    [],
  );

  const shareContext = useMemo<ShareContext>(() => {
    const origin = typeof window === "undefined" ? "https://jobsdata.ai" : window.location.origin;
    const params = new URLSearchParams({ view, metric, scale: scaleMode });
    if (id) params.set("id", id);
    if (activePeer) params.set("peer", activePeer);
    const url = `${origin}${pathname}?${params}`;
    const label = id ? layer.nameOf(id) : "U.S. AI exposure map";
    const value = id ? layer.valueOf(id) : null;
    const stat = value == null ? undefined
      : metric === "netRisk" ? `Net risk index ${value}/100`
      : metric === "chatgptUse" ? `ChatGPT use index ${value}/100`
      : `${legendLabel} · ${value.toFixed(1)}%`;
    const fullText = activePeer ? `Compare ${label} and ${layer.nameOf(activePeer)} on JobsData`
      : [label, stat, "JobsData"].filter(Boolean).join(" · ");
    return { label, stat, fullText, url };
  }, [id, view, metric, scaleMode, activePeer, layer, legendLabel, pathname]);

  /* Sector breakdown for the heatmap below the map. Switches scope with the
     current selection — national / state / MSA / county. */
  const scopedSectors = useMemo((): {
    sectors: SectorAggregate[];
    totalJobs: number;
    title: string;
    subtitle: string;
  } => {
    // Helper: convert a per-region SectorBreakdownRow[] into the SectorAggregate
    // shape expected by SectorHeatmap. National-default totals/pcts that aren't
    // present on the row fall back to the national sector record by category.
    const toAggregates = (rows: SectorBreakdownRow[]): SectorAggregate[] => {
      const nationalByCat = new Map(nationalSectors.map((s) => [s.category, s]));
      return rows.map((r) => {
        const nat = nationalByCat.get(r.category);
        return {
          category: r.category,
          label: prettyCategory(r.category),
          totalJobs: r.totalEmployment,
          occupationCount: r.occupationCount ?? nat?.occupationCount ?? 0,
          weightedNetRisk: r.weightedNetRisk100 / 10,
          weightedNetRisk100: r.weightedNetRisk100,
          meanNetRisk: nat?.meanNetRisk ?? r.weightedNetRisk100 / 10,
          topRisk: nat?.topRisk ?? [],
          pctHighRiskTime: r.pctHighRiskTime ?? nat?.pctHighRiskTime ?? 0,
          pctMediumRiskTime: r.pctMediumRiskTime ?? nat?.pctMediumRiskTime ?? 0,
          pctLowRiskTime: r.pctLowRiskTime ?? nat?.pctLowRiskTime ?? 0,
        };
      });
    };

    // No selection -> national
    if (!selection.id) {
      return {
        sectors: nationalSectors,
        totalJobs: nationalTotalJobs,
        title: "Where the exposed employment sits",
        subtitle:
          "National view — each row is one BLS major occupational group, sorted by employment-weighted net risk.",
      };
    }

    if (selection.view === "country") {
      const s = stateByFips.get(selection.id);
      if (s?.sectors && s.sectors.length > 0) {
        return {
          sectors: toAggregates(s.sectors),
          totalJobs: s.matchedEmployment,
          title: `${s.title} — sector makeup`,
          subtitle: `${formatJobs(s.matchedEmployment)} directly matched jobs in the May 2025 BLS survey.`,
        };
      }
    }

    if (selection.view === "metro") {
      const summ = msaSummaryByCbsa.get(selection.id);
      if (summ?.sectors && summ.sectors.length > 0) {
        return {
          sectors: toAggregates(summ.sectors),
          totalJobs: summ.matchedEmployment,
          title: `${summ.title} — sector makeup`,
          subtitle: `${formatJobs(summ.matchedEmployment)} directly matched jobs in the May 2025 BLS survey. Task weights use national group averages.`,
        };
      }
    }

    if (selection.view === "county") {
      const c = countyOccByFips.get(selection.id);
      if (c && c.occupationGroups && c.occupationGroups.length > 0) {
        const rows: SectorBreakdownRow[] = c.occupationGroups.map((g) => ({
          category: g.slug,
          automationJobs: g.automationJobs,
          totalEmployment: g.employment,
          share: g.share,
          weightedNetRisk100: g.netRisk100,
        }));
        return {
          sectors: toAggregates(rows),
          totalJobs: c.totalEmployment,
          title: `${c.name} — sector makeup`,
          subtitle: `${formatJobs(c.totalEmployment)} employed residents in the ${countyPeriod} Census ACS. Each group uses national scores and task weights.`,
        };
      }
    }

    // Fallback if we don't have region-specific data yet (e.g., lazy-load pending)
    return {
      sectors: nationalSectors,
      totalJobs: nationalTotalJobs,
      title: "Where the exposed employment sits",
      subtitle:
        "Loading region-specific breakdown… showing national view as fallback.",
    };
  }, [selection, stateByFips, msaSummaryByCbsa, countyOccByFips, countyPeriod, nationalSectors, nationalTotalJobs]);

  /* Build sidebar payload */
  const sidebar = useMemo(() => {
    if (!selection.id) {
      const national: NationalSummary = {
        stateCount: stateRisk.states.length,
        totalEmployment: stateRisk.states.reduce((s, x) => s + (x.fullEmployment ?? x.matchedEmployment), 0),
        averageWeightedRisk:
          stateRisk.states.reduce(
            (s, x) => s + modelScore(x) * (x.fullEmployment ?? x.matchedEmployment),
            0,
          ) /
          Math.max(1, stateRisk.states.reduce((s, x) => s + (x.fullEmployment ?? x.matchedEmployment), 0)),
        occupationCount: occupations.length,
      };
      return { kind: "default" as const, national };
    }
    if (selection.view === "country") {
      const s = stateByFips.get(selection.id);
      if (!s) return null;
      // Top metros in state — filter msa-summary by primState abbr (msa-summary primState is abbr, e.g. "TX")
      const metros = msaSummary.areas
        .filter((m) => m.primState === s.abbr)
        .sort((a, b) => b.totalEmployment - a.totalEmployment)
        .slice(0, 5)
        .map((m) => ({
          cbsa: m.cbsa,
          title: m.title,
          totalEmployment: m.totalEmployment,
          weightedNetRisk100: modelScore(m),
        }));
      const cgpt = chatgptByAbbr.get(s.abbr);
      const data: StateSidebarData = {
        fips: s.fips,
        abbr: s.abbr,
        title: s.title,
        totalEmployment: s.totalEmployment,
        weightedNetRisk100: modelScore(s),
        weightedPctHighRiskTime: s.weightedPctHighRiskTime,
        matchedEmployment: s.matchedEmployment,
        fullEmployment: s.fullEmployment ?? s.matchedEmployment,
        narrative: s.narrative,
        archetypeMix: s.archetypeMix,
        topRiskOccupations: s.topRiskOccupations,
        topMetrosInState: metros,
        chatgptUse: cgpt
          ? {
              rank: cgpt.rank,
              period: chatgptUse ? `Q${Math.ceil(Number(chatgptUse.quarter.slice(5, 7)) / 3)} ${chatgptUse.quarter.slice(0, 4)}` : undefined,
              intensity: cgpt.useIntensity,
              topTopics: cgpt.topTopics,
            }
          : undefined,
      };
      return { kind: "state" as const, data };
    }
    if (selection.view === "metro") {
      const summ = msaSummaryByCbsa.get(selection.id);
      const path = msaPathByCbsa.get(selection.id);
      const xinfo = cbsaInfo.get(selection.id);
      if (!summ) return { kind: "missing" as const, name: path?.name ?? "This area", counties: xinfo?.counties ?? [] };
      const detail = msaOccByCbsa.get(selection.id);
      const data: MsaSidebarData = {
        cbsa: selection.id,
        title: summ.title,
        primState: summ.primState,
        type: summ.type,
        mapped: Boolean(path),
        totalEmployment: summ.totalEmployment,
        matchedEmployment: summ.matchedEmployment,
        fullEmployment: summ.fullEmployment ?? summ.matchedEmployment,
        weightedNetRisk100: modelScore(summ),
        occupationCount: summ.occupationCount,
        narrative: summ.narrative,
        archetypeMix: summ.archetypeMix,
        topOccupations: detail?.topOccupations,
        members: xinfo?.counties ?? (path?.counties.map((fips) => ({
          fips,
          name: countyRiskByFips.get(fips)?.name ?? fips,
          role: "—",
        })) ?? []),
      };
      return { kind: "msa" as const, data, loading: msaOccLoading && !detail };
    }
    // county
    const c = countyRiskByFips.get(selection.id);
    if (!c) return null;
    const detail = countyOccByFips.get(selection.id);
    const parentMetro = detail?.parentCbsa
      ? msaSummaryByCbsa.get(detail.parentCbsa)?.title ?? null
      : null;
    const data: CountySidebarData = {
      fips: c.fips,
      name: c.name,
      stateFips: c.stateFips,
      employmentMoe: c.employmentMoe,
      period: countyPeriod,
      totalEmployment: c.totalEmployment,
      weightedNetRisk100: c.weightedNetRisk100,
      narrative: detail?.narrative,
      archetypeMix: detail?.archetypeMix ?? c.archetypeMix,
      occupationGroups: detail?.occupationGroups,
      topGroupsFallback: c.topGroups,
      parentMetroName: parentMetro,
      imputedDetailedSource: detail?.imputedDetailedSource ?? null,
      imputedDetailedOccupations: detail?.imputedDetailedOccupations,
    };
    return { kind: "county" as const, data, loading: countyOccLoading && !detail };
  }, [
    selection,
    stateByFips,
    msaSummary,
    msaSummaryByCbsa,
    msaPathByCbsa,
    cbsaInfo,
    countyPeriod,
    msaOccByCbsa,
    msaOccLoading,
    countyRiskByFips,
    countyOccByFips,
    countyOccLoading,
    stateRisk,
    chatgptByAbbr,
    chatgptUse,
    occupations,
  ]);

  /* Labels: only show state abbreviations in country view (else map gets crowded) */
  const labels = useCallback(
    (f: GeoFeature) => {
      if (view !== "country") return null;
      const w = f.bbox[2] - f.bbox[0];
      const h = f.bbox[3] - f.bbox[1];
      if (w < 40 || h < 25) return null;
      const s = stateByFips.get(f.id);
      if (!s) return null;
      return (
        <text
          key={`label-${f.id}`}
          x={f.centroid[0]}
          y={f.centroid[1]}
          textAnchor="middle"
          dominantBaseline="middle"
          style={{
            fontSize: 10,
            fontFamily: "'DM Mono', monospace",
            fill: ["#153F73", "#316FA6"].includes(colorBy(f.id)) ? "#fff" : "#122338",
            pointerEvents: "none",
            userSelect: "none",
          }}
        >
          {s.abbr}
        </text>
      );
    },
    [view, stateByFips, colorBy],
  );

  /* Breadcrumb */
  const breadcrumb = useMemo(() => {
    const parts: string[] = ["US"];
    if (selection.view === "country" && selection.id) {
      parts.push(stateByFips.get(selection.id)?.title ?? selection.id);
    } else if (selection.view === "metro" && selection.id) {
      const summ = msaSummaryByCbsa.get(selection.id);
      const path = msaPathByCbsa.get(selection.id);
      const primState = summ?.primState ?? path?.primState ?? null;
      if (primState) {
        const st = stateRisk.states.find((s) => s.abbr === primState);
        if (st) parts.push(st.title);
      }
      parts.push(summ?.title ?? path?.name ?? selection.id);
    } else if (selection.view === "county" && selection.id) {
      const c = countyRiskByFips.get(selection.id);
      if (c) {
        const st = stateRisk.states.find((s) => s.fips === c.stateFips);
        if (st) parts.push(st.title);
        parts.push(c.name);
      }
    }
    return parts;
  }, [selection, stateByFips, msaSummaryByCbsa, msaPathByCbsa, countyRiskByFips, stateRisk]);

  /* Hover tooltip data */
  const tooltipData = useMemo(() => {
    if (!hoverId || !tooltip) return null;
    const v = layer.valueOf(hoverId);
    return {
      name: layer.nameOf(hoverId),
      value: v,
      chatgptRank: stateByFips.get(hoverId) ? chatgptByAbbr.get(stateByFips.get(hoverId)!.abbr)?.rank : undefined,
      x: tooltip.x,
      y: tooltip.y,
    };
  }, [hoverId, tooltip, layer, stateByFips, chatgptByAbbr]);

  const metricOptions: [Metric, string][] = [["atRiskShare", "Automation share"], ["netRisk", "Net risk"]];
  if (view === "country") metricOptions.push(["pctHigh", "Task weight"], ["chatgptUse", "ChatGPT use"]);

  return (
    <section aria-label="Regional explorer">
      <div className="border border-card rounded-lg overflow-hidden bg-white">
        {/* Top bar: search */}
        <div className="px-4 sm:px-5 py-3 border-b border-card">
          <MapSearch results={searchResults} onSelect={onSearchSelect} />
        </div>

        <div className="grid lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* Left: map + controls */}
          <div className="min-w-0 lg:border-r border-card">
            <div className="flex flex-wrap items-center gap-2 px-3 sm:px-5 py-3 border-b border-card">
              <div role="group" aria-label="Map view mode" className="inline-flex rounded-md overflow-hidden border border-card text-xs">
                {(["country", "metro", "county"] as const).map(v => (
                  <button key={v} type="button" aria-pressed={v === view}
                    onClick={() => v !== view && change({ view: v, id: null })}
                    className={`px-3 py-2 ${v === view ? "bg-[var(--accent)] text-white" : "hover:bg-black/[0.04]"}`}>
                    {{country: "States", metro: "Metros", county: "Counties"}[v]}
                  </button>
                ))}
              </div>
              <ShareMenu context={shareContext} />
              <div className="flex flex-wrap gap-2 items-center min-w-0">
                <select className="border border-card rounded-md bg-white px-2 py-2 text-xs" aria-label="Metric"
                  value={metric} onChange={e => change({ metric: metricFor(view, e.target.value) })}>
                  {metricOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <select className="border border-card rounded-md bg-white px-2 py-2 text-xs" aria-label="Color scale"
                  value={scaleMode} onChange={e => change({scale: e.target.value as ScaleMode})}>
                  <option value="quantile">By rank</option>
                  <option value="stretched">Stretched</option>
                  <option value="absolute">Absolute</option>
                </select>
              </div>
              {id && <button type="button" onClick={reset} className="ml-auto text-xs underline text-[var(--muted)]">Reset view</button>}
            </div>
            <p className="px-4 sm:px-5 py-2 text-xs leading-relaxed text-[var(--muted)]">
              {metric === "chatgptUse" ? "OpenAI Signals · Individual ChatGPT messages per person, ranked across states and DC."
                : view === "county" ? `Census ACS ${countyPeriod} · Employed residents by broad occupation group.`
                : "BLS OEWS, May 2025 · Jobs by workplace. Automation shares use directly classified jobs."}
            </p>
            {/* Map */}
            <div
              ref={containerRef}
              className="relative bg-[#FAFAFA] overflow-hidden"
              onClick={(e) => {
                // Background click resets only when the SVG is clicked directly.
                const tgt = e.target as SVGElement | HTMLElement;
                if (tgt.tagName.toLowerCase() === "svg" || tgt.tagName.toLowerCase() === "g") {
                  reset();
                }
              }}
            >
              <MapCanvas
                width={MAP_WIDTH}
                height={MAP_HEIGHT}
                features={layer.features}
                backgroundFeatures={layer.background}
                colorBy={colorBy}
                selectedId={selection.id}
                hoverId={hoverId}
                onSelect={onMapSelect}
                onHover={onHover}
                transform={transform}
                labels={labels}
                puertoRicoInset={view !== "country" && layer.features.length > 0}
                ariaLabel={`US ${view === "country" ? "states" : view === "metro" ? "metros" : "counties"} · ${legendLabel}`}
              />

              {/* Tooltip */}
              {tooltipData && (
                <div
                  className="pointer-events-none absolute z-20 px-2.5 py-1.5 bg-white border border-strong rounded-md shadow-md text-2xs leading-tight"
                  style={{
                    left: Math.min(tooltipData.x + 14, (containerRef.current?.clientWidth ?? 0) - 180),
                    top: Math.max(0, tooltipData.y - 12),
                  }}
                >
                  <div className="font-semibold text-[var(--foreground)]">{tooltipData.name}</div>
                  <div className="text-[var(--muted)] font-mono">
                    {tooltipData.value != null ? (
                      <>
                        {metric === "chatgptUse" && view === "country"
                          ? `ChatGPT messages per capita: #${tooltipData.chatgptRank ?? "—"}`
                          : metric === "atRiskShare"
                          ? `${tooltipData.value.toFixed(1)}% automation share`
                          : metric === "pctHigh" && view === "country"
                          ? `${tooltipData.value.toFixed(1)}% high-risk task weight`
                          : `Risk ${tooltipData.value.toFixed(view === "county" ? 1 : 0)}/100`}

                      </>
                    ) : (
                      "no data"
                    )}
                  </div>
                </div>
              )}

            </div>
            <MapLegend scale={scale} label={legendLabel} unit={metric === "atRiskShare" || metric === "pctHigh" ? "%" : ""} />

            {/* Breadcrumb */}
            <div className="px-4 sm:px-5 py-2.5 border-t border-card flex flex-wrap items-center text-2xs text-[var(--muted)]">
              {breadcrumb.map((b, i) => (
                <span key={i} className="inline-flex items-center">
                  {i > 0 && <span className="mx-1.5 opacity-50">›</span>}
                  <span className={i === breadcrumb.length - 1 ? "text-[var(--foreground)] font-medium" : ""}>
                    {b}
                  </span>
                </span>
              ))}
              {view === "county" && !countyPaths && (
                <span className="ml-auto text-[var(--muted)] opacity-70">Loading county geometry…</span>
              )}
            </div>
            {comparison}
          </div>

          {/* Sidebar */}
          <div className="min-w-0 p-4 sm:p-5 lg:max-h-[1000px] lg:overflow-y-auto border-t lg:border-t-0 border-card">
            {(!sidebar || sidebar.kind === "missing") && (
              <div role="status" className="text-sm leading-relaxed">
                <h2 className="font-semibold text-lg">{sidebar?.name ?? "Unknown area"}</h2>
                <p className="mt-2"><strong>No estimate available.</strong> This area has no matching employment summary.</p>
                {sidebar?.counties.map(c => <button key={c.fips} className="block mt-2 underline" onClick={() => focusCounty(c.fips)}>View {c.name} in county estimates</button>)}
              </div>
            )}
            {sidebar && sidebar.kind === "default" && (
              <ExplorerSidebar kind="default" national={sidebar.national} />
            )}
            {sidebar && sidebar.kind === "state" && (
              <ExplorerSidebar
                kind="state"
                data={sidebar.data}
                onFocusMsa={focusMsa}
              />
            )}
            {sidebar && sidebar.kind === "msa" && (
              <ExplorerSidebar
                kind="msa"
                data={sidebar.data}
                onFocusCounty={focusCounty}
                loading={sidebar.loading}
              />
            )}
            {sidebar && sidebar.kind === "county" && (
              <ExplorerSidebar
                kind="county"
                data={sidebar.data}
                loading={sidebar.loading}
                topOccupationsByCategory={topOccupationsByCategory}
              />
            )}
          </div>
        </div>

        {/* Caveat strip */}
        <div className="border-t border-card px-4 sm:px-5 py-2.5 text-xs text-[var(--muted)] bg-[#FAFAFA]">
          The model uses a national score for each occupation. Compare places within one geographic layer.
          {" "}<a href="#methodology" className="font-semibold text-accent-text underline">How scoring works</a>
          {" · "}<a href="/predictions/labor-market-watch#industry-ai" className="font-semibold text-accent-text underline">Explore observed industry hiring</a>
        </div>
      </div>

      {/* Sector heatmap — reacts to the current selection */}
      {sidebar && sidebar.kind !== "missing" && <div className="mt-12">
        <SectorHeatmap
          sectors={scopedSectors.sectors}
          totalJobs={scopedSectors.totalJobs}
          scopeTitle={scopedSectors.title}
          scopeSubtitle={scopedSectors.subtitle}
        />
      </div>}
    </section>
  );
}

export type { Props as RegionalExplorerProps };
export type ViewModeT = ViewMode;
