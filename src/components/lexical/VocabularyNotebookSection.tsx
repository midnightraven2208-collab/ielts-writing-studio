import React, { useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Download,
  Edit3,
  Layers,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import type {
  VocabCard,
  VocabEntryType,
  VocabReviewStatus,
} from "../../types/studio";
import {
  buildDailyReviewQueue,
  vocabCardsToCsv,
  type ReviewQuality,
} from "../../utils/sm2";
import { Button, Card, EmptyState } from "../ui";

type ReviewMode = "flashcard" | "fill_blank" | "choose_collocation";

const FALLBACK_DISTRACTORS = [
  "make strong advancement",
  "do big effectiveness",
  "give heavy solution",
  "solve traffic crowds",
  "raise peoples mind",
  "bring huge convenience",
  "create high employment",
  "do an empirical research",
];

function buildClozeSentence(card: VocabCard): {
  prompt: string;
  answer: string;
} {
  const answer = card.title.trim();
  if (card.example) {
    const escaped = answer.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const regex = new RegExp(escaped, "i");
    if (regex.test(card.example)) {
      return {
        prompt: card.example.replace(regex, "________"),
        answer,
      };
    }
  }
  return {
    prompt: `Which saved ${card.entryType} matches this meaning: "${card.definition}"?`,
    answer,
  };
}

function buildCollocationChoices(
  target: VocabCard,
  allCards: VocabCard[],
): string[] {
  const others = allCards
    .filter(
      (c) =>
        c.id !== target.id &&
        c.title.trim().toLowerCase() !== target.title.trim().toLowerCase(),
    )
    .map((c) => c.title);

  const pool = [...others, ...FALLBACK_DISTRACTORS];
  const uniqueDistractors: string[] = [];
  for (const item of pool) {
    if (
      item.toLowerCase() !== target.title.toLowerCase() &&
      !uniqueDistractors.some((d) => d.toLowerCase() === item.toLowerCase())
    ) {
      uniqueDistractors.push(item);
    }
    if (uniqueDistractors.length === 3) {
      break;
    }
  }

  const combined = [target.title, ...uniqueDistractors];
  // Deterministic rotation by id hash so options don't jump on re-render
  const hash = target.id
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const shift = hash % combined.length;
  return [...combined.slice(shift), ...combined.slice(0, shift)];
}

export function VocabularyNotebookSection() {
  const { vocabCards, addNote, editNote, removeNote, reviewVocabCard, showToast } =
    useStudio();

  const [sectionView, setSectionView] = useState<"library" | "review">(
    "library",
  );
  const [search, setSearch] = useState("");
  const [collectionFilter, setCollectionFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState<"all" | VocabReviewStatus>(
    "all",
  );
  const [tagFilter, setTagFilter] = useState("all");

  // Add / Edit form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formTitle, setFormTitle] = useState("");
  const [formType, setFormType] = useState<VocabEntryType>("collocation");
  const [formDefinition, setFormDefinition] = useState("");
  const [formExample, setFormExample] = useState("");
  const [formNote, setFormNote] = useState("");
  const [formCollection, setFormCollection] = useState("General");
  const [formTags, setFormTags] = useState("");

  // Review session state
  const [reviewMode, setReviewMode] = useState<ReviewMode>("flashcard");
  const [sessionQueueIds, setSessionQueueIds] = useState<string[] | null>(null);
  const [reviewIndex, setReviewIndex] = useState(0);
  const [reviewedInSession, setReviewedInSession] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [clozeInput, setClozeInput] = useState("");
  const [clozeChecked, setClozeChecked] = useState(false);
  const [mcqChoice, setMcqChoice] = useState<string | null>(null);

  const dueQueue = useMemo(
    () => buildDailyReviewQueue(vocabCards, new Date(), 15),
    [vocabCards],
  );

  // Lock session card order when user enters review mode so queue doesn't jump mid-card
  const activeQueue = useMemo(() => {
    if (!sessionQueueIds) {
      return dueQueue;
    }
    const cardMap = new Map(vocabCards.map((c) => [c.id, c]));
    return sessionQueueIds
      .map((id) => cardMap.get(id))
      .filter((c): c is VocabCard => Boolean(c));
  }, [sessionQueueIds, dueQueue, vocabCards]);

  const currentReviewCard = activeQueue[reviewIndex] ?? null;

  const collections = useMemo(() => {
    const set = new Set<string>();
    vocabCards.forEach((c) => {
      if (c.collection) {
        set.add(c.collection);
      }
    });
    return ["all", ...Array.from(set).sort()];
  }, [vocabCards]);

  const allTags = useMemo(() => {
    const set = new Set<string>();
    vocabCards.forEach((c) => c.tags.forEach((t) => set.add(t)));
    return ["all", ...Array.from(set).sort()];
  }, [vocabCards]);

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocabCards.filter((card) => {
      if (
        collectionFilter !== "all" &&
        card.collection !== collectionFilter
      ) {
        return false;
      }
      if (statusFilter !== "all" && card.reviewStatus !== statusFilter) {
        return false;
      }
      if (tagFilter !== "all" && !card.tags.includes(tagFilter)) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        card.title.toLowerCase().includes(q) ||
        card.definition.toLowerCase().includes(q) ||
        card.example.toLowerCase().includes(q) ||
        card.personalNote.toLowerCase().includes(q) ||
        card.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [vocabCards, search, collectionFilter, statusFilter, tagFilter]);

  const stats = useMemo(() => {
    let learning = 0;
    let mastered = 0;
    vocabCards.forEach((c) => {
      if (c.reviewStatus === "learning") learning++;
      if (c.reviewStatus === "mastered") mastered++;
    });
    return {
      total: vocabCards.length,
      due: dueQueue.length,
      learning,
      mastered,
    };
  }, [vocabCards, dueQueue]);

  const openCreateForm = () => {
    setEditingId(null);
    setFormTitle("");
    setFormType("collocation");
    setFormDefinition("");
    setFormExample("");
    setFormNote("");
    setFormCollection("General");
    setFormTags("");
    setIsAdding(true);
  };

  const openEditForm = (card: VocabCard) => {
    setIsAdding(false);
    setEditingId(card.id);
    setFormTitle(card.title);
    setFormType(card.entryType);
    setFormDefinition(card.definition);
    setFormExample(card.example);
    setFormNote(card.personalNote);
    setFormCollection(card.collection);
    setFormTags(card.tags.join(", "));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formTitle.trim() || !formDefinition.trim()) {
      return;
    }
    const parsedTags = formTags
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    if (editingId) {
      editNote(editingId, {
        title: formTitle.trim(),
        entryType: formType,
        definition: formDefinition.trim(),
        content: formDefinition.trim(),
        example: formExample.trim(),
        personalNote: formNote.trim(),
        collection: formCollection.trim() || "General",
        tags: parsedTags,
      });
      setEditingId(null);
      showToast({
        title: "Card updated",
        description: formTitle.trim(),
        tone: "success",
      });
    } else {
      addNote({
        title: formTitle.trim(),
        content: formDefinition.trim(),
        entryType: formType,
        definition: formDefinition.trim(),
        example: formExample.trim(),
        personalNote: formNote.trim(),
        collection: formCollection.trim() || "General",
        tags: parsedTags,
        source: "Vocabulary Notebook",
      });
      setIsAdding(false);
    }
  };

  const handleExportCsv = () => {
    const csv = vocabCardsToCsv(filteredCards);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "ielts-vocabulary-notebook.csv";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({
      title: "Exported CSV",
      description: `${filteredCards.length} card${filteredCards.length === 1 ? "" : "s"} downloaded`,
      tone: "success",
    });
  };

  const startReviewSession = () => {
    const ids = dueQueue.map((c) => c.id);
    setSessionQueueIds(ids);
    setReviewIndex(0);
    setReviewedInSession(0);
    setRevealed(false);
    setClozeInput("");
    setClozeChecked(false);
    setMcqChoice(null);
    setSectionView("review");
  };

  const handleRateCard = (quality: ReviewQuality) => {
    if (!currentReviewCard) {
      return;
    }
    reviewVocabCard(currentReviewCard.id, quality);
    setReviewedInSession((prev) => prev + 1);
    setRevealed(false);
    setClozeInput("");
    setClozeChecked(false);
    setMcqChoice(null);
    setReviewIndex((prev) => prev + 1);
  };

  const clozeData = useMemo(
    () => (currentReviewCard ? buildClozeSentence(currentReviewCard) : null),
    [currentReviewCard],
  );

  const mcqOptions = useMemo(
    () =>
      currentReviewCard
        ? buildCollocationChoices(currentReviewCard, vocabCards)
        : [],
    [currentReviewCard, vocabCards],
  );

  return (
    <div className="space-y-6">
      {/* Header & Summary */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Spaced Repetition (SM-2) · Daily Cap{" "}
            <span className="font-mono-num">15</span> Cards
          </p>
          <h2 className="mt-1 font-serif-display text-3xl text-[var(--text-charcoal)]">
            Personal Vocabulary Notebook
          </h2>
          <p className="mt-1.5 text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
            Every word, collocation, and natural alternative you save across
            the studio gathers here. Review up to 15 due cards a day across
            flashcards, sentence gaps, or collocation choices.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button
            variant={sectionView === "library" ? "primary" : "secondary"}
            size="sm"
            onClick={() => setSectionView("library")}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Library ({stats.total})
          </Button>
          <Button
            variant={sectionView === "review" ? "primary" : "secondary"}
            size="sm"
            onClick={startReviewSession}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Daily Review ({stats.due} due)
          </Button>
        </div>
      </div>

      {/* Calm stats strip */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <Card padding="md">
          <p className="text-xs text-[var(--text-muted)]">Saved entries</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--text-charcoal)]">
            {stats.total}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--text-muted)]">Due today (max 15)</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--amber)]">
            {stats.due}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--text-muted)]">Learning</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--dusty-blue)]">
            {stats.learning}
          </p>
        </Card>
        <Card padding="md">
          <p className="text-xs text-[var(--text-muted)]">Mastered</p>
          <p className="mt-1 font-mono-num text-2xl font-semibold text-[var(--primary-forest)]">
            {stats.mastered}
          </p>
        </Card>
      </div>

      {sectionView === "review" ? (
        <Card padding="lg" className="space-y-6">
          {/* Review Mode Switcher */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-hairline)]">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "flashcard", label: "Flashcard" },
                  { id: "fill_blank", label: "Fill-in-the-blank" },
                  {
                    id: "choose_collocation",
                    label: "Choose natural collocation",
                  },
                ] as const
              ).map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setReviewMode(m.id);
                    setRevealed(false);
                    setClozeInput("");
                    setClozeChecked(false);
                    setMcqChoice(null);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    reviewMode === m.id
                      ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                      : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
            <div className="text-xs font-mono-num text-[var(--text-muted)]">
              Session progress: {reviewedInSession} / {activeQueue.length}
            </div>
          </div>

          {activeQueue.length === 0 || !currentReviewCard ? (
            <EmptyState
              icon={<Check className="w-6 h-6 text-[var(--primary-forest)]" />}
              title={
                reviewedInSession > 0
                  ? "Today's review queue complete"
                  : "No cards due right now"
              }
              description={
                reviewedInSession > 0
                  ? `You reviewed ${reviewedInSession} card${reviewedInSession === 1 ? "" : "s"} using SM-2 spacing. Come back tomorrow as intervals mature.`
                  : "All saved cards are scheduled for future days. Add new phrases from the Cliché Graveyard or Collocation Magnet anytime."
              }
              action={
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => setSectionView("library")}
                >
                  Back to Notebook library
                </Button>
              }
            />
          ) : (
            <div className="max-w-2xl mx-auto space-y-5">
              <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
                <span className="capitalize">
                  {currentReviewCard.collection} · {currentReviewCard.entryType}
                </span>
                <span className="font-mono-num">
                  Ease {currentReviewCard.sm2.easeFactor.toFixed(2)} · Interval{" "}
                  {currentReviewCard.sm2.intervalDays}d
                </span>
              </div>

              {/* Mode 1: Flashcard */}
              {reviewMode === "flashcard" && (
                <div className="p-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] space-y-4">
                  <div className="text-center py-4">
                    <h3 className="font-serif-display text-3xl text-[var(--text-charcoal)]">
                      {currentReviewCard.title}
                    </h3>
                    {currentReviewCard.tags.length > 0 && (
                      <p className="mt-2 text-xs font-mono-num text-[var(--text-muted)]">
                        #{currentReviewCard.tags.join("  #")}
                      </p>
                    )}
                  </div>

                  {!revealed ? (
                    <div className="text-center pt-2">
                      <Button onClick={() => setRevealed(true)}>
                        Reveal meaning & example
                      </Button>
                    </div>
                  ) : (
                    <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3 text-sm">
                      <p className="text-[var(--text-charcoal)] leading-relaxed">
                        {currentReviewCard.definition}
                      </p>
                      {currentReviewCard.example && (
                        <p className="italic text-[var(--text-muted)] border-l-2 border-[var(--gold)] pl-3">
                          “{currentReviewCard.example}”
                        </p>
                      )}
                      {currentReviewCard.personalNote && (
                        <p className="text-xs text-[var(--primary-forest)] bg-[var(--surface-cream)] px-3 py-2 rounded-lg">
                          Note: {currentReviewCard.personalNote}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Mode 2: Fill in the blank */}
              {reviewMode === "fill_blank" && clozeData && (
                <div className="p-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] space-y-4">
                  <p className="text-xs uppercase tracking-wider font-medium text-[var(--text-muted)]">
                    Complete the sentence naturally
                  </p>
                  <p className="text-lg text-[var(--text-charcoal)] leading-relaxed font-serif-display">
                    {clozeData.prompt}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    Hint ({currentReviewCard.entryType}):{" "}
                    {currentReviewCard.definition}
                  </p>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={clozeInput}
                      onChange={(e) => setClozeInput(e.target.value)}
                      placeholder="Type the matching word or collocation..."
                      aria-label="Fill in the blank answer"
                      className="flex-1 px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)]"
                    />
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setClozeChecked(true);
                        setRevealed(true);
                      }}
                    >
                      Check answer
                    </Button>
                  </div>

                  {clozeChecked && (
                    <div className="p-3.5 rounded-xl bg-[var(--surface-cream)] space-y-1.5 text-xs">
                      <p className="font-semibold text-[var(--text-charcoal)]">
                        {clozeInput.trim().toLowerCase() ===
                        clozeData.answer.toLowerCase()
                          ? "Exact match!"
                          : `Target phrasing: ${clozeData.answer}`}
                      </p>
                      {currentReviewCard.example && (
                        <p className="italic text-[var(--text-muted)]">
                          “{currentReviewCard.example}”
                        </p>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Mode 3: Choose the natural collocation */}
              {reviewMode === "choose_collocation" && (
                <div className="p-6 rounded-2xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] space-y-4">
                  <p className="text-xs uppercase tracking-wider font-medium text-[var(--text-muted)]">
                    Choose the natural English phrasing
                  </p>
                  <p className="text-base text-[var(--text-charcoal)] leading-relaxed">
                    {currentReviewCard.definition}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {mcqOptions.map((option) => {
                      const isCorrect =
                        option.toLowerCase() ===
                        currentReviewCard.title.toLowerCase();
                      const chosen = mcqChoice === option;
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => {
                            setMcqChoice(option);
                            setRevealed(true);
                          }}
                          className={`p-3.5 rounded-xl border text-left text-sm font-medium transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                            mcqChoice && isCorrect
                              ? "border-[var(--primary-forest)] bg-[var(--primary-forest)]/15 text-[var(--text-charcoal)]"
                              : chosen && !isCorrect
                                ? "border-[var(--amber)] bg-[var(--amber)]/15 text-[var(--text-charcoal)]"
                                : "border-[var(--border-hairline)] bg-[var(--surface-elevated)] hover:border-[var(--border-strong)] text-[var(--text-charcoal)]"
                          }`}
                        >
                          <span>{option}</span>
                          {mcqChoice && isCorrect && (
                            <Check className="w-4 h-4 text-[var(--primary-forest)] shrink-0" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                  {mcqChoice && currentReviewCard.example && (
                    <p className="text-xs italic text-[var(--text-muted)] border-l-2 border-[var(--gold)] pl-3">
                      “{currentReviewCard.example}”
                    </p>
                  )}
                </div>
              )}

              {/* SM-2 Rating Controls */}
              {revealed && (
                <div className="space-y-2 text-center">
                  <p className="text-xs text-[var(--text-muted)]">
                    How naturally did this come back? (SM-2 schedules your next
                    review)
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRateCard(1)}
                    >
                      Again · 1d
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRateCard(3)}
                    >
                      Hard
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => handleRateCard(4)}
                    >
                      Good
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => handleRateCard(5)}
                    >
                      Easy
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}
        </Card>
      ) : (
        <div className="space-y-5">
          {/* Toolbar: Search, Filters, Add, Export CSV */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5 flex-1">
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search saved vocabulary..."
                  aria-label="Search vocabulary notebook"
                  className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)]"
                />
              </div>

              <select
                value={collectionFilter}
                onChange={(e) => setCollectionFilter(e.target.value)}
                aria-label="Filter by collection"
                className="px-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)]"
              >
                {collections.map((c) => (
                  <option key={c} value={c}>
                    {c === "all" ? "All collections" : c}
                  </option>
                ))}
              </select>

              <select
                value={statusFilter}
                onChange={(e) =>
                  setStatusFilter(e.target.value as "all" | VocabReviewStatus)
                }
                aria-label="Filter by review status"
                className="px-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)]"
              >
                <option value="all">All statuses</option>
                <option value="new">New</option>
                <option value="learning">Learning</option>
                <option value="mastered">Mastered</option>
              </select>

              {allTags.length > 1 && (
                <select
                  value={tagFilter}
                  onChange={(e) => setTagFilter(e.target.value)}
                  aria-label="Filter by tag"
                  className="px-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)]"
                >
                  {allTags.map((t) => (
                    <option key={t} value={t}>
                      {t === "all" ? "All tags" : `#${t}`}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <Button variant="secondary" size="sm" onClick={openCreateForm}>
                <Plus className="w-3.5 h-3.5" />
                Add card
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleExportCsv}
                disabled={filteredCards.length === 0}
              >
                <Download className="w-3.5 h-3.5" />
                Export CSV
              </Button>
            </div>
          </div>

          {/* Inline Create / Edit Card Form */}
          {(isAdding || editingId) && (
            <Card padding="lg">
              <form onSubmit={handleFormSubmit} className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif-display text-xl text-[var(--text-charcoal)]">
                    {editingId ? "Edit vocabulary card" : "New vocabulary card"}
                  </h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setIsAdding(false);
                      setEditingId(null);
                    }}
                  >
                    Cancel
                  </Button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="md:col-span-2">
                    <label
                      htmlFor="nb-term"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Word, collocation, or expression
                    </label>
                    <input
                      id="nb-term"
                      type="text"
                      required
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      placeholder="e.g. exacerbate urban congestion"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nb-type"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Type
                    </label>
                    <select
                      id="nb-type"
                      value={formType}
                      onChange={(e) =>
                        setFormType(e.target.value as VocabEntryType)
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    >
                      <option value="collocation">Collocation</option>
                      <option value="word">Word</option>
                      <option value="expression">Expression</option>
                      <option value="note">Note</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="nb-def"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                  >
                    Definition
                  </label>
                  <textarea
                    id="nb-def"
                    rows={2}
                    required
                    value={formDefinition}
                    onChange={(e) => setFormDefinition(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="nb-example"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Example sentence
                    </label>
                    <input
                      id="nb-example"
                      type="text"
                      value={formExample}
                      onChange={(e) => setFormExample(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nb-note"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Personal note
                    </label>
                    <input
                      id="nb-note"
                      type="text"
                      value={formNote}
                      onChange={(e) => setFormNote(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label
                      htmlFor="nb-collection"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Collection
                    </label>
                    <input
                      id="nb-collection"
                      type="text"
                      value={formCollection}
                      onChange={(e) => setFormCollection(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="nb-tags"
                      className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                    >
                      Tags (comma-separated)
                    </label>
                    <input
                      id="nb-tags"
                      type="text"
                      value={formTags}
                      onChange={(e) => setFormTags(e.target.value)}
                      placeholder="environment, policy, band-8"
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button type="submit" size="sm">
                    {editingId ? "Save changes" : "Save vocabulary card"}
                  </Button>
                </div>
              </form>
            </Card>
          )}

          {/* Cards Grid */}
          {filteredCards.length === 0 ? (
            <EmptyState
              icon={<Layers className="w-6 h-6" />}
              title="No matching vocabulary cards"
              description="Try adjusting your search or filters, or save expressions from the Cliché Graveyard and Collocation Magnet."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredCards.map((card) => (
                <Card key={card.id} padding="md" className="flex flex-col justify-between space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-serif-display text-xl text-[var(--text-charcoal)] leading-snug">
                          {card.title}
                        </h3>
                        <p className="mt-0.5 text-[11px] text-[var(--text-muted)] capitalize">
                          {card.entryType} · {card.collection} ·{" "}
                          <span className="font-medium text-[var(--primary-forest)]">
                            {card.reviewStatus}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditForm(card)}
                          aria-label={`Edit ${card.title}`}
                          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => removeNote(card.id)}
                          aria-label={`Delete ${card.title}`}
                          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-[var(--text-charcoal)] leading-relaxed">
                      {card.definition}
                    </p>
                    {card.example && (
                      <p className="text-xs italic text-[var(--text-muted)] border-l-2 border-[var(--gold)]/70 pl-2.5 leading-relaxed">
                        “{card.example}”
                      </p>
                    )}
                    {card.personalNote && (
                      <p className="text-xs text-[var(--primary-forest)]">
                        Note: {card.personalNote}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-[var(--border-hairline)] flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="truncate font-mono-num">
                      {card.tags.length > 0
                        ? `#${card.tags.join(" #")}`
                        : card.source || "Notebook"}
                    </span>
                    <span className="font-mono-num shrink-0">
                      Next due: {card.sm2.dueDate.slice(0, 10)}
                    </span>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
