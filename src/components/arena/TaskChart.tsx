import { useState } from "react";
import type { ArenaChartDataset } from "../../types/studio";

export interface TaskChartProps {
  dataset: ArenaChartDataset;
}

const SERIES_COLORS = [
  "var(--primary-forest)",
  "var(--dusty-blue)",
  "var(--gold)",
];

export function TaskChart({ dataset }: TaskChartProps) {
  const [showTable, setShowTable] = useState(false);

  const allValues = dataset.series.flatMap((s) => s.values);
  const maxVal = Math.max(10, ...allValues);
  const yCeiling = Math.ceil(maxVal / 10) * 10;

  return (
    <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] p-4 sm:p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-medium text-[var(--text-charcoal)]">
          {dataset.title}
        </p>
        <div className="flex flex-wrap items-center gap-3">
          {dataset.series.map((s, idx) => (
            <span
              key={s.name}
              className="inline-flex items-center gap-1.5 text-[11px] text-[var(--text-muted)]"
            >
              <span
                aria-hidden="true"
                className="w-2.5 h-2.5 rounded-xs"
                style={{
                  backgroundColor: SERIES_COLORS[idx % SERIES_COLORS.length],
                }}
              />
              <span>{s.name}</span>
            </span>
          ))}
        </div>
      </div>

      {dataset.type === "line" ? (
        <LineChartSvg dataset={dataset} yCeiling={yCeiling} />
      ) : dataset.type === "comparison" ? (
        <HorizontalComparisonSvg dataset={dataset} yCeiling={yCeiling} />
      ) : (
        <BarChartSvg dataset={dataset} yCeiling={yCeiling} />
      )}

      <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between">
        <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
          Unit: {dataset.unit}
        </span>
        <button
          type="button"
          aria-expanded={showTable}
          onClick={() => setShowTable((prev) => !prev)}
          className="text-xs text-[var(--primary-forest)] hover:underline cursor-pointer"
        >
          {showTable ? "Hide data table" : "View exact data table"}
        </button>
      </div>

      {showTable && (
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                <th className="py-2 pr-3 font-medium">Category</th>
                {dataset.series.map((s) => (
                  <th key={s.name} className="py-2 px-2 font-medium text-right">
                    {s.name} ({dataset.unit})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-hairline)]">
              {dataset.labels.map((label, lIdx) => (
                <tr key={label}>
                  <td className="py-2 pr-3 text-[var(--text-charcoal)]">
                    {label}
                  </td>
                  {dataset.series.map((s) => (
                    <td
                      key={s.name}
                      className="py-2 px-2 text-right font-mono-num text-[var(--text-charcoal)]"
                    >
                      {s.values[lIdx]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function BarChartSvg({
  dataset,
  yCeiling,
}: {
  dataset: ArenaChartDataset;
  yCeiling: number;
}) {
  const width = 460;
  const height = 220;
  const padLeft = 36;
  const padRight = 12;
  const padTop = 18;
  const padBottom = 38;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const groupW = plotW / dataset.labels.length;
  const seriesCount = dataset.series.length;
  const barW = Math.min(26, (groupW * 0.66) / seriesCount);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={dataset.title}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padTop + plotH * (1 - t);
        const val = Math.round(yCeiling * t);
        return (
          <g key={t}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="var(--border-hairline)"
              strokeDasharray={t === 0 ? undefined : "3 3"}
            />
            <text
              x={padLeft - 6}
              y={y + 3}
              textAnchor="end"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          </g>
        );
      })}

      {dataset.labels.map((label, gIdx) => {
        const groupCenter = padLeft + groupW * (gIdx + 0.5);
        const totalBarsW = seriesCount * barW + (seriesCount - 1) * 4;
        const startX = groupCenter - totalBarsW / 2;

        return (
          <g key={label}>
            {dataset.series.map((s, sIdx) => {
              const val = s.values[gIdx] ?? 0;
              const barH = (val / yCeiling) * plotH;
              const x = startX + sIdx * (barW + 4);
              const y = padTop + plotH - barH;
              return (
                <g key={s.name}>
                  <rect
                    x={x}
                    y={y}
                    width={barW}
                    height={barH}
                    rx="3"
                    fill={SERIES_COLORS[sIdx % SERIES_COLORS.length]}
                  />
                  <text
                    x={x + barW / 2}
                    y={y - 4}
                    textAnchor="middle"
                    fill="var(--text-muted)"
                    fontSize="9.5"
                    fontFamily="JetBrains Mono, monospace"
                  >
                    {val}
                  </text>
                </g>
              );
            })}
            <text
              x={groupCenter}
              y={height - 14}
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
  );
}

function LineChartSvg({
  dataset,
  yCeiling,
}: {
  dataset: ArenaChartDataset;
  yCeiling: number;
}) {
  const width = 460;
  const height = 220;
  const padLeft = 36;
  const padRight = 20;
  const padTop = 18;
  const padBottom = 36;
  const plotW = width - padLeft - padRight;
  const plotH = height - padTop - padBottom;
  const steps = Math.max(1, dataset.labels.length - 1);

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={dataset.title}
    >
      {[0, 0.25, 0.5, 0.75, 1].map((t) => {
        const y = padTop + plotH * (1 - t);
        const val = Math.round(yCeiling * t);
        return (
          <g key={t}>
            <line
              x1={padLeft}
              y1={y}
              x2={width - padRight}
              y2={y}
              stroke="var(--border-hairline)"
              strokeDasharray={t === 0 ? undefined : "3 3"}
            />
            <text
              x={padLeft - 6}
              y={y + 3}
              textAnchor="end"
              fill="var(--text-muted)"
              fontSize="10"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          </g>
        );
      })}

      {dataset.labels.map((label, idx) => {
        const x = padLeft + (plotW * idx) / steps;
        return (
          <text
            key={label}
            x={x}
            y={height - 12}
            textAnchor="middle"
            fill="var(--text-charcoal)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
          >
            {label}
          </text>
        );
      })}

      {dataset.series.map((s, sIdx) => {
        const color = SERIES_COLORS[sIdx % SERIES_COLORS.length];
        const points = s.values
          .map((val, idx) => {
            const x = padLeft + (plotW * idx) / steps;
            const y = padTop + plotH - (val / yCeiling) * plotH;
            return `${x},${y}`;
          })
          .join(" ");

        return (
          <g key={s.name}>
            <polyline
              fill="none"
              stroke={color}
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
              points={points}
            />
            {s.values.map((val, idx) => {
              const x = padLeft + (plotW * idx) / steps;
              const y = padTop + plotH - (val / yCeiling) * plotH;
              return (
                <g key={idx}>
                  <circle
                    cx={x}
                    cy={y}
                    r="3.5"
                    fill="var(--surface-elevated)"
                    stroke={color}
                    strokeWidth="2"
                  />
                  {idx === s.values.length - 1 && (
                    <text
                      x={x - 2}
                      y={y - 7}
                      textAnchor="middle"
                      fill="var(--text-charcoal)"
                      fontSize="9.5"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {val}
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        );
      })}
    </svg>
  );
}

function HorizontalComparisonSvg({
  dataset,
  yCeiling,
}: {
  dataset: ArenaChartDataset;
  yCeiling: number;
}) {
  const width = 460;
  const rowH = 44;
  const padLeft = 104;
  const padRight = 34;
  const padTop = 10;
  const height = padTop + dataset.labels.length * rowH + 14;
  const plotW = width - padLeft - padRight;

  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      className="w-full h-auto"
      role="img"
      aria-label={dataset.title}
    >
      {dataset.labels.map((label, idx) => {
        const yBase = padTop + idx * rowH;
        return (
          <g key={label}>
            <text
              x={padLeft - 10}
              y={yBase + 20}
              textAnchor="end"
              fill="var(--text-charcoal)"
              fontSize="11"
              fontFamily="Inter, sans-serif"
            >
              {label}
            </text>
            {dataset.series.map((s, sIdx) => {
              const val = s.values[idx] ?? 0;
              const barW = Math.max(4, (val / yCeiling) * plotW);
              const y = yBase + 6 + sIdx * 15;
              return (
                <g key={s.name}>
                  <rect
                    x={padLeft}
                    y={y}
                    width={barW}
                    height={11}
                    rx="3"
                    fill={SERIES_COLORS[sIdx % SERIES_COLORS.length]}
                  />
                  <text
                    x={padLeft + barW + 6}
                    y={y + 9}
                    fill="var(--text-muted)"
                    fontSize="9.5"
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
  );
}
