import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookMarked,
  Plus,
  Search,
  Trash2,
  X,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import type { VocabEntryType, VocabReviewStatus } from "../../types/studio";
import { buildDailyReviewQueue } from "../../utils/sm2";
import { Button, EmptyState } from "../ui";

const ENTRY_TYPES: Array<{ value: VocabEntryType; label: string }> = [
  { value: "collocation", label: "Collocation" },
  { value: "word", label: "Word" },
  { value: "expression", label: "Expression" },
  { value: "note", label: "Note" },
];

export function NotebookDrawer() {
  const {
    isNotebookOpen,
    setNotebookOpen,
    vocabCards,
    addNote,
    removeNote,
  } = useStudio();
  const navigate = useNavigate();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | VocabReviewStatus>(
    "all",
  );
  const [isComposing, setIsComposing] = useState(false);

  const [title, setTitle] = useState("");
  const [entryType, setEntryType] = useState<VocabEntryType>("collocation");
  const [definition, setDefinition] = useState("");
  const [example, setExample] = useState("");
  const [collection, setCollection] = useState("General");
  const [tagsRaw, setTagsRaw] = useState("");
  const [personalNote, setPersonalNote] = useState("");

  useEffect(() => {
    if (!isNotebookOpen) {
      return;
    }
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotebookOpen(false);
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isNotebookOpen, setNotebookOpen]);

  const dueCount = useMemo(
    () => buildDailyReviewQueue(vocabCards).length,
    [vocabCards],
  );

  const filteredCards = useMemo(() => {
    const q = search.trim().toLowerCase();
    return vocabCards.filter((card) => {
      if (statusFilter !== "all" && card.reviewStatus !== statusFilter) {
        return false;
      }
      if (!q) {
        return true;
      }
      return (
        card.title.toLowerCase().includes(q) ||
        card.definition.toLowerCase().includes(q) ||
        card.example.toLowerCase().includes(q) ||
        card.collection.toLowerCase().includes(q) ||
        card.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [vocabCards, search, statusFilter]);

  if (!isNotebookOpen) {
    return null;
  }

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() && !definition.trim()) {
      return;
    }
    const tags = tagsRaw
      .split(",")
      .map((t) => t.trim())
      .filter(Boolean);

    addNote({
      title: title.trim() || "Writing observation",
      content: definition.trim() || title.trim(),
      entryType,
      definition: definition.trim(),
      example: example.trim(),
      collection: collection.trim() || "General",
      tags,
      personalNote: personalNote.trim(),
      source: "Notebook",
    });

    setTitle("");
    setDefinition("");
    setExample("");
    setTagsRaw("");
    setPersonalNote("");
    setIsComposing(false);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-[1px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setNotebookOpen(false);
        }
      }}
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label="Writing Notebook"
        className="w-full max-w-lg h-full bg-[var(--bg-ivory)] border-l border-[var(--border-strong)] flex flex-col shadow-2xl"
      >
        <div className="flex items-center justify-between gap-4 px-6 py-5 border-b border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
          <div>
            <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)] leading-none">
              Vocabulary Notebook
            </h2>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              <span className="font-mono-num">{vocabCards.length}</span> saved ·{" "}
              <span className="font-mono-num">{dueCount}</span> due today ·
              Shortcut N
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNotebookOpen(false)}
            aria-label="Close Notebook"
            className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-3 border-b border-[var(--border-hairline)] bg-[var(--surface-cream)]/60 flex items-center justify-between gap-3">
          <span className="text-xs text-[var(--text-muted)]">
            {dueCount > 0
              ? `${dueCount} card${dueCount === 1 ? "" : "s"} waiting in your daily SM-2 queue`
              : "Daily spaced-repetition queue complete"}
          </span>
          <button
            type="button"
            onClick={() => {
              setNotebookOpen(false);
              navigate("/lexical-alchemist?tab=notebook");
            }}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-forest)] hover:underline cursor-pointer shrink-0"
          >
            Open full studio & review
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {!isComposing ? (
            <Button
              variant="secondary"
              fullWidth
              onClick={() => setIsComposing(true)}
            >
              <Plus className="w-4 h-4" />
              Add vocabulary card or note
            </Button>
          ) : (
            <form
              onSubmit={handleSave}
              className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] space-y-3"
            >
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <div className="sm:col-span-2">
                  <label
                    htmlFor="drawer-vocab-title"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                  >
                    Word, collocation, or phrase
                  </label>
                  <input
                    id="drawer-vocab-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. alleviate congestion"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="drawer-vocab-type"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                  >
                    Type
                  </label>
                  <select
                    id="drawer-vocab-type"
                    value={entryType}
                    onChange={(e) =>
                      setEntryType(e.target.value as VocabEntryType)
                    }
                    className="w-full px-2.5 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                  >
                    {ENTRY_TYPES.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="drawer-vocab-definition"
                  className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                >
                  Definition / meaning
                </label>
                <textarea
                  id="drawer-vocab-definition"
                  rows={2}
                  required
                  value={definition}
                  onChange={(e) => setDefinition(e.target.value)}
                  placeholder="Clear, plain-English meaning..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] resize-y"
                />
              </div>

              <div>
                <label
                  htmlFor="drawer-vocab-example"
                  className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                >
                  Example sentence
                </label>
                <input
                  id="drawer-vocab-example"
                  type="text"
                  value={example}
                  onChange={(e) => setExample(e.target.value)}
                  placeholder="Optional sentence showing natural usage..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label
                    htmlFor="drawer-vocab-collection"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                  >
                    Collection
                  </label>
                  <input
                    id="drawer-vocab-collection"
                    type="text"
                    value={collection}
                    onChange={(e) => setCollection(e.target.value)}
                    placeholder="e.g. Infrastructure"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                  />
                </div>
                <div>
                  <label
                    htmlFor="drawer-vocab-tags"
                    className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                  >
                    Tags (comma-separated)
                  </label>
                  <input
                    id="drawer-vocab-tags"
                    type="text"
                    value={tagsRaw}
                    onChange={(e) => setTagsRaw(e.target.value)}
                    placeholder="cities, transport, band-8"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="drawer-vocab-note"
                  className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                >
                  Personal note
                </label>
                <input
                  id="drawer-vocab-note"
                  type="text"
                  value={personalNote}
                  onChange={(e) => setPersonalNote(e.target.value)}
                  placeholder="Usage reminder or trap to avoid..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsComposing(false)}
                >
                  Cancel
                </Button>
                <Button type="submit" size="sm">
                  Save card
                </Button>
              </div>
            </form>
          )}

          {/* Search & status filter */}
          {vocabCards.length > 0 && (
            <div className="space-y-2.5">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search words, collections, tags..."
                  aria-label="Search notebook entries"
                  className="w-full pl-8 pr-3 py-2 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {(["all", "new", "learning", "mastered"] as const).map(
                  (status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setStatusFilter(status)}
                      className={`px-2.5 py-1 rounded-md text-xs font-medium capitalize transition-colors cursor-pointer ${
                        statusFilter === status
                          ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                          : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                      }`}
                    >
                      {status}
                    </button>
                  ),
                )}
              </div>
            </div>
          )}

          {filteredCards.length === 0 ? (
            <EmptyState
              icon={<BookMarked className="w-6 h-6" />}
              title={
                vocabCards.length === 0
                  ? "Your notebook is quiet"
                  : "No matching vocabulary cards"
              }
              description={
                vocabCards.length === 0
                  ? "Save any collocation, alternative phrasing, or sentence upgrade to review later."
                  : "Try clearing the search query or switching the review status filter."
              }
            />
          ) : (
            <ul className="space-y-3">
              {filteredCards.map((card) => (
                <li
                  key={card.id}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)] space-y-2"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-charcoal)] leading-snug">
                        {card.title}
                      </h3>
                      <p className="mt-0.5 text-[11px] text-[var(--text-muted)] capitalize">
                        {card.entryType} · {card.collection} ·{" "}
                        <span className="font-medium text-[var(--primary-forest)]">
                          {card.reviewStatus}
                        </span>
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeNote(card.id)}
                      aria-label={`Delete ${card.title}`}
                      className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] transition-colors cursor-pointer shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-sm text-[var(--text-charcoal)]/90 leading-relaxed">
                    {card.definition}
                  </p>
                  {card.example && (
                    <p className="text-xs italic text-[var(--text-muted)] leading-relaxed border-l-2 border-[var(--border-strong)] pl-2.5">
                      “{card.example}”
                    </p>
                  )}
                  {card.tags.length > 0 && (
                    <p className="text-[11px] text-[var(--text-muted)] font-mono-num">
                      #{card.tags.join("  #")}
                    </p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>
    </div>
  );
}
