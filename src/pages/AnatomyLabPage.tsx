import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  Search,
  SlidersHorizontal,
} from "lucide-react";
import { CompareBandsView } from "../components/anatomy/CompareBandsView";
import { DataStorytellerChart } from "../components/anatomy/DataStorytellerChart";
import { EssaySurgeon } from "../components/anatomy/EssaySurgeon";
import { OverviewBuilder } from "../components/anatomy/OverviewBuilder";
import { ScrambledEssay } from "../components/anatomy/ScrambledEssay";
import { Button, Card, EmptyState, Tabs } from "../components/ui";
import { ANATOMY_ESSAYS } from "../data/anatomyEssays";
import {
  getBookmarkedAnatomyIds,
  toggleAnatomyBookmark,
} from "../services/storage";
import type {
  AnatomyEssay,
  AnatomySentence,
  AnatomyTaskTrack,
} from "../types/studio";

type LabActivityTab = "surgeon" | "overview" | "scramble" | "compare";
type TaskFilter = "all" | AnatomyTaskTrack;

const TASK_FILTER_TABS: Array<{ id: TaskFilter; label: string }> = [
  { id: "all", label: `All (${ANATOMY_ESSAYS.length})` },
  { id: "academic_task1", label: "Academic Task 1 (7)" },
  { id: "gt_task1", label: "General Training (3)" },
  { id: "task2", label: "Task 2 (5)" },
];

const ACTIVITY_TABS: Array<{ id: LabActivityTab; label: string }> = [
  { id: "surgeon", label: "Essay Surgeon" },
  { id: "overview", label: "Overview Builder" },
  { id: "scramble", label: "Scrambled Essay" },
  { id: "compare", label: "Compare 6.5 vs 8.0" },
];

export default function AnatomyLabPage() {
  const [selectedEssayId, setSelectedEssayId] = useState<string | null>(null);
  const [activityTab, setActivityTab] = useState<LabActivityTab>("surgeon");

  // Library filters
  const [searchQuery, setSearchQuery] = useState("");
  const [taskFilter, setTaskFilter] = useState<TaskFilter>("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [topicFilter, setTopicFilter] = useState("all");
  const [bandFilter, setBandFilter] = useState("all");
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [bookmarkedIds, setBookmarkedIds] = useState<string[]>(() =>
    getBookmarkedAnatomyIds(),
  );

  // Bidirectional Data Storytelling synchronization
  const [selectedSentence, setSelectedSentence] =
    useState<AnatomySentence | null>(null);
  const [hoveredSentence, setHoveredSentence] =
    useState<AnatomySentence | null>(null);

  const selectedEssay: AnatomyEssay | null = useMemo(
    () => ANATOMY_ESSAYS.find((e) => e.id === selectedEssayId) ?? null,
    [selectedEssayId],
  );

  const allTopics = useMemo(() => {
    const topics = new Set(ANATOMY_ESSAYS.map((e) => e.topic));
    return Array.from(topics).sort();
  }, []);

  const availableTypes = useMemo(() => {
    const base =
      taskFilter === "all"
        ? ANATOMY_ESSAYS
        : ANATOMY_ESSAYS.filter((e) => e.track === taskFilter);
    const map = new Map<string, string>();
    for (const e of base) {
      map.set(e.subtype, e.subtypeLabel);
    }
    return Array.from(map.entries());
  }, [taskFilter]);

  const filteredEssays = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ANATOMY_ESSAYS.filter((essay) => {
      if (taskFilter !== "all" && essay.track !== taskFilter) return false;
      if (typeFilter !== "all" && essay.subtype !== typeFilter) return false;
      if (topicFilter !== "all" && essay.topic !== topicFilter) return false;
      if (bandFilter !== "all" && essay.bandLevel !== bandFilter) return false;
      if (onlyBookmarked && !bookmarkedIds.includes(essay.id)) return false;

      if (!q) return true;
      const fullProse = essay.paragraphs
        .flatMap((p) => p.sentences.map((s) => s.text))
        .join(" ")
        .toLowerCase();
      return (
        essay.title.toLowerCase().includes(q) ||
        essay.promptText.toLowerCase().includes(q) ||
        essay.topic.toLowerCase().includes(q) ||
        essay.subtypeLabel.toLowerCase().includes(q) ||
        fullProse.includes(q)
      );
    });
  }, [
    searchQuery,
    taskFilter,
    typeFilter,
    topicFilter,
    bandFilter,
    onlyBookmarked,
    bookmarkedIds,
  ]);

  const handleToggleBookmark = (essayId: string) => {
    setBookmarkedIds(toggleAnatomyBookmark(essayId));
  };

  const openEssay = (essayId: string, tab: LabActivityTab = "surgeon") => {
    setSelectedEssayId(essayId);
    setActivityTab(tab);
    setSelectedSentence(null);
    setHoveredSentence(null);
  };

  const activeDataSentence = hoveredSentence ?? selectedSentence;
  const highlightedTargetIds = useMemo(() => {
    const set = new Set<string>();
    if (activeDataSentence?.chartTargets) {
      for (const target of activeDataSentence.chartTargets) {
        set.add(target.id);
      }
    }
    return set;
  }, [activeDataSentence]);

  const handleSelectChartElement = (elementId: string) => {
    if (!selectedEssay) return;
    for (const para of selectedEssay.paragraphs) {
      for (const sentence of para.sentences) {
        if (sentence.chartTargets?.some((t) => t.id === elementId)) {
          setSelectedSentence(sentence);
          return;
        }
      }
    }
  };

  // ACTIVE LAB WORKSPACE VIEW
  if (selectedEssay || activityTab === "compare") {
    const activeEssay = selectedEssay ?? ANATOMY_ESSAYS[0]!;
    const isBookmarked = bookmarkedIds.includes(activeEssay.id);

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  setSelectedEssayId(null);
                  setActivityTab("surgeon");
                }}
              >
                <ArrowLeft className="w-4 h-4" />
                Library
              </Button>
              <span className="text-xs text-[var(--text-muted)]">
                {activeEssay.subtypeLabel} · {activeEssay.topic} · Band{" "}
                <span className="font-mono-num">{activeEssay.bandLevel}</span>{" "}
                model (illustrative)
              </span>
            </div>
            <h1 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)]">
              {activityTab === "compare"
                ? "Compare Band 6.5 vs. Band 8.0"
                : activeEssay.title}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {activityTab !== "compare" && (
              <button
                type="button"
                aria-pressed={isBookmarked}
                onClick={() => handleToggleBookmark(activeEssay.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border text-xs font-medium cursor-pointer transition-colors min-h-[38px] ${
                  isBookmarked
                    ? "bg-[var(--gold-soft)] border-[var(--gold)] text-[var(--gold-ink)]"
                    : "bg-[var(--surface-elevated)] border-[var(--border-hairline)] text-[var(--text-charcoal)]"
                }`}
              >
                <Bookmark
                  className="w-3.5 h-3.5"
                  fill={isBookmarked ? "currentColor" : "none"}
                />
                {isBookmarked ? "Bookmarked" : "Bookmark"}
              </button>
            )}

            <div className="overflow-x-auto">
              <Tabs
                options={ACTIVITY_TABS}
                value={activityTab}
                onChange={setActivityTab}
                ariaLabel="Anatomy Lab activities"
              />
            </div>
          </div>
        </header>

        {activityTab === "compare" && <CompareBandsView />}

        {activityTab === "overview" && <OverviewBuilder essay={activeEssay} />}

        {activityTab === "scramble" && <ScrambledEssay essay={activeEssay} />}

        {activityTab === "surgeon" && (
          <div
            className={
              activeEssay.visual
                ? "grid lg:grid-cols-12 gap-6 items-start"
                : "max-w-4xl space-y-6"
            }
          >
            {activeEssay.visual && (
              <div className="lg:col-span-5 lg:sticky lg:top-6 space-y-4">
                <DataStorytellerChart
                  visual={activeEssay.visual}
                  highlightedTargetIds={highlightedTargetIds}
                  activeSentence={activeDataSentence}
                  onSelectElement={handleSelectChartElement}
                />
              </div>
            )}

            <div
              className={
                activeEssay.visual ? "lg:col-span-7 space-y-5" : "space-y-5"
              }
            >
              <Card tone="cream" padding="md" className="space-y-2">
                <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
                  Task Prompt (Original practice model)
                </p>
                <p className="text-sm sm:text-[15px] text-[var(--text-charcoal)] leading-relaxed">
                  {activeEssay.promptText}
                </p>
              </Card>

              <EssaySurgeon
                essay={activeEssay}
                activeSentenceId={selectedSentence?.id ?? null}
                onSelectSentence={setSelectedSentence}
                onHoverSentence={setHoveredSentence}
              />
            </div>
          </div>
        )}
      </div>
    );
  }

  // LIBRARY VIEW
  return (
    <div className="max-w-6xl mx-auto px-5 sm:px-10 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Anatomy Lab
          </p>
          <h1 className="mt-1 font-serif-display text-4xl sm:text-5xl text-[var(--text-charcoal)] text-balance">
            Dissect how strong essays work.
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl">
            Explore {ANATOMY_ESSAYS.length} original model essays across
            charts, maps, processes, letters, and Task 2 arguments. Inspect
            paragraph architecture, toggle linguistic layers, and trace numbers
            back to their visuals.
          </p>
        </div>

        <Button
          variant="secondary"
          onClick={() => openEssay("t2-opinion-carfree", "compare")}
        >
          Compare 6.5 vs. 8.0
          <ArrowRight className="w-4 h-4" />
        </Button>
      </div>

      {/* Search & Filters */}
      <Card tone="elevated" padding="md" className="space-y-4">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search titles, topics, prompts, or phrases..."
              aria-label="Search model essays"
              className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-sm text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <select
              aria-label="Filter by essay type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-xs text-[var(--text-charcoal)] cursor-pointer"
            >
              <option value="all">All formats</option>
              {availableTypes.map(([key, label]) => (
                <option key={key} value={key}>
                  {label}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by topic"
              value={topicFilter}
              onChange={(e) => setTopicFilter(e.target.value)}
              className="px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-xs text-[var(--text-charcoal)] cursor-pointer"
            >
              <option value="all">All topics</option>
              {allTopics.map((topic) => (
                <option key={topic} value={topic}>
                  {topic}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by band level"
              value={bandFilter}
              onChange={(e) => setBandFilter(e.target.value)}
              className="px-3 py-2.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-xs text-[var(--text-charcoal)] cursor-pointer"
            >
              <option value="all">All bands</option>
              <option value="7.5">Band 7.5</option>
              <option value="8.0">Band 8.0</option>
              <option value="8.5">Band 8.5</option>
            </select>

            <button
              type="button"
              aria-pressed={onlyBookmarked}
              onClick={() => setOnlyBookmarked((prev) => !prev)}
              className={`inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg border text-xs font-medium cursor-pointer transition-colors ${
                onlyBookmarked
                  ? "bg-[var(--gold-soft)] border-[var(--gold)] text-[var(--gold-ink)]"
                  : "bg-[var(--bg-ivory)] border-[var(--border-hairline)] text-[var(--text-charcoal)]"
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={onlyBookmarked ? "currentColor" : "none"}
              />
              Saved ({bookmarkedIds.length})
            </button>
          </div>
        </div>

        <div className="overflow-x-auto pt-1">
          <Tabs
            options={TASK_FILTER_TABS}
            value={taskFilter}
            onChange={(next) => {
              setTaskFilter(next);
              setTypeFilter("all");
            }}
            ariaLabel="Filter by task track"
          />
        </div>
      </Card>

      {/* Results Grid */}
      {filteredEssays.length === 0 ? (
        <EmptyState
          icon={<SlidersHorizontal className="w-6 h-6" />}
          title="No model essays match those filters"
          description="Try clearing your search query or switching back to all formats and topics."
          action={
            <Button
              variant="secondary"
              onClick={() => {
                setSearchQuery("");
                setTaskFilter("all");
                setTypeFilter("all");
                setTopicFilter("all");
                setBandFilter("all");
                setOnlyBookmarked(false);
              }}
            >
              Reset filters
            </Button>
          }
        />
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredEssays.map((essay) => {
            const bookmarked = bookmarkedIds.includes(essay.id);
            return (
              <Card
                key={essay.id}
                tone="elevated"
                padding="md"
                className="flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span className="truncate">
                      {essay.subtypeLabel} · {essay.topic}
                    </span>
                    <button
                      type="button"
                      aria-label={
                        bookmarked
                          ? `Remove bookmark for ${essay.title}`
                          : `Bookmark ${essay.title}`
                      }
                      aria-pressed={bookmarked}
                      onClick={() => handleToggleBookmark(essay.id)}
                      className={`p-1.5 rounded-md transition-colors cursor-pointer shrink-0 ${
                        bookmarked
                          ? "text-[var(--gold-ink)] bg-[var(--gold-soft)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={bookmarked ? "currentColor" : "none"}
                      />
                    </button>
                  </div>

                  <h2 className="mt-2 font-serif-display text-2xl text-[var(--text-charcoal)] leading-snug">
                    {essay.title}
                  </h2>
                  <p className="mt-2 text-xs text-[var(--text-muted)] line-clamp-3 leading-relaxed">
                    {essay.promptText}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                  <span className="font-mono-num text-xs text-[var(--primary-forest)]">
                    Band {essay.bandLevel} style
                  </span>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="subtle"
                      size="sm"
                      onClick={() => openEssay(essay.id, "surgeon")}
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      Inspect
                    </Button>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
