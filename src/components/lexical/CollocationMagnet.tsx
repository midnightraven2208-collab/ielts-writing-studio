import React, { useMemo, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Magnet,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  COLLOCATION_TOPICS,
  type CollocationChip,
  type CollocationNounTopic,
} from "../../data/collocationMagnet";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import { Button, Card } from "../ui";

export function CollocationMagnet() {
  const { addNote, logActivity } = useStudio();

  const [activeTopicId, setActiveTopicId] = useState<string>(
    COLLOCATION_TOPICS[0]?.id ?? "infrastructure",
  );
  // Map topicId -> array of snapped valid chip ids
  const [snappedByTopic, setSnappedByTopic] = useState<Record<string, string[]>>(
    () => ({
      infrastructure: ["inf-modern", "inf-invest-in"],
    }),
  );
  // Active inspected chip (snapped valid detail)
  const [selectedChipId, setSelectedChipId] = useState<string | null>(
    "inf-modern",
  );
  // Feedback banner when a distractor bounces back or valid pair snaps
  const [feedback, setFeedback] = useState<{
    tone: "snap" | "bounce";
    headline: string;
    message: string;
  } | null>(null);
  // Bounce animation id
  const [bouncingChipId, setBouncingChipId] = useState<string | null>(null);
  // Dragging over hub indicator
  const [isDragOverHub, setIsDragOverHub] = useState(false);

  const topic: CollocationNounTopic = useMemo(() => {
    return (
      COLLOCATION_TOPICS.find((item) => item.id === activeTopicId) ??
      COLLOCATION_TOPICS[0]!
    );
  }, [activeTopicId]);

  const snappedIds = snappedByTopic[topic.id] ?? [];

  const validChips = useMemo(
    () => topic.chips.filter((c) => c.valid),
    [topic],
  );
  const snappedChips = useMemo(
    () =>
      snappedIds
        .map((id) => topic.chips.find((c) => c.id === id))
        .filter((c): c is CollocationChip => Boolean(c)),
    [snappedIds, topic],
  );
  const trayChips = useMemo(
    () => topic.chips.filter((c) => !snappedIds.includes(c.id)),
    [topic, snappedIds],
  );

  const inspectedChip = useMemo(() => {
    if (selectedChipId) {
      const found = snappedChips.find((c) => c.id === selectedChipId);
      if (found) {
        return found;
      }
    }
    return snappedChips[0] ?? null;
  }, [selectedChipId, snappedChips]);

  const attemptMagnetise = (chip: CollocationChip) => {
    if (snappedIds.includes(chip.id)) {
      setSelectedChipId(chip.id);
      return;
    }

    if (chip.valid) {
      const nextIds = [...snappedIds, chip.id];
      setSnappedByTopic((prev) => ({
        ...prev,
        [topic.id]: nextIds,
      }));
      setSelectedChipId(chip.id);
      setFeedback({
        tone: "snap",
        headline: `Snapped: ${chip.fullCollocation}`,
        message:
          chip.meaning ??
          "Natural academic collocation—click it in orbit to inspect examples and save.",
      });
      playStudioTone("chime");

      if (nextIds.length === validChips.length) {
        logActivity({
          type: "lexical_activity_completed",
          skill: "lexical",
          result: `Completed all collocations for ${topic.noun}`,
        });
      }
    } else {
      playStudioTone("tick");
      setBouncingChipId(chip.id);
      window.setTimeout(() => {
        setBouncingChipId((curr) => (curr === chip.id ? null : curr));
      }, 650);
      setFeedback({
        tone: "bounce",
        headline: `Not quite natural: "${chip.fullCollocation}"`,
        message:
          chip.kindExplanation ??
          "English writers rarely combine these two words—try a calmer academic pairing.",
      });
    }
  };

  const handleDropOnHub = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragOverHub(false);
    const chipId = event.dataTransfer.getData("text/plain");
    const chip = topic.chips.find((c) => c.id === chipId);
    if (chip) {
      attemptMagnetise(chip);
    }
  };

  const handleSaveChip = (chip: CollocationChip) => {
    addNote({
      title: chip.fullCollocation,
      content: `${chip.meaning ?? ""} Example: "${chip.example ?? ""}"`,
      entryType: "collocation",
      definition: chip.meaning ?? chip.fullCollocation,
      example: chip.example ?? "",
      personalNote: chip.commonMistake ?? "",
      collection: topic.noun.charAt(0) + topic.noun.slice(1).toLowerCase(),
      tags: ["collocation", chip.role, topic.id],
      source: "Collocation Magnet",
    });
  };

  const handleResetTopic = () => {
    setSnappedByTopic((prev) => ({ ...prev, [topic.id]: [] }));
    setSelectedChipId(null);
    setFeedback(null);
  };

  const handleSelectTopic = (id: string) => {
    setActiveTopicId(id);
    setSelectedChipId(null);
    setFeedback(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Natural Lexical Pairings ·{" "}
            <span className="font-mono-num">{COLLOCATION_TOPICS.length}</span>{" "}
            Core IELTS Nouns
          </p>
          <h2 className="mt-1 font-serif-display text-3xl text-[var(--text-charcoal)]">
            Collocation Magnet
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Drag chips onto the central noun—or simply tap or press Enter on
            any chip—to test whether it belongs naturally in IELTS prose. Valid
            pairings snap into orbit; awkward combinations gently bounce away
            with an explanation.
          </p>
        </div>

        <Button variant="ghost" size="sm" onClick={handleResetTopic}>
          <RotateCcw className="w-3.5 h-3.5" />
          Reset {topic.noun}
        </Button>
      </div>

      {/* 16 Topic Noun Selector */}
      <div
        aria-label="Choose central topic noun"
        className="flex flex-wrap gap-1.5"
      >
        {COLLOCATION_TOPICS.map((item) => {
          const isCurrent = item.id === topic.id;
          const totalValid = item.chips.filter((c) => c.valid).length;
          const foundCount = (snappedByTopic[item.id] ?? []).length;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectTopic(item.id)}
              aria-pressed={isCurrent}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                isCurrent
                  ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-[var(--primary-forest)]"
                  : "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span>{item.noun}</span>
              <span
                className={`font-mono-num text-[10px] ${
                  isCurrent
                    ? "text-[var(--primary-forest-ink)]/80"
                    : "text-[var(--text-muted)]"
                }`}
              >
                {foundCount}/{totalValid}
              </span>
            </button>
          );
        })}
      </div>

      {/* Canvas + Detail Panel */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Magnetic Canvas */}
        <Card padding="lg" className="xl:col-span-7 space-y-6">
          <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
            <div>
              <p className="text-xs text-[var(--text-muted)]">{topic.theme}</p>
              <p className="mt-1 text-sm text-[var(--text-charcoal)]">
                {topic.summary}
              </p>
            </div>
            <span className="font-mono-num text-xs font-medium text-[var(--primary-forest)] shrink-0">
              {snappedChips.length} / {validChips.length} snapped
            </span>
          </div>

          {/* Central Magnet Drop Zone + Snapped Orbit */}
          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragOverHub(true);
            }}
            onDragLeave={() => setIsDragOverHub(false)}
            onDrop={handleDropOnHub}
            aria-label={`Magnetic drop zone for ${topic.noun}`}
            className={`relative rounded-2xl border-2 border-dashed p-6 transition-all ${
              isDragOverHub
                ? "border-[var(--primary-forest)] bg-[var(--primary-forest)]/10 scale-[1.01]"
                : "border-[var(--border-strong)] bg-[var(--bg-ivory)]"
            }`}
          >
            {/* Central Noun Hub */}
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] shadow-md">
                <Magnet className="w-4 h-4 text-[var(--gold)]" />
                <span className="font-serif-display text-2xl tracking-wide">
                  {topic.noun}
                </span>
              </div>
              <p className="mt-2 text-xs text-[var(--text-muted)]">
                Drop chips here, or click any chip below to test magnetic fit
              </p>
            </div>

            {/* Snapped Chips Orbit */}
            <div className="mt-6">
              {snappedChips.length === 0 ? (
                <p className="text-center text-xs text-[var(--text-muted)] py-4">
                  No collocations snapped yet. Start with the word tray below.
                </p>
              ) : (
                <div className="flex flex-wrap justify-center gap-2.5">
                  {snappedChips.map((chip) => {
                    const isInspected = inspectedChip?.id === chip.id;
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => setSelectedChipId(chip.id)}
                        aria-pressed={isInspected}
                        className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                          isInspected
                            ? "border-[var(--gold)] bg-[var(--gold)]/20 text-[var(--text-charcoal)] shadow-sm ring-1 ring-[var(--gold)]/40"
                            : "border-[var(--primary-forest)]/40 bg-[var(--surface-elevated)] text-[var(--text-charcoal)] hover:border-[var(--primary-forest)]"
                        }`}
                      >
                        <Check className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
                        <span>{chip.fullCollocation}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Feedback Banner */}
          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                feedback.tone === "snap"
                  ? "border-[var(--primary-forest)]/40 bg-[var(--primary-forest)]/10 text-[var(--text-charcoal)]"
                  : "border-[var(--amber)]/50 bg-[var(--amber)]/15 text-[var(--text-charcoal)]"
              }`}
            >
              <p className="font-semibold">{feedback.headline}</p>
              <p className="mt-1 text-[var(--text-charcoal)]/90">
                {feedback.message}
              </p>
            </div>
          )}

          {/* Available Chips Tray (Drag + Tap/Keyboard alternative) */}
          <div className="space-y-2.5">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Word & phrase chips ({trayChips.length} remaining)
            </p>
            {trayChips.length === 0 ? (
              <div className="p-4 rounded-xl bg-[var(--surface-cream)] text-center text-xs text-[var(--text-charcoal)]">
                All natural pairings for <strong>{topic.noun}</strong> are
                snapped! Click any snapped collocation above to inspect usage or
                switch to another noun.
              </div>
            ) : (
              <div className="flex flex-wrap gap-2">
                {trayChips.map((chip) => {
                  const isBouncing = bouncingChipId === chip.id;
                  return (
                    <button
                      key={chip.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData("text/plain", chip.id);
                        e.dataTransfer.effectAllowed = "move";
                      }}
                      onClick={() => attemptMagnetise(chip)}
                      className={`px-3.5 py-2 rounded-xl border text-xs font-medium transition-all cursor-grab active:cursor-grabbing ${
                        isBouncing
                          ? "translate-x-2 border-[var(--amber)] bg-[var(--amber)]/20 text-[var(--text-charcoal)]"
                          : "border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] hover:border-[var(--primary-forest)] hover:bg-[var(--surface-cream)]"
                      }`}
                    >
                      {chip.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </Card>

        {/* Collocation Inspector */}
        <div className="xl:col-span-5 xl:sticky xl:top-6">
          <Card padding="lg" className="space-y-4">
            {!inspectedChip ? (
              <div className="py-10 text-center space-y-2">
                <Sparkles className="w-6 h-6 text-[var(--gold)] mx-auto" />
                <h3 className="font-serif-display text-xl text-[var(--text-charcoal)]">
                  Snap a collocation to inspect it
                </h3>
                <p className="text-xs text-[var(--text-muted)] max-w-xs mx-auto leading-relaxed">
                  Valid pairs magnetically lock into place and unlock full usage
                  notes, real examples, and common mistakes to avoid.
                </p>
              </div>
            ) : (
              <>
                <div className="flex items-start justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
                  <div>
                    <p className="text-[11px] uppercase tracking-wider text-[var(--primary-forest)] font-medium">
                      {topic.noun} · {inspectedChip.role.replace("_", " ")}
                    </p>
                    <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
                      {inspectedChip.fullCollocation}
                    </h3>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    onClick={() => handleSaveChip(inspectedChip)}
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save to Notebook
                  </Button>
                </div>

                <div className="space-y-3 text-sm">
                  {inspectedChip.meaning && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Meaning
                      </h4>
                      <p className="mt-1 text-[var(--text-charcoal)] leading-relaxed">
                        {inspectedChip.meaning}
                      </p>
                    </div>
                  )}
                  {inspectedChip.usage && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Grammar & usage pattern
                      </h4>
                      <p className="mt-1 text-xs font-mono-num text-[var(--text-charcoal)] bg-[var(--surface-cream)] px-3 py-2 rounded-lg">
                        {inspectedChip.usage}
                      </p>
                    </div>
                  )}
                  {inspectedChip.example && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Example sentence
                      </h4>
                      <p className="mt-1 text-sm italic text-[var(--text-charcoal)] border-l-2 border-[var(--gold)] pl-3 leading-relaxed">
                        “{inspectedChip.example}”
                      </p>
                    </div>
                  )}
                  {inspectedChip.typicalContext && (
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                        Typical IELTS context
                      </h4>
                      <p className="mt-1 text-xs text-[var(--text-charcoal)]/90 leading-relaxed">
                        {inspectedChip.typicalContext}
                      </p>
                    </div>
                  )}
                  {inspectedChip.commonMistake && (
                    <div className="p-3 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)]">
                      <p className="text-xs font-semibold text-[var(--amber)]">
                        Common trap to avoid
                      </p>
                      <p className="mt-0.5 text-xs text-[var(--text-charcoal)] leading-relaxed">
                        {inspectedChip.commonMistake}
                      </p>
                    </div>
                  )}
                  {inspectedChip.relatedExpressions &&
                    inspectedChip.relatedExpressions.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                          Related natural expressions
                        </h4>
                        <p className="mt-1 text-xs text-[var(--text-charcoal)]">
                          {inspectedChip.relatedExpressions.join("  ·  ")}
                        </p>
                      </div>
                    )}
                </div>
              </>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
