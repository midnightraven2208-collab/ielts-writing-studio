import { useMemo, useState } from "react";
import { CheckCircle2, Clock, Sparkles } from "lucide-react";
import type { MicroChallengeItem } from "../../data/wallOfWins";
import { useStudio } from "../../hooks/useStudio";
import { toLocalDateKey } from "../../utils/streaks";
import { getDailyMicroChallenges } from "../../utils/wallOfWins";
import { Button, Card } from "../ui";

const TYPE_ACCENT: Record<MicroChallengeItem["type"], string> = {
  vocabulary: "text-[var(--gold-ink)] bg-[var(--gold-soft)]",
  collocation: "text-[var(--gold-ink)] bg-[var(--gold-soft)]",
  grammar_transformation: "text-[var(--blue-ink)] bg-[var(--blue-soft)]",
  sentence_correction: "text-[var(--blue-ink)] bg-[var(--blue-soft)]",
  topic_sentence: "text-[var(--sage-ink)] bg-[var(--sage-soft)]",
};

export function MicroChallenges() {
  const { wallOfWins, completeMicroChallenge, addNote, showToast } =
    useStudio();

  const todayKey = useMemo(() => toLocalDateKey(), []);
  const challenges = useMemo(() => getDailyMicroChallenges(), []);

  const [selectedOptions, setSelectedOptions] = useState<Record<string, number>>(
    {},
  );
  const [writtenDrafts, setWrittenDrafts] = useState<Record<string, string>>(
    {},
  );

  const completedMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of wallOfWins.completedMicroChallenges) {
      map.set(item.challengeId, item.userAnswer);
    }
    return map;
  }, [wallOfWins.completedMicroChallenges]);

  const completedTodayCount = challenges.filter((c) =>
    completedMap.has(c.id),
  ).length;

  const handleSubmitOption = (item: MicroChallengeItem) => {
    const chosenIndex = selectedOptions[item.id];
    if (chosenIndex === undefined || !item.options) {
      showToast({
        title: "Choose an option first",
        tone: "attention",
      });
      return;
    }
    const chosenText = item.options[chosenIndex] ?? "";
    if (
      item.correctOptionIndex !== undefined &&
      chosenIndex !== item.correctOptionIndex
    ) {
      showToast({
        title: "Close — compare the register",
        description:
          "Read why the other phrasing sounds more natural in academic prose, then try again.",
        tone: "attention",
      });
      return;
    }
    completeMicroChallenge({
      challengeId: item.id,
      challengeType: item.type,
      title: item.title,
      dateKey: todayKey,
      userAnswer: chosenText,
    });
    showToast({
      title: "Micro-challenge complete",
      description: item.typeLabel,
      tone: "success",
    });
  };

  const handleSubmitWritten = (item: MicroChallengeItem) => {
    const answer = (writtenDrafts[item.id] ?? "").trim();
    if (answer.length < 12) {
      showToast({
        title: "Write a complete sentence",
        description: "Draft at least one full revised sentence before checking.",
        tone: "attention",
      });
      return;
    }
    completeMicroChallenge({
      challengeId: item.id,
      challengeType: item.type,
      title: item.title,
      dateKey: todayKey,
      userAnswer: answer,
    });
    showToast({
      title: "Micro-challenge recorded",
      description: "Compare your sentence against the studio model below.",
      tone: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
            Daily 3-Minute Craft · {todayKey}
          </p>
          <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)]">
            Five Focused Micro-Challenges
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-2xl">
            Short, calm exercises across vocabulary, grammar transformation, topic sentences, collocations, and sentence correction.
          </p>
        </div>
        <div className="px-3.5 py-2 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-xs font-mono-num text-[var(--text-charcoal)]">
          {completedTodayCount} / {challenges.length} completed
        </div>
      </div>

      <div className="grid gap-5">
        {challenges.map((item) => {
          const savedAnswer = completedMap.get(item.id);
          const isCompleted = savedAnswer !== undefined;
          const isMultipleChoice = Boolean(item.options);

          return (
            <Card key={item.id} tone="elevated" padding="lg" className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span
                    className={`text-xs font-medium px-2.5 py-1 rounded-md ${TYPE_ACCENT[item.type]}`}
                  >
                    {item.typeLabel}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-mono-num text-[var(--text-muted)]">
                    <Clock className="w-3.5 h-3.5" aria-hidden="true" />
                    ≤ {item.estimatedMinutes} min
                  </span>
                </div>
                {isCompleted && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary-forest)]">
                    <CheckCircle2 className="w-4 h-4" />
                    Completed
                  </span>
                )}
              </div>

              <div>
                <h3 className="font-serif-display text-xl text-[var(--text-charcoal)]">
                  {item.title}
                </h3>
                <p className="text-sm text-[var(--text-muted)] mt-1">
                  {item.instruction}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-sm text-[var(--text-charcoal)] leading-relaxed">
                {item.sourceSentence}
              </div>

              {isMultipleChoice && item.options ? (
                <div className="space-y-3">
                  <div className="grid sm:grid-cols-2 gap-2.5">
                    {item.options.map((opt, idx) => {
                      const active = selectedOptions[item.id] === idx;
                      return (
                        <button
                          key={opt}
                          type="button"
                          onClick={() =>
                            setSelectedOptions((prev) => ({
                              ...prev,
                              [item.id]: idx,
                            }))
                          }
                          className={`text-left px-3.5 py-2.5 rounded-xl border text-sm transition-colors ${
                            active
                              ? "border-[var(--primary-forest)] bg-[var(--sage-soft)] text-[var(--text-charcoal)] font-medium"
                              : "border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] hover:border-[var(--border-strong)]"
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => handleSubmitOption(item)}
                    >
                      Check Answer
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <textarea
                    value={writtenDrafts[item.id] ?? savedAnswer ?? ""}
                    onChange={(e) =>
                      setWrittenDrafts((prev) => ({
                        ...prev,
                        [item.id]: e.target.value,
                      }))
                    }
                    rows={2}
                    placeholder="Write your refined sentence here..."
                    aria-label={item.title}
                    className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
                  />
                  <div className="flex justify-end">
                    <Button
                      size="sm"
                      onClick={() => handleSubmitWritten(item)}
                    >
                      {isCompleted ? "Update & Compare" : "Complete & Compare"}
                    </Button>
                  </div>
                </div>
              )}

              {isCompleted && (
                <div className="p-4 rounded-xl bg-[var(--sage-soft)] border border-[var(--border-hairline)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sage-ink)]">
                      <Sparkles className="w-3.5 h-3.5" />
                      Model Solution & Insight
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() =>
                        addNote({
                          title: item.title,
                          content: item.sampleAnswer,
                          definition: item.explanation,
                          example: item.sampleAnswer,
                          source: "Wall of Wins",
                          entryType: "expression",
                          collection: "Micro-Challenges",
                          tags: [item.type],
                        })
                      }
                    >
                      Save to Notebook
                    </Button>
                  </div>
                  <p className="text-sm font-medium text-[var(--text-charcoal)]">
                    {item.sampleAnswer}
                  </p>
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    {item.explanation}
                  </p>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
