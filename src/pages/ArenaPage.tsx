import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  FileText,
  Lightbulb,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
} from "lucide-react";
import { HeartbeatTimer } from "../components/arena/HeartbeatTimer";
import { PanicBrainstormModal } from "../components/arena/PanicBrainstormModal";
import { SavedEssaysPanel } from "../components/arena/SavedEssaysPanel";
import { SubmissionSummary } from "../components/arena/SubmissionSummary";
import { TaskChart } from "../components/arena/TaskChart";
import { XRayEditor } from "../components/arena/XRayEditor";
import {
  Accordion,
  Button,
  Card,
  Modal,
  ProgressRing,
  Tabs,
} from "../components/ui";
import {
  ARENA_PROMPTS,
  PRACTICE_PROMPT_DISCLAIMER,
} from "../data/arenaPrompts";
import { useStudio } from "../hooks/useStudio";
import { playStudioTone } from "../services/sound";
import {
  addSavedEssay,
  deleteSavedEssay,
  getArenaDraft,
  getSavedEssays,
  saveArenaDraft,
} from "../services/storage";
import type {
  ArenaDraft,
  ArenaMode,
  ArenaPrompt,
  ArenaTaskTrack,
  ArenaTimerState,
  PlanningNode,
  SavedEssay,
} from "../types/studio";
import {
  createTimerState,
  formatCountdownClock,
  getElapsedMs,
  getRemainingMs,
  pauseTimer,
  resumeTimer,
} from "../utils/arenaTimer";
import { countWords } from "../utils/xrayAnalyzer";

type ArenaView = "selector" | "workspace" | "saved" | "submitted";
type TrackFilter = "all" | ArenaTaskTrack;

const TRACK_TABS: Array<{ id: TrackFilter; label: string }> = [
  { id: "all", label: "All Prompts (15)" },
  { id: "task2", label: "Task 2 (8)" },
  { id: "academic_task1", label: "Academic Task 1 (4)" },
  { id: "gt_task1", label: "General Letters (3)" },
];

const MODE_OPTIONS: Array<{ id: ArenaMode; label: string; desc: string }> = [
  {
    id: "practice",
    label: "Practice",
    desc: "Timed, pause allowed, hints, X-Ray & brainstorming",
  },
  {
    id: "exam",
    label: "Exam",
    desc: "Timed, no pause, no hints, minimal test interface",
  },
  {
    id: "free",
    label: "Free",
    desc: "No countdown, gentle elapsed clock & all tools",
  },
];

export default function ArenaPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { addNote, logActivity, showToast } = useStudio();

  const incomingDraft = (location.state as { initialDraft?: string } | null)
    ?.initialDraft;

  const [view, setView] = useState<ArenaView>(() =>
    incomingDraft ? "workspace" : "selector",
  );
  const [trackFilter, setTrackFilter] = useState<TrackFilter>("all");
  const [subtypeFilter, setSubtypeFilter] = useState<string>("all");
  const [chosenMode, setChosenMode] = useState<ArenaMode>("practice");

  const [savedDraft, setSavedDraft] = useState<ArenaDraft | null>(() =>
    getArenaDraft(),
  );
  const [savedEssays, setSavedEssays] = useState<SavedEssay[]>(() =>
    getSavedEssays(),
  );

  // Active workspace state
  const [activePrompt, setActivePrompt] = useState<ArenaPrompt>(
    ARENA_PROMPTS[0]!,
  );
  const [mode, setMode] = useState<ArenaMode>("practice");
  const [text, setText] = useState(() => incomingDraft ?? "");
  const [planningNodes, setPlanningNodes] = useState<PlanningNode[]>([]);
  const [customPlanningNote, setCustomPlanningNote] = useState("");
  const [timerState, setTimerState] = useState<ArenaTimerState>(() =>
    createTimerState(40 * 60_000, "practice", Date.now(), Boolean(incomingDraft)),
  );
  const [xrayEnabled, setXrayEnabled] = useState(false);
  const [saveStatus, setSaveStatus] = useState<"saved" | "saving">("saved");

  // Overlays & submission
  const [panicOpen, setPanicOpen] = useState(false);
  const [examPanicNoticeOpen, setExamPanicNoticeOpen] = useState(false);
  const [underMinConfirmOpen, setUnderMinConfirmOpen] = useState(false);
  const [submittedEssay, setSubmittedEssay] = useState<SavedEssay | null>(null);
  const pausedByPanicRef = useRef(false);

  const wordCount = useMemo(() => countWords(text), [text]);
  const wordProgress = Math.min(
    100,
    Math.round((wordCount / activePrompt.minimumWords) * 100),
  );

  // Available subtype chips for current track filter
  const availableSubtypes = useMemo(() => {
    const base =
      trackFilter === "all"
        ? ARENA_PROMPTS
        : ARENA_PROMPTS.filter((p) => p.track === trackFilter);
    const seen = new Map<string, string>();
    for (const p of base) {
      if (!seen.has(p.subtype)) {
        seen.set(p.subtype, p.subtypeLabel);
      }
    }
    return Array.from(seen.entries());
  }, [trackFilter]);

  const filteredPrompts = useMemo(() => {
    return ARENA_PROMPTS.filter((p) => {
      if (trackFilter !== "all" && p.track !== trackFilter) return false;
      if (subtypeFilter !== "all" && p.subtype !== subtypeFilter) return false;
      return true;
    });
  }, [trackFilter, subtypeFilter]);

  const persistCurrentDraft = useCallback(() => {
    if (view !== "workspace") {
      return;
    }
    const draft: ArenaDraft = {
      promptId: activePrompt.id,
      mode,
      text,
      planningNodes,
      customPlanningNote,
      timerState,
      updatedAt: new Date().toISOString(),
    };
    saveArenaDraft(draft);
    setSavedDraft(draft);
    setSaveStatus("saved");
  }, [
    view,
    activePrompt.id,
    mode,
    text,
    planningNodes,
    customPlanningNote,
    timerState,
  ]);

  // Debounced autosave while typing or editing notes
  useEffect(() => {
    if (view !== "workspace") {
      return;
    }
    setSaveStatus("saving");
    const id = window.setTimeout(() => {
      persistCurrentDraft();
    }, 1200);
    return () => window.clearTimeout(id);
  }, [
    view,
    text,
    planningNodes,
    customPlanningNote,
    timerState,
    persistCurrentDraft,
  ]);

  // Autosave on tab close / visibility change / unmount
  useEffect(() => {
    if (view !== "workspace") {
      return;
    }
    const handleUnload = () => {
      persistCurrentDraft();
    };
    const handleVisibility = () => {
      if (document.visibilityState === "hidden") {
        persistCurrentDraft();
      }
    };
    window.addEventListener("beforeunload", handleUnload);
    document.addEventListener("visibilitychange", handleVisibility);
    return () => {
      window.removeEventListener("beforeunload", handleUnload);
      document.removeEventListener("visibilitychange", handleVisibility);
      persistCurrentDraft();
    };
  }, [view, persistCurrentDraft]);

  const startPrompt = (prompt: ArenaPrompt, selectedMode: ArenaMode) => {
    const durationMs = prompt.defaultDurationMinutes * 60_000;
    const freshTimer = createTimerState(
      durationMs,
      selectedMode,
      Date.now(),
      true,
    );
    setActivePrompt(prompt);
    setMode(selectedMode);
    setText("");
    setPlanningNodes([]);
    setCustomPlanningNote("");
    setTimerState(freshTimer);
    setXrayEnabled(false);
    setView("workspace");

    saveArenaDraft({
      promptId: prompt.id,
      mode: selectedMode,
      text: "",
      planningNodes: [],
      customPlanningNote: "",
      timerState: freshTimer,
      updatedAt: new Date().toISOString(),
    });

    logActivity({
      type: "practice_started",
      skill: "task_response",
      result: `Started ${prompt.title} (${selectedMode} mode)`,
    });
  };

  const resumeSavedDraft = () => {
    if (!savedDraft) return;
    const prompt =
      ARENA_PROMPTS.find((p) => p.id === savedDraft.promptId) ??
      ARENA_PROMPTS[0]!;
    setActivePrompt(prompt);
    setMode(savedDraft.mode);
    setText(savedDraft.text);
    setPlanningNodes(savedDraft.planningNodes ?? []);
    setCustomPlanningNote(savedDraft.customPlanningNote ?? "");
    setTimerState(savedDraft.timerState);
    setXrayEnabled(false);
    setView("workspace");
  };

  const handleExitWorkspace = () => {
    persistCurrentDraft();
    setView("selector");
  };

  const handlePause = () => {
    setTimerState((prev) => pauseTimer(prev, Date.now()));
  };

  const handleResume = () => {
    setTimerState((prev) => resumeTimer(prev, Date.now()));
  };

  const handleOpenPanic = () => {
    if (mode === "exam") {
      setExamPanicNoticeOpen(true);
      return;
    }
    if (mode === "practice" && !timerState.isPaused) {
      pausedByPanicRef.current = true;
      setTimerState((prev) => pauseTimer(prev, Date.now()));
    } else {
      pausedByPanicRef.current = false;
    }
    setPanicOpen(true);
  };

  const handleClosePanic = () => {
    setPanicOpen(false);
    if (pausedByPanicRef.current) {
      pausedByPanicRef.current = false;
      setTimerState((prev) => resumeTimer(prev, Date.now()));
    }
  };

  const handleAddPlanningNodes = (newNodes: PlanningNode[]) => {
    setPlanningNodes((prev) => {
      const existingTexts = new Set(prev.map((n) => n.text));
      const unique = newNodes.filter((n) => !existingTexts.has(n.text));
      return [...prev, ...unique];
    });
    if (newNodes.length > 0) {
      playStudioTone("save");
      showToast({
        title: `Added ${newNodes.length} idea${newNodes.length > 1 ? "s" : ""} to Planning Pad`,
        tone: "success",
      });
    }
  };

  const finalizeSubmit = () => {
    const timeUsedMs = getElapsedMs(timerState, Date.now());
    const saved = addSavedEssay({
      promptId: activePrompt.id,
      promptTitle: activePrompt.title,
      promptText: activePrompt.promptText,
      track: activePrompt.track,
      subtypeLabel: activePrompt.subtypeLabel,
      mode,
      text: text.trim(),
      wordCount,
      minimumWords: activePrompt.minimumWords,
      timeUsedMs,
      planningNodes,
    });
    setSavedEssays(getSavedEssays());
    setSavedDraft(null);
    setSubmittedEssay(saved);
    setUnderMinConfirmOpen(false);
    setView("submitted");
    playStudioTone("chime");
  };

  const handleSubmitClick = () => {
    if (!text.trim()) {
      showToast({
        title: "Write a few sentences before submitting",
        tone: "attention",
      });
      return;
    }
    if (wordCount < activePrompt.minimumWords) {
      setUnderMinConfirmOpen(true);
      return;
    }
    finalizeSubmit();
  };

  const handleEvaluateEssay = (essay: SavedEssay) => {
    navigate("/examiners-mind", {
      state: {
        essayId: essay.id,
        essayTitle: essay.promptTitle,
        essayWordCount: essay.wordCount,
      },
    });
  };

  const handleSaveEssayToNotebook = (essay: SavedEssay) => {
    const excerpt =
      essay.text.length > 360
        ? `${essay.text.slice(0, 360).trim()}...`
        : essay.text;
    addNote({
      title: `Arena draft: ${essay.promptTitle}`,
      content: `${essay.wordCount} words (${essay.mode} mode)\n\n${excerpt}`,
      source: "The Arena",
    });
  };

  // RENDER: SUBMITTED VIEW
  if (view === "submitted" && submittedEssay) {
    return (
      <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10">
        <SubmissionSummary
          essay={submittedEssay}
          onEvaluateInExaminer={handleEvaluateEssay}
          onSaveToNotebook={handleSaveEssayToNotebook}
          onWriteAgain={() => startPrompt(activePrompt, mode)}
        />
      </div>
    );
  }

  // RENDER: ACTIVE WORKSPACE
  if (view === "workspace") {
    const isExam = mode === "exam";
    const hintItems = activePrompt.hints.map((hint, idx) => ({
      id: `hint-${idx}`,
      title: `Guidance 0${idx + 1}`,
      accent: "sage" as const,
      content: <p className="text-xs text-[var(--text-muted)]">{hint}</p>,
    }));

    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-6 sm:py-8 space-y-6">
        {/* Top Workspace Control Bar */}
        <header className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={handleExitWorkspace}>
              <ArrowLeft className="w-4 h-4" />
              Exit
            </Button>
            <div className="h-5 w-px bg-[var(--border-hairline)]" />
            <div>
              <p className="text-xs font-medium text-[var(--text-charcoal)]">
                {activePrompt.subtypeLabel} ·{" "}
                <span className="capitalize">{mode} mode</span>
              </p>
              <p className="text-[11px] text-[var(--text-muted)]">
                {saveStatus === "saving"
                  ? "Saving draft..."
                  : "Draft saved locally"}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3 sm:gap-4">
            <HeartbeatTimer
              timerState={timerState}
              onPause={handlePause}
              onResume={handleResume}
            />

            <div className="flex items-center gap-3 px-3.5 py-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-elevated)]">
              <ProgressRing
                value={wordProgress}
                size={40}
                strokeWidth={4}
                label={`${wordCount}`}
              />
              <div className="text-xs">
                <p className="font-mono-num font-medium text-[var(--text-charcoal)]">
                  {wordCount} / {activePrompt.minimumWords}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  {wordCount >= activePrompt.minimumWords
                    ? "Target reached"
                    : "Minimum words"}
                </p>
              </div>
            </div>

            <Button onClick={handleSubmitClick}>
              <CheckCircle2 className="w-4 h-4" />
              Submit
            </Button>
          </div>
        </header>

        {/* Two-column Workspace */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Prompt & Planning Column */}
          <div className="lg:col-span-5 space-y-5">
            <Card tone="cream" padding="md" className="space-y-4">
              <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                <span>{PRACTICE_PROMPT_DISCLAIMER}</span>
              </div>
              <h1 className="font-serif-display text-2xl sm:text-[1.75rem] leading-snug text-[var(--text-charcoal)]">
                {activePrompt.title}
              </h1>
              <p className="text-sm sm:text-[15px] leading-relaxed text-[var(--text-charcoal)]">
                {activePrompt.promptText}
              </p>

              {activePrompt.bulletPoints && (
                <ul className="space-y-1.5 pl-4 list-disc text-sm text-[var(--text-charcoal)]">
                  {activePrompt.bulletPoints.map((bullet, idx) => (
                    <li key={idx}>{bullet}</li>
                  ))}
                </ul>
              )}

              {activePrompt.chart && <TaskChart dataset={activePrompt.chart} />}
            </Card>

            {/* Practice / Free Tools: Planning Pad & Hints */}
            {!isExam && (
              <>
                <Card tone="elevated" padding="md" className="space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
                      Planning Pad
                    </h2>
                    <span className="text-[11px] text-[var(--text-muted)]">
                      {planningNodes.length} saved nodes
                    </span>
                  </div>

                  {planningNodes.length > 0 && (
                    <ul className="space-y-2">
                      {planningNodes.map((node) => (
                        <li
                          key={node.id}
                          className="flex items-start justify-between gap-2 px-3 py-2 rounded-lg bg-[var(--surface-cream)]/70 border border-[var(--border-hairline)] text-xs text-[var(--text-charcoal)]"
                        >
                          <span>{node.text}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setPlanningNodes((prev) =>
                                prev.filter((item) => item.id !== node.id),
                              )
                            }
                            aria-label="Remove planning idea"
                            className="text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}

                  <textarea
                    rows={3}
                    value={customPlanningNote}
                    onChange={(e) => setCustomPlanningNote(e.target.value)}
                    placeholder="Jot your quick thesis or paragraph plan here..."
                    aria-label="Planning pad scratchpad"
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-sm sm:text-xs leading-relaxed text-[var(--text-charcoal)] placeholder:text-[var(--text-muted)]/75 resize-y"
                  />
                </Card>

                <Card tone="elevated" padding="md" className="space-y-2">
                  <div className="flex items-center gap-2 text-xs font-medium text-[var(--text-charcoal)]">
                    <Lightbulb className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
                    <span>Gentle Prompt Hints</span>
                  </div>
                  <Accordion items={hintItems} allowMultiple />
                </Card>
              </>
            )}
          </div>

          {/* Writing Editor Column */}
          <div className="lg:col-span-7">
            <XRayEditor
              value={text}
              onChange={setText}
              xrayAllowed={!isExam}
              xrayEnabled={xrayEnabled}
              onToggleXray={() => setXrayEnabled((prev) => !prev)}
              promptKeywords={activePrompt.keywords}
              placeholder={
                activePrompt.track === "gt_task1"
                  ? "Dear ..."
                  : "Begin with a clear introduction addressing the prompt..."
              }
            />
          </div>
        </div>

        {/* Floating Panic Button */}
        <div className="fixed bottom-20 md:bottom-6 right-5 z-30">
          <Button
            variant={isExam ? "subtle" : "secondary"}
            onClick={handleOpenPanic}
            className="shadow-lg"
          >
            <Sparkles className="w-4 h-4 text-[var(--gold-ink)]" />
            Stuck? Find an idea.
          </Button>
        </div>

        {/* Panic Guided Brainstorm Overlay */}
        <PanicBrainstormModal
          open={panicOpen}
          onClose={handleClosePanic}
          prompt={activePrompt}
          onSaveNodes={handleAddPlanningNodes}
        />

        {/* Exam Mode Disabled Notice for Panic Button */}
        <Modal
          open={examPanicNoticeOpen}
          onClose={() => setExamPanicNoticeOpen(false)}
          title="Disabled in Exam mode"
          description="Exam mode mirrors real test conditions with no hints or brainstorming tools."
        >
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              Your writing is not bad—if you feel stuck and want a 30-second
              guided spark, you can switch this draft into Practice mode at any
              moment.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <Button
                variant="ghost"
                onClick={() => setExamPanicNoticeOpen(false)}
              >
                Stay in Exam mode
              </Button>
              <Button
                onClick={() => {
                  setMode("practice");
                  setTimerState((prev) => ({ ...prev, mode: "practice" }));
                  setExamPanicNoticeOpen(false);
                  handleOpenPanic();
                }}
              >
                Switch to Practice & open helper
              </Button>
            </div>
          </div>
        </Modal>

        {/* Gentle Under-Minimum Word Confirmation (Never Blocks) */}
        <Modal
          open={underMinConfirmOpen}
          onClose={() => setUnderMinConfirmOpen(false)}
          title="Submit before reaching target length?"
          description={`You currently have ${wordCount} words (recommended minimum is ${activePrompt.minimumWords}).`}
        >
          <div className="space-y-4">
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              In an official test, writing under {activePrompt.minimumWords}{" "}
              words can affect Task Response, so adding a supporting sentence or
              example helps. You can always submit right now to save your draft.
            </p>
            <div className="flex flex-wrap items-center justify-end gap-2.5">
              <Button
                variant="secondary"
                onClick={() => setUnderMinConfirmOpen(false)}
              >
                Keep writing
              </Button>
              <Button onClick={finalizeSubmit}>Submit anyway</Button>
            </div>
          </div>
        </Modal>
      </div>
    );
  }

  // RENDER: SELECTOR & SAVED ESSAYS
  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10 sm:py-14 space-y-10">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            The Arena
          </p>
          <h1 className="mt-1 font-serif-display text-4xl sm:text-5xl text-[var(--text-charcoal)] text-balance">
            Practise with calm focus.
          </h1>
          <p className="mt-2 text-xs text-[var(--text-muted)]">
            {PRACTICE_PROMPT_DISCLAIMER}
          </p>
        </div>

        <Tabs
          options={[
            { id: "selector", label: "Prompt Library" },
            { id: "saved", label: `Saved Essays (${savedEssays.length})` },
          ]}
          value={view === "saved" ? "saved" : "selector"}
          onChange={(val) => setView(val)}
          ariaLabel="Arena view"
        />
      </div>

      {view === "saved" ? (
        <SavedEssaysPanel
          essays={savedEssays}
          onDelete={(id) => setSavedEssays(deleteSavedEssay(id))}
          onEvaluate={handleEvaluateEssay}
          onStartWriting={() => setView("selector")}
        />
      ) : (
        <div className="space-y-8">
          {/* Resume Autosaved Draft Banner */}
          {savedDraft && (
            <Card tone="cream" padding="md">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <p className="text-xs font-medium text-[var(--primary-forest)]">
                    Unfinished draft autosaved
                  </p>
                  <p className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                    {ARENA_PROMPTS.find((p) => p.id === savedDraft.promptId)
                      ?.title ?? "Saved practice draft"}
                  </p>
                  <p className="font-mono-num text-xs text-[var(--text-muted)]">
                    {countWords(savedDraft.text)} words ·{" "}
                    <span className="capitalize">{savedDraft.mode} mode</span>
                    {savedDraft.mode !== "free" &&
                      ` · ${formatCountdownClock(getRemainingMs(savedDraft.timerState, Date.now()))} remaining`}
                  </p>
                </div>
                <div className="flex items-center gap-2.5">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      saveArenaDraft(null);
                      setSavedDraft(null);
                    }}
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Discard
                  </Button>
                  <Button onClick={resumeSavedDraft}>
                    Resume draft
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {/* Mode Picker */}
          <Card tone="elevated" padding="md" className="space-y-3">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Choose session mode before opening a prompt
            </p>
            <div className="grid sm:grid-cols-3 gap-3">
              {MODE_OPTIONS.map((opt) => {
                const active = chosenMode === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setChosenMode(opt.id)}
                    className={`p-3.5 rounded-xl border text-left transition-colors cursor-pointer ${
                      active
                        ? "bg-[var(--surface-cream)] border-[var(--primary-forest)]"
                        : "bg-[var(--bg-ivory)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <p className="text-sm font-medium text-[var(--text-charcoal)]">
                      {opt.label} Mode
                    </p>
                    <p className="mt-1 text-xs text-[var(--text-muted)] leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Filters */}
          <div className="space-y-3">
            <div className="overflow-x-auto pb-1">
              <Tabs
                options={TRACK_TABS}
                value={trackFilter}
                onChange={(nextTrack) => {
                  setTrackFilter(nextTrack);
                  setSubtypeFilter("all");
                }}
                ariaLabel="Filter prompts by IELTS writing task"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSubtypeFilter("all")}
                className={`px-3 py-1.5 rounded-md text-xs border transition-colors cursor-pointer ${
                  subtypeFilter === "all"
                    ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                    : "bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border-hairline)] hover:text-[var(--text-charcoal)]"
                }`}
              >
                All types
              </button>
              {availableSubtypes.map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSubtypeFilter(key)}
                  className={`px-3 py-1.5 rounded-md text-xs border transition-colors cursor-pointer ${
                    subtypeFilter === key
                      ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                      : "bg-[var(--surface-elevated)] text-[var(--text-muted)] border-[var(--border-hairline)] hover:text-[var(--text-charcoal)]"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          {/* Prompt Grid */}
          <div className="grid md:grid-cols-2 gap-5">
            {filteredPrompts.map((prompt) => (
              <Card
                key={prompt.id}
                tone="elevated"
                padding="md"
                className="flex flex-col justify-between gap-5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                    <span>
                      {prompt.track === "task2"
                        ? "Task 2 Essay"
                        : prompt.track === "academic_task1"
                          ? "Academic Task 1"
                          : "General Training Letter"}{" "}
                      · {prompt.subtypeLabel}
                    </span>
                    <span className="font-mono-num inline-flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {chosenMode === "free"
                        ? "No limit"
                        : `${prompt.defaultDurationMinutes} min`}
                    </span>
                  </div>

                  <h2 className="mt-2 font-serif-display text-2xl text-[var(--text-charcoal)] leading-snug">
                    {prompt.title}
                  </h2>
                  <p className="mt-2 text-sm text-[var(--text-muted)] line-clamp-3 leading-relaxed">
                    {prompt.promptText}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex items-center justify-between gap-3">
                  <span className="font-mono-num text-xs text-[var(--text-muted)] inline-flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5" />
                    Min {prompt.minimumWords} words
                  </span>
                  <Button
                    size="sm"
                    onClick={() => startPrompt(prompt, chosenMode)}
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Start writing
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
