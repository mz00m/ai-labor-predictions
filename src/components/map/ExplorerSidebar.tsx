"use client";

import { occupationOutcomes as ARCHETYPE_LABEL } from "@/lib/occupation-activity";
import { Fragment } from "react";
import Link from "next/link";
import {
  formatJobs,
  riskColor100,
} from "./types";

/** Render a markdown-lite string (only **bold** is honored). */
function renderBoldMarkdown(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((p, i) =>
    p.startsWith("**") && p.endsWith("**") ? (
      <strong key={i} className="font-semibold text-[var(--foreground)]">
        {p.slice(2, -2)}
      </strong>
    ) : (
      <Fragment key={i}>{p}</Fragment>
    ),
  );
}

const ARCHETYPE_COLOR: Record<string, string> = {
  "automation-risk": "#DC2626",
  "reorganize": "#F59E0B",
  "grow": "#16A34A",
  "less-change": "#94A3B8",
};

function NarrativeBanner({
  narrative,
  archetypeMix,
}: {
  narrative?: string;
  archetypeMix?: Record<string, number>;
}) {
  if (!narrative && !archetypeMix) return null;
  return (
    <div className="mt-3 mb-2 rounded-md bg-[var(--accent-light)]/40 border border-[var(--accent)]/15 px-3 py-2.5">
      {narrative && (
        <p className="text-2xs leading-relaxed text-[var(--foreground)]">
          {renderBoldMarkdown(narrative)}
        </p>
      )}
      {archetypeMix && (
        <div className="mt-2.5">
          <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
            Share of jobs we could match to a rated occupation
          </div>
          <div className="flex h-2 w-full rounded-sm overflow-hidden bg-black/[0.04]">
            {(["automation-risk", "reorganize", "grow", "less-change"] as const).map((k) => (
              <div
                key={k}
                style={{ width: `${(archetypeMix[k] ?? 0) * 100}%`, background: ARCHETYPE_COLOR[k] }}
                title={`${ARCHETYPE_LABEL[k]}: ${((archetypeMix[k] ?? 0) * 100).toFixed(1)}%`}
              />
            ))}
          </div>
          <div className="flex gap-2 mt-1 text-xs text-[var(--muted)] flex-wrap">
            {(["automation-risk", "reorganize", "grow", "less-change"] as const).map((k) => (
              <span key={k} className="inline-flex items-center gap-1">
                <span
                  className="inline-block w-1.5 h-1.5 rounded-sm"
                  style={{ background: ARCHETYPE_COLOR[k] }}
                  aria-hidden="true"
                />
                {ARCHETYPE_LABEL[k]}{" "}
                <span className="font-mono">{((archetypeMix[k] ?? 0) * 100).toFixed(1)}%</span>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// Lightweight row types — shaped to whatever the explorer hands down.

export interface StateSidebarData {
  fips: string;
  abbr: string;
  title: string;
  totalEmployment: number;
  weightedNetRisk100: number;
  weightedPctHighRiskTime: number;
  matchedEmployment: number;
  fullEmployment: number;
  /** Pre-rendered region narrative (markdown-lite — supports **bold**). */
  narrative?: string;
  /** Share of employment in each OpenAI archetype (0..1). */
  archetypeMix?: Record<"automation-risk" | "reorganize" | "grow" | "less-change", number>;
  topRiskOccupations: {
    slug: string;
    title: string;
    employment: number;
    netRisk100: number;
  }[];
  topMetrosInState: {
    cbsa: string;
    title: string;
    totalEmployment: number;
    weightedNetRisk100: number;
  }[];
  /** Individual ChatGPT messages per resident, ranked by state. */
  chatgptUse?: {
    rank: number;
    period?: string;
    intensity: number; // 0..1, 1 = top-rank
    topTopics?: { topic: string; share: number }[];
  };
}

export interface MsaSidebarData {
  mapped: boolean;
  matchedEmployment: number;
  fullEmployment: number;
  cbsa: string;
  title: string;
  primState: string;
  type?: string;
  totalEmployment: number;
  weightedNetRisk100: number;
  occupationCount: number;
  narrative?: string;
  archetypeMix?: Record<"automation-risk" | "reorganize" | "grow" | "less-change", number>;
  /** Optional detailed list loaded from msa-occupation-employment.json. */
  topOccupations?: {
    slug: string;
    soc?: string;
    title: string;
    employment: number;
    medianWage?: number | null;
    netRisk100: number;
    category: string;
    share: number;
  }[];
  members: { fips: string; name: string; role: string }[];
}

export type NationalSummary = {
  stateCount: number;
  totalEmployment: number;
  averageWeightedRisk: number;
  occupationCount: number;
};

interface CommonProps {
  loading?: boolean;
}

interface DefaultProps extends CommonProps {
  kind: "default";
  national: NationalSummary;
}

interface StateProps extends CommonProps {
  kind: "state";
  data: StateSidebarData;
  onFocusMsa: (cbsa: string) => void;
}

interface MsaProps extends CommonProps {
  kind: "msa";
  data: MsaSidebarData;
  onFocusCounty: (fips: string) => void;
}

export type ExplorerSidebarProps =
  | DefaultProps
  | StateProps
  | MsaProps;

export default function ExplorerSidebar(props: ExplorerSidebarProps) {
  if (props.kind === "default") return <DefaultPane national={props.national} />;
  if (props.kind === "state")
    return <StatePane data={props.data} onFocusMsa={props.onFocusMsa} loading={props.loading} />;
  return <MsaPane data={props.data} onFocusCounty={props.onFocusCounty} loading={props.loading} />;
}

/* ---------- Default ---------- */

function DefaultPane({ national }: { national: NationalSummary }) {
  return (
    <div className="text-sm leading-relaxed">
      <p className="font-semibold text-[var(--foreground)] mb-2">
        What does the automation percentage mean?
      </p>
      <p className="text-[var(--muted)]">
        If a state shows 40%, we flagged 4 in 10 of the jobs we could rate there. In those jobs, AI could take over some tasks and employers might have too little new work to fill the time.
      </p>
      <p className="mt-2 text-[var(--muted)]">
        <a className="text-accent-text underline" href="#model-check">Can this map predict layoffs?</a>
        <a href="#employer-evidence" className="block mt-2 text-accent-text underline">Did employers cut staff after using AI?</a>
      </p>

      <div className="mt-5 border-t border-card pt-4">
        <div className="text-[10px] uppercase tracking-widest text-[var(--muted)] mb-2">
          U.S. workplace jobs · May 2025
        </div>
        <dl className="space-y-2">
          <Stat label="Average state score, weighted by jobs" value={`${national.averageWeightedRisk.toFixed(1)} / 100`} />
          <Stat label="Jobs with scores" value={formatJobs(national.totalEmployment)} />
          <Stat label="Rated job profiles" value={national.occupationCount.toLocaleString("en-US")} />
        </dl>
      </div>
    </div>
  );
}

function Coverage({ data }: { data: StateSidebarData | MsaSidebarData }) {
  const { matchedEmployment, fullEmployment, totalEmployment } = data;
  const pct = (n: number) => (n * 100 / totalEmployment).toFixed(1) + "%";
  const fmt = (n: number) => n.toLocaleString("en-US");
  return (
    <section className="mt-4 text-xs leading-relaxed" aria-label="Employment coverage">
      <h3 className="font-semibold">Which of the {fmt(totalEmployment)} local jobs could we rate?</h3>
      <dl className="tabular-nums mt-1">
        {[
          ["Direct matches", matchedEmployment],
          ["Group estimates", fullEmployment - matchedEmployment],
          ["Unscored", totalEmployment - fullEmployment],
        ].map(([label, count]) => (
          <div className="flex flex-wrap justify-between gap-x-1" key={label}>
            <dt>{label}</dt><dd>{fmt(Number(count))} · {pct(Number(count))}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-2 text-[var(--muted)]">Only direct matches count toward the automation percentage. The five-factor score also uses group estimates and covers {pct(fullEmployment)} of jobs.</p>
    </section>
  );
}

function PlaceList({
  children,
  initialCount,
  labels,
}: {
  children: React.ReactNode[];
  initialCount: number;
  labels: [string, string];
}) {
  const remaining = children.length - initialCount;
  return (
    <>
      <ul className="divide-y divide-card">{children.slice(0, initialCount)}</ul>
      {remaining > 0 && (
        <details>
          <summary className="cursor-pointer py-2 text-xs font-semibold text-[var(--accent-text)]">
            {remaining} more {remaining === 1 ? labels[0] : labels[1]}
          </summary>
          <ul className="divide-y divide-card">{children.slice(initialCount)}</ul>
        </details>
      )}
    </>
  );
}

/* ---------- State ---------- */

function StatePane({
  data,
  onFocusMsa,
}: {
  data: StateSidebarData;
  onFocusMsa: (cbsa: string) => void;
  loading?: boolean;
}) {
  return (
    <div className="text-sm">
      <Header
        title={data.title}
        subtitle="BLS workplace jobs · May 2025"
        aside={data.abbr}
      />

      <NarrativeBanner narrative={data.narrative} archetypeMix={data.archetypeMix} />

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Metric
          label="Model score"
          value={data.weightedNetRisk100.toFixed(0)}
          unit="/100"
          color={riskColor100(data.weightedNetRisk100)}
        />
        <Metric
          label="Share of task importance rated high risk"
          value={`${data.weightedPctHighRiskTime.toFixed(1)}`}
          unit="%"
          color={riskColor100(Math.min(100, data.weightedPctHighRiskTime * 2))}
        />
      </div>

      <Coverage data={data} />

      {data.topMetrosInState.length > 0 && (
        <Section title={`Metros in ${data.title}`}>
          <p className="mb-1 text-xs leading-relaxed text-[var(--muted)]">
            Each metro includes all its counties, even those across state lines.
          </p>
          <PlaceList key={data.fips} initialCount={5} labels={["metro", "metros"]}>
            {data.topMetrosInState.map((m) => (
              <li key={m.cbsa}>
                <button
                  type="button"
                  onClick={() => onFocusMsa(m.cbsa)}
                  className="w-full py-2 text-left text-xs hover:text-[var(--accent-text)] transition-colors"
                >
                  <span className="block leading-snug">{m.title}</span>
                  <span className="block mt-0.5 font-mono text-[var(--muted)]">
                    {formatJobs(m.totalEmployment)} jobs · {m.weightedNetRisk100}/100
                  </span>
                </button>
              </li>
            ))}
          </PlaceList>
        </Section>
      )}

      {data.chatgptUse && (
        <Section title={`ChatGPT messages per resident${data.chatgptUse.period ? ` · ${data.chatgptUse.period}` : ""}`}>
          <div className="text-2xs leading-relaxed">
            <div className="flex items-baseline gap-2">
              <span className="font-mono text-lg font-bold text-[var(--foreground)]">
                #{data.chatgptUse.rank}
              </span>
              <span className="text-[var(--muted)]">of 50 states + DC</span>
            </div>
            <p className="text-[var(--muted)] mt-1 leading-snug">
              A few people sending many messages could raise a state’s rank. The data don’t tell us how many residents or employers use ChatGPT.
            </p>
            {data.chatgptUse.topTopics && data.chatgptUse.topTopics.length > 0 && (
              <div className="mt-2">
                <div className="text-[10px] uppercase tracking-wider text-[var(--muted)] mb-1">
                  Top topics in state
                </div>
                <ul className="space-y-0.5">
                  {data.chatgptUse.topTopics.map((t) => (
                    <li key={t.topic} className="flex justify-between gap-2">
                      <span>{t.topic}</span>
                      <span className="font-mono text-[var(--muted)]">
                        {(t.share * 100).toFixed(1)}%
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </Section>
      )}

      {data.topRiskOccupations.length > 0 && (
        <Section title="Jobs with the highest scores">
          <ul className="space-y-1.5">
            {data.topRiskOccupations.slice(0, 5).map((o) => (
              <li key={o.slug}>
                <Link
                  href={`/occupation-exposure/${o.slug}`}
                  className="flex items-center justify-between gap-2 text-2xs hover:text-[var(--accent-text)] transition-colors"
                >
                  <span className="truncate">{o.title}</span>
                  <span className="font-mono text-[var(--muted)] shrink-0">
                    {formatJobs(o.employment)} · {o.netRisk100}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </Section>
      )}
    </div>
  );
}

/* ---------- MSA ---------- */

function MsaPane({
  data,
  onFocusCounty,
  loading,
}: {
  data: MsaSidebarData;
  onFocusCounty: (fips: string) => void;
  loading?: boolean;
}) {
  const top = data.topOccupations ?? [];
  const maxEmp = top.reduce((m, o) => Math.max(m, o.employment), 0);

  return (
    <div className="text-sm">
      <Header
        title={data.title}
        subtitle="BLS workplace jobs · May 2025"
        aside={data.primState}
      />

      <NarrativeBanner narrative={data.narrative} archetypeMix={data.archetypeMix} />

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Metric
          label="Model score"
          value={data.weightedNetRisk100.toFixed(0)}
          unit="/100"
          color={riskColor100(data.weightedNetRisk100)}
        />
        <Metric
          label="Occupations"
          value={data.occupationCount.toLocaleString("en-US")}
          unit="scored"
          color="#111"
        />
      </div>

      <Coverage data={data} />
      {!data.mapped && (
        <p className="mt-3 text-xs text-[var(--muted)]">This area has employment data without a matching map boundary.</p>
      )}

      {data.members.length > 0 && (
        <Section title={data.primState === "PR" ? "Municipios in this area" : "Counties in this area"}>
          <PlaceList
            key={data.cbsa}
            initialCount={12}
            labels={data.primState === "PR" ? ["municipio", "municipios"] : ["county", "counties"]}
          >
            {data.members.map((c) => (
              <li key={c.fips}>
                <button
                  type="button"
                  onClick={() => onFocusCounty(c.fips)}
                  className="w-full flex items-center justify-between gap-2 py-2 text-xs text-left hover:text-[var(--accent-text)] transition-colors"
                >
                  <span>{c.name}</span>
                  <span className="text-[var(--muted)] shrink-0">{c.role}</span>
                </button>
              </li>
            ))}
          </PlaceList>
        </Section>
      )}

      <Section title="Most common jobs we rated">
        <p className="text-xs text-[var(--muted)] mb-2">Share of all local jobs · occupation score</p>
        {loading ? (
          <SkeletonRows count={6} />
        ) : top.length === 0 ? (
          <p className="text-2xs text-[var(--muted)]">No occupation detail available for this metro.</p>
        ) : (
          <ul className="space-y-1.5">
            {top.slice(0, 15).map((o) => {
              const widthPct = maxEmp > 0 ? (o.employment / maxEmp) * 100 : 0;
              return (
                <li key={`${o.slug}-${o.soc ?? ""}`} className="group">
                  <Link
                    href={`/occupation-exposure/${o.slug}`}
                    className="block hover:text-[var(--accent-text)] transition-colors"
                  >
                    <div className="flex items-baseline justify-between gap-2 text-2xs">
                      <span className="truncate">{o.title}</span>
                      <span className="font-mono text-[var(--muted)] shrink-0">
                        {o.share.toFixed(1)}% · {o.netRisk100}
                      </span>
                    </div>
                    <div className="mt-0.5 h-[3px] bg-black/[0.04] rounded-sm overflow-hidden">
                      <div
                        className="h-full"
                        style={{
                          width: `${widthPct}%`,
                          background: riskColor100(o.netRisk100),
                          opacity: 0.85,
                        }}
                      />
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Section>
    </div>
  );
}

/* ---------- Shared primitives ---------- */

function Header({
  title,
  subtitle,
  aside,
}: {
  title: string;
  subtitle?: string;
  aside?: string;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <h4 className="text-lg font-bold text-heading leading-tight">{title}</h4>
        {aside && (
          <span className="text-2xs text-[var(--muted)] font-mono shrink-0">{aside}</span>
        )}
      </div>
      {subtitle && (
        <p className="text-2xs text-[var(--muted)] mt-0.5">{subtitle}</p>
      )}
    </div>
  );
}

function Metric({
  label,
  value,
  unit,
  color,
}: {
  label: string;
  value: string;
  unit?: string;
  color: string;
}) {
  return (
    <div>
      <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">{label}</div>
      <div className="mt-0.5 flex items-baseline gap-1">
        <span className="font-mono text-xl font-bold" style={{ color }}>
          {value}
        </span>
        {unit && <span className="text-2xs text-[var(--muted)]">{unit}</span>}
      </div>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-5">
      <div className="text-[10px] uppercase tracking-widest text-[var(--muted)] mb-2">
        {title}
      </div>
      {children}
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-2 text-2xs">
      <dt className="text-[var(--muted)]">{label}</dt>
      <dd className="font-mono text-[var(--foreground)]">{value}</dd>
    </div>
  );
}

function SkeletonRows({ count }: { count: number }) {
  return (
    <ul className="space-y-1.5" aria-hidden="true">
      {Array.from({ length: count }).map((_, i) => (
        <li key={i} className="h-3 bg-black/[0.04] rounded-sm animate-pulse" />
      ))}
    </ul>
  );
}
