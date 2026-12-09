import React, { useEffect, useState } from "react";
import {
  AlertCircle,
  BookmarkPlus,
  RefreshCw,
  Send,
  Sparkles,
  WifiOff,
} from "lucide-react";
import {
  SAMPLE_USER_SENTENCES,
  TRANSFORMATION_LEVELS,
} from "../../data/transformationData";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import type {
  AiTransformApiResponse,
  HighlightCategory,
} from "../../types/studio";
import { Button, Card, Skeleton, Tabs, Tooltip } from "../ui";

type TargetBandOption = "6.5" | "7.5" | "9.0";

const BAND_TABS: Array<{ id: TargetBandOption; label: string }> = [
  { id: "6.5", label: "Band 6.5 style" },
  { id: "7.5", label: "Band 7.5 style" },
  { id: "9.0", label: "Band 9.0 style" },
];

const SEGMENT_CLASSES: Record<HighlightCategory, string> = {
  unchanged: "",
  vocabulary:
    "bg-[var(--gold-soft)] text-[var(--gold-ink)] border-b border-[var(--gold)] px-1 py-0.5 rounded-sm",
  grammar:
    "bg-[var(--blue-soft)] text-[var(--blue-ink)] border-b border-[var(--dusty-blue)] px-1 py-0.5 rounded-sm",
  structure:
    "bg-[var(--sage-soft)] text-[var(--sage-ink)] border-b border-[var(--sage)] px-1 py-0.5 rounded-sm",
};

const CATEGORY_TITLES: Record<Exclude<HighlightCategory, "unchanged">, string> =
  {
    vocabulary: "Vocabulary",
    grammar: "Grammar",
    structure: "Structure",
  };

export function TryYourOwnSentence() {
  const [sentence, setSentence] = useState("");
  const [targetBand, setTargetBand] = useState<TargetBandOption>("7.5");
  const [status, setStatus] = useState<
    "idle" | "loading" | "success" | "error" | "offline" | "unavailable"
  >("idle");
  const [errorMessage, setErrorMessage] = useState<string>("");
  const [aiResponse, setAiResponse] = useState<AiTransformApiResponse | null>(
    null,
  );
  const [aiHealthKnown, setAiHealthKnown] = useState<boolean | null>(null);
  const [isOffline, setIsOffline] = useState<boolean>(() =>
    typeof navigator !== "undefined" ? !navigator.onLine : false,
  );
  const { addNote, logActivity } = useStudio();

  useEffect(() => {
    const handleOnline = () => setIsOffline(false);
    const handleOffline = () => setIsOffline(true);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, []);

  useEffect(() => {
    let active = true;
    fetch("/api/health")
      .then((res) => res.json())
      .then((data: { aiAvailable?: boolean }) => {
        if (active) {
          setAiHealthKnown(Boolean(data.aiAvailable));
        }
      })
      .catch(() => {
        if (active) {
          setAiHealthKnown(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  const runTransform = async (textToTransform: string) => {
    const trimmed = textToTransform.trim();
    if (trimmed.length < 6) {
      setStatus("error");
      setErrorMessage(
        "Please write a full sentence (at least 6 characters) to transform.",
      );
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setIsOffline(true);
      setStatus("offline");
      setErrorMessage(
        "You appear to be offline. Reconnect and press Retry, or inspect a curated Demo sample below.",
      );
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    setAiResponse(null);

    try {
      const response = await fetch("/api/transform-sentence", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sentence: trimmed, targetBand }),
      });

      const data = (await response.json()) as
        | AiTransformApiResponse
        | { error?: string; code?: string };

      if (!response.ok) {
        const errPayload = data as { error?: string; code?: string };
        if (response.status === 503 || errPayload.code === "AI_UNAVAILABLE") {
          setAiHealthKnown(false);
          setStatus("unavailable");
          setErrorMessage(
            errPayload.error ??
              "Gemini AI service is currently unavailable in this environment.",
          );
          return;
        }
        setStatus("error");
        setErrorMessage(
          errPayload.error ?? "Unable to transform the sentence right now.",
        );
        return;
      }

      const successPayload = data as AiTransformApiResponse;
      setAiHealthKnown(true);
      setAiResponse(successPayload);
      setStatus("success");
      playStudioTone("chime");
      logActivity({
        type: "sentence_transformed",
        skill: "lexical",
        result: `Transformed sentence to Band ${targetBand} style`,
      });
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error while contacting the studio AI service. Please retry.",
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void runTransform(sentence);
  };

  const handleSaveAiResult = () => {
    if (!aiResponse) {
      return;
    }
    addNote({
      title: `AI rewrite (Band ${aiResponse.targetBand} style)`,
      content: `Original: ${aiResponse.originalSentence}\n\nRefined: ${aiResponse.result.rewrittenSentence}\n\n${aiResponse.result.mentorEncouragement}`,
      source: "Try Your Own Sentence",
    });
  };

  const curatedDemo = TRANSFORMATION_LEVELS[targetBand];

  return (
    <Card
      id="try-your-own"
      tone="elevated"
      padding="lg"
      className="mt-10 scroll-mt-10"
    >
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
        <div>
          <div className="flex flex-wrap items-center gap-3">
            <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)]">
              Try your own sentence
            </h3>
            {isOffline && (
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md border border-[var(--amber)] bg-[var(--amber-soft)] font-mono-num text-[11px] font-medium text-[var(--amber-ink)]">
                <WifiOff className="w-3 h-3" />
                OFFLINE
              </span>
            )}
            {!isOffline && aiHealthKnown === false && (
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-md border border-[var(--amber)] bg-[var(--amber-soft)] font-mono-num text-[11px] font-medium text-[var(--amber-ink)]">
                DEMO MODE
              </span>
            )}
          </div>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl">
            Write a sentence from any IELTS topic and pick a target band style.
            Gemini rewrites it while keeping your exact meaning and explains
            each change.
          </p>
        </div>

        <Tabs
          options={BAND_TABS}
          value={targetBand}
          onChange={setTargetBand}
          ariaLabel="Target IELTS band style"
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="user-sentence-input"
            className="block text-xs font-medium text-[var(--text-muted)] mb-2"
          >
            Your original sentence
          </label>
          <textarea
            id="user-sentence-input"
            rows={3}
            maxLength={420}
            value={sentence}
            onChange={(e) => setSentence(e.target.value)}
            placeholder="e.g. Many students study abroad because they want better jobs and new experiences."
            className="w-full px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-base text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] resize-y leading-relaxed"
          />
          <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
            <div className="flex flex-wrap items-center gap-2">
              <span>Try an example:</span>
              {SAMPLE_USER_SENTENCES.slice(0, 2).map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setSentence(sample)}
                  className="underline decoration-[var(--border-strong)] underline-offset-4 hover:text-[var(--text-charcoal)] cursor-pointer text-left"
                >
                  Sample {idx + 1}
                </button>
              ))}
            </div>
            <span className="font-mono-num">{sentence.length}/420</span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-xs text-[var(--text-muted)]">
            AI estimate, not an official IELTS result.
          </p>
          <Button
            type="submit"
            disabled={status === "loading"}
            className="min-w-[170px]"
          >
            <Send className="w-4 h-4" />
            {status === "loading" ? "Transforming..." : "Transform sentence"}
          </Button>
        </div>
      </form>

      {/* Loading State */}
      {status === "loading" && (
        <div
          aria-live="polite"
          className="mt-6 p-5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-cream)]/50 space-y-4"
        >
          <p className="text-xs font-medium text-[var(--primary-forest)]">
            Refining vocabulary, grammar control, and clause flow...
          </p>
          <Skeleton lines={3} />
        </div>
      )}

      {/* Offline / Error State with Retry + Demo Fallback */}
      {(status === "error" || status === "offline") && (
        <div
          role="alert"
          className="mt-6 p-5 rounded-xl border border-[var(--amber)]/50 bg-[var(--amber-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-4"
        >
          <div className="flex items-start gap-3">
            {status === "offline" ? (
              <WifiOff className="w-4 h-4 mt-0.5 shrink-0 text-[var(--amber-ink)]" />
            ) : (
              <AlertCircle className="w-4 h-4 mt-0.5 shrink-0 text-[var(--amber-ink)]" />
            )}
            <div>
              <p className="text-sm font-medium text-[var(--text-charcoal)]">
                {status === "offline"
                  ? "Offline — cannot reach studio AI"
                  : "Could not complete AI rewrite"}
              </p>
              <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                {errorMessage}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setErrorMessage("Showing curated study sample for offline reference.");
                setStatus("unavailable");
              }}
            >
              View Demo Sample
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void runTransform(sentence)}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry
            </Button>
          </div>
        </div>
      )}

      {/* AI Unavailable State -> Visible DEMO MODE badge, NEVER pretend fake output is real AI */}
      {status === "unavailable" && (
        <div
          role="status"
          className="mt-6 p-5 rounded-xl border border-[var(--amber)]/60 bg-[var(--surface-cream)] space-y-4"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex items-center px-2.5 py-1 rounded-md border border-[var(--amber)] bg-[var(--amber-soft)] font-mono-num text-xs font-medium text-[var(--amber-ink)]">
                DEMO MODE
              </span>
              <span className="text-sm font-medium text-[var(--text-charcoal)]">
                Live AI is currently unavailable
              </span>
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => void runTransform(sentence)}
            >
              <RefreshCw className="w-3.5 h-3.5" />
              Retry Live AI
            </Button>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            {errorMessage} Rather than faking an AI response on your sentence,
            here is a curated illustrative Band {targetBand} style study sample
            for reference:
          </p>

          <div className="p-4 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] space-y-2">
            <p className="font-mono-num text-[11px] text-[var(--text-muted)]">
              CURATED DEMO SAMPLE (NOT GENERATED FROM YOUR INPUT)
            </p>
            <p className="font-serif-display text-xl text-[var(--text-charcoal)]">
              “{curatedDemo.segments.map((s) => s.text).join("")}”
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {curatedDemo.summary}
            </p>
          </div>
        </div>
      )}

      {/* Real AI Result */}
      {status === "success" && aiResponse && (
        <div
          aria-live="polite"
          className="mt-6 p-6 rounded-xl border border-[var(--primary-forest)]/35 bg-[var(--surface-cream)]/45 space-y-5"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
            <div className="flex items-center gap-2 text-xs font-medium text-[var(--primary-forest)]">
              <Sparkles className="w-3.5 h-3.5" />
              <span>
                Band {aiResponse.targetBand} style · AI estimate, not an
                official IELTS result.
              </span>
            </div>
            <Button variant="subtle" size="sm" onClick={handleSaveAiResult}>
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save to Notebook
            </Button>
          </div>

          <p className="font-serif-display text-2xl sm:text-[1.7rem] leading-[1.45] text-[var(--text-charcoal)]">
            “
            {aiResponse.result.segments.map((seg, idx) => {
              if (seg.category === "unchanged" || !seg.explanation) {
                return <span key={idx}>{seg.text}</span>;
              }
              return (
                <Tooltip
                  key={idx}
                  content={
                    <span>
                      <span className="block font-medium text-[11px] uppercase tracking-wide text-[var(--primary-forest)] mb-0.5">
                        {CATEGORY_TITLES[seg.category]}
                      </span>
                      {seg.explanation}
                    </span>
                  }
                >
                  <button
                    type="button"
                    className={`inline text-left font-serif-display cursor-pointer ${SEGMENT_CLASSES[seg.category]}`}
                  >
                    {seg.text}
                  </button>
                </Tooltip>
              );
            })}
            ”
          </p>

          <div className="grid gap-4 md:grid-cols-3 pt-2">
            <div className="p-3.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
              <p className="text-xs font-medium text-[var(--gold-ink)]">
                Vocabulary
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {aiResponse.result.vocabularyNote}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
              <p className="text-xs font-medium text-[var(--blue-ink)]">
                Grammar
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {aiResponse.result.grammarNote}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-[var(--surface-elevated)] border border-[var(--border-hairline)]">
              <p className="text-xs font-medium text-[var(--sage-ink)]">
                Structure
              </p>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-muted)]">
                {aiResponse.result.structureNote}
              </p>
            </div>
          </div>

          <p className="text-xs leading-relaxed text-[var(--text-charcoal)] italic">
            {aiResponse.result.mentorEncouragement}
          </p>
        </div>
      )}
    </Card>
  );
}
