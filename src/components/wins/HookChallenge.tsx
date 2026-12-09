import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  BookMarked,
  Bookmark,
  CheckCircle2,
  Clock,
  Info,
  MessageSquarePlus,
  Play,
  RotateCcw,
  Sparkles,
  ThumbsUp,
} from "lucide-react";
import {
  COMMUNITY_GUIDELINES,
  type SampleHookSubmission,
} from "../../data/wallOfWins";
import { useStudio } from "../../hooks/useStudio";
import { getDailyHookPrompt } from "../../utils/wallOfWins";
import { countWords } from "../../utils/xrayAnalyzer";
import { Accordion, Button, Card } from "../ui";

const HOOK_DURATION_MS = 60_000;

export function HookChallenge() {
  const {
    settings,
    wallOfWins,
    submitHookEntry,
    toggleSampleVote,
    addHookFeedback,
    toggleSavedWin,
    addNote,
    showToast,
  } = useStudio();

  const { dateKey, prompt } = useMemo(() => getDailyHookPrompt(), []);

  const todaysSubmissions = useMemo(
    () => wallOfWins.hookSubmissions.filter((s) => s.dateKey === dateKey),
    [wallOfWins.hookSubmissions, dateKey],
  );

  // Timer state using Date.now() timestamps so background tabs stay accurate
  const [phase, setPhase] = useState<"ready" | "writing" | "gallery">(() =>
    todaysSubmissions.length > 0 ? "gallery" : "ready",
  );
  const [startedAt, setStartedAt] = useState<number | null>(null);
  const [remainingMs, setRemainingMs] = useState<number>(HOOK_DURATION_MS);
  const [draftText, setDraftText] = useState("");
  const [showTip, setShowTip] = useState(false);

  // Structured feedback drawer state per sample card
  const [activeFeedbackTargetId, setActiveFeedbackTargetId] = useState<
    string | null
  >(null);
  const [whatWorked, setWhatWorked] = useState("");
  const [oneSuggestion, setOneSuggestion] = useState("");

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  useEffect(() => {
    if (phase !== "writing" || startedAt === null) {
      return;
    }
    const tick = () => {
      const elapsed = Date.now() - startedAt;
      const left = Math.max(0, HOOK_DURATION_MS - elapsed);
      setRemainingMs(left);
    };
    tick();
    const id = window.setInterval(tick, 200);
    return () => window.clearInterval(id);
  }, [phase, startedAt]);

  const remainingSeconds = Math.ceil(remainingMs / 1000);
  const wordCount = countWords(draftText);
  const progressFraction = Math.max(
    0,
    Math.min(1, remainingMs / HOOK_DURATION_MS),
  );
  const isFinalMoment = phase === "writing" && remainingSeconds <= 15;

  const handleStartHook = () => {
    setDraftText("");
    setRemainingMs(HOOK_DURATION_MS);
    setStartedAt(Date.now());
    setPhase("writing");
    window.setTimeout(() => {
      textareaRef.current?.focus();
    }, 50);
  };

  const handleSubmitHook = () => {
    const trimmed = draftText.trim();
    if (countWords(trimmed) < 8) {
      showToast({
        title: "Add a few more words",
        description:
          "Aim for at least one or two complete opening sentences (8+ words).",
        tone: "attention",
      });
      return;
    }
    const usedSec =
      startedAt !== null
        ? Math.min(60, Math.max(1, Math.round((Date.now() - startedAt) / 1000)))
        : 60;
    submitHookEntry({
      dateKey,
      promptId: prompt.id,
      promptTitle: prompt.topic,
      text: trimmed,
      wordCount: countWords(trimmed),
      timeUsedSeconds: usedSec,
    });
    setStartedAt(null);
    setPhase("gallery");
    showToast({
      title: "60-second hook saved",
      description: "Now compare openings and practise constructive feedback.",
      tone: "success",
    });
  };

  const handleSaveToNotebook = (sample: SampleHookSubmission) => {
    addNote({
      title: `${prompt.topic} opening (${sample.focusTag})`,
      content: sample.text,
      definition: `Model introduction pattern (${sample.focusTag}) for: ${prompt.promptText}`,
      example: sample.text,
      personalNote: `From Wall of Wins (${sample.authorLabel})`,
      source: "Wall of Wins",
      entryType: "expression",
      collection: "Opening Hooks",
      tags: ["introduction", "hook", prompt.topic.toLowerCase()],
    });
  };

  const handleSendFeedback = (
    event: React.FormEvent,
    sample: SampleHookSubmission,
  ) => {
    event.preventDefault();
    if (!whatWorked.trim() || !oneSuggestion.trim()) {
      showToast({
        title: "Complete both feedback fields",
        description:
          "Include what worked and one concrete suggestion so your review stays balanced.",
        tone: "attention",
      });
      return;
    }
    addHookFeedback({
      targetId: sample.id,
      targetAuthorLabel: sample.authorLabel,
      whatWorked: whatWorked.trim(),
      oneSuggestion: oneSuggestion.trim(),
    });
    setWhatWorked("");
    setOneSuggestion("");
    setActiveFeedbackTargetId(null);
  };

  return (
    <div className="space-y-8">
      {/* Daily Prompt + Timer Card */}
      <Card tone="elevated" padding="lg" className="space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5 text-xs">
              <span className="font-mono-num uppercase tracking-wider text-[var(--primary-forest)] font-medium">
                Today's Hook · {dateKey}
              </span>
              <span className="text-[var(--warm-gray)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--text-muted)]">{prompt.taskType}</span>
              <span className="text-[var(--warm-gray)]" aria-hidden="true">
                ·
              </span>
              <span className="text-[var(--text-muted)]">{prompt.topic}</span>
            </div>
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)] leading-snug">
              60-Second Hook Challenge
            </h2>
          </div>

          <div
            className={`flex items-center gap-3 px-4 py-2 rounded-xl border transition-colors ${
              isFinalMoment
                ? "border-[var(--amber)] bg-[var(--amber-soft)] text-[var(--amber-ink)]"
                : phase === "writing"
                  ? "border-[var(--dusty-blue)] bg-[var(--blue-soft)] text-[var(--blue-ink)]"
                  : "border-[var(--border-hairline)] bg-[var(--surface-cream)] text-[var(--text-charcoal)]"
            }`}
          >
            <Clock className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="font-mono-num text-lg font-medium tabular-nums">
              00:{String(remainingSeconds).padStart(2, "0")}
            </span>
          </div>
        </div>

        <blockquote className="p-4 sm:p-5 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-base sm:text-[17px] leading-relaxed text-[var(--text-charcoal)]">
          {prompt.promptText}
        </blockquote>

        {/* Subtle progress strip while active */}
        {phase === "writing" && (
          <div
            className="h-1.5 w-full rounded-full bg-[var(--surface-cream)] overflow-hidden"
            aria-hidden="true"
          >
            <div
              className={`h-full transition-all duration-200 ${
                isFinalMoment ? "bg-[var(--amber)]" : "bg-[var(--dusty-blue)]"
              } ${settings.reduceMotion ? "" : "ease-linear"}`}
              style={{ width: `${Math.round(progressFraction * 100)}%` }}
            />
          </div>
        )}

        {phase === "ready" && (
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Give yourself 60 calm seconds to draft a 2–3 sentence introduction:
              ground the context and state a clear stance. No full essay needed.
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <Button size="lg" onClick={handleStartHook}>
                <Play className="w-4 h-4" />
                Start 60-Second Hook
              </Button>
              <Button
                variant="secondary"
                size="md"
                onClick={() => setShowTip((prev) => !prev)}
              >
                <Sparkles className="w-4 h-4" />
                {showTip ? "Hide Opening Hint" : "Show Opening Hint"}
              </Button>
              <Button
                variant="ghost"
                size="md"
                onClick={() => setPhase("gallery")}
              >
                Browse Sample Openings
              </Button>
            </div>
            {showTip && (
              <p className="text-sm text-[var(--text-charcoal)] bg-[var(--sage-soft)] border border-[var(--border-hairline)] rounded-xl p-3.5">
                {prompt.hookTip}
              </p>
            )}
          </div>
        )}

        {phase === "writing" && (
          <div className="space-y-3">
            <label
              htmlFor="hook-editor"
              className="block text-xs font-medium uppercase tracking-wider text-[var(--text-muted)]"
            >
              Your 2–3 sentence introduction
            </label>
            <textarea
              id="hook-editor"
              ref={textareaRef}
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              rows={5}
              placeholder="Write your calm opening paragraph here..."
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-4 py-3.5 text-[17px] leading-[1.7] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
            />
            {remainingSeconds === 0 && (
              <p className="text-xs text-[var(--amber-ink)] bg-[var(--amber-soft)] px-3 py-2 rounded-lg">
                60 seconds elapsed — finish your final clause smoothly and submit whenever ready.
              </p>
            )}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {wordCount} word{wordCount === 1 ? "" : "s"} · target 35–60 words
              </span>
              <div className="flex flex-wrap items-center gap-2.5">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setStartedAt(null);
                    setRemainingMs(HOOK_DURATION_MS);
                    setPhase("ready");
                  }}
                >
                  Cancel
                </Button>
                <Button size="md" onClick={handleSubmitHook}>
                  <CheckCircle2 className="w-4 h-4" />
                  Save Hook & Explore Samples
                </Button>
              </div>
            </div>
          </div>
        )}

        {phase === "gallery" && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <p className="text-sm text-[var(--text-muted)]">
              {todaysSubmissions.length > 0
                ? `You have saved ${todaysSubmissions.length} opening${todaysSubmissions.length === 1 ? "" : "s"} for today's prompt.`
                : "Ready to try writing your own 60-second introduction?"}
            </p>
            <Button variant="secondary" size="sm" onClick={handleStartHook}>
              <RotateCcw className="w-3.5 h-3.5" />
              {todaysSubmissions.length > 0 ? "Try Another 60s Hook" : "Start 60-Second Hook"}
            </Button>
          </div>
        )}
      </Card>

      {/* Community Guidelines */}
      <Accordion
        items={[
          {
            id: "community-guidelines",
            title: "Community & Peer-Review Guidelines",
            accent: "sage",
            content: (
              <ul className="space-y-2 text-sm text-[var(--text-muted)] list-disc pl-5">
                {COMMUNITY_GUIDELINES.map((line, i) => (
                  <li key={i} className="leading-relaxed">
                    {line}
                  </li>
                ))}
              </ul>
            ),
          },
        ]}
      />

      {/* User's Saved Hooks for Today */}
      {todaysSubmissions.length > 0 && (
        <section aria-labelledby="your-hooks-heading" className="space-y-3">
          <h3
            id="your-hooks-heading"
            className="font-serif-display text-2xl text-[var(--text-charcoal)]"
          >
            Your openings today
          </h3>
          <div className="grid gap-4">
            {todaysSubmissions.map((sub) => (
              <Card key={sub.id} tone="cream" padding="md" className="space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span className="font-medium text-[var(--primary-forest)]">
                    You · Local Studio Draft
                  </span>
                  <span className="font-mono-num">
                    {sub.wordCount} words · {sub.timeUsedSeconds}s
                  </span>
                </div>
                <p className="text-[15.5px] leading-relaxed text-[var(--text-charcoal)]">
                  {sub.text}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Sample Submissions Gallery */}
      <section aria-labelledby="sample-openings-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3
              id="sample-openings-heading"
              className="font-serif-display text-2xl text-[var(--text-charcoal)]"
            >
              Opening Gallery
            </h3>
            <p className="text-sm text-[var(--text-muted)] mt-0.5">
              Compare how different writers open the same prompt. Vote on clarity and relevance, or practise structured feedback.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs text-[var(--text-muted)] bg-[var(--surface-cream)] border border-[var(--border-hairline)] px-3 py-1.5 rounded-lg">
            <Info className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
            Offline showcase · All peers labelled "Sample writer"
          </span>
        </div>

        <div className="grid gap-5">
          {prompt.samples.map((sample) => {
            const votes = wallOfWins.sampleVotes[sample.id] ?? {
              clarity: false,
              relevance: false,
            };
            const isSaved = wallOfWins.savedWinIds.includes(sample.id);
            const userFeedbackForSample = wallOfWins.feedbackGiven.filter(
              (fb) => fb.targetId === sample.id,
            );
            const allFeedback = [
              ...userFeedbackForSample.map((f) => ({
                id: f.id,
                authorLabel: "Your feedback note",
                whatWorked: f.whatWorked,
                oneSuggestion: f.oneSuggestion,
              })),
              ...sample.sampleFeedback,
            ];

            return (
              <Card
                key={sample.id}
                tone="elevated"
                padding="lg"
                className="space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="text-xs font-medium px-2.5 py-1 rounded-md bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-[var(--text-charcoal)]">
                      {sample.authorLabel}
                    </span>
                    <span className="text-xs text-[var(--text-muted)]">
                      {sample.focusTag}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleSaveToNotebook(sample)}
                      title="Save opening pattern to Notebook"
                    >
                      <BookMarked className="w-3.5 h-3.5" />
                      Notebook
                    </Button>
                    <Button
                      variant={isSaved ? "secondary" : "ghost"}
                      size="sm"
                      onClick={() => toggleSavedWin(sample.id)}
                      aria-pressed={isSaved}
                    >
                      <Bookmark
                        className={`w-3.5 h-3.5 ${isSaved ? "fill-current" : ""}`}
                      />
                      {isSaved ? "Saved" : "Save Win"}
                    </Button>
                  </div>
                </div>

                <p className="text-[16px] leading-[1.7] text-[var(--text-charcoal)]">
                  {sample.text}
                </p>

                {/* Clarity & Relevance voting + feedback trigger */}
                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <Button
                      variant={votes.clarity ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => toggleSampleVote(sample.id, "clarity")}
                      aria-pressed={votes.clarity}
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      Clarity{" "}
                      <span className="font-mono-num">
                        ({sample.clarityCount + (votes.clarity ? 1 : 0)})
                      </span>
                    </Button>
                    <Button
                      variant={votes.relevance ? "primary" : "secondary"}
                      size="sm"
                      onClick={() => toggleSampleVote(sample.id, "relevance")}
                      aria-pressed={votes.relevance}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Relevance{" "}
                      <span className="font-mono-num">
                        ({sample.relevanceCount + (votes.relevance ? 1 : 0)})
                      </span>
                    </Button>
                  </div>

                  <Button
                    variant="subtle"
                    size="sm"
                    onClick={() => {
                      setActiveFeedbackTargetId((prev) =>
                        prev === sample.id ? null : sample.id,
                      );
                      setWhatWorked("");
                      setOneSuggestion("");
                    }}
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" />
                    Leave Structured Feedback
                  </Button>
                </div>

                {/* Structured Feedback Form */}
                {activeFeedbackTargetId === sample.id && (
                  <form
                    onSubmit={(e) => handleSendFeedback(e, sample)}
                    className="p-4 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] space-y-3"
                  >
                    <p className="text-xs font-medium text-[var(--primary-forest)]">
                      Structured Peer Feedback · {sample.authorLabel}
                    </p>
                    <div>
                      <label
                        htmlFor={`worked-${sample.id}`}
                        className="block text-xs font-medium text-[var(--text-charcoal)] mb-1"
                      >
                        1. What worked well
                      </label>
                      <input
                        id={`worked-${sample.id}`}
                        type="text"
                        value={whatWorked}
                        onChange={(e) => setWhatWorked(e.target.value)}
                        placeholder="e.g. Immediate concession before stating the thesis..."
                        className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm text-[var(--text-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
                      />
                    </div>
                    <div>
                      <label
                        htmlFor={`suggestion-${sample.id}`}
                        className="block text-xs font-medium text-[var(--text-charcoal)] mb-1"
                      >
                        2. One specific suggestion
                      </label>
                      <input
                        id={`suggestion-${sample.id}`}
                        type="text"
                        value={oneSuggestion}
                        onChange={(e) => setOneSuggestion(e.target.value)}
                        placeholder="e.g. Name one concrete service that improves in smaller towns..."
                        className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm text-[var(--text-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
                      />
                    </div>
                    <div className="flex justify-end gap-2">
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setActiveFeedbackTargetId(null)}
                      >
                        Cancel
                      </Button>
                      <Button type="submit" size="sm">
                        Save Feedback
                      </Button>
                    </div>
                  </form>
                )}

                {/* Existing Feedback Notes */}
                {allFeedback.length > 0 && (
                  <div className="space-y-2 pt-1">
                    {allFeedback.map((fb) => (
                      <div
                        key={fb.id}
                        className="rounded-lg bg-[var(--surface-cream)] px-3.5 py-2.5 text-xs space-y-1 border border-[var(--border-hairline)]"
                      >
                        <span className="font-medium text-[var(--primary-forest)] block">
                          {fb.authorLabel}
                        </span>
                        <p className="text-[var(--text-charcoal)]">
                          <strong>What worked:</strong> {fb.whatWorked}
                        </p>
                        <p className="text-[var(--text-muted)]">
                          <strong>One suggestion:</strong> {fb.oneSuggestion}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            );
          })}
        </div>
      </section>
    </div>
  );
}
