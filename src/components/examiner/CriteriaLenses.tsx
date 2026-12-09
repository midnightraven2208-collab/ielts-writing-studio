import { useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  CheckCircle2,
  Compass,
  Quote,
  Target,
} from "lucide-react";
import type {
  CriterionEvaluation,
  EssayEvaluation,
  ExaminerCriterionKey,
} from "../../types/studio";
import { Card } from "../ui";

const LENS_ACCENTS: Record<
  ExaminerCriterionKey,
  { stroke: string; softBg: string; ink: string }
> = {
  task: {
    stroke: "var(--primary-forest)",
    softBg: "var(--sage-soft)",
    ink: "var(--sage-ink)",
  },
  coherence: {
    stroke: "var(--dusty-blue)",
    softBg: "var(--blue-soft)",
    ink: "var(--blue-ink)",
  },
  lexical: {
    stroke: "var(--gold)",
    softBg: "var(--gold-soft)",
    ink: "var(--gold-ink)",
  },
  grammar: {
    stroke: "var(--amber)",
    softBg: "var(--amber-soft)",
    ink: "var(--amber-ink)",
  },
};

function CriterionScoreVisual({
  band,
  stroke,
  size = 64,
}: {
  band: number;
  stroke: string;
  size?: number;
}) {
  const radius = (size - 8) / 2;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, band / 9));
  const offset = circumference * (1 - progress);

  return (
    <div
      className="relative inline-flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90" aria-hidden="true">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-hairline)"
          strokeWidth={5}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={stroke}
          strokeWidth={5}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute font-mono-num text-base font-semibold text-[var(--text-charcoal)]">
        {band.toFixed(1)}
      </span>
    </div>
  );
}

interface CriteriaLensesProps {
  evaluation: EssayEvaluation;
  mode: "ai" | "demo";
  disclaimer: string;
  cached?: boolean;
  hiddenQuoteCount?: number;
  onJumpToRoulette?: () => void;
}

export function CriteriaLenses({
  evaluation,
  mode,
  disclaimer,
  cached,
  hiddenQuoteCount = 0,
  onJumpToRoulette,
}: CriteriaLensesProps) {
  const [activeKey, setActiveKey] = useState<ExaminerCriterionKey>("task");

  const activeCriterion: CriterionEvaluation =
    evaluation.criteria.find((c) => c.key === activeKey) ??
    evaluation.criteria[0]!;

  const accent = LENS_ACCENTS[activeCriterion.key];

  return (
    <div className="space-y-6">
      {/* Overall Diagnostic Banner */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-4">
            <CriterionScoreVisual
              band={evaluation.overallEstimate}
              stroke="var(--primary-forest)"
              size={82}
            />
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-mono-num font-medium text-[var(--primary-forest)]">
                  Estimated Band {evaluation.overallEstimate.toFixed(1)} (range{" "}
                  {evaluation.overallConfidenceLow.toFixed(1)}–
                  {evaluation.overallConfidenceHigh.toFixed(1)})
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[var(--text-muted)]">{disclaimer}</span>
                {mode === "demo" && (
                  <span className="px-2 py-0.5 rounded bg-[var(--amber-soft)] text-[var(--amber-ink)] font-mono-num font-medium">
                    DEMO MODE
                  </span>
                )}
                {cached && mode === "ai" && (
                  <span className="text-[11px] font-mono-num text-[var(--text-muted)]">
                    · cached for this exact draft
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-sm text-[var(--text-charcoal)] leading-relaxed max-w-2xl">
                {evaluation.overallSummary}
              </p>
            </div>
          </div>
        </div>

        {/* Word Count & Off-Topic Checks */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="p-3.5 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)]">
            <p className="font-semibold text-[var(--text-charcoal)]">
              Word count & development check
            </p>
            <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
              {evaluation.wordCountAssessment}
            </p>
          </div>
          <div
            className={`p-3.5 rounded-xl border ${
              evaluation.offTopicFlag
                ? "bg-[var(--amber-soft)] border-[var(--amber)]/50"
                : "bg-[var(--surface-cream)] border-[var(--border-hairline)]"
            }`}
          >
            <p className="font-semibold text-[var(--text-charcoal)] flex items-center gap-1.5">
              {evaluation.offTopicFlag ? (
                <AlertCircle className="w-3.5 h-3.5 text-[var(--amber-ink)]" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
              )}
              Prompt relevance check
            </p>
            <p className="mt-1 text-[var(--text-muted)] leading-relaxed">
              {evaluation.offTopicFlag
                ? "Parts of this draft drift away from the exact question asked. Re-anchoring topic sentences to the prompt will help right away."
                : "Your essay addresses the core focus of the prompt."}
            </p>
          </div>
        </div>

        {/* Top 3 Priorities + Weakest Paragraph */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 p-4 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] space-y-2.5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5" />
              Top 3 Priorities for Next Draft
            </h3>
            <ol className="space-y-2 text-sm text-[var(--text-charcoal)]">
              {evaluation.topPriorities.slice(0, 3).map((item, idx) => (
                <li key={item} className="flex items-start gap-2.5">
                  <span className="font-mono-num text-xs font-semibold text-[var(--primary-forest)] mt-0.5">
                    0{idx + 1}
                  </span>
                  <span className="leading-relaxed">{item}</span>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-5 p-4 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] flex flex-col justify-between space-y-3">
            <div className="space-y-1.5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--amber-ink)] flex items-center gap-1.5">
                <Compass className="w-3.5 h-3.5" />
                Weakest Paragraph · Paragraph{" "}
                <span className="font-mono-num">
                  {evaluation.weakestParagraph.paragraphNumber}
                </span>
              </p>
              <p className="text-xs text-[var(--text-charcoal)] leading-relaxed">
                {evaluation.weakestParagraph.reason}
              </p>
              <p className="text-xs italic text-[var(--text-muted)] border-l-2 border-[var(--amber)]/60 pl-2.5 line-clamp-3">
                “{evaluation.weakestParagraph.excerpt}”
              </p>
            </div>
            {onJumpToRoulette && (
              <button
                type="button"
                onClick={onJumpToRoulette}
                className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-forest)] hover:underline cursor-pointer self-start"
              >
                Practise rewriting this paragraph in Rewrite Roulette
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </Card>

      {/* Four Interactive Criterion Lens Cards */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
            Four Examiner Lenses
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            Click any lens card to inspect verified evidence and actions
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3.5">
          {evaluation.criteria.map((crit) => {
            const isActive = crit.key === activeCriterion.key;
            const style = LENS_ACCENTS[crit.key];
            return (
              <button
                key={crit.key}
                type="button"
                onClick={() => setActiveKey(crit.key)}
                aria-pressed={isActive}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                  isActive
                    ? "bg-[var(--surface-elevated)] border-[var(--primary-forest)] shadow-md ring-1 ring-[var(--primary-forest)]/30"
                    : "bg-[var(--surface-elevated)]/80 border-[var(--border-hairline)] hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                }`}
              >
                <CriterionScoreVisual
                  band={crit.estimatedBand}
                  stroke={style.stroke}
                  size={60}
                />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-semibold text-[var(--text-charcoal)] leading-snug">
                    {crit.title}
                  </p>
                  <p className="mt-0.5 text-[11px] font-mono-num text-[var(--text-muted)]">
                    Range {crit.confidenceLow.toFixed(1)}–
                    {crit.confidenceHigh.toFixed(1)}
                  </p>
                  <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">
                    {crit.explanation}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Lens Full Breakdown */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3.5">
            <CriterionScoreVisual
              band={activeCriterion.estimatedBand}
              stroke={accent.stroke}
              size={68}
            />
            <div>
              <p className="text-xs font-mono-num uppercase tracking-wider text-[var(--text-muted)]">
                Criterion Lens · Range {activeCriterion.confidenceLow.toFixed(1)}
                –{activeCriterion.confidenceHigh.toFixed(1)}
              </p>
              <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                {activeCriterion.title}
              </h3>
            </div>
          </div>
          <span className="text-xs text-[var(--text-muted)]">
            {disclaimer}
          </span>
        </div>

        <p className="text-sm text-[var(--text-charcoal)] leading-relaxed">
          {activeCriterion.explanation}
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)]">
              What is working well
            </h4>
            <ul className="space-y-1.5 text-sm text-[var(--text-charcoal)]">
              {activeCriterion.strengths.map((s) => (
                <li key={s} className="flex items-start gap-2">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--primary-forest)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{s}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] space-y-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--amber-ink)]">
              Where clarity softens
            </h4>
            <ul className="space-y-1.5 text-sm text-[var(--text-charcoal)]">
              {activeCriterion.weaknesses.map((w) => (
                <li key={w} className="flex items-start gap-2">
                  <span
                    className="mt-2 w-1.5 h-1.5 rounded-full bg-[var(--amber)] shrink-0"
                    aria-hidden="true"
                  />
                  <span>{w}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Verified Verbatim Evidence Quotes */}
        <div className="space-y-2.5">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
            <Quote className="w-3.5 h-3.5" />
            Verified Evidence From Your Essay
          </h4>
          {activeCriterion.evidenceQuotes.length === 0 ? (
            <p className="text-xs text-[var(--text-muted)] italic">
              No exact verbatim quote was retained for this lens (unverified
              excerpts are automatically hidden).
            </p>
          ) : (
            <ul className="space-y-2">
              {activeCriterion.evidenceQuotes.map((q) => (
                <li
                  key={q}
                  className="p-3 rounded-lg bg-[var(--surface-cream)] border-l-2 border-[var(--gold)] text-sm italic text-[var(--text-charcoal)]"
                >
                  “{q}”
                </li>
              ))}
            </ul>
          )}
          {hiddenQuoteCount > 0 && (
            <p className="text-[11px] text-[var(--text-muted)]">
              {hiddenQuoteCount} unverified AI quote
              {hiddenQuoteCount === 1 ? " was" : "s were"} automatically
              filtered out to ensure only exact text from your draft is shown.
            </p>
          )}
        </div>

        {/* Concrete Actions */}
        <div className="p-4 rounded-xl bg-[var(--sage-soft)]/50 border border-[var(--border-hairline)] space-y-2">
          <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)]">
            Actionable Next Steps
          </h4>
          <ul className="space-y-1.5 text-sm text-[var(--text-charcoal)]">
            {activeCriterion.improvementActions.map((act) => (
              <li key={act} className="flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-[var(--primary-forest)] shrink-0 mt-0.5" />
                <span>{act}</span>
              </li>
            ))}
          </ul>
        </div>
      </Card>
    </div>
  );
}
