import type {
  ActivityEvent,
  ArenaDraft,
  BeforeAfterItem,
  ConstellationCluster,
  HookFeedbackEntry,
  HookSubmission,
  MicroChallengeCompletion,
  NotebookEntry,
  SavedEssay,
  SavedEvaluationRecord,
  SkillCategory,
  Sm2State,
  StorageSchemaV1,
  StudioSettings,
  StudyPlanSettings,
  VocabCard,
  VocabEntryType,
  VocabReviewStatus,
  WallOfWinsState,
} from "../types/studio";
import {
  createInitialSm2State,
  scheduleSm2Review,
  type ReviewQuality,
} from "../utils/sm2";

const STORAGE_KEY = "ielts_writing_studio_state";
const CURRENT_VERSION = 1 as const;

export const DEFAULT_SETTINGS: StudioSettings = {
  theme: "light",
  textSize: "comfortable",
  reduceMotion: false,
  soundEnabled: false,
  soundVolume: 0.35,
};

const SEED_NOTEBOOK: NotebookEntry[] = [
  {
    id: "seed-note-1",
    title: "degrading urban air quality",
    content:
      "In Band 8-9 writing, precision beats length. Prefer 'degrading urban air quality' over vague nouns or thesaurus-heavy phrases.",
    source: "Live Transformation",
    createdAt: "2026-12-01T09:00:00.000Z",
    updatedAt: "2026-12-01T09:00:00.000Z",
    entryType: "collocation",
    definition:
      "A precise noun phrase describing air pollution worsening across city districts.",
    example:
      "Unchecked commuter traffic is steadily degrading urban air quality across rapidly expanding capitals.",
    personalNote:
      "Pairs well with verbs like 'accelerate', 'address', or 'reverse'.",
    tags: ["environment", "urban", "band-8"],
    collection: "Environment & Cities",
    reviewStatus: "new",
    sm2: createInitialSm2State(new Date("2026-12-01T09:00:00.000Z")),
  },
  {
    id: "seed-note-2",
    title: "alleviate traffic congestion",
    content:
      "Natural verb-noun pairing meaning to ease severe road crowding without promising a complete instant cure.",
    source: "Lexical Alchemist",
    createdAt: "2026-12-02T09:00:00.000Z",
    updatedAt: "2026-12-02T09:00:00.000Z",
    entryType: "collocation",
    definition:
      "To make severe road delays and vehicle crowding less intense or more manageable.",
    example:
      "Expanding dedicated bus corridors can alleviate traffic congestion far more reliably than widening ring roads.",
    personalNote: "Avoid saying 'solve traffic jam'—'alleviate' sounds natural.",
    tags: ["transport", "cities", "problem-solution"],
    collection: "Infrastructure",
    reviewStatus: "new",
    sm2: createInitialSm2State(new Date("2026-12-02T09:00:00.000Z")),
  },
  {
    id: "seed-note-3",
    title: "substantial public investment",
    content:
      "Accurate academic phrasing for large-scale government funding into shared services.",
    source: "Lexical Alchemist",
    createdAt: "2026-12-03T09:00:00.000Z",
    updatedAt: "2026-12-03T09:00:00.000Z",
    entryType: "collocation",
    definition:
      "Significant, sustained government spending committed to long-term public assets.",
    example:
      "Modernising rural rail networks requires substantial public investment over at least a decade.",
    personalNote: "Stronger and calmer than 'a huge amount of government money'.",
    tags: ["government", "funding", "policy"],
    collection: "Infrastructure",
    reviewStatus: "new",
    sm2: createInitialSm2State(new Date("2026-12-03T09:00:00.000Z")),
  },
  {
    id: "seed-note-4",
    title: "bridge the digital divide",
    content:
      "Idiomatic yet formal expression for narrowing unequal access to reliable internet and technology.",
    source: "Anatomy Lab",
    createdAt: "2026-12-04T09:00:00.000Z",
    updatedAt: "2026-12-04T09:00:00.000Z",
    entryType: "expression",
    definition:
      "To reduce the gap between communities with reliable internet access and those left disconnected.",
    example:
      "Subsidised broadband for regional schools can help bridge the digital divide within a generation.",
    personalNote: "Great for technology, education, and inequality essays.",
    tags: ["technology", "education", "inequality"],
    collection: "Technology & Society",
    reviewStatus: "new",
    sm2: createInitialSm2State(new Date("2026-12-04T09:00:00.000Z")),
  },
  {
    id: "seed-note-5",
    title: "mitigate the adverse effects",
    content:
      "Balanced cause-and-effect framing for reducing harm without overclaiming.",
    source: "Lexical Alchemist",
    createdAt: "2026-12-05T09:00:00.000Z",
    updatedAt: "2026-12-05T09:00:00.000Z",
    entryType: "expression",
    definition:
      "To soften or reduce harmful outcomes of a policy, trend, or environmental shift.",
    example:
      "Early retraining subsidies can mitigate the adverse effects of workplace automation.",
    personalNote: "Useful hedge when discussing complex trade-offs.",
    tags: ["hedging", "work", "policy"],
    collection: "Academic Precision",
    reviewStatus: "new",
    sm2: createInitialSm2State(new Date("2026-12-05T09:00:00.000Z")),
  },
];

export const DEFAULT_WALL_OF_WINS: WallOfWinsState = {
  hookSubmissions: [],
  sampleVotes: {},
  feedbackGiven: [],
  savedWinIds: [],
  completedMicroChallenges: [],
};

export const DEFAULT_STUDY_PLAN: StudyPlanSettings = {
  targetBand: 7.5,
  examDate: "",
  minutesPerDay: 30,
  completedTasksByDate: {},
};

function createDefaultState(): StorageSchemaV1 {
  return {
    version: CURRENT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    notebook: [...SEED_NOTEBOOK],
    activityLog: [],
    arenaDraft: null,
    savedEssays: [],
    bookmarkedAnatomyIds: [],
    evaluations: [],
    beforeAfterMuseum: [],
    wallOfWins: {
      ...DEFAULT_WALL_OF_WINS,
      hookSubmissions: [],
      sampleVotes: {},
      feedbackGiven: [],
      savedWinIds: [],
      completedMicroChallenges: [],
    },
    studyPlan: {
      ...DEFAULT_STUDY_PLAN,
      completedTasksByDate: {},
    },
  };
}

function isValidTheme(value: unknown): value is StudioSettings["theme"] {
  return value === "light" || value === "dark";
}

function isValidTextSize(value: unknown): value is StudioSettings["textSize"] {
  return value === "compact" || value === "comfortable" || value === "large";
}

function sanitizeState(raw: unknown): StorageSchemaV1 {
  if (!raw || typeof raw !== "object") {
    return createDefaultState();
  }

  const candidate = raw as Partial<StorageSchemaV1>;
  const settingsRaw = (candidate.settings ?? {}) as Partial<StudioSettings>;

  const settings: StudioSettings = {
    theme: isValidTheme(settingsRaw.theme)
      ? settingsRaw.theme
      : DEFAULT_SETTINGS.theme,
    textSize: isValidTextSize(settingsRaw.textSize)
      ? settingsRaw.textSize
      : DEFAULT_SETTINGS.textSize,
    reduceMotion:
      typeof settingsRaw.reduceMotion === "boolean"
        ? settingsRaw.reduceMotion
        : DEFAULT_SETTINGS.reduceMotion,
    soundEnabled:
      typeof settingsRaw.soundEnabled === "boolean"
        ? settingsRaw.soundEnabled
        : DEFAULT_SETTINGS.soundEnabled,
    soundVolume:
      typeof settingsRaw.soundVolume === "number" &&
      settingsRaw.soundVolume >= 0 &&
      settingsRaw.soundVolume <= 1
        ? settingsRaw.soundVolume
        : DEFAULT_SETTINGS.soundVolume,
  };

  const notebook: NotebookEntry[] = Array.isArray(candidate.notebook)
    ? candidate.notebook.filter(
        (item): item is NotebookEntry =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.title === "string" &&
          typeof item.content === "string" &&
          typeof item.createdAt === "string" &&
          typeof item.updatedAt === "string",
      )
    : [...SEED_NOTEBOOK];

  const activityLog: ActivityEvent[] = Array.isArray(candidate.activityLog)
    ? candidate.activityLog.filter(
        (item): item is ActivityEvent =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.type === "string" &&
          typeof item.skill === "string" &&
          typeof item.date === "string" &&
          typeof item.result === "string",
      )
    : [];

  const arenaDraft: ArenaDraft | null =
    candidate.arenaDraft &&
    typeof candidate.arenaDraft === "object" &&
    typeof candidate.arenaDraft.promptId === "string" &&
    typeof candidate.arenaDraft.text === "string"
      ? candidate.arenaDraft
      : null;

  const savedEssays: SavedEssay[] = Array.isArray(candidate.savedEssays)
    ? candidate.savedEssays.filter(
        (item): item is SavedEssay =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.promptId === "string" &&
          typeof item.text === "string",
      )
    : [];

  const bookmarkedAnatomyIds: string[] = Array.isArray(
    candidate.bookmarkedAnatomyIds,
  )
    ? candidate.bookmarkedAnatomyIds.filter(
        (id): id is string => typeof id === "string",
      )
    : [];

  const evaluations: SavedEvaluationRecord[] = Array.isArray(
    candidate.evaluations,
  )
    ? candidate.evaluations.filter(
        (item): item is SavedEvaluationRecord =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.essayText === "string" &&
          Boolean(item.evaluation),
      )
    : [];

  const beforeAfterMuseum: BeforeAfterItem[] = Array.isArray(
    candidate.beforeAfterMuseum,
  )
    ? candidate.beforeAfterMuseum.filter(
        (item): item is BeforeAfterItem =>
          Boolean(item) &&
          typeof item.id === "string" &&
          typeof item.original === "string" &&
          typeof item.revised === "string",
      )
    : [];

  const rawWow = (candidate.wallOfWins ?? {}) as Partial<WallOfWinsState>;
  const wallOfWins: WallOfWinsState = {
    hookSubmissions: Array.isArray(rawWow.hookSubmissions)
      ? rawWow.hookSubmissions.filter(
          (item): item is HookSubmission =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.text === "string" &&
            typeof item.dateKey === "string",
        )
      : [],
    sampleVotes:
      rawWow.sampleVotes && typeof rawWow.sampleVotes === "object"
        ? rawWow.sampleVotes
        : {},
    feedbackGiven: Array.isArray(rawWow.feedbackGiven)
      ? rawWow.feedbackGiven.filter(
          (item): item is HookFeedbackEntry =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.targetId === "string" &&
            typeof item.whatWorked === "string",
        )
      : [],
    savedWinIds: Array.isArray(rawWow.savedWinIds)
      ? rawWow.savedWinIds.filter((id): id is string => typeof id === "string")
      : [],
    completedMicroChallenges: Array.isArray(rawWow.completedMicroChallenges)
      ? rawWow.completedMicroChallenges.filter(
          (item): item is MicroChallengeCompletion =>
            Boolean(item) &&
            typeof item.id === "string" &&
            typeof item.challengeId === "string",
        )
      : [],
  };

  const rawPlan = (candidate.studyPlan ?? {}) as Partial<StudyPlanSettings>;
  const studyPlan: StudyPlanSettings = {
    targetBand:
      typeof rawPlan.targetBand === "number" &&
      rawPlan.targetBand >= 5.5 &&
      rawPlan.targetBand <= 9
        ? rawPlan.targetBand
        : DEFAULT_STUDY_PLAN.targetBand,
    examDate:
      typeof rawPlan.examDate === "string"
        ? rawPlan.examDate
        : DEFAULT_STUDY_PLAN.examDate,
    minutesPerDay:
      typeof rawPlan.minutesPerDay === "number" &&
      rawPlan.minutesPerDay >= 10 &&
      rawPlan.minutesPerDay <= 180
        ? rawPlan.minutesPerDay
        : DEFAULT_STUDY_PLAN.minutesPerDay,
    completedTasksByDate:
      rawPlan.completedTasksByDate &&
      typeof rawPlan.completedTasksByDate === "object"
        ? rawPlan.completedTasksByDate
        : {},
  };

  return {
    version: CURRENT_VERSION,
    settings,
    notebook,
    activityLog,
    arenaDraft,
    savedEssays,
    bookmarkedAnatomyIds,
    evaluations,
    beforeAfterMuseum,
    wallOfWins,
    studyPlan,
  };
}

export function loadStudioState(): StorageSchemaV1 {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      const fresh = createDefaultState();
      saveStudioState(fresh);
      return fresh;
    }
    const parsed = JSON.parse(raw) as unknown;
    return sanitizeState(parsed);
  } catch {
    return createDefaultState();
  }
}

export function saveStudioState(state: StorageSchemaV1): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly in restricted environments
  }
}

export function getSettings(): StudioSettings {
  return loadStudioState().settings;
}

export function updateSettings(
  patch: Partial<StudioSettings>,
): StudioSettings {
  const state = loadStudioState();
  const nextSettings: StudioSettings = {
    ...state.settings,
    ...patch,
  };
  saveStudioState({
    ...state,
    settings: nextSettings,
  });
  return nextSettings;
}

function deriveReviewStatus(sm2: Sm2State): VocabReviewStatus {
  if (sm2.repetitions >= 3 && sm2.intervalDays >= 10) {
    return "mastered";
  }
  if (sm2.repetitions >= 1 || Boolean(sm2.lastReviewedAt)) {
    return "learning";
  }
  return "new";
}

export function entryToVocabCard(entry: NotebookEntry): VocabCard {
  const created = new Date(entry.createdAt);
  const fallbackSm2 = createInitialSm2State(
    Number.isNaN(created.getTime()) ? new Date() : created,
  );
  const sm2: Sm2State =
    entry.sm2 &&
    typeof entry.sm2.easeFactor === "number" &&
    typeof entry.sm2.intervalDays === "number" &&
    typeof entry.sm2.repetitions === "number" &&
    typeof entry.sm2.dueDate === "string"
      ? entry.sm2
      : fallbackSm2;

  const entryType: VocabEntryType =
    entry.entryType === "word" ||
    entry.entryType === "collocation" ||
    entry.entryType === "expression" ||
    entry.entryType === "note"
      ? entry.entryType
      : entry.title.trim().includes(" ")
        ? "expression"
        : "word";

  const reviewStatus: VocabReviewStatus =
    entry.reviewStatus === "new" ||
    entry.reviewStatus === "learning" ||
    entry.reviewStatus === "mastered"
      ? entry.reviewStatus
      : deriveReviewStatus(sm2);

  return {
    id: entry.id,
    title: entry.title,
    entryType,
    definition: entry.definition?.trim() || entry.content,
    example: entry.example?.trim() || "",
    personalNote: entry.personalNote?.trim() || "",
    tags: Array.isArray(entry.tags)
      ? entry.tags.filter((t): t is string => typeof t === "string")
      : [],
    collection: entry.collection?.trim() || entry.source?.trim() || "General",
    reviewStatus,
    sm2,
    source: entry.source,
    createdAt: entry.createdAt,
    updatedAt: entry.updatedAt,
  };
}

export function getNotebookEntries(): NotebookEntry[] {
  return loadStudioState().notebook;
}

export interface AddNotebookEntryInput {
  title: string;
  content: string;
  source?: string;
  entryType?: VocabEntryType;
  definition?: string;
  example?: string;
  personalNote?: string;
  tags?: string[];
  collection?: string;
}

export function addNotebookEntry(input: AddNotebookEntryInput): NotebookEntry {
  const state = loadStudioState();
  const now = new Date();
  const nowIso = now.toISOString();
  const entry: NotebookEntry = {
    id: `note-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: input.title.trim() || "Untitled note",
    content: input.content.trim() || input.definition?.trim() || "",
    source: input.source,
    createdAt: nowIso,
    updatedAt: nowIso,
    entryType: input.entryType ?? (input.title.trim().includes(" ") ? "expression" : "word"),
    definition: input.definition?.trim() || input.content.trim(),
    example: input.example?.trim() || "",
    personalNote: input.personalNote?.trim() || "",
    tags: input.tags ?? [],
    collection: input.collection?.trim() || input.source?.trim() || "General",
    reviewStatus: "new",
    sm2: createInitialSm2State(now),
  };

  const nextLog: ActivityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "note_saved",
    skill: "lexical",
    date: nowIso,
    result: entry.title,
  };

  saveStudioState({
    ...state,
    notebook: [entry, ...state.notebook],
    activityLog: [nextLog, ...state.activityLog].slice(0, 200),
  });

  return entry;
}

export interface UpdateNotebookEntryPatch {
  title?: string;
  content?: string;
  entryType?: VocabEntryType;
  definition?: string;
  example?: string;
  personalNote?: string;
  tags?: string[];
  collection?: string;
  reviewStatus?: VocabReviewStatus;
}

export function updateNotebookEntry(
  id: string,
  patch: UpdateNotebookEntryPatch,
): NotebookEntry[] {
  const state = loadStudioState();
  const now = new Date().toISOString();
  const updated = state.notebook.map((entry) => {
    if (entry.id !== id) {
      return entry;
    }
    const nextDefinition =
      patch.definition !== undefined ? patch.definition : entry.definition;
    const nextContent =
      patch.content !== undefined
        ? patch.content
        : patch.definition !== undefined
          ? patch.definition
          : entry.content;
    return {
      ...entry,
      title: patch.title !== undefined ? patch.title : entry.title,
      content: nextContent,
      entryType:
        patch.entryType !== undefined ? patch.entryType : entry.entryType,
      definition: nextDefinition,
      example: patch.example !== undefined ? patch.example : entry.example,
      personalNote:
        patch.personalNote !== undefined
          ? patch.personalNote
          : entry.personalNote,
      tags: patch.tags !== undefined ? patch.tags : entry.tags,
      collection:
        patch.collection !== undefined ? patch.collection : entry.collection,
      reviewStatus:
        patch.reviewStatus !== undefined
          ? patch.reviewStatus
          : entry.reviewStatus,
      updatedAt: now,
    };
  });
  saveStudioState({ ...state, notebook: updated });
  return updated;
}

export function recordVocabReview(
  id: string,
  quality: ReviewQuality,
): NotebookEntry[] {
  const state = loadStudioState();
  const now = new Date();
  const nowIso = now.toISOString();
  let reviewedTitle = "";

  const updated = state.notebook.map((entry) => {
    if (entry.id !== id) {
      return entry;
    }
    reviewedTitle = entry.title;
    const card = entryToVocabCard(entry);
    const nextSm2 = scheduleSm2Review(card.sm2, quality, now);
    const nextStatus = deriveReviewStatus(nextSm2);
    return {
      ...entry,
      sm2: nextSm2,
      reviewStatus: nextStatus,
      updatedAt: nowIso,
    };
  });

  const nextLog: ActivityEvent[] = reviewedTitle
    ? (
        [
          {
            id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            type: "vocab_reviewed" as const,
            skill: "lexical" as const,
            date: nowIso,
            result: `Reviewed "${reviewedTitle}"`,
          },
          ...state.activityLog,
        ] as ActivityEvent[]
      ).slice(0, 200)
    : state.activityLog;

  saveStudioState({
    ...state,
    notebook: updated,
    activityLog: nextLog,
  });

  return updated;
}

export function deleteNotebookEntry(id: string): NotebookEntry[] {
  const state = loadStudioState();
  const filtered = state.notebook.filter((entry) => entry.id !== id);
  saveStudioState({ ...state, notebook: filtered });
  return filtered;
}

export function getActivityLog(): ActivityEvent[] {
  return loadStudioState().activityLog;
}

export function recordActivityEvent(input: {
  type: ActivityEvent["type"];
  skill: SkillCategory;
  result: string;
  cluster?: ConstellationCluster;
  route?: string;
}): ActivityEvent {
  const state = loadStudioState();
  const event: ActivityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: input.type,
    skill: input.skill,
    date: new Date().toISOString(),
    result: input.result,
    cluster: input.cluster,
    route: input.route,
  };
  saveStudioState({
    ...state,
    activityLog: [event, ...state.activityLog].slice(0, 200),
  });
  return event;
}

export function deleteActivityEvent(id: string): ActivityEvent[] {
  const state = loadStudioState();
  const next = state.activityLog.filter((item) => item.id !== id);
  saveStudioState({ ...state, activityLog: next });
  return next;
}

export function clearActivityLog(): void {
  const state = loadStudioState();
  saveStudioState({ ...state, activityLog: [] });
}

export function getArenaDraft(): ArenaDraft | null {
  return loadStudioState().arenaDraft;
}

export function saveArenaDraft(draft: ArenaDraft | null): void {
  const state = loadStudioState();
  saveStudioState({
    ...state,
    arenaDraft: draft,
  });
}

export function getSavedEssays(): SavedEssay[] {
  return loadStudioState().savedEssays;
}

export function addSavedEssay(
  essayInput: Omit<SavedEssay, "id" | "createdAt">,
): SavedEssay {
  const state = loadStudioState();
  const now = new Date().toISOString();
  const essay: SavedEssay = {
    ...essayInput,
    id: `essay-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
  };
  const event: ActivityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "essay_submitted",
    skill: "task_response",
    date: now,
    result: `Submitted ${essay.promptTitle} (${essay.wordCount} words)`,
  };
  saveStudioState({
    ...state,
    savedEssays: [essay, ...state.savedEssays].slice(0, 100),
    arenaDraft: null,
    activityLog: [event, ...state.activityLog].slice(0, 200),
  });
  return essay;
}

export function deleteSavedEssay(id: string): SavedEssay[] {
  const state = loadStudioState();
  const next = state.savedEssays.filter((item) => item.id !== id);
  saveStudioState({ ...state, savedEssays: next });
  return next;
}

export function getBookmarkedAnatomyIds(): string[] {
  return loadStudioState().bookmarkedAnatomyIds;
}

export function toggleAnatomyBookmark(essayId: string): string[] {
  const state = loadStudioState();
  const exists = state.bookmarkedAnatomyIds.includes(essayId);
  const next = exists
    ? state.bookmarkedAnatomyIds.filter((id) => id !== essayId)
    : [...state.bookmarkedAnatomyIds, essayId];
  saveStudioState({ ...state, bookmarkedAnatomyIds: next });
  return next;
}

export function getEvaluationHistory(): SavedEvaluationRecord[] {
  return loadStudioState().evaluations ?? [];
}

export function saveEvaluationRecord(
  input: Omit<SavedEvaluationRecord, "id" | "createdAt">,
): SavedEvaluationRecord {
  const state = loadStudioState();
  const now = new Date().toISOString();
  const record: SavedEvaluationRecord = {
    ...input,
    id: `evalrec-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
  };
  const event: ActivityEvent = {
    id: `evt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: "essay_evaluated",
    skill: "general",
    date: now,
    result: `Evaluated ${record.taskType.replace("_", " ")} (${record.evaluation.overallEstimate.toFixed(1)} est.)`,
  };
  saveStudioState({
    ...state,
    evaluations: [record, ...(state.evaluations ?? [])].slice(0, 60),
    activityLog: [event, ...state.activityLog].slice(0, 200),
  });
  return record;
}

export function deleteEvaluationRecord(id: string): SavedEvaluationRecord[] {
  const state = loadStudioState();
  const next = (state.evaluations ?? []).filter((item) => item.id !== id);
  saveStudioState({ ...state, evaluations: next });
  return next;
}

export function getBeforeAfterMuseum(): BeforeAfterItem[] {
  return loadStudioState().beforeAfterMuseum ?? [];
}

export function addBeforeAfterItem(
  input: Omit<BeforeAfterItem, "id" | "createdAt">,
): BeforeAfterItem {
  const state = loadStudioState();
  const now = new Date().toISOString();
  const item: BeforeAfterItem = {
    ...input,
    id: `museum-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: now,
  };
  saveStudioState({
    ...state,
    beforeAfterMuseum: [item, ...(state.beforeAfterMuseum ?? [])].slice(0, 120),
  });
  return item;
}

export function deleteBeforeAfterItem(id: string): BeforeAfterItem[] {
  const state = loadStudioState();
  const next = (state.beforeAfterMuseum ?? []).filter((item) => item.id !== id);
  saveStudioState({ ...state, beforeAfterMuseum: next });
  return next;
}

export function getWallOfWinsState(): WallOfWinsState {
  return (
    loadStudioState().wallOfWins ?? {
      ...DEFAULT_WALL_OF_WINS,
      hookSubmissions: [],
      sampleVotes: {},
      feedbackGiven: [],
      savedWinIds: [],
      completedMicroChallenges: [],
    }
  );
}

export function saveWallOfWinsState(
  updater: (prev: WallOfWinsState) => WallOfWinsState,
): WallOfWinsState {
  const state = loadStudioState();
  const prev = state.wallOfWins ?? {
    ...DEFAULT_WALL_OF_WINS,
    hookSubmissions: [],
    sampleVotes: {},
    feedbackGiven: [],
    savedWinIds: [],
    completedMicroChallenges: [],
  };
  const next = updater(prev);
  saveStudioState({
    ...state,
    wallOfWins: next,
  });
  return next;
}

export const STUDIO_STORAGE_KEY = STORAGE_KEY;
export const EVAL_CACHE_STORAGE_KEY = "ielts_studio_eval_cache_v1";

export function createEmptyClearedState(): StorageSchemaV1 {
  return {
    version: CURRENT_VERSION,
    settings: { ...DEFAULT_SETTINGS },
    notebook: [],
    activityLog: [],
    arenaDraft: null,
    savedEssays: [],
    bookmarkedAnatomyIds: [],
    evaluations: [],
    beforeAfterMuseum: [],
    wallOfWins: {
      ...DEFAULT_WALL_OF_WINS,
      hookSubmissions: [],
      sampleVotes: {},
      feedbackGiven: [],
      savedWinIds: [],
      completedMicroChallenges: [],
    },
    studyPlan: {
      ...DEFAULT_STUDY_PLAN,
      completedTasksByDate: {},
    },
  };
}

export interface StudioExportBundle {
  app: "IELTS Writing Studio";
  exportedAt: string;
  schemaVersion: number;
  disclaimer: string;
  data: StorageSchemaV1;
  evaluationCacheEntries: number;
}

export function buildExportBundle(
  stateOverride?: StorageSchemaV1,
): StudioExportBundle {
  const data = stateOverride ?? loadStudioState();
  let evaluationCacheEntries = 0;
  if (typeof window !== "undefined") {
    try {
      const rawCache = window.localStorage.getItem(EVAL_CACHE_STORAGE_KEY);
      if (rawCache) {
        const parsed = JSON.parse(rawCache) as Record<string, unknown>;
        if (parsed && typeof parsed === "object") {
          evaluationCacheEntries = Object.keys(parsed).length;
        }
      }
    } catch {
      evaluationCacheEntries = 0;
    }
  }
  return {
    app: "IELTS Writing Studio",
    exportedAt: new Date().toISOString(),
    schemaVersion: CURRENT_VERSION,
    disclaimer:
      "Local browser export only. Any AI band estimates included are for practice and are not an official IELTS result.",
    data,
    evaluationCacheEntries,
  };
}

export function wipeAllStudioStorage(): StorageSchemaV1 {
  const cleared = createEmptyClearedState();
  if (typeof window !== "undefined") {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(EVAL_CACHE_STORAGE_KEY);
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(cleared));
    } catch {
      // Ignore restricted storage environments cleanly
    }
  }
  return cleared;
}

export function getStudyPlanSettings(): StudyPlanSettings {
  return (
    loadStudioState().studyPlan ?? {
      ...DEFAULT_STUDY_PLAN,
      completedTasksByDate: {},
    }
  );
}

export function updateStudyPlanSettings(
  patch: Partial<StudyPlanSettings>,
): StudyPlanSettings {
  const state = loadStudioState();
  const prev = state.studyPlan ?? {
    ...DEFAULT_STUDY_PLAN,
    completedTasksByDate: {},
  };
  const next: StudyPlanSettings = {
    ...prev,
    ...patch,
  };
  saveStudioState({
    ...state,
    studyPlan: next,
  });
  return next;
}
