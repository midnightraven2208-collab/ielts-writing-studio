import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Dna, Sparkles } from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import {
  MIN_ESSAYS_FOR_DNA,
  analyzeWritingDna,
  collectUniqueUserEssays,
} from "../../utils/writingDna";
import { Button, Card } from "../ui";

export function WritingDnaPanel() {
  const { savedEssays, evaluations } = useStudio();

  const essaySources = useMemo(
    () => collectUniqueUserEssays(savedEssays, evaluations),
    [savedEssays, evaluations],
  );

  const report = useMemo(
    () => analyzeWritingDna(essaySources, evaluations),
    [essaySources, evaluations],
  );

  if (!report.isReady) {
    const remaining = report.minimumRequired - report.essayCount;
    return (
      <Card tone="elevated" padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
              <Dna className="w-4 h-4" />
              Writing DNA
            </div>
            <h2 className="font-serif-display text-3xl text-[var(--text-charcoal)]">
              Requires at least {MIN_ESSAYS_FOR_DNA} saved essays for honest patterns
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Analysing vocabulary diversity, repeated sentence openings, and sentence rhythm from one or two drafts produces misleading noise. Complete{" "}
              <strong className="text-[var(--text-charcoal)]">
                {remaining} more essay{remaining === 1 ? "" : "s"}
              </strong>{" "}
              in The Arena or submit essays in Examiner's Mind to unlock your personal Writing DNA.
            </p>
          </div>
          <div className="px-4 py-2.5 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-center">
            <span className="font-mono-num text-2xl font-medium text-[var(--text-charcoal)] block">
              {report.essayCount} / {report.minimumRequired}
            </span>
            <span className="text-xs text-[var(--text-muted)]">
              unique essays
            </span>
          </div>
        </div>

        {/* Simple honest progress track */}
        <div className="h-2 rounded-full bg-[var(--surface-cream)] overflow-hidden">
          <div
            className="h-full bg-[var(--primary-forest)] transition-all"
            style={{
              width: `${Math.round((report.essayCount / report.minimumRequired) * 100)}%`,
            }}
          />
        </div>

        {essaySources.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]">
              Essays already included
            </p>
            <ul className="space-y-1.5 text-sm text-[var(--text-charcoal)]">
              {essaySources.map((src) => (
                <li
                  key={src.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)]"
                >
                  <span className="truncate">{src.title}</span>
                  <span className="text-xs text-[var(--text-muted)] shrink-0">
                    {src.source === "arena" ? "The Arena" : "Examiner's Mind"}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <Link to="/arena">
            <Button size="md">
              Write in The Arena
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Link to="/examiners-mind">
            <Button variant="secondary" size="md">
              Evaluate an Essay
            </Button>
          </Link>
        </div>
      </Card>
    );
  }

  const maxWordCount = report.mostUsedWords[0]?.count ?? 1;

  return (
    <div className="space-y-6">
      {/* Personal Evidence-Cited Recommendation */}
      <Card tone="elevated" padding="lg" className="space-y-3 border-[var(--primary-forest)]">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
            <Sparkles className="w-4 h-4" />
            Personal Pattern Observation
          </span>
          <span className="font-mono-num text-xs text-[var(--text-muted)]">
            Based on {report.essayCount} unique essays · {report.totalWords} words
          </span>
        </div>
        <p className="text-base sm:text-[17px] leading-relaxed text-[var(--text-charcoal)]">
          {report.personalRecommendation}
        </p>
      </Card>

      {/* Core Metrics Row */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            Vocabulary Diversity
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {report.vocabularyDiversity.ttrPercent}%
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            {report.vocabularyDiversity.uniqueLemmas} unique word families ·{" "}
            {report.vocabularyDiversity.label}
          </p>
        </Card>
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            Average Sentence Length
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {report.sentenceLengthDistribution.averageLength} words
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Across {report.sentenceLengthDistribution.totalSentences} analysed sentences
          </p>
        </Card>
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            Average Draft Length
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {report.averageEssayWords} words
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Across {report.essayCount} saved essays
          </p>
        </Card>
      </div>

      {/* Sentence-Length Rhythm Visual */}
      <Card tone="elevated" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
              Sentence-Length Rhythm
            </h3>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Band 8 writing blends crisp claims with controlled medium and multi-clause sentences.
            </p>
          </div>
        </div>

        <svg
          viewBox="0 0 600 28"
          className="w-full h-7 rounded-lg overflow-hidden"
          role="img"
          aria-label={`Sentence length distribution: ${report.sentenceLengthDistribution.shortPct}% short, ${report.sentenceLengthDistribution.mediumPct}% medium, ${report.sentenceLengthDistribution.longPct}% long`}
        >
          <rect
            x="0"
            y="0"
            width={report.sentenceLengthDistribution.shortPct * 6}
            height="28"
            fill="var(--dusty-blue)"
          />
          <rect
            x={report.sentenceLengthDistribution.shortPct * 6}
            y="0"
            width={report.sentenceLengthDistribution.mediumPct * 6}
            height="28"
            fill="var(--primary-forest)"
          />
          <rect
            x={
              (report.sentenceLengthDistribution.shortPct +
                report.sentenceLengthDistribution.mediumPct) *
              6
            }
            y="0"
            width={report.sentenceLengthDistribution.longPct * 6}
            height="28"
            fill="var(--gold)"
          />
        </svg>

        <div className="grid sm:grid-cols-3 gap-3 text-xs">
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--surface-cream)]">
            <span className="inline-flex items-center gap-2 text-[var(--text-charcoal)]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[var(--dusty-blue)]" />
              Short (≤ 10 words)
            </span>
            <span className="font-mono-num text-[var(--text-muted)]">
              {report.sentenceLengthDistribution.shortCount} (
              {report.sentenceLengthDistribution.shortPct}%)
            </span>
          </div>
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--surface-cream)]">
            <span className="inline-flex items-center gap-2 text-[var(--text-charcoal)]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[var(--primary-forest)]" />
              Medium (11–22 words)
            </span>
            <span className="font-mono-num text-[var(--text-muted)]">
              {report.sentenceLengthDistribution.mediumCount} (
              {report.sentenceLengthDistribution.mediumPct}%)
            </span>
          </div>
          <div className="flex items-center justify-between p-2.5 rounded-lg bg-[var(--surface-cream)]">
            <span className="inline-flex items-center gap-2 text-[var(--text-charcoal)]">
              <span className="w-2.5 h-2.5 rounded-sm bg-[var(--gold)]" />
              Long (23+ words)
            </span>
            <span className="font-mono-num text-[var(--text-muted)]">
              {report.sentenceLengthDistribution.longCount} (
              {report.sentenceLengthDistribution.longPct}%)
            </span>
          </div>
        </div>
      </Card>

      {/* Two-column detailed DNA breakdowns */}
      <div className="grid md:grid-cols-2 gap-6">
        {/* Most-Used Words */}
        <Card tone="elevated" padding="lg" className="space-y-4">
          <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
            Most-Used Content Words
          </h3>
          <div className="space-y-2.5">
            {report.mostUsedWords.map((item) => (
              <div key={item.word} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-[var(--text-charcoal)]">
                    {item.word}
                  </span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    {item.count}× across {item.essayAppearances} essay
                    {item.essayAppearances === 1 ? "" : "s"}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-cream)] overflow-hidden">
                  <div
                    className="h-full bg-[var(--gold)]"
                    style={{
                      width: `${Math.round((item.count / maxWordCount) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>

        {/* Repeated Openings & Linkers */}
        <div className="space-y-6">
          <Card tone="elevated" padding="lg" className="space-y-3">
            <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
              Repeated Sentence Openings
            </h3>
            {report.repeatedOpenings.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Nice variety — no two-word sentence opener was repeated frequently across your drafts.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {report.repeatedOpenings.map((op) => (
                  <span
                    key={op.opening}
                    className="px-3 py-1.5 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-xs text-[var(--text-charcoal)]"
                  >
                    "{op.opening}..."{" "}
                    <strong className="font-mono-num text-[var(--primary-forest)]">
                      {op.count}×
                    </strong>
                  </span>
                ))}
              </div>
            )}
          </Card>

          <Card tone="elevated" padding="lg" className="space-y-3">
            <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
              Cohesive Linkers Used
            </h3>
            {report.linkerUsage.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                No common explicit linkers detected — you may be relying on implicit referencing or brief sentences.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {report.linkerUsage.map((l) => (
                  <span
                    key={l.linker}
                    className="px-3 py-1.5 rounded-lg bg-[var(--blue-soft)] border border-[var(--border-hairline)] text-xs text-[var(--blue-ink)]"
                  >
                    {l.linker}{" "}
                    <strong className="font-mono-num">{l.count}×</strong>
                  </span>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Common Improvement / Error Categories */}
      <Card tone="cream" padding="lg" className="space-y-4">
        <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
          Recurring Attention Areas
        </h3>
        {report.commonErrorCategories.length === 0 ? (
          <p className="text-sm text-[var(--text-muted)]">
            No recurring surface issues flagged across your saved drafts yet. Run an evaluation in Examiner's Mind for deeper criterion feedback.
          </p>
        ) : (
          <div className="grid sm:grid-cols-2 gap-4">
            {report.commonErrorCategories.map((err) => (
              <div
                key={err.category}
                className="p-4 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border-hairline)] space-y-1.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-medium text-[var(--text-charcoal)]">
                    {err.category}
                  </span>
                  <span className="font-mono-num text-xs text-[var(--amber-ink)] bg-[var(--amber-soft)] px-2 py-0.5 rounded">
                    {err.count} signal{err.count === 1 ? "" : "s"}
                  </span>
                </div>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {err.hint}
                </p>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
