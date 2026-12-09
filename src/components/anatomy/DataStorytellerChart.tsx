import { useState } from "react";
import { ArrowRight, Table } from "lucide-react";
import type { AnatomySentence, AnatomyVisualSpec } from "../../types/studio";
import { Card } from "../ui";

export interface DataStorytellerChartProps {
  visual: AnatomyVisualSpec;
  highlightedTargetIds: Set<string>;
  activeSentence: AnatomySentence | null;
  onSelectElement: (elementId: string) => void;
}

const PALETTE = [
  "var(--primary-forest)",
  "var(--dusty-blue)",
  "var(--gold)",
  "var(--sage)",
  "var(--amber)",
];

export function DataStorytellerChart({
  visual,
  highlightedTargetIds,
  activeSentence,
  onSelectElement,
}: DataStorytellerChartProps) {
  const [showAccessibleData, setShowAccessibleData] = useState(false);

  return (
    <div className="space-y-4">
      <Card tone="elevated" padding="md" className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
              Interactive Visual
            </p>
            <h3 className="mt-0.5 text-sm font-medium text-[var(--text-charcoal)]">
              {visual.title}
            </h3>
          </div>
          <span className="text-[11px] text-[var(--text-muted)]">
            Click any element to locate its sentence
          </span>
        </div>

        {/* Visual Renderer by Kind */}
        {visual.kind === "line_graph" && (
          <InteractiveLineGraph
            labels={visual.labels}
            series={visual.series}
            unit={visual.unit}
            highlightedIds={highlightedTargetIds}
            onSelectElement={onSelectElement}
          />
        )}

        {visual.kind === "bar_chart" && (
          <InteractiveBarChart
            labels={visual.labels}
            series={visual.series}
            highlightedIds={highlightedTargetIds}
            onSelectElement={onSelectElement}
          />
        )}

        {visual.kind === "pie_chart" && (
          <div className="grid sm:grid-cols-2 gap-4">
            {visual.pies.map((pie, pIdx) => (
              <InteractivePie
                key={pie.pieTitle}
                title={pie.pieTitle}
                labels={pie.labels}
                values={pie.values}
                idPrefix={`pie${pIdx}-s`}
                highlightedIds={highlightedTargetIds}
                onSelectElement={onSelectElement}
              />
            ))}
          </div>
        )}

        {visual.kind === "table" && (
          <InteractiveTable
            labels={visual.labels}
            series={visual.series}
            unit={visual.unit}
            highlightedIds={highlightedTargetIds}
            onSelectElement={onSelectElement}
          />
        )}

        {visual.kind === "map" && (
          <InteractiveMap
            beforeYear={visual.beforeYear}
            afterYear={visual.afterYear}
            zones={visual.zones}
            highlightedIds={highlightedTargetIds}
            onSelectElement={onSelectElement}
          />
        )}

        {visual.kind === "process" && (
          <InteractiveProcess
            steps={visual.steps}
            highlightedIds={highlightedTargetIds}
            onSelectElement={onSelectElement}
          />
        )}

        {visual.kind === "mixed" && (
          <div className="space-y-5">
            <div>
              <p className="text-xs font-medium text-[var(--text-muted)] mb-2">
                {visual.barTitle}
              </p>
              <InteractiveBarChart
                labels={visual.barLabels}
                series={visual.barSeries}
                idPrefix="bar-"
                highlightedIds={highlightedTargetIds}
                onSelectElement={onSelectElement}
              />
            </div>
            <div className="pt-3 border-t border-[var(--border-hairline)]">
              <InteractivePie
                title={visual.pieTitle}
                labels={visual.pieLabels}
                values={visual.pieValues}
                idPrefix="pie-s"
                highlightedIds={highlightedTargetIds}
                onSelectElement={onSelectElement}
              />
            </div>
          </div>
        )}

        {/* Screen Reader Text Summary & Data Table Toggle */}
        <div className="pt-3 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            aria-expanded={showAccessibleData}
            onClick={() => setShowAccessibleData((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--primary-forest)] hover:underline cursor-pointer"
          >
            <Table className="w-3.5 h-3.5" />
            {showAccessibleData
              ? "Hide text summary & data table"
              : "Text summary & data table"}
          </button>

          {showAccessibleData && (
            <div className="mt-3 p-3.5 rounded-lg bg-[var(--surface-cream)]/70 border border-[var(--border-hairline)] space-y-3 text-xs">
              <p className="text-[var(--text-charcoal)] leading-relaxed">
                <strong>Summary: </strong>
                {visual.textSummary}
              </p>

              {(visual.kind === "line_graph" ||
                visual.kind === "bar_chart" ||
                visual.kind === "table") && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                        <th className="py-1.5 pr-3">Series</th>
                        {visual.labels.map((l) => (
                          <th key={l} className="py-1.5 px-2 text-right">
                            {l}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {visual.series.map((s) => (
                        <tr key={s.name}>
                          <td className="py-1.5 pr-3 font-medium">{s.name}</td>
                          {s.values.map((v, i) => (
                            <td key={i} className="py-1.5 px-2 text-right font-mono-num">
                              {v} {visual.unit}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {visual.kind === "pie_chart" && (
                <div className="grid sm:grid-cols-2 gap-3">
                  {visual.pies.map((pie) => (
                    <table key={pie.pieTitle} className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                          <th className="py-1">{pie.pieTitle}</th>
                          <th className="py-1 text-right">%</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {pie.labels.map((l, idx) => (
                          <tr key={l}>
                            <td className="py-1">{l}</td>
                            <td className="py-1 text-right font-mono-num">
                              {pie.values[idx]}%
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  ))}
                </div>
              )}

              {visual.kind === "mixed" && (
                <div className="space-y-4">
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                          <th className="py-1.5 pr-3">{visual.barTitle}</th>
                          {visual.barLabels.map((l) => (
                            <th key={l} className="py-1.5 px-2 text-right">
                              {l}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--border-hairline)]">
                        {visual.barSeries.map((s) => (
                          <tr key={s.name}>
                            <td className="py-1.5 pr-3 font-medium">{s.name}</td>
                            {s.values.map((v, i) => (
                              <td
                                key={i}
                                className="py-1.5 px-2 text-right font-mono-num"
                              >
                                {v}
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                        <th className="py-1">{visual.pieTitle}</th>
                        <th className="py-1 text-right">%</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {visual.pieLabels.map((l, idx) => (
                        <tr key={l}>
                          <td className="py-1">{l}</td>
                          <td className="py-1 text-right font-mono-num">
                            {visual.pieValues[idx]}%
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {visual.kind === "map" && (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                        <th className="py-1.5 pr-3">Zone</th>
                        <th className="py-1.5 px-2">{visual.beforeYear}</th>
                        <th className="py-1.5 pl-2">{visual.afterYear}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border-hairline)]">
                      {visual.zones.map((z) => (
                        <tr key={z.id}>
                          <td className="py-1.5 pr-3 font-medium">{z.name}</td>
                          <td className="py-1.5 px-2">{z.beforeText}</td>
                          <td className="py-1.5 pl-2">
                            {z.afterText}
                            {z.changed ? " (changed)" : ""}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {visual.kind === "process" && (
                <ol className="space-y-1.5 list-decimal pl-5 text-[var(--text-charcoal)]">
                  {visual.steps.map((step) => (
                    <li key={step.id}>
                      <strong>{step.title}:</strong> {step.detail}
                    </li>
                  ))}
                </ol>
              )}
            </div>
          )}
        </div>
      </Card>

      {/* Data Storytelling Panel */}
      <Card tone="cream" padding="md" className="space-y-2.5">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Data Storytelling Translator
        </p>
        {activeSentence?.dataStory ? (
          <div className="space-y-2 text-xs leading-relaxed">
            <div>
              <span className="font-medium text-[var(--text-charcoal)]">
                Trend:{" "}
              </span>
              <span className="text-[var(--text-muted)]">
                {activeSentence.dataStory.trend}
              </span>
            </div>
            <div>
              <span className="font-medium text-[var(--text-charcoal)]">
                Actual numbers:{" "}
              </span>
              <span className="font-mono-num text-[var(--text-charcoal)]">
                {activeSentence.dataStory.numbers}
              </span>
            </div>
            <div>
              <span className="font-medium text-[var(--gold-ink)]">
                Academic language:{" "}
              </span>
              <span className="text-[var(--text-charcoal)] italic">
                “{activeSentence.dataStory.academicLanguage}”
              </span>
            </div>
          </div>
        ) : (
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Hover or click any sentence in the essay (or click a bar, slice,
            point, or zone above) to see how raw numbers become clear academic
            English.
          </p>
        )}
      </Card>
    </div>
  );
}

function InteractiveLineGraph({
  labels,
  series,
  highlightedIds,
  onSelectElement,
}: {
  labels: string[];
  series: Array<{ name: string; values: number[] }>;
  unit: string;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  const width = 440;
  const height = 210;
  const padL = 34;
  const padR = 16;
  const padT = 16;
  const padB = 32;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(10, ...series.flatMap((s) => s.values));
  const yMax = Math.ceil(maxVal / 10) * 10;
  const steps = Math.max(1, labels.length - 1);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-3 text-[11px] text-[var(--text-muted)]">
        {series.map((s, idx) => (
          <span key={s.name} className="inline-flex items-center gap-1.5">
            <span
              className="w-2.5 h-2.5 rounded-xs"
              style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
            />
            {s.name}
          </span>
        ))}
      </div>
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Interactive line graph">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border-hairline)"
                strokeDasharray={t === 0 ? undefined : "3 3"}
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {Math.round(yMax * t)}
              </text>
            </g>
          );
        })}

        {labels.map((l, idx) => (
          <text
            key={l}
            x={padL + (plotW * idx) / steps}
            y={height - 10}
            textAnchor="middle"
            fill="var(--text-charcoal)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {l}
          </text>
        ))}

        {series.map((s, sIdx) => {
          const color = PALETTE[sIdx % PALETTE.length];
          const points = s.values
            .map((val, lIdx) => {
              const x = padL + (plotW * lIdx) / steps;
              const y = padT + plotH - (val / yMax) * plotH;
              return `${x},${y}`;
            })
            .join(" ");

          return (
            <g key={s.name}>
              <polyline
                fill="none"
                stroke={color}
                strokeWidth="2.3"
                points={points}
              />
              {s.values.map((val, lIdx) => {
                const id = `s${sIdx}-l${lIdx}`;
                const isHighlighted = highlightedIds.has(id);
                const x = padL + (plotW * lIdx) / steps;
                const y = padT + plotH - (val / yMax) * plotH;
                return (
                  <g
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.name} in ${labels[lIdx] ?? ""}: ${val}`}
                    onClick={() => onSelectElement(id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectElement(id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    {isHighlighted && (
                      <circle
                        cx={x}
                        cy={y}
                        r="9"
                        fill={color}
                        opacity="0.24"
                      />
                    )}
                    <circle
                      cx={x}
                      cy={y}
                      r={isHighlighted ? "5.2" : "3.8"}
                      fill={isHighlighted ? color : "var(--surface-elevated)"}
                      stroke={color}
                      strokeWidth="2"
                    />
                    <text
                      x={x}
                      y={y - 8}
                      textAnchor="middle"
                      fill="var(--text-charcoal)"
                      fontSize={isHighlighted ? "10.5" : "9"}
                      fontWeight={isHighlighted ? "600" : "400"}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function InteractiveBarChart({
  labels,
  series,
  idPrefix = "",
  highlightedIds,
  onSelectElement,
}: {
  labels: string[];
  series: Array<{ name: string; values: number[] }>;
  idPrefix?: string;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  const width = 440;
  const height = 205;
  const padL = 34;
  const padR = 12;
  const padT = 18;
  const padB = 34;
  const plotW = width - padL - padR;
  const plotH = height - padT - padB;
  const maxVal = Math.max(10, ...series.flatMap((s) => s.values));
  const yMax = Math.ceil(maxVal / 10) * 10;
  const groupW = plotW / labels.length;
  const barW = Math.min(28, (groupW * 0.64) / series.length);

  return (
    <div className="space-y-2">
      {series.length > 1 && (
        <div className="flex flex-wrap gap-3 text-[11px] text-[var(--text-muted)]">
          {series.map((s, idx) => (
            <span key={s.name} className="inline-flex items-center gap-1.5">
              <span
                className="w-2.5 h-2.5 rounded-xs"
                style={{ backgroundColor: PALETTE[idx % PALETTE.length] }}
              />
              {s.name}
            </span>
          ))}
        </div>
      )}
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto" role="img" aria-label="Interactive bar chart">
        {[0, 0.25, 0.5, 0.75, 1].map((t) => {
          const y = padT + plotH * (1 - t);
          return (
            <g key={t}>
              <line
                x1={padL}
                y1={y}
                x2={width - padR}
                y2={y}
                stroke="var(--border-hairline)"
                strokeDasharray={t === 0 ? undefined : "3 3"}
              />
              <text
                x={padL - 6}
                y={y + 3}
                textAnchor="end"
                fill="var(--text-muted)"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                {Math.round(yMax * t)}
              </text>
            </g>
          );
        })}

        {labels.map((label, lIdx) => {
          const center = padL + groupW * (lIdx + 0.5);
          const totalW = series.length * barW + (series.length - 1) * 4;
          const startX = center - totalW / 2;

          return (
            <g key={label}>
              {series.map((s, sIdx) => {
                const id = `${idPrefix}s${sIdx}-l${lIdx}`;
                const isHighlighted = highlightedIds.has(id);
                const val = s.values[lIdx] ?? 0;
                const barH = (val / yMax) * plotH;
                const x = startX + sIdx * (barW + 4);
                const y = padT + plotH - barH;
                const color = PALETTE[sIdx % PALETTE.length];

                return (
                  <g
                    key={id}
                    role="button"
                    tabIndex={0}
                    aria-label={`${s.name}, ${label}: ${val}`}
                    onClick={() => onSelectElement(id)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        onSelectElement(id);
                      }
                    }}
                    className="cursor-pointer"
                  >
                    <rect
                      x={x}
                      y={y}
                      width={barW}
                      height={barH}
                      rx="3"
                      fill={color}
                      opacity={
                        highlightedIds.size === 0 || isHighlighted ? 1 : 0.42
                      }
                      stroke={isHighlighted ? "var(--text-charcoal)" : "none"}
                      strokeWidth={isHighlighted ? 2 : 0}
                    />
                    <text
                      x={x + barW / 2}
                      y={y - 5}
                      textAnchor="middle"
                      fill="var(--text-charcoal)"
                      fontSize="9.5"
                      fontWeight={isHighlighted ? "600" : "400"}
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}
              <text
                x={center}
                y={height - 10}
                textAnchor="middle"
                fill="var(--text-charcoal)"
                fontSize="10.5"
                fontFamily="Inter, sans-serif"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function InteractivePie({
  title,
  labels,
  values,
  idPrefix,
  highlightedIds,
  onSelectElement,
}: {
  title: string;
  labels: string[];
  values: number[];
  idPrefix: string;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  const total = values.reduce((a, b) => a + b, 0) || 100;
  let cumulativeAngle = -Math.PI / 2;
  const cx = 75;
  const cy = 75;
  const r = 58;

  const slices = values.map((val, idx) => {
    const sliceAngle = (val / total) * Math.PI * 2;
    const startAngle = cumulativeAngle;
    const endAngle = cumulativeAngle + sliceAngle;
    cumulativeAngle = endAngle;

    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const largeArc = sliceAngle > Math.PI ? 1 : 0;

    const d = `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${largeArc} 1 ${x2} ${y2} Z`;
    const id = `${idPrefix}${idx}`;
    return { id, d, val, label: labels[idx] ?? "", color: PALETTE[idx % PALETTE.length] };
  });

  return (
    <div className="p-3 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2.5">
      <p className="text-xs font-medium text-[var(--text-charcoal)]">{title}</p>
      <div className="flex items-center gap-4">
        <svg viewBox="0 0 150 150" className="w-28 h-28 shrink-0" role="img" aria-label={title}>
          {slices.map((slice) => {
            const isHighlighted = highlightedIds.has(slice.id);
            return (
              <path
                key={slice.id}
                role="button"
                tabIndex={0}
                aria-label={`${slice.label}: ${slice.val}%`}
                d={slice.d}
                fill={slice.color}
                stroke={isHighlighted ? "var(--text-charcoal)" : "var(--bg-ivory)"}
                strokeWidth={isHighlighted ? 2.5 : 1.2}
                opacity={
                  highlightedIds.size === 0 || isHighlighted ? 1 : 0.45
                }
                onClick={() => onSelectElement(slice.id)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onSelectElement(slice.id);
                  }
                }}
                className="cursor-pointer transition-opacity"
              />
            );
          })}
        </svg>

        <ul className="flex-1 space-y-1 text-xs">
          {slices.map((slice) => {
            const isHighlighted = highlightedIds.has(slice.id);
            return (
              <li key={slice.id}>
                <button
                  type="button"
                  onClick={() => onSelectElement(slice.id)}
                  className={`w-full flex items-center justify-between gap-2 px-2 py-1 rounded text-left cursor-pointer ${
                    isHighlighted
                      ? "bg-[var(--surface-cream)] font-medium text-[var(--text-charcoal)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 truncate">
                    <span
                      className="w-2 h-2 rounded-xs shrink-0"
                      style={{ backgroundColor: slice.color }}
                    />
                    <span className="truncate">{slice.label}</span>
                  </span>
                  <span className="font-mono-num shrink-0">{slice.val}%</span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

function InteractiveTable({
  labels,
  series,
  unit,
  highlightedIds,
  onSelectElement,
}: {
  labels: string[];
  series: Array<{ name: string; values: number[] }>;
  unit: string;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-xs text-left border-collapse">
        <thead>
          <tr className="border-b border-[var(--border-strong)] text-[var(--text-muted)]">
            <th className="py-2 pr-3 font-medium">Category ({unit})</th>
            {labels.map((l) => (
              <th key={l} className="py-2 px-2 font-medium text-right">
                {l}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[var(--border-hairline)]">
          {series.map((s, sIdx) => (
            <tr key={s.name}>
              <td className="py-2 pr-3 font-medium text-[var(--text-charcoal)]">
                {s.name}
              </td>
              {s.values.map((val, lIdx) => {
                const id = `s${sIdx}-l${lIdx}`;
                const isHighlighted = highlightedIds.has(id);
                return (
                  <td key={id} className="py-1 px-1 text-right">
                    <button
                      type="button"
                      onClick={() => onSelectElement(id)}
                      className={`w-full px-2 py-1.5 rounded font-mono-num text-right transition-colors cursor-pointer ${
                        isHighlighted
                          ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] font-medium"
                          : "hover:bg-[var(--surface-cream)] text-[var(--text-charcoal)]"
                      }`}
                    >
                      {val}
                    </button>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function InteractiveMap({
  beforeYear,
  afterYear,
  zones,
  highlightedIds,
  onSelectElement,
}: {
  beforeYear: string;
  afterYear: string;
  zones: Array<{
    id: string;
    name: string;
    x: number;
    y: number;
    w: number;
    h: number;
    beforeText: string;
    afterText: string;
    changed: boolean;
  }>;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  const [viewYear, setViewYear] = useState<"before" | "after">("after");

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-cream)] p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setViewYear("before")}
            className={`px-3 py-1 rounded-md cursor-pointer ${
              viewYear === "before"
                ? "bg-[var(--surface-elevated)] font-medium text-[var(--text-charcoal)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {beforeYear}
          </button>
          <button
            type="button"
            onClick={() => setViewYear("after")}
            className={`px-3 py-1 rounded-md cursor-pointer ${
              viewYear === "after"
                ? "bg-[var(--surface-elevated)] font-medium text-[var(--text-charcoal)]"
                : "text-[var(--text-muted)]"
            }`}
          >
            {afterYear}
          </button>
        </div>
        <span className="text-[11px] text-[var(--text-muted)]">
          Click a map zone
        </span>
      </div>

      <svg
        viewBox="0 0 100 100"
        className="w-full h-56 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
        role="img"
        aria-label={`Site map for ${viewYear === "before" ? beforeYear : afterYear}`}
      >
        {/* River / Harbour band at bottom */}
        <rect x="0" y="90" width="100" height="10" fill="var(--blue-soft)" />
        <text
          x="50"
          y="96.5"
          textAnchor="middle"
          fontSize="3.4"
          fill="var(--blue-ink)"
          fontFamily="Inter, sans-serif"
        >
          HARBOUR WATERFRONT
        </text>

        {zones.map((z) => {
          const isHighlighted = highlightedIds.has(z.id);
          const label = viewYear === "before" ? z.beforeText : z.afterText;
          return (
            <g
              key={z.id}
              role="button"
              tabIndex={0}
              aria-label={`${z.name} (${viewYear === "before" ? beforeYear : afterYear}): ${label}`}
              onClick={() => onSelectElement(z.id)}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectElement(z.id);
                }
              }}
              className="cursor-pointer"
            >
              <rect
                x={z.x}
                y={z.y}
                width={z.w}
                height={z.h}
                rx="2.5"
                fill={
                  isHighlighted
                    ? "var(--sage-soft)"
                    : z.changed && viewYear === "after"
                      ? "var(--surface-cream)"
                      : "var(--surface-elevated)"
                }
                stroke={
                  isHighlighted
                    ? "var(--primary-forest)"
                    : "var(--border-strong)"
                }
                strokeWidth={isHighlighted ? "1.4" : "0.7"}
              />
              <text
                x={z.x + z.w / 2}
                y={z.y + z.h / 2 - 2}
                textAnchor="middle"
                fontSize="3.1"
                fontWeight="600"
                fill="var(--primary-forest)"
              >
                {z.name}
              </text>
              <text
                x={z.x + z.w / 2}
                y={z.y + z.h / 2 + 4}
                textAnchor="middle"
                fontSize="2.7"
                fill="var(--text-charcoal)"
              >
                {label}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function InteractiveProcess({
  steps,
  highlightedIds,
  onSelectElement,
}: {
  steps: Array<{
    id: string;
    stepNumber: number;
    title: string;
    detail: string;
  }>;
  highlightedIds: Set<string>;
  onSelectElement: (id: string) => void;
}) {
  return (
    <div className="grid sm:grid-cols-2 gap-3">
      {steps.map((step, idx) => {
        const isHighlighted = highlightedIds.has(step.id);
        return (
          <button
            key={step.id}
            type="button"
            onClick={() => onSelectElement(step.id)}
            className={`p-3 rounded-lg border text-left transition-colors cursor-pointer flex items-start justify-between gap-2 ${
              isHighlighted
                ? "bg-[var(--sage-soft)] border-[var(--primary-forest)]"
                : "bg-[var(--bg-ivory)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            <div>
              <span className="font-mono-num text-[11px] text-[var(--primary-forest)]">
                Stage {step.stepNumber}
              </span>
              <p className="text-xs font-medium text-[var(--text-charcoal)] mt-0.5">
                {step.title}
              </p>
              <p className="text-[11px] text-[var(--text-muted)] mt-0.5 leading-snug">
                {step.detail}
              </p>
            </div>
            {idx < steps.length - 1 && (
              <ArrowRight className="w-3.5 h-3.5 text-[var(--warm-gray)] shrink-0 mt-1" />
            )}
          </button>
        );
      })}
    </div>
  );
}
