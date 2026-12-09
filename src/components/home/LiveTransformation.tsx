import { useState } from "react";
import { BookmarkPlus, Info, RotateCcw, Sparkles } from "lucide-react";
import {
  BAND_STOPS,
  ORIGINAL_THOUGHT_SENTENCE,
  OVER_ENGINEERED_EXAMPLE,
  TRANSFORMATION_LEVELS,
} from "../../data/transformationData";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import type { BandStop, HighlightCategory, SentenceSegment } from "../../types/studio";
import { Accordion, Button, Card, DiscreteSlider, Tooltip } from "../ui";

const SEGMENT_STYLE_MAP: Record<HighlightCategory, string> = {
  unchanged: "",
  vocabulary:
    "bg-[var(--gold-soft)] text-[var(--gold-ink)] border-b border-[var(--gold)] px-1 py-0.5 rounded-sm",
  grammar:
    "bg-[var(--blue-soft)] text-[var(--blue-ink)] border-b border-[var(--dusty-blue)] px-1 py-0.5 rounded-sm",
  structure:
    "bg-[var(--sage-soft)] text-[var(--sage-ink)] border-b border-[var(--sage)] px-1 py-0.5 rounded-sm",
};

const CATEGORY_LABELS: Record<Exclude<HighlightCategory, "unchanged">, string> =
  {
    vocabulary: "Vocabulary",
    grammar: "Grammar",
    structure: "Structure",
  };

export function LiveTransformation() {
  const [selectedBand, setSelectedBand] = useState<BandStop>("7.5");
  const [showOverEngineered, setShowOverEngineered] = useState(false);
  const [activeSegment, setActiveSegment] = useState<SentenceSegment | null>(
    null,
  );
  const { addNote, logActivity } = useStudio();

  const currentLevel = TRANSFORMATION_LEVELS[selectedBand];

  const handleBandChange = (nextBand: BandStop) => {
    setSelectedBand(nextBand);
    setActiveSegment(null);
    setShowOverEngineered(false);
    playStudioTone("tick");
    logActivity({
      type: "transformation_explored",
      skill: "lexical",
      result: `Explored Band ${nextBand} sentence transformation`,
    });
  };

  const handleSaveCurrent = () => {
    const plainSentence = currentLevel.segments.map((s) => s.text).join("");
    addNote({
      title: `Band ${currentLevel.band} style phrasing`,
      content: `${plainSentence}\n\nNote: ${currentLevel.summary}`,
      source: "Live Transformation",
    });
  };

  const sliderStops = BAND_STOPS.map((band) => ({
    value: band,
    label: `BAND ${band}`,
    caption:
      band === "5.5"
        ? "Baseline"
        : band === "6.5"
          ? "Clear"
          : band === "7.5"
            ? "Precise"
            : "Effortless",
  }));

  const accordionItems = [
    {
      id: "vocab",
      title: "VOCABULARY EVOLUTION",
      subtitle: currentLevel.vocabulary.title,
      accent: "gold" as const,
      content: (
        <div className="space-y-4">
          <p className="text-[var(--text-muted)]">
            {currentLevel.vocabulary.summary}
          </p>
          <div className="grid gap-3 sm:grid-cols-2">
            {currentLevel.vocabulary.examples.map((ex, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[var(--surface-cream)]/65 border border-[var(--border-hairline)] space-y-1.5"
              >
                <p className="text-xs text-[var(--text-muted)] line-through">
                  {ex.before}
                </p>
                <p className="text-sm font-medium text-[var(--gold-ink)]">
                  {ex.after}
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {ex.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "grammar",
      title: "GRAMMAR TRANSFORMATION",
      subtitle: currentLevel.grammar.title,
      accent: "blue" as const,
      content: (
        <div className="space-y-4">
          <p className="text-[var(--text-muted)]">
            {currentLevel.grammar.summary}
          </p>
          <div className="grid gap-3">
            {currentLevel.grammar.examples.map((ex, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[var(--surface-cream)]/65 border border-[var(--border-hairline)] space-y-1.5"
              >
                <p className="text-xs text-[var(--text-muted)] line-through">
                  {ex.before}
                </p>
                <p className="text-sm font-medium text-[var(--blue-ink)]">
                  {ex.after}
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {ex.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
    {
      id: "structure",
      title: "STRUCTURAL IMPROVEMENT",
      subtitle: currentLevel.structure.title,
      accent: "sage" as const,
      content: (
        <div className="space-y-4">
          <p className="text-[var(--text-muted)]">
            {currentLevel.structure.summary}
          </p>
          <div className="grid gap-3">
            {currentLevel.structure.examples.map((ex, idx) => (
              <div
                key={idx}
                className="p-3.5 rounded-lg bg-[var(--surface-cream)]/65 border border-[var(--border-hairline)] space-y-1.5"
              >
                <p className="text-xs text-[var(--text-muted)] line-through">
                  {ex.before}
                </p>
                <p className="text-sm font-medium text-[var(--sage-ink)]">
                  {ex.after}
                </p>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {ex.reason}
                </p>
              </div>
            ))}
          </div>
        </div>
      ),
    },
  ];

  return (
    <section
      id="live-transformation"
      aria-labelledby="live-transformation-heading"
      className="scroll-mt-10"
    >
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Live Transformation
          </p>
          <h2
            id="live-transformation-heading"
            className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance"
          >
            Same idea. Deeper precision.
          </h2>
        </div>

        {/* Color key with explicit text labels (never hue-only) */}
        <div className="flex flex-wrap items-center gap-4 text-xs text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-xs bg-[var(--gold-soft)] border border-[var(--gold)]"
            />
            <span>Vocabulary</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-xs bg-[var(--blue-soft)] border border-[var(--dusty-blue)]"
            />
            <span>Grammar</span>
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="w-3 h-3 rounded-xs bg-[var(--sage-soft)] border border-[var(--sage)]"
            />
            <span>Structure</span>
          </span>
        </div>
      </div>

      {/* Split-screen transformation stage */}
      <div className="grid lg:grid-cols-2 gap-6 items-stretch">
        {/* Left panel: Original Thought */}
        <Card
          tone="cream"
          padding="lg"
          className="flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
              <span className="font-mono-num text-xs font-medium tracking-wide text-[var(--text-muted)]">
                ORIGINAL THOUGHT | BAND 5.5 STYLE
              </span>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                15 words
              </span>
            </div>

            <blockquote className="mt-6 font-serif-display text-2xl sm:text-[1.75rem] leading-[1.4] text-[var(--text-charcoal)]">
              “{ORIGINAL_THOUGHT_SENTENCE}”
            </blockquote>
          </div>

          <p className="mt-8 text-xs leading-relaxed text-[var(--text-muted)]">
            Nothing is broken about this thought—the cause-and-effect argument
            is already logical. What changes across higher bands is word
            precision, grammatical economy, and sentence flow.
          </p>
        </Card>

        {/* Right panel: Upgraded or Over-engineered version */}
        <Card
          tone="elevated"
          padding="lg"
          className="flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--border-hairline)]">
              <span className="font-mono-num text-xs font-medium tracking-wide text-[var(--primary-forest)]">
                {showOverEngineered
                  ? "ANTI-EXAMPLE | OVER-ENGINEERED"
                  : `UPGRADED VERSION | BAND ${currentLevel.band} STYLE`}
              </span>
              <button
                type="button"
                onClick={handleSaveCurrent}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] hover:text-[var(--primary-forest)] transition-colors cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save phrasing
              </button>
            </div>

            {showOverEngineered ? (
              <div className="mt-6 space-y-5">
                <p className="font-serif-display text-2xl sm:text-[1.65rem] leading-[1.45] text-[var(--text-charcoal)]">
                  “{OVER_ENGINEERED_EXAMPLE.sentence}”
                </p>
                <div className="p-4 rounded-lg bg-[var(--amber-soft)] border border-[var(--amber)]/40 space-y-3">
                  <p className="text-xs font-medium tracking-wide uppercase text-[var(--amber-ink)]">
                    Why this is NOT Band 9 (Clarity beats complexity)
                  </p>
                  <ul className="space-y-2">
                    {OVER_ENGINEERED_EXAMPLE.whyNotHigherBand.map(
                      (point, idx) => (
                        <li
                          key={idx}
                          className="text-xs leading-relaxed text-[var(--text-charcoal)]"
                        >
                          <span className="font-medium">{point.issue}: </span>
                          <span className="text-[var(--text-muted)]">
                            {point.detail}
                          </span>
                        </li>
                      ),
                    )}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="mt-6">
                <p className="font-serif-display text-2xl sm:text-[1.75rem] leading-[1.45] text-[var(--text-charcoal)]">
                  “
                  {currentLevel.segments.map((segment) => {
                    if (segment.category === "unchanged") {
                      return <span key={segment.id}>{segment.text}</span>;
                    }
                    const catLabel = CATEGORY_LABELS[segment.category];
                    return (
                      <Tooltip
                        key={segment.id}
                        content={
                          <span>
                            <span className="block font-medium text-[11px] uppercase tracking-wide text-[var(--primary-forest)] mb-0.5">
                              {catLabel}
                            </span>
                            {segment.explanation}
                          </span>
                        }
                      >
                        <button
                          type="button"
                          onClick={() => setActiveSegment(segment)}
                          className={`inline text-left font-serif-display cursor-pointer transition-opacity hover:opacity-85 focus-visible:outline-2 ${SEGMENT_STYLE_MAP[segment.category]}`}
                        >
                          {segment.text}
                        </button>
                      </Tooltip>
                    );
                  })}
                  ”
                </p>

                <p className="mt-4 text-xs text-[var(--text-muted)]">
                  Hover or tap any highlighted phrase to inspect that single
                  shift.
                </p>

                {activeSegment && activeSegment.category !== "unchanged" && (
                  <div className="mt-4 p-3.5 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)] flex items-start justify-between gap-3">
                    <div className="text-xs leading-relaxed">
                      <span className="font-medium text-[var(--text-charcoal)]">
                        {CATEGORY_LABELS[activeSegment.category]} · “
                        {activeSegment.text.trim()}”:{" "}
                      </span>
                      <span className="text-[var(--text-muted)]">
                        {activeSegment.explanation}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setActiveSegment(null)}
                      className="text-xs text-[var(--text-muted)] hover:text-[var(--text-charcoal)] shrink-0 cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
            <p className="text-xs text-[var(--text-muted)]">
              {showOverEngineered
                ? "25 words · Artificial register"
                : currentLevel.summary}
            </p>
          </div>
        </Card>
      </div>

      {/* Band Slider + Over-engineered toggle bar */}
      <Card tone="elevated" padding="md" className="mt-6">
        <div className="flex flex-col lg:flex-row lg:items-center gap-6">
          <div className="flex-1">
            <DiscreteSlider
              label="Explore band-style progression"
              stops={sliderStops}
              value={selectedBand}
              onChange={handleBandChange}
            />
          </div>

          <div className="lg:w-64 lg:border-l lg:border-[var(--border-hairline)] lg:pl-6 flex flex-col gap-2">
            <button
              type="button"
              role="switch"
              aria-checked={showOverEngineered}
              onClick={() => {
                setShowOverEngineered((prev) => !prev);
                playStudioTone("tick");
              }}
              className={`w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer min-h-[42px] ${
                showOverEngineered
                  ? "bg-[var(--amber-soft)] border-[var(--amber)] text-[var(--amber-ink)]"
                  : "bg-[var(--surface-cream)] border-[var(--border-hairline)] text-[var(--text-charcoal)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span className="flex items-center gap-2 whitespace-nowrap">
                {showOverEngineered ? (
                  <RotateCcw className="w-3.5 h-3.5" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Over-engineered toggle
              </span>
              <span className="font-mono-num">
                {showOverEngineered ? "ON" : "OFF"}
              </span>
            </button>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              Compare why forced complexity scores lower than clear control.
            </p>
          </div>
        </div>
      </Card>

      {/* Expandable 3-pillar breakdown */}
      <div className="mt-6">
        <Accordion
          items={accordionItems}
          defaultOpenIds={["vocab"]}
          allowMultiple
        />
      </div>

      {/* Permanent required disclaimer note */}
      <p className="mt-4 flex items-start gap-2 text-xs text-[var(--text-muted)]">
        <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden="true" />
        <span>
          Illustrative band-style examples. A single sentence cannot receive an
          official IELTS band score.
        </span>
      </p>

      <div className="mt-2 flex justify-end">
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            document
              .getElementById("try-your-own")
              ?.scrollIntoView({ behavior: "smooth" })
          }
        >
          Try your own sentence ↓
        </Button>
      </div>
    </section>
  );
}
