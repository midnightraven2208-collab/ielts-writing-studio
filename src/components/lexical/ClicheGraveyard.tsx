import React, { useMemo, useState } from "react";
import {
  BookmarkPlus,
  Check,
  Ghost,
  Search,
  Sparkles,
} from "lucide-react";
import {
  CLICHE_GRAVEYARD_ENTRIES,
  GHOST_MODE_SAMPLES,
  detectClichesInText,
  type ClicheCategory,
  type ClicheEntry,
} from "../../data/clicheGraveyard";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import { Button, Card, EmptyState } from "../ui";

const CATEGORY_LABELS: Array<{ value: "all" | ClicheCategory; label: string }> =
  [
    { value: "all", label: "All epitaphs" },
    { value: "opening", label: "Openings" },
    { value: "idiom", label: "Overused idioms" },
    { value: "transition", label: "Transitions" },
    { value: "claim", label: "Vague claims" },
  ];

function TombstoneIllustration({
  variant,
  isSelected,
}: {
  variant: number;
  isSelected: boolean;
}) {
  const accent = isSelected ? "var(--gold)" : "var(--sage)";
  const stoneStroke = isSelected
    ? "var(--primary-forest)"
    : "var(--border-strong)";

  return (
    <svg
      viewBox="0 0 96 108"
      className="w-16 h-18 shrink-0"
      aria-hidden="true"
    >
      {/* Ground moss & wildflowers */}
      <path
        d="M10 98 Q48 91 86 98"
        fill="none"
        stroke={accent}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <ellipse
        cx="48"
        cy="99"
        rx="34"
        ry="4"
        fill="var(--surface-cream)"
      />
      {/* Headstone silhouette varied subtly by index */}
      {variant % 3 === 0 ? (
        <path
          d="M22 95 L22 44 C22 22 74 22 74 44 L74 95 Z"
          fill="var(--surface-cream)"
          stroke={stoneStroke}
          strokeWidth="2"
        />
      ) : variant % 3 === 1 ? (
        <path
          d="M22 95 L22 38 L34 24 L62 24 L74 38 L74 95 Z"
          fill="var(--surface-cream)"
          stroke={stoneStroke}
          strokeWidth="2"
        />
      ) : (
        <path
          d="M20 95 L24 40 Q48 16 72 40 L76 95 Z"
          fill="var(--surface-cream)"
          stroke={stoneStroke}
          strokeWidth="2"
        />
      )}
      {/* Stone plinth */}
      <rect
        x="16"
        y="90"
        width="64"
        height="7"
        rx="2"
        fill="var(--surface-elevated)"
        stroke={stoneStroke}
        strokeWidth="1.5"
      />
      {/* Botanical sprig carved on stone */}
      <path
        d="M48 48 L48 33 M48 42 Q55 39 56 34 M48 40 Q41 37 40 32"
        fill="none"
        stroke={accent}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* Subtle carved lines representing text */}
      <line
        x1="34"
        y1="61"
        x2="62"
        y2="61"
        stroke="var(--text-muted)"
        strokeOpacity="0.45"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <line
        x1="38"
        y1="70"
        x2="58"
        y2="70"
        stroke="var(--text-muted)"
        strokeOpacity="0.35"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function ClicheGraveyard() {
  const { addNote, logActivity } = useStudio();
  const [viewMode, setViewMode] = useState<"graveyard" | "ghost">("graveyard");
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<"all" | ClicheCategory>(
    "all",
  );
  const [selectedId, setSelectedId] = useState<string>(
    CLICHE_GRAVEYARD_ENTRIES[0]?.id ?? "every-coin",
  );

  // Practice activity state keyed by cliché id
  const [selectedAnswers, setSelectedAnswers] = useState<
    Record<string, number>
  >({});

  // Ghost Mode state
  const [ghostText, setGhostText] = useState(
    GHOST_MODE_SAMPLES[0]?.text ?? "",
  );

  const filteredEntries = useMemo(() => {
    const q = search.trim().toLowerCase();
    return CLICHE_GRAVEYARD_ENTRIES.filter((entry) => {
      if (categoryFilter !== "all" && entry.category !== categoryFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        entry.phrase.toLowerCase().includes(q) ||
        entry.epitaph.toLowerCase().includes(q) ||
        entry.alternatives.some((alt) => alt.phrase.toLowerCase().includes(q))
      );
    });
  }, [search, categoryFilter]);

  const activeEntry: ClicheEntry = useMemo(() => {
    return (
      CLICHE_GRAVEYARD_ENTRIES.find((item) => item.id === selectedId) ??
      CLICHE_GRAVEYARD_ENTRIES[0]!
    );
  }, [selectedId]);

  const ghostMatches = useMemo(
    () => detectClichesInText(ghostText),
    [ghostText],
  );

  const ghostHighlightedSegments = useMemo(() => {
    if (!ghostText) {
      return [];
    }
    const parts: Array<
      | { type: "plain"; text: string; key: string }
      | { type: "cliche"; text: string; entry: ClicheEntry; key: string }
    > = [];
    let cursor = 0;
    ghostMatches.forEach((m, index) => {
      if (m.start > cursor) {
        parts.push({
          type: "plain",
          text: ghostText.slice(cursor, m.start),
          key: `plain-${index}-${cursor}`,
        });
      }
      parts.push({
        type: "cliche",
        text: m.matchedText,
        entry: m.entry,
        key: `match-${index}-${m.start}`,
      });
      cursor = m.end;
    });
    if (cursor < ghostText.length) {
      parts.push({
        type: "plain",
        text: ghostText.slice(cursor),
        key: `plain-end-${cursor}`,
      });
    }
    return parts;
  }, [ghostText, ghostMatches]);

  const handleSaveAlternative = (entry: ClicheEntry, altIndex: number) => {
    const alt = entry.alternatives[altIndex];
    if (!alt) {
      return;
    }
    addNote({
      title: alt.phrase,
      content: `${alt.whenItFits} Example: "${alt.example}"`,
      entryType: "expression",
      definition: `Natural academic replacement for "${entry.phrase}". ${alt.whenItFits}`,
      example: alt.example,
      personalNote: `Instead of "${entry.phrase}".`,
      collection: "Cliché Replacements",
      tags: ["cliche-upgrade", entry.category],
      source: "Cliché Graveyard",
    });
  };

  const handlePracticeSelect = (entry: ClicheEntry, optionIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [entry.id]: optionIdx }));
    const correct = optionIdx === entry.practice.bestIndex;
    playStudioTone(correct ? "chime" : "tick");
    if (correct) {
      logActivity({
        type: "lexical_activity_completed",
        skill: "lexical",
        result: `Replaced cliché "${entry.phrase}"`,
      });
    }
  };

  const activePracticeChoice = selectedAnswers[activeEntry.id];

  return (
    <div className="space-y-6">
      {/* Intro & Mode Switch */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Rest in Peace, Memorised Hooks ·{" "}
            <span className="font-mono-num">
              {CLICHE_GRAVEYARD_ENTRIES.length}
            </span>{" "}
            Epitaphs
          </p>
          <h2 className="mt-1 font-serif-display text-3xl text-[var(--text-charcoal)]">
            The Cliché Graveyard
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
            None of these phrases are grammar errors—some even shine in
            everyday chat or informal letters. They rest here because examiners
            see them hundreds of times a week and naturally crave fresher,
            more concrete English.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Graveyard view mode"
          className="inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-cream)] p-1 shrink-0"
        >
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "graveyard"}
            onClick={() => setViewMode("graveyard")}
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "graveyard"
                ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
            }`}
          >
            Browse Tombstones
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={viewMode === "ghost"}
            onClick={() => setViewMode("ghost")}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
              viewMode === "ghost"
                ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] shadow-sm"
                : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
            }`}
          >
            <Ghost className="w-3.5 h-3.5 text-[var(--amber)]" />
            Ghost Mode Scanner
          </button>
        </div>
      </div>

      {viewMode === "ghost" && (
        <Card padding="lg" className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)] flex items-center gap-2">
                <Ghost className="w-5 h-5 text-[var(--amber)]" />
                Ghost Mode · Scan your own draft
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Paste an introduction or full paragraph. Any resident of our
                graveyard surfaces softly below—click a highlighted phrase to
                view natural alternatives.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {GHOST_MODE_SAMPLES.map((sample) => (
                <button
                  key={sample.label}
                  type="button"
                  onClick={() => setGhostText(sample.text)}
                  className="px-2.5 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-cream)] text-xs font-medium text-[var(--text-charcoal)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  {sample.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setGhostText("")}
                className="px-2.5 py-1.5 rounded-lg text-xs text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer"
              >
                Clear
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <div>
              <label
                htmlFor="ghost-mode-textarea"
                className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
              >
                Your paragraph or essay excerpt
              </label>
              <textarea
                id="ghost-mode-textarea"
                rows={7}
                value={ghostText}
                onChange={(e) => setGhostText(e.target.value)}
                placeholder="Paste your IELTS paragraph here to spot memorised templates..."
                className="w-full px-4 py-3 text-[15px] leading-relaxed rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] resize-y"
              />
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Detected phrases
                </span>
                <span className="text-xs font-mono-num text-[var(--amber)] font-medium">
                  {ghostMatches.length} spirit
                  {ghostMatches.length === 1 ? "" : "s"} spotted
                </span>
              </div>
              <div className="min-h-[180px] p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-cream)]/60 text-[15px] leading-relaxed text-[var(--text-charcoal)]">
                {!ghostText.trim() ? (
                  <span className="text-sm text-[var(--text-muted)]">
                    Paste text on the left to inspect highlighted clichés.
                  </span>
                ) : (
                  ghostHighlightedSegments.map((seg) =>
                    seg.type === "plain" ? (
                      <span key={seg.key}>{seg.text}</span>
                    ) : (
                      <button
                        key={seg.key}
                        type="button"
                        onClick={() => setSelectedId(seg.entry.id)}
                        className="inline px-1.5 py-0.5 mx-0.5 rounded bg-[var(--amber)]/20 border-b-2 border-dashed border-[var(--amber)] text-[var(--text-charcoal)] font-medium hover:bg-[var(--amber)]/35 transition-colors cursor-pointer"
                        title={`Click to inspect replacements for "${seg.entry.phrase}"`}
                      >
                        {seg.text}
                      </button>
                    ),
                  )
                )}
              </div>

              {ghostMatches.length > 0 && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-[var(--text-muted)]">
                    Jump to epitaph:
                  </span>
                  {Array.from(
                    new Map(
                      ghostMatches.map((m) => [m.entry.id, m.entry]),
                    ).values(),
                  ).map((entry) => (
                    <button
                      key={entry.id}
                      type="button"
                      onClick={() => setSelectedId(entry.id)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                        selectedId === entry.id
                          ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                          : "bg-[var(--surface-elevated)] border border-[var(--border-hairline)] text-[var(--text-charcoal)] hover:border-[var(--border-strong)]"
                      }`}
                    >
                      {entry.phrase}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        </Card>
      )}

      {/* Search and filter bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {CATEGORY_LABELS.map((cat) => (
            <button
              key={cat.value}
              type="button"
              onClick={() => setCategoryFilter(cat.value)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                categoryFilter === cat.value
                  ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                  : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search phrases or alternatives..."
            aria-label="Search clichés"
            className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
          />
        </div>
      </div>

      {/* Main layout: Tombstones Grid + Selected Tombstone Inspector */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <div className="xl:col-span-7">
          {filteredEntries.length === 0 ? (
            <EmptyState
              title="No matching epitaphs"
              description="Try a different keyword or switch back to all categories."
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {filteredEntries.map((entry, idx) => {
                const isSelected = entry.id === activeEntry.id;
                const ghostUsed = ghostMatches.some(
                  (m) => m.entry.id === entry.id,
                );
                return (
                  <button
                    key={entry.id}
                    type="button"
                    onClick={() => {
                      setSelectedId(entry.id);
                      playStudioTone("tick");
                    }}
                    aria-pressed={isSelected}
                    className={`group text-left p-4 rounded-xl border transition-all cursor-pointer flex items-center gap-3.5 ${
                      isSelected
                        ? "border-[var(--primary-forest)] bg-[var(--surface-elevated)] shadow-md ring-1 ring-[var(--primary-forest)]/30"
                        : "border-[var(--border-hairline)] bg-[var(--surface-elevated)]/80 hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                    }`}
                  >
                    <TombstoneIllustration
                      variant={idx}
                      isSelected={isSelected}
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--text-muted)]">
                          {entry.category} · {entry.yearsServed}
                        </span>
                        {ghostUsed && (
                          <span
                            className="inline-flex items-center gap-1 text-[10px] font-medium text-[var(--amber)]"
                            title="Detected in your Ghost Mode draft"
                          >
                            <Ghost className="w-3 h-3" />
                            in draft
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 font-serif-display text-lg text-[var(--text-charcoal)] leading-snug">
                        “{entry.phrase}”
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)] line-clamp-2">
                        {entry.epitaph}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Selected Epitaph Detail Inspector */}
        <div className="xl:col-span-5 xl:sticky xl:top-6">
          <Card padding="lg" className="space-y-5">
            <div className="flex items-start gap-4 pb-4 border-b border-[var(--border-hairline)]">
              <TombstoneIllustration variant={0} isSelected />
              <div>
                <p className="text-[11px] font-mono-num uppercase tracking-wider text-[var(--text-muted)]">
                  {activeEntry.category} · {activeEntry.yearsServed}
                </p>
                <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
                  “{activeEntry.phrase}”
                </h3>
                <p className="mt-1 text-xs italic text-[var(--text-muted)]">
                  {activeEntry.epitaph}
                </p>
              </div>
            </div>

            <div className="space-y-3 text-sm">
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Why it became overused
                </h4>
                <p className="mt-1 text-[var(--text-charcoal)] leading-relaxed">
                  {activeEntry.whyOverused}
                </p>
              </div>
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                  Why it can soften an essay
                </h4>
                <p className="mt-1 text-[var(--text-charcoal)] leading-relaxed">
                  {activeEntry.whyItWeakens}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)]">
                <p className="text-xs font-medium text-[var(--primary-forest)]">
                  Context matters
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-charcoal)]/90 leading-relaxed">
                  {activeEntry.honestNuance}
                </p>
              </div>
            </div>

            {/* Natural Alternatives */}
            <div className="space-y-3">
              <h4 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
                Natural alternatives (
                <span className="font-mono-num">
                  {activeEntry.alternatives.length}
                </span>
                )
              </h4>
              <ul className="space-y-3">
                {activeEntry.alternatives.map((alt, altIndex) => (
                  <li
                    key={alt.phrase}
                    className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-1.5"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="text-sm font-semibold text-[var(--text-charcoal)]">
                        {alt.phrase}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleSaveAlternative(activeEntry, altIndex)
                        }
                        className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-[11px] font-medium text-[var(--primary-forest)] hover:bg-[var(--surface-cream)] transition-colors cursor-pointer shrink-0"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                        Save
                      </button>
                    </div>
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong className="font-medium text-[var(--text-charcoal)]">
                        When it fits:
                      </strong>{" "}
                      {alt.whenItFits}
                    </p>
                    <p className="text-xs italic text-[var(--text-charcoal)]/90 border-l-2 border-[var(--gold)]/60 pl-2.5">
                      “{alt.example}”
                    </p>
                  </li>
                ))}
              </ul>
            </div>

            {/* Short Practice Activity */}
            <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Quick replacement check
              </p>
              <p className="text-sm font-medium text-[var(--text-charcoal)]">
                {activeEntry.practice.prompt}
              </p>
              <div className="space-y-2">
                {activeEntry.practice.options.map((opt, idx) => {
                  const chosen = activePracticeChoice === idx;
                  const answered = activePracticeChoice !== undefined;
                  const isBest = idx === activeEntry.practice.bestIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handlePracticeSelect(activeEntry, idx)}
                      className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs leading-relaxed transition-colors cursor-pointer flex items-start justify-between gap-2 ${
                        answered && isBest
                          ? "border-[var(--primary-forest)] bg-[var(--primary-forest)]/10 text-[var(--text-charcoal)]"
                          : chosen && !isBest
                            ? "border-[var(--amber)] bg-[var(--amber)]/10 text-[var(--text-charcoal)]"
                            : "border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] text-[var(--text-charcoal)]"
                      }`}
                    >
                      <span>{opt}</span>
                      {answered && isBest && (
                        <Check className="w-4 h-4 text-[var(--primary-forest)] shrink-0 mt-0.5" />
                      )}
                    </button>
                  );
                })}
              </div>
              {activePracticeChoice !== undefined && (
                <p className="text-xs text-[var(--text-charcoal)] bg-[var(--surface-cream)] p-3 rounded-lg">
                  {activePracticeChoice === activeEntry.practice.bestIndex
                    ? "Strong choice. "
                    : "Notice the difference: "}
                  {activeEntry.practice.explanation}
                </p>
              )}
              <div className="flex items-center justify-between pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const currentIdx = CLICHE_GRAVEYARD_ENTRIES.findIndex(
                      (i) => i.id === activeEntry.id,
                    );
                    const next =
                      CLICHE_GRAVEYARD_ENTRIES[
                        (currentIdx + 1) % CLICHE_GRAVEYARD_ENTRIES.length
                      ];
                    if (next) {
                      setSelectedId(next.id);
                    }
                  }}
                >
                  Next epitaph →
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
