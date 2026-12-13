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
  MsaSidebarData,
  NationalSummary,
  StateSidebarData,
} from "./ExplorerSidebar";
import { CountyHeadline, CountyBreakdown, CountyNotes } from "./CountyGuide";
import type { CountyJob } from "./CountyJobs";
import { CompareFlows, JobFlowGuide, JobFlows, LocalGrowth } from "./JobFlows";
import { flowRate, flowPeriod, flowIntro, formatRate } from "./job-flow-data";
import { countyDetailUrl, type ContactGroups, type AlternativeModel } from "./countyRisk";
import SectorHeatmap from "./SectorHeatmap";
import ShareMenu, { ShareContext } from "./ShareMenu";
import { formatJobs, prettyCategory, SectorAggregate } from "./types";

import { createMapScale, type ScaleMode } from "./mapScale";
import MapLegend from "./MapLegend";
import PlaceComparison from "./PlaceComparison";
import LocalBoundaries from "./LocalBoundaries";
import styles from "./MapCanvas.module.css";
import { MAP_HEIGHT, MAP_WIDTH, countyValue, metroLabels, metrosInState, zoomTo } from "./mapFocus";
import { viewFor, metricFor, modelScore, legendLabels, isFlow, flowLabels, type Place, type ViewMode, type Metric } from "./regionalMetrics";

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
  /** Includes the SOC major-group score for unmatched employment where available. */
  weightedNetRisk100Full?: number;
  weightedPctHighRiskTime: number;
  topRiskOccupations: { slug: string; title: string; employment: number; netRisk100: number }[];
  occupationCount: number;
  /** Per-BLS-major-group sector breakdown for the heatmap. */
  sectors?: SectorBreakdownRow[];
  /** JobsData employment shares by classification. */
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
  /** Directly matched share of employment. */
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

export interface CountyRiskRow {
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

export interface CountyOccRow {
  fips: string;
  name: string;
  totalEmployment: number;
  employmentMoe: number;
  weightedNetRisk100: number;
  occupationGroups: { automationJobs: number; slug: string; employment: number; share: number; netRisk100: number }[];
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
  occupations: CountyJob[];
  usShare: number;
  alternative: AlternativeModel;
  contactGroups: ContactGroups;
  groupShares: Record<string, number>;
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
  usShare,
  alternative,
  groupShares,
  contactGroups,
  nationalSectors,
  nationalTotalJobs,
}: Props) {
  const pathname = usePathname();
  const signalPeriod = chatgptUse ? `Q${Math.ceil(Number(chatgptUse.quarter.slice(5, 7)) / 3)} ${chatgptUse.quarter.slice(0, 4)}` : undefined;
  const countyPeriod = `${countyRisk.year - 4}–${countyRisk.year}`;
  const searchParams = useSearchParams();
  const requestedId = searchParams.get("id");
  const view = viewFor(searchParams.get("view"), requestedId);
  const metric = metricFor(view, searchParams.get("metric"));
  const showFlows = isFlow(metric);
  const rawScale = searchParams.get("scale");
  const scaleMode: ScaleMode = (!showFlows && rawScale === "absolute") || rawScale === "stretched" ? rawScale : "quantile";
  const peerId = searchParams.get("peer");
  const [hoverId, setHoverId] = useState<string | null>(null);
  const [tooltip, setTooltip] = useState<{ x: number; y: number } | null>(null);
  const [showLabels, setShowLabels] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const [mapWidth, setMapWidth] = useState(0);
  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const resize = new ResizeObserver(([entry]) => setMapWidth(entry.contentRect.width));
    resize.observe(node);
    return () => resize.disconnect();
  }, []);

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

  // A stale or mismatched ID should still open the full map for this layer.
  const id = requestedId && (
    view === "country" ? stateByFips.has(requestedId)
      : view === "metro" ? msaPathByCbsa.has(requestedId) || msaSummaryByCbsa.has(requestedId)
      : countyRiskByFips.has(requestedId)
  ) ? requestedId : null;
  const selection = useMemo(() => ({ view, id }), [view, id]);

  const cbsaInfo = useMemo(() => {
    const m = new Map<string, CrosswalkFile["cbsas"][number]>();
    for (const c of crosswalk.cbsas) m.set(c.cbsa, c);
    return m;
  }, [crosswalk]);

  /* Lazy-loaded layers (county paths + per-MSA / per-county occ files). */
  // Warm the small geometry file while the nationwide map is visible. The
  // much larger occupation files still load only when their place is selected.
  const { data: countyPaths, error: countyError } = useLazyJson<CountyPathsFile>("/data/us-counties-svg-paths.json");

  const msaOccUrl = selection.view === "metro" && selection.id && msaSummaryByCbsa.has(selection.id) ? "/data/msa-occupation-employment.json" : null;
  const { data: msaOccFile, loading: msaOccLoading } = useLazyJson<MsaOccFile>(msaOccUrl);
  const msaOccByCbsa = useMemo(() => {
    const m = new Map<string, MsaOccRow>();
    if (msaOccFile) for (const r of msaOccFile.areas) m.set(r.cbsa, r);
    return m;
  }, [msaOccFile]);

  // Only fetch county job details for the selected state and, if needed,
  // a second state for a comparison. Never use a previous county's groups.
  const countyId = view === "county" ? id : null;
  const countyUrl = showFlows ? null : countyDetailUrl(countyId);
  const peerUrl = !showFlows && countyId && peerId && countyRiskByFips.has(peerId) ? countyDetailUrl(peerId) : null;
  const { data: countyFile, error: detailError } = useLazyJson<CountyOccFile>(countyUrl);
  const { data: peerFile, error: peerError } = useLazyJson<CountyOccFile>(peerUrl !== countyUrl ? peerUrl : null);
  const countyOccByFips = useMemo(() => {
    const m = new Map<string, CountyOccRow>();
    for (const file of [countyFile, peerFile]) {
      if (file) for (const r of file.counties) m.set(r.fips, r);
    }
    return m;
  }, [countyFile, peerFile]);

  const locationRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!countyId || !locationRef.current) return;
    // Tapping a member county in a metro list can leave the result above
    // the phone viewport. Keep the location and county estimate together.
    const top = locationRef.current.getBoundingClientRect().top;
    if (top < 55 || top > window.innerHeight * 0.4) {
      locationRef.current.scrollIntoView({
        block: "start",
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
      });
    }
  }, [countyId]);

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
          if (isFlow(metric)) return flowRate(id, metric);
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
      valueOf: (id) => isFlow(metric) ? flowRate(id, metric) : countyValue(countyRiskByFips.get(id), metric),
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

  // Keep the selected place (sidebar, comparisons and share URL) separate
  // from the finer geography drawn inside it.
  const state = view === "country" && id ? stateByFips.get(id) : undefined;
  const metro = view === "metro" && id ? msaPathByCbsa.get(id) : undefined;
  const from = searchParams.get("from");
  const originState = from && metro?.counties.some(fips => fips.startsWith(from))
    ? stateByFips.get(from) : undefined;
  const localMetros = useMemo(() => state
    ? metrosInState(state.fips, msaSummary.areas, msaPathByCbsa) : [],
  [state, msaSummary, msaPathByCbsa]);

  const camera = useMemo(() => {
    if (!id) return;
    const feature = state ? stateBoxes.get(id) : metro ??
      (view === "county" ? countyPaths?.counties.find(c => c.id === id) : undefined);
    if (feature) return zoomTo(feature.bbox, state ? 48 : metro ? 52 : 64);
  }, [id, state, stateBoxes, metro, view, countyPaths]);

  const boundaries = useMemo(() => {
    if (!countyPaths) return;
    if (state) {
      return {
        counties: countyPaths.counties.filter(c => c.id.startsWith(state.fips)),
        metros: localMetros.map(m => msaPathByCbsa.get(m.cbsa)!),
      };
    }
    if (metro && msaSummaryByCbsa.has(metro.id)) {
      const members = new Set(metro.counties);
      return { counties: countyPaths.counties.filter(c => members.has(c.id)), metros: [metro] };
    }
  }, [countyPaths, state, localMetros, metro, msaPathByCbsa, msaSummaryByCbsa]);

  const pins = useMemo(() => {
    if (showFlows || !state || !camera || !boundaries || !mapWidth) return [];
    return metroLabels(boundaries.metros, boundaries.counties,
      key => countyRiskByFips.get(key)?.totalEmployment ?? 0, camera, mapWidth);
  }, [state, camera, boundaries, mapWidth, countyRiskByFips, showFlows]);

  const localScale = useMemo(() => {
    if (!boundaries || (!isFlow(metric) && metric !== "atRiskShare" && metric !== "netRisk")) return;
    // Use the same national breaks as the nationwide county layer.
    return createMapScale(countyRisk.counties.map(c => isFlow(metric) ? flowRate(c.fips, metric) : countyValue(c, metric)), scaleMode);
  }, [boundaries, metric, scaleMode, countyRisk]);
  const countyShading = view === "county" || !!localScale;
  const countyLabel = showFlows ? legendLabels[metric]
    : metric === "atRiskShare" ? "Working residents in jobs at higher risk of automation" : "County five-factor score · out of 100";
  const legendLabel = countyShading ? countyLabel : legendLabels[metric];
  const censusTable = `https://data.census.gov/table/ACSDT5Y${countyRisk.year}.C24010`;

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
    const nextMetric = metricFor(nextView, patch.metric ?? metric);
    const nextScale = patch.scale ?? scaleMode;
    params.set("metric", nextMetric);
    params.set("scale", isFlow(nextMetric) && nextScale === "absolute" ? "quantile" : nextScale);
    if (nextId) params.set("id", nextId);
    else params.delete("id");
    // Preserve the way back through a cross-border metro, including on shared links.
    const via = state ?? (view === "county" && id ? stateByFips.get(id.slice(0, 2)) : originState);
    const destination = nextView === "metro" && nextId ? msaPathByCbsa.get(nextId) : undefined;
    if (via && destination && via.abbr !== msaSummaryByCbsa.get(destination.id)?.primState &&
      destination.counties.some(fips => fips.startsWith(via.fips))) {
      params.set("from", via.fips);
    } else params.delete("from");
    if (nextId && nextPeer && nextPeer !== nextId && nextView === view &&
      (isFlow(nextMetric) ? flowRate(nextId, nextMetric) != null && flowRate(nextPeer, nextMetric) != null : layer.valueOf(nextId) !== null)) {
      params.set("peer", nextPeer);
    } else params.delete("peer");
    setHoverId(null);
    setTooltip(null);
    if (nextId !== id || nextView !== view) window.history.pushState(null, "", next);
    else window.history.replaceState(null, "", next);
  }, [view, id, activePeer, scaleMode, metric, layer, state, stateByFips, originState, msaPathByCbsa, msaSummaryByCbsa]);

  const focusState = useCallback((key: string) => change({ view: "country", id: key }), [change]);
  const focusMsa = useCallback((key: string) => change({ view: "metro", id: key }), [change]);
  const focusCounty = useCallback((key: string) => change({ view: "county", id: key }), [change]);
  const reset = () => change({ view: "country", id: null, peer: null });

  const onMapSelect = useCallback((key: string) => change({ id: key }), [change]);

  // Avoid rebuilding thousands of county options on every pointer movement.
  const comparison = useMemo(() => {
    if (showFlows) return null;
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
  }, [view, id, activePeer, stateByFips, msaSummaryByCbsa, countyOccByFips, choices, change, showFlows]);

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
    if (originState) params.set("from", originState.fips);
    if (activePeer) params.set("peer", activePeer);
    const url = `${origin}${pathname}?${params}`;
    const label = id ? layer.nameOf(id) : isFlow(metric) ? flowLabels[metric] : "U.S. AI exposure map";
    const value = id ? layer.valueOf(id) : null;
    const shareLabel = view === "county" ? countyLabel : legendLabels[metric];
    const stat = value == null ? undefined
      : isFlow(metric) ? `${flowLabels[metric]} · ${formatRate(value, metric)} · ${flowPeriod(metric)} · All causes`
      : metric === "netRisk" ? `Five-factor score ${value}/100`
      : metric === "chatgptUse" ? `ChatGPT use index ${value}/100`
      : `${shareLabel} · ${value.toFixed(1)}%`;
    const fullText = activePeer ? `Compare ${label} and ${layer.nameOf(activePeer)} on JobsData`
      : [label, stat, "JobsData"].filter(Boolean).join(" · ");
    return { label, stat, fullText, url };
  }, [id, view, metric, scaleMode, activePeer, layer, countyLabel, pathname, originState]);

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
          activityCoverage: r.pctHighRiskTime == null ? nat?.activityCoverage : undefined,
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
        title: "How U.S. job groups compare",
        subtitle:
          "Groups with higher scores come first. Jobs with more workers count more.",
      };
    }

    if (selection.view === "country") {
      const s = stateByFips.get(selection.id);
      if (s?.sectors && s.sectors.length > 0) {
        return {
          sectors: toAggregates(s.sectors),
          totalJobs: s.matchedEmployment,
          title: `Job groups in ${s.title}`,
          subtitle: `${formatJobs(s.matchedEmployment)} rated jobs · Bureau of Labor Statistics, May 2025`,
        };
      }
    }

    if (selection.view === "metro") {
      const summ = msaSummaryByCbsa.get(selection.id);
      if (summ?.sectors && summ.sectors.length > 0) {
        return {
          sectors: toAggregates(summ.sectors),
          totalJobs: summ.matchedEmployment,
          title: `Job groups in ${summ.title}`,
          subtitle: `${formatJobs(summ.matchedEmployment)} local jobs · May 2025 BLS survey · U.S. task ratings`,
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
          title: `Job groups in ${c.name}`,
          subtitle: `${formatJobs(c.totalEmployment)} working residents · ${countyPeriod} Census survey · U.S. task ratings`,
        };
      }
    }

    // Fallback if we don't have region-specific data yet (e.g., lazy-load pending)
    return {
      sectors: nationalSectors,
      totalJobs: nationalTotalJobs,
      title: "How U.S. job groups compare",
      subtitle:
        "Showing U.S. totals while local data load.",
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
        occupationCount: occupations.filter(o => !o.limited).length,
      };
      return { kind: "default" as const, national };
    }
    if (selection.view === "country") {
      const s = stateByFips.get(selection.id);
      if (!s) return null;
      const metros = localMetros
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
              period: signalPeriod,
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
        members: xinfo?.counties.map(c => ({
          ...c, name: countyRiskByFips.get(c.fips)?.name ?? c.name,
        })) ?? (path?.counties.map((fips) => ({
          fips,
          name: countyRiskByFips.get(fips)?.name ?? fips,
          role: "—",
        })) ?? []),
      };
      return { kind: "msa" as const, data, loading: msaOccLoading && !detail };
    }
    const county = countyRiskByFips.get(selection.id);
    return county ? { kind: "county" as const, data: county, detail: countyOccByFips.get(selection.id) } : null;
  }, [
    selection,
    stateByFips,
    localMetros,
    msaSummaryByCbsa,
    msaPathByCbsa,
    cbsaInfo,
    msaOccByCbsa,
    msaOccLoading,
    countyRiskByFips,
    countyOccByFips,
    stateRisk,
    chatgptByAbbr,
    signalPeriod,
    occupations,
  ]);

  const county = sidebar?.kind === "county" ? sidebar : undefined;
  const heatmap = useMemo(() => (
    <SectorHeatmap sectors={scopedSectors.sectors} totalJobs={scopedSectors.totalJobs}
      scopeTitle={scopedSectors.title} scopeSubtitle={scopedSectors.subtitle} />
  ), [scopedSectors]);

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

  // Derive parents for bookmarked links as well as pointer navigation.
  const countyParent = view === "county" && id ? crosswalk.countyToCbsa[id] : undefined;
  const parentMetro = countyParent ? msaSummaryByCbsa.get(countyParent) : undefined;
  const parentState = view === "county" && id ? stateByFips.get(id.slice(0, 2))
    : metro ? originState ?? stateRisk.states.find(s => s.abbr === msaSummaryByCbsa.get(metro.id)?.primState)
      ?? stateByFips.get(metro.primState) : undefined;

  const detail = useMemo(() => {
    if (!boundaries || !id) return null;
    return <LocalBoundaries key={view + id}
      counties={boundaries.counties} metros={boundaries.metros}
      fill={key => localScale ? localScale.color(isFlow(metric) ? flowRate(key, metric) : countyValue(countyRiskByFips.get(key), metric)) : colorBy(id)}
      onCounty={focusCounty}
      onHover={(key, event) => onHover("county:" + key, event)} />;
  }, [boundaries, id, view, localScale, countyRiskByFips, metric, colorBy, focusCounty, onHover]);

  const tooltipData = useMemo(() => {
    if (!hoverId || !tooltip) return null;
    const local = hoverId.startsWith("county:") ? countyRiskByFips.get(hoverId.slice(7)) : undefined;
    const cbsa = local && crosswalk.countyToCbsa[local.fips];
    const area = cbsa && msaSummaryByCbsa.get(cbsa);
    const value = local ? (isFlow(metric) ? flowRate(local.fips, metric) : countyValue(local, metric)) : layer.valueOf(hoverId);
    const rank = stateByFips.get(hoverId)?.abbr;
    const description = local && !localScale ? "Select for county estimates"
      : value == null ? "No estimate available"
      : metric === "chatgptUse" ? `ChatGPT messages per resident · #${rank ? chatgptByAbbr.get(rank)?.rank : "—"}`
      : isFlow(metric) ? `${flowLabels[metric]} · ${formatRate(value, metric)} · ${flowPeriod(metric)}`
      : metric === "atRiskShare" ? `${value.toFixed(1)}% in higher-risk jobs`
      : metric === "pctHigh" ? `${value.toFixed(1)}% higher-risk tasks, weighted by importance`
      : `Score ${value.toFixed(view === "county" || local ? 1 : 0)}/100`;
    return {
      name: local?.name ?? layer.nameOf(hoverId),
      metro: area ? area.title : null,
      description, ...tooltip,
    };
  }, [hoverId, tooltip, layer, stateByFips, chatgptByAbbr, countyRiskByFips, crosswalk,
      msaSummaryByCbsa, metric, localScale, view]);

  const metricOptions: [Metric, string][] = [["atRiskShare", "Automation risk"], ["netRisk", "Five-factor score"]];
  if (view === "country") metricOptions.push(["pctHigh", "Higher-risk tasks"], ["chatgptUse", "ChatGPT use"]);

  if (view !== "metro") metricOptions.push(
    ["jobGain", "Job gain rate"], ["hiring", "Hiring"], ["newFirms", "New firms"], ["jobLoss", "Job loss rate"],
  );

  return (
    <section aria-label="Regional explorer">
      <div className="border border-card rounded-lg overflow-hidden bg-white">
        {/* Top bar: search */}
        <div className="px-4 sm:px-5 py-3 border-b border-card">
          <MapSearch state={parentState?.abbr ?? state?.abbr} results={searchResults} onSelect={onSearchSelect} />
        </div>

        <div className={county
          ? "grid lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]"
          : "grid lg:grid-cols-[minmax(0,1fr)_320px]"}>
          {/* Left: map + controls */}
          <div className="min-w-0 lg:border-r border-card">
            <div className="flex flex-wrap items-center gap-2 px-3 sm:px-5 py-3 border-b border-card">
              <div role="group" aria-label="Map view mode" className="inline-flex rounded-md overflow-hidden border border-card text-base">
                {(["country", "metro", "county"] as const).map(v => (
                  <button key={v} type="button" aria-pressed={v === view}
                    onClick={() => v !== view && change({ view: v, id: null })}
                    className={`px-3 py-2.5 ${v === view ? "bg-[var(--accent)] text-white" : "hover:bg-black/[0.04]"}`}>
                    {{country: "States", metro: "Metros", county: "Counties"}[v]}
                  </button>
                ))}
              </div>
              <ShareMenu context={shareContext} />
              <div className="flex flex-wrap gap-2 items-center min-w-0">
                <select className="border border-card rounded-md bg-white px-2 py-2 text-base max-w-full" aria-label="Metric"
                  value={metric} onChange={e => change({ metric: metricFor(view, e.target.value) })}>
                  {metricOptions.map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                </select>
                <select className="border border-card rounded-md bg-white px-2 py-2 text-base max-w-full" aria-label="Color scale"
                  value={scaleMode} onChange={e => change({scale: e.target.value as ScaleMode})}>
                  <option value="quantile">By rank</option>
                  <option value="stretched">Low to high</option>
                  {!showFlows && <option value="absolute">0 to 100</option>}
                </select>
              </div>
            </div>
            {view !== "metro" && (
              <div role="group" aria-label="Explore jobs" className="flex text-sm sm:text-base font-semibold border-b border-card">
                {["AI and tasks", "Jobs & new firms"].map((label, i) => (
                  <button type="button" key={label} aria-pressed={showFlows === !!i}
                    onClick={() => change({ metric: i ? (showFlows ? metric : "jobGain") : "atRiskShare" })}
                    className={`flex-1 px-2 py-3 border-b-2 ${showFlows === !!i ? "border-[#153f73] text-[#153f73] bg-sky-50" : "border-transparent text-slate-600 hover:bg-slate-50"}`}>
                    {label}
                  </button>
                ))}
              </div>
            )}
            {showFlows && <div role="group" aria-label="Local job measures" className="grid grid-cols-4 px-2 gap-1 py-2 border-b border-card text-sm">
              {([["jobGain", "Gains"], ["hiring", "Hires"], ["newFirms", "New firms"], ["jobLoss", "Losses"]] as const).map(([key, label]) =>
                <button type="button" key={key} aria-pressed={metric === key} onClick={() => change({ metric: key })}
                  className={`rounded-md min-h-11 leading-tight ${metric === key ? "bg-teal-800 text-white font-semibold" : "text-slate-700 hover:bg-slate-50"}`}>
                  {label}
                </button>)}
            </div>}
            <nav ref={locationRef} aria-label="Map location" className="scroll-mt-16 flex flex-wrap items-center gap-2 px-4 sm:px-5 pt-2 text-sm leading-snug">
              {id || view !== "country"
                ? <button type="button" className="font-semibold text-[var(--accent-text)] hover:underline" onClick={reset}>← Nationwide</button>
                : <strong>Nationwide</strong>}
              {parentState && <>
                <span aria-hidden="true">›</span>
                <button type="button" className="text-[var(--accent-text)] hover:underline" onClick={() => focusState(parentState.fips)}>{parentState.title}</button>
              </>}
              {parentMetro && !showFlows && <>
                <span aria-hidden="true">›</span>
                <button type="button" className="text-[var(--accent-text)] hover:underline" onClick={() => focusMsa(parentMetro.cbsa)}>{parentMetro.title}</button>
              </>}
              {id && <><span aria-hidden="true">›</span><strong aria-current="location">{layer.nameOf(id)}</strong></>}
              {view === "country" && !id && <span className="text-xs text-[var(--muted)]">{showFlows ? "Select a state to see county rates." : "Select a state to see its metros and counties."}</span>}
            </nav>
            {showFlows ? id ? <JobFlows fips={id} name={layer.nameOf(id)} metric={metric} /> : (
              <p className="px-4 sm:px-5 py-2 text-sm text-slate-700">
                <strong>{flowPeriod(metric)} · {flowLabels[metric]}</strong> · {flowIntro[metric]} All causes.
              </p>
            ) : county ? <CountyHeadline censusTable={censusTable} period={countyPeriod} contactGroups={contactGroups} data={county.data} detail={county.detail} metric={metric} usShare={usShare} comparison={alternative} /> : (
              <p className="px-4 sm:px-5 py-2 text-base leading-relaxed text-slate-700">
                {countyShading ? <>
                  We apply national job ratings to working residents by county.{" "}
                  <a className="underline text-accent-text" href={censusTable}>Census, {countyPeriod}</a>
                </> : metric === "chatgptUse" ? <>
                  States and D.C. ranked by ChatGPT messages per resident, including personal use.{" "}
                  <a className="underline text-accent-text" href="/data-sources#openai-individual-signals">OpenAI Signals · {signalPeriod}</a>
                </> : <>
                  {metric === "atRiskShare" ? "The share counts higher-risk jobs among workplace jobs we could rate directly."
                    : metric === "pctHigh" ? "We weight tasks by their importance to the job. This percentage doesn’t measure hours worked."
                    : "The score averages automation pressure across workplace jobs, using broader occupation groups when needed."}
                  {" "}<a className="underline text-accent-text" href="https://www.bls.gov/oes/tables.htm">BLS job counts · May 2025</a>
                </>}
                {boundaries && !localScale && " Colors represent the state as a whole."}
              </p>
            )}
            {countyError && (state || metro || view === "county") &&
              <p role="status" className="px-4 pb-2 text-xs">County boundaries could not load. Reload to try again.</p>}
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
                transform={camera?.transform}
                labels={labels}
                puertoRicoInset={view !== "country" && layer.features.length > 0}
                ariaLabel={boundaries && id ? `${layer.nameOf(id)} · counties and metro boundaries · ${legendLabel}`
                  : `US ${view === "country" ? "states" : view === "metro" ? "metros" : "counties"} · ${legendLabel}`}
              >
                {detail}
              </MapCanvas>
              {showLabels && pins.map(pin => (
                <button type="button" key={pin.id} className={styles.pin}
                  aria-label={`Explore ${pin.name} metro`}
                  onMouseEnter={() => onHover(null, null)}
                  style={{ left: pin.x, top: pin.y }} onClick={() => focusMsa(pin.id)}>
                  <span className="truncate">{pin.short}</span>
                </button>
              ))}

              {/* Tooltip */}
              {tooltipData && (
                <div
                  className="pointer-events-none absolute z-20 max-w-[195px] px-2.5 py-1.5 bg-white border border-strong rounded-md shadow-md text-2xs leading-tight"
                  style={{
                    left: Math.max(0, Math.min(tooltipData.x + 14, mapWidth - 198)),
                    top: Math.max(0, Math.min(tooltipData.y - 12, (containerRef.current?.clientHeight ?? 0) - 85)),
                  }}
                >
                  <div className="font-semibold text-[var(--foreground)]">{tooltipData.name}</div>
                  {tooltipData.metro && <div className="text-[var(--muted)]">{tooltipData.metro} metro</div>}
                  <div className="font-mono">{tooltipData.description}</div>
                </div>
              )}

            </div>
            {boundaries && <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-card px-4 sm:px-5 py-2 text-xs">
              <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 border-2 border-[#172f50] bg-[#bad7ee]" />Metro boundary</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-3 w-4 border border-white ring-1 ring-[#bad7ee] bg-[#bad7ee]" />County boundary</span>
              <span className="text-[var(--muted)]">{showLabels && pins.length ? "Select a metro label or a county." : "Select a county."}</span>
              {pins.length > 0 && <button type="button" onClick={() => setShowLabels(value => !value)}
                className="ml-auto py-1 font-semibold text-[var(--accent-text)] hover:underline">
                {showLabels ? "Hide metro labels" : "Show metro labels"}
              </button>}
            </div>}
            <MapLegend compact={!!county} scale={localScale ?? scale}
              label={localScale ? `All U.S. counties · ${legendLabel}` : legendLabel}
              unit={metric === "hiring" ? "" : showFlows || metric === "atRiskShare" || metric === "pctHigh" ? "%" : ""} />
            {!showFlows && id && view !== "metro" && <LocalGrowth fips={id} onSelect={value => {
              change({ metric: value });
              locationRef.current?.scrollIntoView({ block: "center" });
            }} />}
            {showFlows ? null : county ? <CountyNotes data={county.data} period={countyPeriod} />
              : comparison}
          </div>

          {/* Sidebar */}
          <div key={county?.data.fips ?? "overview"} className={`min-w-0 p-4 sm:p-5 border-t lg:border-t-0 border-card ${
            county ? "" : "lg:max-h-[1000px] lg:overflow-y-auto"
          }`}>
            {showFlows ? <>
              {id && <CompareFlows id={id} metric={metric} peer={activePeer} choices={choices} onChange={peer => change({ peer })} />}
              <JobFlowGuide />
            </> : <>
              {(!sidebar || sidebar.kind === "missing") && (
                <div role="status" className="text-sm leading-relaxed">
                  <h2 className="font-semibold text-lg">{sidebar?.name ?? "Unknown area"}</h2>
                  <p className="mt-2"><strong>No estimate available.</strong> No job counts for this area.</p>
                  {sidebar?.counties.map(c => <button key={c.fips} className="block mt-2 underline" onClick={() => focusCounty(c.fips)}>View {c.name}</button>)}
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
              {county && <CountyBreakdown state={stateByFips.get(county.data.stateFips)?.abbr} data={county.data} detail={county.detail}
                error={detailError} jobs={occupations} groupShares={groupShares} />}
            </>}
          </div>
        </div>

        {county && comparison}
        {county && peerUrl && peerUrl !== countyUrl && peerError &&
          <p role="status" className="px-4 py-2 text-base">The comparison could not load. Please try again.</p>}

        {/* Caveat strip */}
        <div className="border-t border-card px-4 sm:px-5 py-2.5 text-xs text-[var(--muted)] bg-[#FAFAFA]">
          {showFlows ? "The Census counts jobs by workplace." : "County risk uses where workers live. Job counts use where people work."}
          {" "}<a href="#employer-evidence" className="font-semibold text-accent-text underline">What employers report about AI</a>
          {" · "}<a href="#methodology" className="font-semibold text-accent-text underline">How scoring works</a>
          {" · "}<a href="/growth" className="font-semibold text-accent-text underline">U.S. jobs, hires and new firms</a>
          {" · "}<a href="/predictions/labor-market-watch#industry-ai" className="font-semibold text-accent-text underline">See hiring by industry</a>
        </div>
      </div>

      {/* Sector heatmap — reacts to the current selection */}
      {!showFlows && sidebar && sidebar.kind !== "missing" && (!county || county.detail) && (
        <div className={county ? "mt-6" : "mt-12"}>
          {county ? (
            <details>
              <summary className="cursor-pointer py-3 text-md font-semibold text-accent-text">
                See task scores by job group
              </summary>
              {heatmap}
            </details>
          ) : heatmap}
        </div>
      )}
    </section>
  );
}

export type { Props as RegionalExplorerProps };
export type ViewModeT = ViewMode;
