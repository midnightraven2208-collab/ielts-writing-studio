import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  DEFAULT_STUDY_PLAN,
  DEFAULT_WALL_OF_WINS,
  addBeforeAfterItem,
  addNotebookEntry,
  buildExportBundle,
  clearActivityLog,
  deleteActivityEvent,
  deleteBeforeAfterItem,
  deleteEvaluationRecord,
  deleteNotebookEntry,
  entryToVocabCard,
  getActivityLog,
  getBeforeAfterMuseum,
  getBookmarkedAnatomyIds,
  getEvaluationHistory,
  getNotebookEntries,
  getSavedEssays,
  getSettings,
  getStudyPlanSettings,
  getWallOfWinsState,
  recordActivityEvent,
  recordVocabReview,
  saveEvaluationRecord,
  saveWallOfWinsState,
  updateNotebookEntry,
  updateSettings,
  updateStudyPlanSettings,
  wipeAllStudioStorage,
  type AddNotebookEntryInput,
  type UpdateNotebookEntryPatch,
} from "../services/storage";
import { playStudioTone } from "../services/sound";
import type {
  ActivityEvent,
  BeforeAfterItem,
  ConstellationCluster,
  HookFeedbackEntry,
  HookSubmission,
  MicroChallengeCompletion,
  NotebookEntry,
  SavedEssay,
  SavedEvaluationRecord,
  SkillCategory,
  StudioSettings,
  StudyPlanSettings,
  VocabCard,
  WallOfWinsState,
} from "../types/studio";
import type { ReviewQuality } from "../utils/sm2";

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
  tone?: "neutral" | "success" | "attention";
}

interface StudioContextValue {
  settings: StudioSettings;
  patchSettings: (patch: Partial<StudioSettings>) => void;
  toggleTheme: () => void;
  notebook: NotebookEntry[];
  vocabCards: VocabCard[];
  addNote: (input: AddNotebookEntryInput) => void;
  editNote: (id: string, patch: UpdateNotebookEntryPatch) => void;
  reviewVocabCard: (id: string, quality: ReviewQuality) => void;
  removeNote: (id: string) => void;
  activityLog: ActivityEvent[];
  logActivity: (input: {
    type: ActivityEvent["type"];
    skill: SkillCategory;
    result: string;
    cluster?: ConstellationCluster;
    route?: string;
  }) => void;
  removeActivityEvent: (id: string) => void;
  resetActivityLog: () => void;
  isNotebookOpen: boolean;
  setNotebookOpen: (open: boolean) => void;
  isCommandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toasts: ToastItem[];
  showToast: (toast: Omit<ToastItem, "id">) => void;
  dismissToast: (id: string) => void;
  savedEssays: SavedEssay[];
  refreshSavedEssays: () => void;
  bookmarkedAnatomyIds: string[];
  evaluations: SavedEvaluationRecord[];
  saveEvaluation: (
    input: Omit<SavedEvaluationRecord, "id" | "createdAt">,
  ) => SavedEvaluationRecord;
  removeEvaluation: (id: string) => void;
  beforeAfterMuseum: BeforeAfterItem[];
  saveBeforeAfter: (
    input: Omit<BeforeAfterItem, "id" | "createdAt">,
  ) => BeforeAfterItem;
  removeBeforeAfter: (id: string) => void;
  wallOfWins: WallOfWinsState;
  submitHookEntry: (
    input: Omit<HookSubmission, "id" | "createdAt">,
  ) => HookSubmission;
  toggleSampleVote: (
    targetId: string,
    dimension: "clarity" | "relevance",
  ) => void;
  addHookFeedback: (
    input: Omit<HookFeedbackEntry, "id" | "createdAt">,
  ) => void;
  toggleSavedWin: (sampleId: string) => void;
  completeMicroChallenge: (
    input: Omit<MicroChallengeCompletion, "id" | "completedAt">,
  ) => void;
  studyPlan: StudyPlanSettings;
  patchStudyPlan: (patch: Partial<StudyPlanSettings>) => void;
  toggleStudyTask: (dateKey: string, taskId: string, taskTitle: string) => void;
  exportMyData: () => string;
  deleteMyData: () => void;
}

const StudioContext = createContext<StudioContextValue | null>(null);

function applySettingsToDom(settings: StudioSettings): void {
  const root = document.documentElement;
  if (settings.theme === "dark") {
    root.classList.add("dark");
  } else {
    root.classList.remove("dark");
  }

  root.classList.remove(
    "text-size-compact",
    "text-size-comfortable",
    "text-size-large",
  );
  root.classList.add(`text-size-${settings.textSize}`);

  if (settings.reduceMotion) {
    root.classList.add("reduce-motion");
  } else {
    root.classList.remove("reduce-motion");
  }
}

export function StudioProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<StudioSettings>(() => getSettings());
  const [notebook, setNotebook] = useState<NotebookEntry[]>(() =>
    getNotebookEntries(),
  );
  const [activityLog, setActivityLog] = useState<ActivityEvent[]>(() =>
    getActivityLog(),
  );
  const [isNotebookOpen, setNotebookOpen] = useState(false);
  const [isCommandOpen, setCommandOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [savedEssays, setSavedEssays] = useState<SavedEssay[]>(() =>
    getSavedEssays(),
  );
  const [bookmarkedAnatomyIds, setBookmarkedAnatomyIds] = useState<string[]>(
    () => getBookmarkedAnatomyIds(),
  );
  const [evaluations, setEvaluations] = useState<SavedEvaluationRecord[]>(() =>
    getEvaluationHistory(),
  );
  const [beforeAfterMuseum, setBeforeAfterMuseum] = useState<BeforeAfterItem[]>(
    () => getBeforeAfterMuseum(),
  );
  const [wallOfWins, setWallOfWins] = useState<WallOfWinsState>(() =>
    getWallOfWinsState(),
  );
  const [studyPlan, setStudyPlan] = useState<StudyPlanSettings>(() =>
    getStudyPlanSettings(),
  );

  useEffect(() => {
    applySettingsToDom(settings);
  }, [settings]);

  const vocabCards = useMemo(
    () => notebook.map((entry) => entryToVocabCard(entry)),
    [notebook],
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const showToast = useCallback(
    (toast: Omit<ToastItem, "id">) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-2), { ...toast, id }]);
      window.setTimeout(() => {
        dismissToast(id);
      }, 4200);
    },
    [dismissToast],
  );

  const patchSettings = useCallback((patch: Partial<StudioSettings>) => {
    const next = updateSettings(patch);
    setSettings(next);
  }, []);

  const toggleTheme = useCallback(() => {
    setSettings((prev) => {
      const nextTheme = prev.theme === "light" ? "dark" : "light";
      const updated = updateSettings({ theme: nextTheme });
      playStudioTone("tick");
      return updated;
    });
  }, []);

  const addNote = useCallback(
    (input: AddNotebookEntryInput) => {
      addNotebookEntry(input);
      setNotebook(getNotebookEntries());
      setActivityLog(getActivityLog());
      playStudioTone("save");
      showToast({
        title: "Saved to Notebook",
        description: input.title,
        tone: "success",
      });
    },
    [showToast],
  );

  const editNote = useCallback(
    (id: string, patch: UpdateNotebookEntryPatch) => {
      const next = updateNotebookEntry(id, patch);
      setNotebook(next);
    },
    [],
  );

  const reviewVocabCard = useCallback((id: string, quality: ReviewQuality) => {
    const next = recordVocabReview(id, quality);
    setNotebook(next);
    setActivityLog(getActivityLog());
    playStudioTone(quality >= 3 ? "chime" : "tick");
  }, []);

  const removeNote = useCallback((id: string) => {
    const next = deleteNotebookEntry(id);
    setNotebook(next);
  }, []);

  const logActivity = useCallback(
    (input: {
      type: ActivityEvent["type"];
      skill: SkillCategory;
      result: string;
      cluster?: ConstellationCluster;
      route?: string;
    }) => {
      recordActivityEvent(input);
      setActivityLog(getActivityLog());
      setSavedEssays(getSavedEssays());
      setBookmarkedAnatomyIds(getBookmarkedAnatomyIds());
    },
    [],
  );

  const removeActivityEvent = useCallback((id: string) => {
    const next = deleteActivityEvent(id);
    setActivityLog(next);
  }, []);

  const resetActivityLog = useCallback(() => {
    clearActivityLog();
    setActivityLog([]);
  }, []);

  const refreshSavedEssays = useCallback(() => {
    setSavedEssays(getSavedEssays());
    setBookmarkedAnatomyIds(getBookmarkedAnatomyIds());
  }, []);

  const saveEvaluation = useCallback(
    (input: Omit<SavedEvaluationRecord, "id" | "createdAt">) => {
      const created = saveEvaluationRecord(input);
      setEvaluations(getEvaluationHistory());
      setActivityLog(getActivityLog());
      playStudioTone("chime");
      return created;
    },
    [],
  );

  const removeEvaluation = useCallback((id: string) => {
    const next = deleteEvaluationRecord(id);
    setEvaluations(next);
  }, []);

  const saveBeforeAfter = useCallback(
    (input: Omit<BeforeAfterItem, "id" | "createdAt">) => {
      const created = addBeforeAfterItem(input);
      setBeforeAfterMuseum(getBeforeAfterMuseum());
      playStudioTone("save");
      showToast({
        title: "Added to Before & After Museum",
        description: created.revised.slice(0, 60),
        tone: "success",
      });
      return created;
    },
    [showToast],
  );

  const removeBeforeAfter = useCallback((id: string) => {
    const next = deleteBeforeAfterItem(id);
    setBeforeAfterMuseum(next);
  }, []);

  const submitHookEntry = useCallback(
    (input: Omit<HookSubmission, "id" | "createdAt">): HookSubmission => {
      const entry: HookSubmission = {
        ...input,
        id: `hook-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      const next = saveWallOfWinsState((prev) => ({
        ...prev,
        hookSubmissions: [entry, ...prev.hookSubmissions].slice(0, 100),
      }));
      setWallOfWins(next);
      recordActivityEvent({
        type: "challenge_completed",
        skill: "task_response",
        cluster: "writing_speed",
        route: "/wall-of-wins",
        result: `60s Hook Challenge: ${input.promptTitle} (${input.wordCount} words)`,
      });
      setActivityLog(getActivityLog());
      playStudioTone("chime");
      return entry;
    },
    [],
  );

  const toggleSampleVote = useCallback(
    (targetId: string, dimension: "clarity" | "relevance") => {
      const next = saveWallOfWinsState((prev) => {
        const current = prev.sampleVotes[targetId] ?? {
          clarity: false,
          relevance: false,
        };
        return {
          ...prev,
          sampleVotes: {
            ...prev.sampleVotes,
            [targetId]: {
              ...current,
              [dimension]: !current[dimension],
            },
          },
        };
      });
      setWallOfWins(next);
      playStudioTone("tick");
    },
    [],
  );

  const addHookFeedback = useCallback(
    (input: Omit<HookFeedbackEntry, "id" | "createdAt">) => {
      const fb: HookFeedbackEntry = {
        ...input,
        id: `fb-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        createdAt: new Date().toISOString(),
      };
      const next = saveWallOfWinsState((prev) => ({
        ...prev,
        feedbackGiven: [fb, ...prev.feedbackGiven].slice(0, 120),
      }));
      setWallOfWins(next);
      playStudioTone("save");
      showToast({
        title: "Feedback recorded locally",
        description: "Thoughtful observations sharpen your own editing eye.",
        tone: "success",
      });
    },
    [showToast],
  );

  const toggleSavedWin = useCallback((sampleId: string) => {
    const next = saveWallOfWinsState((prev) => {
      const exists = prev.savedWinIds.includes(sampleId);
      return {
        ...prev,
        savedWinIds: exists
          ? prev.savedWinIds.filter((id) => id !== sampleId)
          : [...prev.savedWinIds, sampleId],
      };
    });
    setWallOfWins(next);
    playStudioTone("tick");
  }, []);

  const completeMicroChallenge = useCallback(
    (input: Omit<MicroChallengeCompletion, "id" | "completedAt">) => {
      const record: MicroChallengeCompletion = {
        ...input,
        id: `mc-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        completedAt: new Date().toISOString(),
      };
      const next = saveWallOfWinsState((prev) => ({
        ...prev,
        completedMicroChallenges: [
          record,
          ...prev.completedMicroChallenges.filter(
            (c) => c.challengeId !== input.challengeId,
          ),
        ].slice(0, 120),
      }));
      setWallOfWins(next);

      const skillMap: Record<
        MicroChallengeCompletion["challengeType"],
        { skill: SkillCategory; cluster: ConstellationCluster }
      > = {
        vocabulary: { skill: "lexical", cluster: "vocabulary" },
        collocation: { skill: "lexical", cluster: "vocabulary" },
        grammar_transformation: { skill: "grammar", cluster: "grammar" },
        sentence_correction: { skill: "grammar", cluster: "grammar" },
        topic_sentence: { skill: "coherence", cluster: "coherence" },
      };
      const mapped = skillMap[input.challengeType];
      recordActivityEvent({
        type: "challenge_completed",
        skill: mapped.skill,
        cluster: mapped.cluster,
        route: "/wall-of-wins",
        result: `Micro-challenge: ${input.title}`,
      });
      setActivityLog(getActivityLog());
      playStudioTone("chime");
    },
    [],
  );

  const patchStudyPlan = useCallback((patch: Partial<StudyPlanSettings>) => {
    const next = updateStudyPlanSettings(patch);
    setStudyPlan(next);
  }, []);

  const toggleStudyTask = useCallback(
    (dateKey: string, taskId: string, taskTitle: string) => {
      const current = getStudyPlanSettings();
      const existingList = current.completedTasksByDate[dateKey] ?? [];
      const alreadyDone = existingList.includes(taskId);
      const nextList = alreadyDone
        ? existingList.filter((id) => id !== taskId)
        : [...existingList, taskId];
      const nextPlan = updateStudyPlanSettings({
        completedTasksByDate: {
          ...current.completedTasksByDate,
          [dateKey]: nextList,
        },
      });
      setStudyPlan(nextPlan);
      if (!alreadyDone) {
        recordActivityEvent({
          type: "study_task_completed",
          skill: "general",
          cluster: "consistency",
          route: "/constellation?tab=plan",
          result: `Study plan: ${taskTitle}`,
        });
        setActivityLog(getActivityLog());
        playStudioTone("save");
      }
    },
    [],
  );

  const exportMyData = useCallback(() => {
    const bundle = buildExportBundle();
    return JSON.stringify(bundle, null, 2);
  }, []);

  const deleteMyData = useCallback(() => {
    const cleared = wipeAllStudioStorage();
    setSettings(cleared.settings);
    setNotebook(cleared.notebook);
    setActivityLog(cleared.activityLog);
    setSavedEssays(cleared.savedEssays);
    setBookmarkedAnatomyIds(cleared.bookmarkedAnatomyIds);
    setEvaluations(cleared.evaluations ?? []);
    setBeforeAfterMuseum(cleared.beforeAfterMuseum ?? []);
    setWallOfWins(cleared.wallOfWins ?? DEFAULT_WALL_OF_WINS);
    setStudyPlan(cleared.studyPlan ?? DEFAULT_STUDY_PLAN);
    setNotebookOpen(false);
    setCommandOpen(false);
    showToast({
      title: "All local studio data deleted",
      description: "Drafts, Notebook cards, evaluations, and history were cleared.",
      tone: "neutral",
    });
  }, [showToast]);

  // Global keyboard shortcuts: Cmd/Ctrl+K (Command Palette), N (Notebook drawer)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const isEditable =
        target !== null &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.tagName === "SELECT" ||
          target.isContentEditable);

      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }

      if (
        !isEditable &&
        !event.metaKey &&
        !event.ctrlKey &&
        !event.altKey &&
        event.key.toLowerCase() === "n"
      ) {
        event.preventDefault();
        setNotebookOpen((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        settings,
        patchSettings,
        toggleTheme,
        notebook,
        vocabCards,
        addNote,
        editNote,
        reviewVocabCard,
        removeNote,
        activityLog,
        logActivity,
        removeActivityEvent,
        resetActivityLog,
        isNotebookOpen,
        setNotebookOpen,
        isCommandOpen,
        setCommandOpen,
        toasts,
        showToast,
        dismissToast,
        savedEssays,
        refreshSavedEssays,
        bookmarkedAnatomyIds,
        evaluations,
        saveEvaluation,
        removeEvaluation,
        beforeAfterMuseum,
        saveBeforeAfter,
        removeBeforeAfter,
        wallOfWins,
        submitHookEntry,
        toggleSampleVote,
        addHookFeedback,
        toggleSavedWin,
        completeMicroChallenge,
        studyPlan,
        patchStudyPlan,
        toggleStudyTask,
        exportMyData,
        deleteMyData,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudio(): StudioContextValue {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    throw new Error("useStudio must be used inside a StudioProvider");
  }
  return ctx;
}
