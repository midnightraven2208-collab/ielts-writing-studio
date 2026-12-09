import { useMemo, useState } from "react";
import { ArrowRight, GitCompare, History, Table, Trash2 } from "lucide-react";
import { EXAMINER_DISCLAIMER } from "../../services/gemini/evaluationPrompt";
import type { SavedEvaluationRecord } from "../../types/studio";
import { Button, Card, EmptyState } from "../ui";

interface EvaluationHistoryProps {
  evaluations: SavedEvaluationRecord[];
  onLoadRecord: (record: SavedEvaluationRecord) => void;
  onDeleteRecord: (id: string) => void;
}

export function EvaluationHistory({
  evaluations,
  onLoadRecord,
  onDeleteRecord,
}: EvaluationHistoryProps) {
  const [compareAId, setCompareAId] = useState<string>(
    evaluations[1]?.id ?? evaluations[0]?.id ?? "",
  );
  const [compareBId, setCompareBId] = useState<string>(
    evaluations[0]?.id ?? "",
  );
  const [showTimelineTable, setShowTimelineTable] = useState(false);

  // Chronological order oldest -> newest for development timeline
  const timelineRecords = useMemo(
    () => [...evaluations].reverse(),
    [evaluations],
  );

  const recordA =
    evaluations.find((e) => e.id === compareAId) ?? evaluations[1] ?? null;
  const recordB =
    evaluations.find((e) => e.id === compareBId) ?? evaluations[0] ?? null;

  if (evaluations.length === 0) {
    return (
      <EmptyState
        icon={<History className="w-6 h-6" />}
        title="No evaluations recorded yet"
        description="Submit your first essay above to begin building your evaluation history, band trendline, and side-by-side comparisons."
      />
    );
  }

  // SVG trendline coordinates (4.0 to 9.0 band scale)
  const svgW = 640;
  const svgH = 180;
  const padX = 44;
  const padY = 24;
  const plotW = svgW - padX * 2;
  const plotH = svgH - padY * 2;

  const yForBand = (band: number) => {
    const clamped = Math.max(4, Math.min(9, band));
    return padY + ((9 - clamped) / 5) * plotH;
  };

  const points = timelineRecords.map((rec, idx) => {
    const x =
      timelineRecords.length === 1
        ? padX + plotW / 2
        : padX + (idx / (timelineRecords.length - 1)) * plotW;
    const y = yForBand(rec.evaluation.overallEstimate);
    return { x, y, rec };
  });

  const polyline = points.map((p) => `${p.x},${p.y}`).join(" ");

  return (
    <div className="space-y-6">
      {/* Development Timeline SVG */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
              Development Timeline
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Estimated IELTS bands across{" "}
              <span className="font-mono-num">{evaluations.length}</span>{" "}
              saved evaluation{evaluations.length === 1 ? "" : "s"} (
              {EXAMINER_DISCLAIMER})
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <svg
            viewBox={`0 0 ${svgW} ${svgH}`}
            className="w-full min-w-[460px] h-44"
            role="img"
            aria-label="Timeline chart of estimated overall band scores across saved evaluations"
          >
            {[4, 5, 6, 7, 8, 9].map((band) => {
              const y = yForBand(band);
              return (
                <g key={band}>
                  <line
                    x1={padX}
                    y1={y}
                    x2={svgW - padX}
                    y2={y}
                    stroke="var(--border-hairline)"
                    strokeDasharray={band % 2 === 0 ? "none" : "3 3"}
                  />
                  <text
                    x={padX - 10}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10"
                    fill="var(--text-muted)"
                    className="font-mono-num"
                  >
                    {band.toFixed(1)}
                  </text>
                </g>
              );
            })}

            {points.length > 1 && (
              <polyline
                fill="none"
                stroke="var(--primary-forest)"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={polyline}
              />
            )}

            {points.map((p, idx) => (
              <g key={p.rec.id}>
                <circle
                  cx={p.x}
                  cy={p.y}
                  r={5.5}
                  fill={
                    p.rec.mode === "demo"
                      ? "var(--amber)"
                      : "var(--primary-forest)"
                  }
                  stroke="var(--surface-elevated)"
                  strokeWidth="2"
                />
                <text
                  x={p.x}
                  y={p.y - 10}
                  textAnchor="middle"
                  fontSize="10"
                  fill="var(--text-charcoal)"
                  className="font-mono-num font-semibold"
                >
                  {p.rec.evaluation.overallEstimate.toFixed(1)}
                </text>
                <text
                  x={p.x}
                  y={svgH - 4}
                  textAnchor="middle"
                  fontSize="9.5"
                  fill="var(--text-muted)"
                  className="font-mono-num"
                >
                  #{idx + 1}
                </text>
              </g>
            ))}
          </svg>
        </div>

        <div className="pt-2 border-t border-[var(--border-hairline)]">
          <button
            type="button"
            aria-expanded={showTimelineTable}
            onClick={() => setShowTimelineTable((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs text-[var(--primary-forest)] hover:underline cursor-pointer"
          >
            <Table className="w-3.5 h-3.5" />
            {showTimelineTable
              ? "Hide timeline data table"
              : "View accessible timeline table"}
          </button>

          {showTimelineTable && (
            <div className="mt-3 overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[var(--border-hairline)] text-[var(--text-muted)]">
                    <th className="py-1.5 pr-3 font-medium">#</th>
                    <th className="py-1.5 px-2 font-medium">Date</th>
                    <th className="py-1.5 px-2 font-medium">Task</th>
                    <th className="py-1.5 px-2 font-medium text-right">Words</th>
                    <th className="py-1.5 px-2 font-medium">Mode</th>
                    <th className="py-1.5 pl-2 font-medium text-right">
                      AI Estimate
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--border-hairline)]">
                  {timelineRecords.map((rec, idx) => (
                    <tr key={rec.id}>
                      <td className="py-1.5 pr-3 font-mono-num">#{idx + 1}</td>
                      <td className="py-1.5 px-2 font-mono-num">
                        {new Date(rec.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-1.5 px-2 uppercase">
                        {rec.taskType.replace("_", " ")}
                      </td>
                      <td className="py-1.5 px-2 text-right font-mono-num">
                        {rec.wordCount}
                      </td>
                      <td className="py-1.5 px-2 uppercase">{rec.mode}</td>
                      <td className="py-1.5 pl-2 text-right font-mono-num font-medium">
                        {rec.evaluation.overallEstimate.toFixed(1)} (
                        {rec.evaluation.overallConfidenceLow.toFixed(1)}–
                        {rec.evaluation.overallConfidenceHigh.toFixed(1)})
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </Card>

      {/* Side-by-Side Comparison when >= 2 records exist */}
      {evaluations.length >= 2 && recordA && recordB && (
        <Card padding="lg" className="space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
            <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)] flex items-center gap-2">
              <GitCompare className="w-5 h-5 text-[var(--primary-forest)]" />
              Compare Two Evaluations Side by Side
            </h3>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <select
                value={recordA.id}
                onChange={(e) => setCompareAId(e.target.value)}
                aria-label="Select earlier or first evaluation"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] max-w-[200px]"
              >
                {evaluations.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {new Date(ev.createdAt).toLocaleDateString()} · Band{" "}
                    {ev.evaluation.overallEstimate.toFixed(1)}
                  </option>
                ))}
              </select>
              <ArrowRight className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <select
                value={recordB.id}
                onChange={(e) => setCompareBId(e.target.value)}
                aria-label="Select newer or second evaluation"
                className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] max-w-[200px]"
              >
                {evaluations.map((ev) => (
                  <option key={ev.id} value={ev.id}>
                    {new Date(ev.createdAt).toLocaleDateString()} · Band{" "}
                    {ev.evaluation.overallEstimate.toFixed(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { label: "Evaluation A", rec: recordA },
              { label: "Evaluation B", rec: recordB },
            ].map(({ label, rec }) => (
              <div
                key={`${label}-${rec.id}`}
                className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-3"
              >
                <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                  <span>
                    {label} ·{" "}
                    {new Date(rec.createdAt).toLocaleDateString(undefined, {
                      month: "short",
                      day: "numeric",
                    })}
                  </span>
                  <span className="font-mono-num">
                    {rec.wordCount} words · {rec.mode.toUpperCase()}
                  </span>
                </div>
                <p className="text-sm font-semibold text-[var(--text-charcoal)] line-clamp-2">
                  {rec.promptText}
                </p>
                <div className="flex flex-wrap items-baseline gap-2">
                  <span className="font-serif-display text-3xl text-[var(--primary-forest)]">
                    {rec.evaluation.overallEstimate.toFixed(1)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {rec.disclaimer || EXAMINER_DISCLAIMER}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {rec.evaluation.criteria.map((c) => (
                    <div
                      key={c.key}
                      className="p-2 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)] flex items-center justify-between gap-2"
                    >
                      <span className="truncate text-[var(--text-muted)]">
                        {c.title}
                      </span>
                      <span className="font-mono-num font-semibold text-[var(--text-charcoal)]">
                        {c.estimatedBand.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Full Saved Evaluation List */}
      <div className="space-y-3">
        <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
          Saved Evaluations
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {evaluations.map((rec) => (
            <Card
              key={rec.id}
              padding="md"
              className="flex flex-col justify-between space-y-3"
            >
              <div className="space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs text-[var(--text-muted)]">
                    <span className="uppercase tracking-wider font-medium text-[var(--primary-forest)]">
                      {rec.taskType.replace("_", " ")}
                    </span>{" "}
                    ·{" "}
                    <span className="font-mono-num">{rec.wordCount} words</span>{" "}
                    ·{" "}
                    <span className="font-mono-num">
                      {new Date(rec.createdAt).toLocaleDateString()}
                    </span>
                    {rec.mode === "demo" && (
                      <span className="ml-2 px-1.5 py-0.5 rounded bg-[var(--amber-soft)] text-[var(--amber-ink)] font-mono-num text-[10px]">
                        DEMO
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteRecord(rec.id)}
                    aria-label="Delete saved evaluation"
                    className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-baseline gap-2.5">
                  <span className="font-serif-display text-3xl text-[var(--text-charcoal)]">
                    {rec.evaluation.overallEstimate.toFixed(1)}
                  </span>
                  <span className="text-xs text-[var(--text-muted)]">
                    {rec.disclaimer}
                  </span>
                </div>

                <p className="text-xs font-medium text-[var(--text-charcoal)] line-clamp-2">
                  Prompt: {rec.promptText}
                </p>
                <p className="text-xs text-[var(--text-muted)] line-clamp-2">
                  {rec.evaluation.overallSummary}
                </p>
              </div>

              <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2">
                <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                  {rec.evaluation.criteria
                    .map((c) => c.estimatedBand.toFixed(1))
                    .join(" · ")}
                </span>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onLoadRecord(rec)}
                >
                  Open evaluation
                </Button>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
