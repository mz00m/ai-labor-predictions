"use client";

import { useRef } from "react";
import {
  ComposedChart,
  Line,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
  TooltipProps,
} from "recharts";
import { format, parseISO } from "date-fns";
import { EvidenceTier, MetricType, HistoricalDataPoint, DirectionalOverlay, Source } from "@/lib/types";
import { getTierConfig } from "@/lib/evidence-tiers";
import { getMetricTypeConfig, METRIC_TYPE_CONFIGS } from "@/lib/metric-types";
import SignalStrip from "@/components/SignalStrip";

interface PredictionChartProps {
  history: HistoricalDataPoint[];
  sources: Source[];
  selectedTiers: EvidenceTier[];
  unit: string;
  compact?: boolean;
  overlays?: DirectionalOverlay[];
  onDotClick?: (sourceIds: string[]) => void;
  yAxisMax?: number;
  yAxisMin?: number;
  category?: string;
  showTrendLine?: boolean;
  /** False for distinct publications: points and tooltip ranges, but no connecting path, fitted line or shared band. */
  connectStudyPoints?: boolean;
  /** Override chart height in pixels (default: 360 for normal, 80 for compact) */
  height?: number;
  /** Target date for projections - adds a labeled reference line at this year */
  targetDate?: string;
  /** Label for the chart section (shown above chart) */
  chartLabel?: string;
  hasSeparateTable?: boolean;
}

interface ChartDataPoint {
  date: number;
  dateStr: string;
  displayDate: string;
  standardErrorPP?: number;
  value?: number;
  observedValue?: number;
  projectedValue?: number;
  dataType: "observed" | "projected";
  confidenceLow?: number;
  confidenceHigh?: number;
  confidenceBandBase?: number;
  confidenceBandWidth?: number;
  evidenceTier: EvidenceTier;
  metricType?: MetricType;
  sourceIds: string[];
  isPhantom?: boolean;
  trendValue?: number;
}

function CustomTooltip({
  active,
  payload,
  sources,
  unit,
}: TooltipProps<number, string> & {
  sources: Source[];
  unit: string;
}) {
  if (!active || !payload || payload.length === 0) return null;

  // Pick the first non-null payload - when two Lines exist, Recharts may
  // return multiple entries.  We only need the underlying ChartDataPoint.
  const data = (payload.find((p) => p.payload)?.payload ?? payload[0]?.payload) as ChartDataPoint;
  if (!data) return null;

  if (data.isPhantom) return null;

  const tierConfig = getTierConfig(data.evidenceTier);
  const pointSources = sources.filter((s) => data.sourceIds.includes(s.id));

  return (
    <div
      className="bg-white rounded-xl p-4 max-w-[280px]"
      style={{ border: "1px solid rgba(0,0,0,0.10)", boxShadow: "0 8px 28px rgba(0,0,0,0.13), 0 2px 8px rgba(0,0,0,0.07)" }}
    >
      {/* Data point section (only for real points) */}
      {!data.isPhantom && data.value != null && (
        <>
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] mb-1">
            {data.displayDate}
          </p>
          {data.dataType === "projected" && (
            <span className="inline-block text-xs font-medium text-white bg-accent/70 rounded px-1.5 py-0.5 mb-1.5">
              Projected
            </span>
          )}
          <p className="text-heading-sm font-black text-[var(--foreground)] stat-number leading-none mb-2">
            {data.value}{unit}
          </p>
          {data.standardErrorPP != null && (
            <p className="text-sm text-slate-700 mb-2">Standard error {data.standardErrorPP.toFixed(2)} percentage points</p>
          )}
          {data.confidenceLow != null && data.confidenceHigh != null && (
            <p className="text-xs text-[var(--muted)] mb-1.5">
              Range: {data.confidenceLow}{unit}–{data.confidenceHigh}{unit}
            </p>
          )}
          <div className="flex items-center gap-1.5 mb-2">
            <span
              className="inline-block w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: tierConfig.color }}
            />
            <span className="text-xs text-[var(--muted)]">{tierConfig.label}</span>
          </div>
          {(data as ChartDataPoint & { metricType?: MetricType }).metricType && (
            <div className="flex items-center gap-1.5 mb-2">
              <span
                className="inline-block w-2 h-2 rounded-sm shrink-0"
                style={{ backgroundColor: getMetricTypeConfig((data as ChartDataPoint & { metricType: MetricType }).metricType).color }}
              />
              <span className="text-xs text-[var(--muted)]">
                {getMetricTypeConfig((data as ChartDataPoint & { metricType: MetricType }).metricType).label}
              </span>
            </div>
          )}
          {pointSources.length > 0 && (
            <div className="border-t border-black/[0.07] pt-2 space-y-1.5">
              {pointSources.map((s) => (
                <div key={s.id}>
                  <p className="text-xs font-semibold text-[var(--foreground)]">{s.publisher}</p>
                  <p className="text-xs text-[var(--muted)] leading-snug mt-0.5">
                    {s.title.slice(0, 72)}{s.title.length > 72 ? "…" : ""}
                  </p>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {data.value != null && (
        <p className="text-xs text-[var(--muted)] mt-2 opacity-50">
          See source ↓
        </p>
      )}
    </div>
  );
}


interface DotShapeProps {
  cx: number;
  cy: number;
  r: number;
  fill: string;
  metricType?: MetricType;
  stroke?: string;
  strokeWidth?: number;
  style?: React.CSSProperties;
  onClick?: () => void;
  keyPrefix?: string;
  date?: number;
}

/** Render a dot shape based on metricType. Falls back to circle with tier color. */
function renderDotShape(props: DotShapeProps): React.ReactElement {
  const {
    cx, cy, r, fill: fillColor, metricType,
    stroke: strokeColor = "white", strokeWidth = 2,
    style, onClick, keyPrefix = "dot", date = 0,
  } = props;
  const shape = metricType
    ? getMetricTypeConfig(metricType).shape
    : "circle";
  const key = `${keyPrefix}-${date}`;
  const commonProps = { style, onClick };

  switch (shape) {
    case "diamond":
      return (
        <g key={key} {...commonProps}>
          <polygon
            points={`${cx},${cy - r} ${cx + r},${cy} ${cx},${cy + r} ${cx - r},${cy}`}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </g>
      );
    case "square":
      return (
        <g key={key} {...commonProps}>
          <rect
            x={cx - r * 0.8}
            y={cy - r * 0.8}
            width={r * 1.6}
            height={r * 1.6}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </g>
      );
    case "triangle":
      return (
        <g key={key} {...commonProps}>
          <polygon
            points={`${cx},${cy - r} ${cx + r},${cy + r * 0.7} ${cx - r},${cy + r * 0.7}`}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </g>
      );
    case "star": {
      const pts: string[] = [];
      for (let i = 0; i < 5; i++) {
        const outerAngle = (Math.PI / 2) + (2 * Math.PI * i) / 5;
        const innerAngle = outerAngle + Math.PI / 5;
        pts.push(`${cx + r * Math.cos(outerAngle)},${cy - r * Math.sin(outerAngle)}`);
        pts.push(`${cx + r * 0.45 * Math.cos(innerAngle)},${cy - r * 0.45 * Math.sin(innerAngle)}`);
      }
      return (
        <g key={key} {...commonProps}>
          <polygon
            points={pts.join(" ")}
            fill={fillColor}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
          />
        </g>
      );
    }
    case "circle":
    default:
      return (
        <circle
          key={key}
          cx={cx}
          cy={cy}
          r={r}
          fill={fillColor}
          stroke={strokeColor}
          strokeWidth={strokeWidth}
          {...commonProps}
        />
      );
  }
}

export default function PredictionChart({
  history,
  sources,
  selectedTiers,
  unit,
  compact = false,
  overlays,
  onDotClick,
  yAxisMax = 50,
  yAxisMin = -5,
  category,
  showTrendLine = true,
  connectStudyPoints = true,
  height,
  targetDate,
  chartLabel,
  hasSeparateTable = false,
}: PredictionChartProps) {
  const chartWrapperRef = useRef<HTMLDivElement>(null);

  // Parse targetDate into a timestamp for the reference line
  const targetDateTs = targetDate ? parseISO(targetDate).getTime() : null;
  const targetDateStr = targetDate ? format(parseISO(targetDate), "MMM yyyy") : null;

  const filtered = history.filter((d) =>
    selectedTiers.includes(d.evidenceTier)
  );

  if (filtered.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-md text-[var(--muted)]">
        No data points match the selected evidence tiers.
      </div>
    );
  }

  const hasProjectedData = filtered.some((d) => d.dataType === "projected");

  const realPoints: ChartDataPoint[] = filtered
    .map((d) => {
      const dt = d.dataType ?? "observed";
      const val = d.value;
      const dateLabel = format(parseISO(d.date), "MMM yyyy");
      return {
        date: parseISO(d.date).getTime(),
        dateStr: dateLabel,
        standardErrorPP: d.standardErrorPP,
        displayDate: d.referenceStart
          ? format(parseISO(d.referenceStart), "MMM d") + " – " + format(parseISO(d.date), "MMM d, yyyy")
          : format(parseISO(d.date), "MMM d, yyyy"),
        value: val,
        observedValue: dt === "observed" ? val : undefined,
        projectedValue: dt === "projected" ? val : undefined,
        dataType: dt,
        confidenceLow: d.confidenceLow,
        confidenceHigh: d.confidenceHigh,
        confidenceBandBase:
          d.confidenceLow != null && d.confidenceHigh != null
            ? d.confidenceLow
            : undefined,
        confidenceBandWidth:
          d.confidenceLow != null && d.confidenceHigh != null
            ? d.confidenceHigh - d.confidenceLow
            : undefined,
        evidenceTier: d.evidenceTier,
        metricType: d.metricType,
        sourceIds: d.sourceIds,
      };
    })
    .sort((a, b) => a.date - b.date);

  // Bridge point: connect the observed line to the projected line by giving the
  // last observed point (chronologically before the first projected point) a
  // projectedValue as well, so both Line segments share that connecting point.
  if (hasProjectedData) {
    const firstProjectedIdx = realPoints.findIndex((p) => p.dataType === "projected");
    if (firstProjectedIdx > 0) {
      // Find the last observed point before the first projected point
      for (let i = firstProjectedIdx - 1; i >= 0; i--) {
        if (realPoints[i].dataType === "observed" && realPoints[i].value != null) {
          realPoints[i].projectedValue = realPoints[i].value;
          break;
        }
      }
    }
  }

  // No need to disambiguate dateStr — we use numeric timestamps for the
  // x-axis, so duplicate labels don't cause issues.

  // Compute Y-axis domain: expand beyond hardcoded bounds if data would be clipped
  const dataValues = filtered.flatMap((h) => {
    const vals: number[] = [h.value];
    if (h.confidenceLow != null) vals.push(h.confidenceLow);
    if (h.confidenceHigh != null) vals.push(h.confidenceHigh);
    return vals;
  });
  const dataMin = dataValues.length > 0 ? Math.min(...dataValues) : yAxisMin;
  const dataMax = dataValues.length > 0 ? Math.max(...dataValues) : yAxisMax;
  const padding = Math.max((dataMax - dataMin) * 0.1, 2);
  // Domain follows the data; yAxisMin/yAxisMax only apply when there is no data.
  const yMin = dataValues.length > 0 ? Math.floor(dataMin - padding) : yAxisMin;
  const yMax = dataValues.length > 0 ? Math.ceil(dataMax + padding) : yAxisMax;

  // Overlays filtered by selected tiers — passed to SignalStrip below the chart
  const allFilteredOverlays = (overlays ?? []).filter((o) =>
    selectedTiers.includes(o.evidenceTier)
  );

  // With a numeric time axis, no phantom points are needed — data points
  // are positioned by their actual timestamp.
  const chartData = [...realPoints].sort((a, b) => a.date - b.date);

  // Compute evenly-spaced quarterly tick timestamps for the X axis.
  const dataTimestamps = realPoints.filter((p) => p.value != null).map((p) => p.date);
  const dataMinTs = dataTimestamps.length > 0 ? Math.min(...dataTimestamps) : Date.now();
  const dataMaxTs = dataTimestamps.length > 0 ? Math.max(...dataTimestamps) : Date.now();
  const lastObservedTs = realPoints
    .filter((p) => p.dataType === "observed" && p.value != null)
    .reduce((max, p) => Math.max(max, p.date), dataMinTs);
  const quarterTickTimestamps: number[] = [];
  {
    const startDate = new Date(dataMinTs);
    const startQ = Math.floor(startDate.getMonth() / 3) * 3;
    const cursor = new Date(startDate.getFullYear(), startQ, 1);
    while (cursor.getTime() <= dataMaxTs + 45 * 24 * 60 * 60 * 1000) {
      quarterTickTimestamps.push(cursor.getTime());
      cursor.setMonth(cursor.getMonth() + 3);
    }
  }

  // Label only the extreme and latest projected points — the rest stay on
  // hover. Labeling every dot causes overprint when projections cluster.
  const labeledProjectionDates = new Set<number>();
  {
    const proj = realPoints.filter(
      (p) => p.dataType === "projected" && p.projectedValue != null
    );
    if (proj.length > 0) {
      const byValue = [...proj].sort((a, b) => a.projectedValue! - b.projectedValue!);
      labeledProjectionDates.add(byValue[0].date);
      labeledProjectionDates.add(byValue[byValue.length - 1].date);
      labeledProjectionDates.add(Math.max(...proj.map((p) => p.date)));
    }
  }

  // Linear regression trend line (least-squares on observed points only)
  const pointsWithValues = realPoints.filter((d) => d.value != null && d.dataType === "observed");
  if (connectStudyPoints && showTrendLine && pointsWithValues.length >= 2) {
    const n = pointsWithValues.length;
    const dates = pointsWithValues.map((d) => d.date);
    const values = pointsWithValues.map((d) => d.value!);
    const xMean = dates.reduce((s, v) => s + v, 0) / n;
    const yMean = values.reduce((s, v) => s + v, 0) / n;
    let num = 0;
    let den = 0;
    for (let i = 0; i < n; i++) {
      num += (dates[i] - xMean) * (values[i] - yMean);
      den += (dates[i] - xMean) ** 2;
    }
    const slope = den !== 0 ? num / den : 0;
    const intercept = yMean - slope * xMean;
    const minDate = Math.min(...dates);
    const maxDate = Math.max(...dates);
    for (const d of chartData) {
      if (d.date >= minDate && d.date <= maxDate) {
        d.trendValue = slope * d.date + intercept;
      }
    }
  }

  if (compact) {
    return (
      <ResponsiveContainer width="100%" height={80}>
        <ComposedChart data={chartData}>
          {/* Hidden numeric time axis so ReferenceLine can resolve x values */}
          <XAxis dataKey="date" type="number" scale="time" domain={[dataMinTs, dataMaxTs]} hide />
          <Line
            type="linear"
            dataKey="observedValue"
            stroke={connectStudyPoints ? "#5C61F6" : "none"}
            strokeWidth={2}
            dot={false}
            connectNulls
          />
          {hasProjectedData && (
            <Line
              type="monotone"
              dataKey="projectedValue"
              stroke={connectStudyPoints ? "#5C61F6" : "none"}
              strokeWidth={2}
              strokeDasharray="6 3"
              strokeOpacity={0.6}
              dot={false}
              connectNulls
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
    );
  }

  // Determine which metric types are present in chart data
  const presentMetricTypes = Array.from(
    new Set(
      realPoints
        .filter((d) => d.metricType != null)
        .map((d) => d.metricType!)
    )
  );
  const hasConfidenceBands = chartData.some(
    (d) => d.confidenceBandBase != null && d.confidenceBandWidth != null
  );

  return (
    <div ref={chartWrapperRef} style={{ position: "relative" }}>
      <div>
      <ResponsiveContainer width="100%" height={height ?? 360}>
        <ComposedChart
          data={chartData}
          margin={{ top: 10, right: 15, left: 0, bottom: 0 }}
          onClick={(state) => {
            if (onDotClick && state?.activePayload?.[0]?.payload) {
              const point = state.activePayload[0].payload as ChartDataPoint;
              if (!point.isPhantom) {
                onDotClick(point.sourceIds);
              }
            }
          }}
          style={{ cursor: onDotClick ? "pointer" : undefined }}
        >
          <CartesianGrid strokeDasharray="3 3" opacity={0.06} />
          <XAxis
            dataKey="date"
            type="number"
            scale="time"
            domain={[dataMinTs, dataMaxTs]}
            tick={{ fontSize: 12, fill: "#475569" }}
            tickLine={false}
            axisLine={false}
            padding={{ left: 12, right: 12 }}
            ticks={quarterTickTimestamps}
            tickFormatter={(ts: number) => {
              const d = new Date(ts);
              const q = Math.floor(d.getMonth() / 3) + 1;
              const shortYear = String(d.getFullYear()).slice(-2);
              return `Q${q} '${shortYear}`;
            }}
          />
          <YAxis
            width={46}
            domain={[yMin, yMax]}
            allowDataOverflow
            tick={{ fontSize: 12, fill: "#475569" }}
            tickLine={false}
            axisLine={false}
            tickFormatter={(v) => `${v}${unit}`}
          />
          <Tooltip
            cursor={false}
            allowEscapeViewBox={{ x: true, y: false }}
            content={
              <CustomTooltip
                sources={sources}
                unit={unit}
              />
            }
          />
          {/* Zero baseline */}
          <ReferenceLine y={0} stroke="#d1d5db" strokeWidth={1} />
          {/* Target date: shown as annotation text in top-right when set,
              rather than a reference line that stretches the axis */}

          {/* Confidence band (stacked area trick: transparent base + visible width) */}
          {connectStudyPoints && hasConfidenceBands && (
            <>
              <Area
                type="monotone"
                dataKey="confidenceBandBase"
                stackId="confidence"
                fill="transparent"
                stroke="none"
                isAnimationActive={false}
                dot={false}
                activeDot={false}
                connectNulls={false}
              />
              <Area
                type="monotone"
                dataKey="confidenceBandWidth"
                stackId="confidence"
                fill="#5C61F6"
                fillOpacity={0.22}
                stroke="none"
                isAnimationActive={false}
                dot={false}
                activeDot={false}
                connectNulls={false}
              />
            </>
          )}
          {/* Linear trend line */}
          {chartData.some((d) => d.trendValue != null) && (
            <Line
              type="linear"
              dataKey="trendValue"
              stroke="#9ca3af"
              strokeWidth={1.5}
              strokeDasharray="6 4"
              dot={false}
              activeDot={false}
              connectNulls
              isAnimationActive={false}
            />
          )}
          {/* Observed data line (solid) */}
          <Line
            type="linear"
            dataKey="observedValue"
            stroke={connectStudyPoints ? "#5C61F6" : "none"}
            strokeWidth={2.5}
            connectNulls
            isAnimationActive={false}
            dot={(props: Record<string, unknown>) => {
              const { cx, cy, payload } = props as {
                cx: number;
                cy: number;
                payload: ChartDataPoint;
              };
              if (payload.isPhantom || payload.observedValue == null) return <g key={`phantom-${payload.date}`} />;
              const fillColor = payload.metricType
                ? getMetricTypeConfig(payload.metricType).color
                : getTierConfig(payload.evidenceTier).color;
              return renderDotShape({
                cx, cy, r: realPoints.length > 18 ? 3.5 : 6, fill: fillColor, metricType: payload.metricType,
                strokeWidth: realPoints.length > 18 ? 1 : 2,
                style: { cursor: onDotClick ? "pointer" : undefined },
                onClick: () => onDotClick?.(payload.sourceIds),
                keyPrefix: "dot-obs", date: payload.date,
              });
            }}
            activeDot={(props: unknown) => {
              const { cx, cy, payload } = props as {
                cx: number;
                cy: number;
                payload: ChartDataPoint;
              };
              if (payload.isPhantom || payload.observedValue == null) return <g key={`phantom-active-${payload.date}`} />;
              const fillColor = payload.metricType
                ? getMetricTypeConfig(payload.metricType).color
                : getTierConfig(payload.evidenceTier).color;
              return renderDotShape({
                cx, cy, r: 9, fill: fillColor, metricType: payload.metricType,
                style: { cursor: onDotClick ? "pointer" : undefined },
                onClick: () => onDotClick?.(payload.sourceIds),
                keyPrefix: "active-obs", date: payload.date,
              });
            }}
          />
          {/* Projected data line (dashed) */}
          {hasProjectedData && (
            <Line
              type="monotone"
              dataKey="projectedValue"
              stroke={connectStudyPoints ? "#5C61F6" : "none"}
              strokeWidth={2.5}
              strokeDasharray="8 4"
              strokeOpacity={0.7}
              connectNulls
              isAnimationActive={false}
              dot={(props: Record<string, unknown>) => {
                const { cx, cy, payload } = props as {
                  cx: number;
                  cy: number;
                  payload: ChartDataPoint;
                };
                // Skip dot on bridge points (they already have an observed dot)
                if (payload.isPhantom || payload.projectedValue == null || payload.dataType === "observed") return <g key={`phantom-proj-${payload.date}`} />;
                const fillColor = payload.metricType
                  ? getMetricTypeConfig(payload.metricType).color
                  : getTierConfig(payload.evidenceTier).color;
                const dotEl = renderDotShape({
                  cx, cy, r: 6, fill: fillColor, metricType: payload.metricType,
                  style: { cursor: onDotClick ? "pointer" : undefined },
                  onClick: () => onDotClick?.(payload.sourceIds),
                  keyPrefix: "dot-proj", date: payload.date,
                });
                // Value label on extreme/latest projected dots only (rest on hover)
                const showLabel =
                  payload.projectedValue != null &&
                  labeledProjectionDates.has(payload.date);
                return (
                  <g key={`proj-group-${payload.date}`}>
                    {dotEl}
                    {showLabel && (
                      <text
                        x={cx}
                        y={cy - 10}
                        textAnchor="middle"
                        fill="#5C61F6"
                        fontSize={10}
                        fontWeight={600}
                        opacity={0.85}
                      >
                        {`${payload.projectedValue}%`}
                      </text>
                    )}
                  </g>
                );
              }}
              activeDot={(props: unknown) => {
                const { cx, cy, payload } = props as {
                  cx: number;
                  cy: number;
                  payload: ChartDataPoint;
                };
                if (payload.isPhantom || payload.projectedValue == null || payload.dataType === "observed") return <g key={`phantom-active-proj-${payload.date}`} />;
                const fillColor = payload.metricType
                  ? getMetricTypeConfig(payload.metricType).color
                  : getTierConfig(payload.evidenceTier).color;
                return renderDotShape({
                  cx, cy, r: 8, fill: fillColor, metricType: payload.metricType,
                  style: { cursor: onDotClick ? "pointer" : undefined },
                  onClick: () => onDotClick?.(payload.sourceIds),
                  keyPrefix: "active-proj", date: payload.date,
                });
              }}
            />
          )}
        </ComposedChart>
      </ResponsiveContainer>
      </div>
      {/* Chart legend - below chart */}
      <div className="flex items-center gap-4 mt-4 px-1 flex-wrap">
        {connectStudyPoints && hasProjectedData && (
          <>
            {filtered.some(p => p.dataType === "observed") && (
              <div className="flex items-center gap-1.5">
                <svg width="24" height="2"><line x1="0" y1="1" x2="24" y2="1" stroke="#5C61F6" strokeWidth="2.5" /></svg>
                <span className="text-sm text-[var(--muted)]">Observed data</span>
              </div>
            )}
            <div className="flex items-center gap-1.5">
              <svg width="24" height="2"><line x1="0" y1="1" x2="24" y2="1" stroke="#5C61F6" strokeWidth="2.5" strokeDasharray="6 3" strokeOpacity="0.7" /></svg>
              <span className="text-xs text-[var(--muted)]">Forecast</span>
            </div>
          </>
        )}
        {connectStudyPoints && hasConfidenceBands && (
          <div className="flex items-center gap-1.5">
            <svg width="16" height="10">
              <rect x="0" y="0" width="16" height="10" fill="#5C61F6" fillOpacity="0.22" rx="2" />
            </svg>
            <span className="text-xs text-[var(--muted)]">Confidence range</span>
          </div>
        )}
      </div>
      {/* Metric type legend (only when metricType tags are present) */}
      {presentMetricTypes.length > 0 && (
        <div className="flex items-center gap-3 mt-2 px-1 flex-wrap">
          <span className="text-2xs font-medium text-[var(--muted)] uppercase tracking-wider">
            Data type
          </span>
          {presentMetricTypes.map((mt) => {
            const cfg = getMetricTypeConfig(mt);
            return (
              <div key={mt} className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="-6 -6 12 12">
                  {cfg.shape === "circle" && (
                    <circle r="4" fill={cfg.color} />
                  )}
                  {cfg.shape === "diamond" && (
                    <polygon points="0,-5 5,0 0,5 -5,0" fill={cfg.color} />
                  )}
                  {cfg.shape === "square" && (
                    <rect x="-4" y="-4" width="8" height="8" fill={cfg.color} />
                  )}
                  {cfg.shape === "triangle" && (
                    <polygon points="0,-5 5,4 -5,4" fill={cfg.color} />
                  )}
                  {cfg.shape === "star" && (
                    <polygon
                      points={Array.from({ length: 5 }, (_, i) => {
                        const outerAngle = (Math.PI / 2) + (2 * Math.PI * i) / 5;
                        const innerAngle = outerAngle + Math.PI / 5;
                        return `${5 * Math.cos(outerAngle)},${-5 * Math.sin(outerAngle)} ${2.25 * Math.cos(innerAngle)},${-2.25 * Math.sin(innerAngle)}`;
                      }).join(" ")}
                      fill={cfg.color}
                    />
                  )}
                </svg>
                <span className="text-xs text-[var(--muted)]">{cfg.shortLabel}</span>
              </div>
            );
          })}
        </div>
      )}
      {!hasSeparateTable && (
        <details className="mt-3 border-t border-[var(--publication-rule)]">
          <summary className="cursor-pointer py-3 text-md font-semibold text-[var(--accent-text)]">
            Dates, values and sources
          </summary>
          <ol className="divide-y divide-[var(--publication-rule)] text-md">
            {[...filtered].sort((a,b) => b.date.localeCompare(a.date)).map((point, index) => (
              <li key={point.date + index} className="flex flex-wrap items-baseline gap-x-4 gap-y-1 py-2">
                <time dateTime={point.date}>{format(parseISO(point.date), "MMM d, yyyy")}</time>
                <strong className="tabular-nums">{point.value}{unit}</strong>
                {sources.filter(s => point.sourceIds.includes(s.id)).map(source => (
                  onDotClick
                    ? <button key={source.id} className="text-left text-accent-text underline underline-offset-2" onClick={() => onDotClick([source.id])}>
                        {source.publisher}
                      </button>
                    : source.url
                      ? <a key={source.id} className="text-accent-text underline underline-offset-2" href={source.url}>{source.publisher}</a>
                      : <span key={source.id}>{source.publisher}</span>
                ))}
              </li>
            ))}
          </ol>
        </details>
      )}
      {/* Signal strip — pixel-block timeline of directional signals below the chart */}
      {allFilteredOverlays.length > 0 && (
        <div className="mt-5 px-1 pt-4 border-t border-black/[0.06]">
          <p className="text-2xs font-bold uppercase tracking-widest text-[var(--muted)] mb-0.5">
            What other studies found
          </p>
          <p className="text-xs text-[var(--muted)] opacity-70 mb-2 leading-relaxed">
            The blocks count studies that point up or down. Select a column to see the sources.
          </p>
          <SignalStrip
            overlays={allFilteredOverlays}
            sources={sources}
            minTs={dataMinTs}
            maxTs={dataMaxTs}
            splitTs={hasProjectedData ? lastObservedTs : undefined}
            paddingLeft={54}
            paddingRight={30}
            onGroupClick={(ids) => onDotClick?.(ids)}
          />
        </div>
      )}
    </div>
  );
}
