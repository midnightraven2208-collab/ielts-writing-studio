import { useMemo, useState } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  ChevronRight,
  Dice5,
  Eye,
  Lightbulb,
  RefreshCw,
  Sparkles,
  WifiOff,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import {
  EssayEvaluationServiceError,
  buildDemoRewriteFeedback,
  evaluateRewriteAttempt,
} from "../../services/gemini/evaluateEssay";
import { buildWordDiff } from "../../services/gemini/evaluationPrompt";
import type {
  EssayEvaluation,
  ExaminerCriterionKey,
  ExaminerTaskType,
  RewriteFeedbackResult,
} from "../../types/studio";
import { Button, Card, EmptyState, Skeleton } from "../ui";

interface RouletteTarget {
  id: string;
  original: string;
  criterion: ExaminerCriterionKey;
  issueTypeHint: string;
  strategyHint: string;
  partialExampleHint: string;
  optionalModelRewrite: string;
}

const DEFAULT_STRATEGIES: Record<ExaminerCriterionKey, string> = {
  task: "Anchor the claim directly to the prompt question and name a specific real-world cause or consequence.",
  coherence:
    "Connect this sentence cleanly to the preceding idea using a summary noun ('this shift') or a logical contrast marker.",
  lexical:
    "Replace broad adjectives or vague nouns with a natural verb-noun collocation.",
  grammar:
    "Vary clause rhythm—try combining two short clauses with 'although', 'whereas', or a participle opening.",
};

function buildPartialHint(sentence: string, model: string): string {
  const words = model.trim().split(/\s+/);
  if (words.length <= 4) {
    return `Start with: "${words.slice(0, 2).join(" ")}..." and complete the cause clearly.`;
  }
  const starter = words.slice(0, Math.min(5, Math.floor(words.length / 2))).join(" ");
  if (starter.toLowerCase() === sentence.trim().split(/\s+/).slice(0, 5).join(" ").toLowerCase()) {
    return `Try opening with a framing clause before "${words.slice(3, 7).join(" ")}..."`;
  }
  return `Try starting along these lines: "${starter}..."`;
}

interface RewriteRouletteProps {
  essayText: string;
  taskType: ExaminerTaskType;
  evaluation: EssayEvaluation;
}

export function RewriteRoulette({
  essayText,
  taskType,
  evaluation,
}: RewriteRouletteProps) {
  const { logActivity, saveBeforeAfter } = useStudio();

  const targets = useMemo<RouletteTarget[]>(() => {
    const paragraphs = essayText
      .split(/\n\s*\n/)
      .map((p) => p.trim())
      .filter(Boolean);

    const targetParaIdx = Math.max(
      0,
      Math.min(paragraphs.length - 1, evaluation.weakestParagraph.paragraphNumber - 1),
    );
    const targetPara = paragraphs[targetParaIdx] ?? essayText.trim();
    const paraSentences = targetPara
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 10);

    const allSentences = essayText
      .split(/(?<=[.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 10);

    const pool = [...paraSentences];
    for (const s of allSentences) {
      if (pool.length >= 4) break;
      if (!pool.includes(s)) pool.push(s);
    }

    return pool.slice(0, 4).map((sentence, idx) => {
      const matchedFlag = evaluation.flaggedSentences.find(
        (f) =>
          sentence.includes(f.original) || f.original.includes(sentence),
      );
      const criterion: ExaminerCriterionKey =
        matchedFlag?.criterion ??
        (idx === 0
          ? "task"
          : idx === 1
            ? "coherence"
            : idx === 2
              ? "lexical"
              : "grammar");

      const model =
        matchedFlag?.suggestedRevision ??
        sentence
          .replace(/\bvery\s+/gi, "")
          .replace(/\ba lot of\b/gi, "considerable")
          .replace(/\bnowadays\b/gi, "increasingly");

      return {
        id: `roulette-${idx}`,
        original: sentence,
        criterion,
        issueTypeHint:
          matchedFlag?.issue ??
          `Focus area: ${criterion.toUpperCase()} — examine whether this sentence is specific and well linked to its paragraph.`,
        strategyHint: DEFAULT_STRATEGIES[criterion],
        partialExampleHint: buildPartialHint(sentence, model),
        optionalModelRewrite: model,
      };
    });
  }, [essayText, evaluation]);

  const [activeIdx, setActiveIdx] = useState(0);
  const [hintStep, setHintStep] = useState<Record<string, number>>({});
  const [revealModel, setRevealModel] = useState<Record<string, boolean>>({});
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [feedbackMap, setFeedbackMap] = useState<
    Record<string, RewriteFeedbackResult>
  >({});
  const [feedbackError, setFeedbackError] = useState<{
    message: string;
    offline: boolean;
  } | null>(null);
  const [loadingFeedback, setLoadingFeedback] = useState(false);

  const activeTarget = targets[activeIdx] ?? null;

  if (!activeTarget) {
    return (
      <EmptyState
        title="No sentences ready for Roulette"
        description="Submit a longer paragraph to unlock sentence-by-sentence rewrite practice."
      />
    );
  }

  const currentHintLevel = hintStep[activeTarget.id] ?? 0;
  const currentDraft = drafts[activeTarget.id] ?? "";
  const currentFeedback = feedbackMap[activeTarget.id] ?? null;
  const isModelVisible = Boolean(revealModel[activeTarget.id]);

  const handleSubmitRewrite = async () => {
    if (currentDraft.trim().length < 5) {
      return;
    }
    setLoadingFeedback(true);
    setFeedbackError(null);
    try {
      const res = await evaluateRewriteAttempt({
        taskType,
        criterion: activeTarget.criterion,
        originalSentence: activeTarget.original,
        studentRewrite: currentDraft.trim(),
      });
      setFeedbackMap((prev) => ({ ...prev, [activeTarget.id]: res }));
      logActivity({
        type: "rewrite_completed",
        skill:
          activeTarget.criterion === "task"
            ? "task_response"
            : activeTarget.criterion,
        result: `Rewrote sentence in Paragraph ${evaluation.weakestParagraph.paragraphNumber}`,
      });
    } catch (err) {
      if (err instanceof EssayEvaluationServiceError) {
        setFeedbackError({
          message: err.message,
          offline: err.code === "OFFLINE",
        });
      } else {
        setFeedbackError({
          message: "Could not compare your rewrite right now. Please retry.",
          offline: false,
        });
      }
    } finally {
      setLoadingFeedback(false);
    }
  };

  const handleDemoRewriteReview = () => {
    if (currentDraft.trim().length < 5) {
      return;
    }
    setFeedbackError(null);
    const demoRes = buildDemoRewriteFeedback({
      taskType,
      criterion: activeTarget.criterion,
      originalSentence: activeTarget.original,
      studentRewrite: currentDraft.trim(),
    });
    setFeedbackMap((prev) => ({ ...prev, [activeTarget.id]: demoRes }));
  };

  const diffTokens = currentFeedback
    ? buildWordDiff(activeTarget.original, currentDraft)
    : [];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)] flex items-center gap-2">
          <Dice5 className="w-5 h-5 text-[var(--primary-forest)]" />
          Rewrite Roulette · Paragraph{" "}
          <span className="font-mono-num">
            {evaluation.weakestParagraph.paragraphNumber}
          </span>
        </h2>
        <p className="mt-1 text-sm text-[var(--text-muted)] max-w-2xl">
          Targeted practice from your weakest paragraph. Use the step-by-step
          hint ladder first—no full rewrite is shown unless you explicitly
          request it.
        </p>
      </div>

      {/* Sentence Selector Strip */}
      <div className="flex flex-wrap gap-2">
        {targets.map((t, idx) => {
          const done = Boolean(feedbackMap[t.id]);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveIdx(idx)}
              className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                idx === activeIdx
                  ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-[var(--primary-forest)]"
                  : "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              }`}
            >
              Target {idx + 1} · {t.criterion}
              {done ? " ✓" : ""}
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Original + Hint Ladder */}
        <Card padding="lg" className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Original sentence to strengthen
            </p>
            <p className="mt-2 p-4 rounded-xl bg-[var(--surface-cream)] text-sm text-[var(--text-charcoal)] leading-relaxed">
              “{activeTarget.original}”
            </p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-[var(--gold)]" />
                Hint Ladder ({currentHintLevel}/3 revealed)
              </p>
              {currentHintLevel < 3 && (
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() =>
                    setHintStep((prev) => ({
                      ...prev,
                      [activeTarget.id]: Math.min(3, currentHintLevel + 1),
                    }))
                  }
                >
                  Next hint
                  <ChevronRight className="w-3.5 h-3.5" />
                </Button>
              )}
            </div>

            {currentHintLevel >= 1 && (
              <div className="p-3 rounded-lg bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-xs">
                <span className="font-semibold text-[var(--amber-ink)]">
                  1. Issue type:
                </span>{" "}
                {activeTarget.issueTypeHint}
              </div>
            )}
            {currentHintLevel >= 2 && (
              <div className="p-3 rounded-lg bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-xs">
                <span className="font-semibold text-[var(--primary-forest)]">
                  2. Strategy:
                </span>{" "}
                {activeTarget.strategyHint}
              </div>
            )}
            {currentHintLevel >= 3 && (
              <div className="p-3 rounded-lg bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-xs">
                <span className="font-semibold text-[var(--blue-ink)]">
                  3. Partial starter:
                </span>{" "}
                {activeTarget.partialExampleHint}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-[var(--border-hairline)] space-y-2">
            {!isModelVisible ? (
              <button
                type="button"
                onClick={() =>
                  setRevealModel((prev) => ({
                    ...prev,
                    [activeTarget.id]: true,
                  }))
                }
                className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer"
              >
                <Eye className="w-3.5 h-3.5" />
                Reveal full sample rewrite (optional)
              </button>
            ) : (
              <div className="p-3 rounded-lg bg-[var(--sage-soft)]/50 text-xs space-y-1">
                <p className="font-semibold text-[var(--primary-forest)]">
                  Optional sample rewrite
                </p>
                <p className="italic text-[var(--text-charcoal)]">
                  “{activeTarget.optionalModelRewrite}”
                </p>
              </div>
            )}
          </div>
        </Card>

        {/* Right: Student Rewrite Box + Feedback Comparison */}
        <Card padding="lg" className="lg:col-span-7 space-y-5">
          <div className="space-y-2">
            <label
              htmlFor="roulette-rewrite-input"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Write your improved version in your own voice
            </label>
            <textarea
              id="roulette-rewrite-input"
              rows={4}
              value={currentDraft}
              onChange={(e) =>
                setDrafts((prev) => ({
                  ...prev,
                  [activeTarget.id]: e.target.value,
                }))
              }
              placeholder="Draft a clearer, tighter version of the sentence..."
              className="w-full px-4 py-3 text-[15px] leading-relaxed rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
            />
            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <Button
                onClick={handleSubmitRewrite}
                disabled={loadingFeedback || currentDraft.trim().length < 5}
              >
                <Sparkles className="w-3.5 h-3.5" />
                {loadingFeedback ? "Comparing..." : "Compare my rewrite"}
              </Button>
              {currentDraft.trim().length >= 5 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() =>
                    saveBeforeAfter({
                      criterion: activeTarget.criterion,
                      original: activeTarget.original,
                      revised: currentDraft.trim(),
                      issue: activeTarget.issueTypeHint,
                      whyItWorks:
                        currentFeedback?.mentorSummary ||
                        "Manual Rewrite Roulette revision.",
                      source: "rewrite_roulette",
                      taskType,
                    })
                  }
                >
                  <BookmarkPlus className="w-3.5 h-3.5" />
                  Save to Before & After Museum
                </Button>
              )}
            </div>
          </div>

          {loadingFeedback && <Skeleton lines={4} />}

          {!loadingFeedback && feedbackError && (
            <div
              role="alert"
              className="p-4 rounded-xl border border-[var(--amber)]/55 bg-[var(--amber-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-charcoal)]"
            >
              <div className="flex items-start gap-2">
                {feedbackError.offline ? (
                  <WifiOff className="w-4 h-4 text-[var(--amber-ink)] shrink-0 mt-0.5" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-[var(--amber-ink)] shrink-0 mt-0.5" />
                )}
                <div>
                  {feedbackError.offline && (
                    <p className="font-mono-num text-[11px] font-semibold uppercase text-[var(--amber-ink)]">
                      OFFLINE
                    </p>
                  )}
                  <p>{feedbackError.message}</p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDemoRewriteReview}
                >
                  Preview Demo Review
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={handleSubmitRewrite}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry
                </Button>
              </div>
            </div>
          )}

          {!loadingFeedback && currentFeedback && (
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)]">
                  Original vs Your Rewrite
                </p>
                <div className="flex items-center gap-2">
                  {currentFeedback.mode === "ai" ? (
                    <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-[var(--blue-soft)] text-[var(--blue-ink)]">
                      AI review · not an official IELTS result
                    </span>
                  ) : (
                    <span className="text-[11px] font-mono-num px-2 py-0.5 rounded bg-[var(--amber-soft)] text-[var(--amber-ink)]">
                      DEMO MODE
                    </span>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-sm leading-relaxed flex flex-wrap gap-x-1.5 gap-y-1">
                {diffTokens.map((tok, i) =>
                  tok.type === "equal" ? (
                    <span key={`${i}-${tok.text}`}>{tok.text}</span>
                  ) : tok.type === "removed" ? (
                    <del
                      key={`${i}-${tok.text}`}
                      className="px-1 rounded bg-[var(--amber-soft)] text-[var(--amber-ink)] line-through decoration-[var(--amber)]"
                    >
                      {tok.text}
                    </del>
                  ) : (
                    <ins
                      key={`${i}-${tok.text}`}
                      className="px-1 rounded bg-[var(--sage-soft)] text-[var(--sage-ink)] no-underline font-medium"
                    >
                      {tok.text}
                    </ins>
                  ),
                )}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div className="p-3.5 rounded-xl bg-[var(--sage-soft)]/40 space-y-1.5">
                  <p className="font-semibold text-[var(--primary-forest)]">
                    What improved
                  </p>
                  <ul className="space-y-1 text-[var(--text-charcoal)]">
                    {currentFeedback.improvements.map((imp) => (
                      <li key={imp}>• {imp}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-3.5 rounded-xl bg-[var(--surface-cream)] space-y-1.5">
                  <p className="font-semibold text-[var(--amber-ink)]">
                    Things still worth checking
                  </p>
                  {currentFeedback.remainingIssues.length === 0 ? (
                    <p className="text-[var(--text-muted)]">
                      Clean and natural—no obvious slips remaining.
                    </p>
                  ) : (
                    <ul className="space-y-1 text-[var(--text-charcoal)]">
                      {currentFeedback.remainingIssues.map((iss) => (
                        <li key={iss}>• {iss}</li>
                      ))}
                    </ul>
                  )}
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-xs space-y-1">
                <p className="font-medium text-[var(--text-charcoal)]">
                  Criteria that may benefit:{" "}
                  <span className="text-[var(--primary-forest)]">
                    {currentFeedback.benefitingCriteria.join(" · ")}
                  </span>
                </p>
                <p className="text-[var(--text-muted)]">
                  {currentFeedback.mentorSummary} Revisions like this build
                  consistency over time, though no single sentence rewrite
                  guarantees a specific band increase.
                </p>
              </div>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
