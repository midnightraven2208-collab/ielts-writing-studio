export type ThemeMode = "light" | "dark";
export type TextSize = "compact" | "comfortable" | "large";

export interface StudioSettings {
  theme: ThemeMode;
  textSize: TextSize;
  reduceMotion: boolean;
  soundEnabled: boolean;
  soundVolume: number; // 0 to 1
}

export type VocabEntryType = "word" | "collocation" | "expression" | "note";
export type VocabReviewStatus = "new" | "learning" | "mastered";

export interface Sm2State {
  easeFactor: number;
  intervalDays: number;
  repetitions: number;
  dueDate: string; // ISO date string
  lastReviewedAt?: string;
}

export interface NotebookEntry {
  id: string;
  title: string;
  content: string;
  source?: string;
  createdAt: string;
  updatedAt: string;
  // Optional structured vocabulary fields (present on VocabCard entries)
  entryType?: VocabEntryType;
  definition?: string;
  example?: string;
  personalNote?: string;
  tags?: string[];
  collection?: string;
  reviewStatus?: VocabReviewStatus;
  sm2?: Sm2State;
}

export interface VocabCard {
  id: string;
  title: string;
  entryType: VocabEntryType;
  definition: string;
  example: string;
  personalNote: string;
  tags: string[];
  collection: string;
  reviewStatus: VocabReviewStatus;
  sm2: Sm2State;
  source?: string;
  createdAt: string;
  updatedAt: string;
}

export type SkillCategory =
  | "task_response"
  | "coherence"
  | "lexical"
  | "grammar"
  | "general";

export type ConstellationCluster =
  | "grammar"
  | "vocabulary"
  | "coherence"
  | "writing_speed"
  | "task_response"
  | "consistency";

export type ActivityEvent = {
  id: string;
  type:
    | "sentence_transformed"
    | "transformation_explored"
    | "note_saved"
    | "page_visited"
    | "practice_started"
    | "essay_submitted"
    | "anatomy_activity_completed"
    | "vocab_reviewed"
    | "lexical_activity_completed"
    | "essay_evaluated"
    | "rewrite_completed"
    | "challenge_completed"
    | "study_task_completed";
  skill: SkillCategory;
  date: string; // ISO string
  result: string;
  cluster?: ConstellationCluster;
  route?: string;
};

export type AnatomyTaskTrack = "academic_task1" | "gt_task1" | "task2";
export type AnatomySubtype =
  | "line_graph"
  | "bar_chart"
  | "pie_chart"
  | "table"
  | "map"
  | "process"
  | "mixed"
  | "formal"
  | "semi-formal"
  | "informal"
  | "opinion"
  | "discussion"
  | "advantages_disadvantages"
  | "problem_solution"
  | "two_part";

export type AnnotationLayerKey =
  | "thesis"
  | "topic_sentence"
  | "linking"
  | "advanced_vocab"
  | "collocation"
  | "complex_grammar"
  | "example";

export type StructuralRole =
  | "introduction"
  | "context"
  | "thesis"
  | "overview"
  | "topic_sentence"
  | "explanation"
  | "evidence"
  | "example"
  | "link"
  | "conclusion";

export interface EssayAnnotation {
  phrase: string;
  layer: AnnotationLayerKey;
  note: string;
}

export interface ChartElementRef {
  id: string; // e.g. "s0-l2" or "pie1-s1" or "zone-pier" or "step-3"
  label: string;
}

export interface DataStorytellingMeta {
  trend: string;
  numbers: string;
  academicLanguage: string;
}

export interface AnatomySentence {
  id: string;
  text: string;
  role: StructuralRole;
  roleWhy: string;
  annotations: EssayAnnotation[];
  chartTargets?: ChartElementRef[];
  dataStory?: DataStorytellingMeta;
}

export interface AnatomyParagraph {
  id: string;
  heading: string; // e.g., "Introduction", "Overview", "Body Paragraph 1", "Conclusion"
  summaryWhy: string;
  sentences: AnatomySentence[];
}

export interface AnatomyChartSeries {
  name: string;
  values: number[];
}

export interface AnatomyMapZone {
  id: string;
  name: string;
  x: number;
  y: number;
  w: number;
  h: number;
  beforeText: string;
  afterText: string;
  changed: boolean;
}

export interface AnatomyProcessStep {
  id: string;
  stepNumber: number;
  title: string;
  detail: string;
}

export type AnatomyVisualSpec =
  | {
      kind: "line_graph" | "bar_chart" | "table";
      title: string;
      unit: string;
      labels: string[];
      series: AnatomyChartSeries[];
      textSummary: string;
    }
  | {
      kind: "pie_chart";
      title: string;
      unit: "%";
      pies: Array<{
        pieTitle: string;
        labels: string[];
        values: number[];
      }>;
      textSummary: string;
    }
  | {
      kind: "mixed";
      title: string;
      barTitle: string;
      barUnit: string;
      barLabels: string[];
      barSeries: AnatomyChartSeries[];
      pieTitle: string;
      pieLabels: string[];
      pieValues: number[];
      textSummary: string;
    }
  | {
      kind: "map";
      title: string;
      beforeYear: string;
      afterYear: string;
      zones: AnatomyMapZone[];
      textSummary: string;
    }
  | {
      kind: "process";
      title: string;
      steps: AnatomyProcessStep[];
      textSummary: string;
    };

export interface AnatomyEssay {
  id: string;
  title: string;
  track: AnatomyTaskTrack;
  subtype: AnatomySubtype;
  subtypeLabel: string;
  topic: string;
  bandLevel: "7.5" | "8.0" | "8.5";
  promptText: string;
  visual?: AnatomyVisualSpec;
  overviewPromptHint: string;
  modelOverviewText: string;
  paragraphs: AnatomyParagraph[];
}

export type ArenaTaskTrack = "task2" | "academic_task1" | "gt_task1";
export type ArenaMode = "practice" | "exam" | "free";

export type Task2Subtype =
  | "opinion"
  | "discussion"
  | "advantages_disadvantages"
  | "problem_solution"
  | "two_part";

export type AcademicTask1ChartType = "bar" | "line" | "grouped_bar" | "comparison";
export type GeneralLetterTone = "formal" | "semi-formal" | "informal";

export interface ArenaChartDataset {
  type: AcademicTask1ChartType;
  title: string;
  unit: string;
  labels: string[];
  series: Array<{
    name: string;
    values: number[];
  }>;
}

export interface ArenaPrompt {
  id: string;
  track: ArenaTaskTrack;
  subtype: Task2Subtype | AcademicTask1ChartType | GeneralLetterTone;
  subtypeLabel: string;
  title: string;
  promptText: string;
  minimumWords: 150 | 250;
  defaultDurationMinutes: 20 | 40;
  chart?: ArenaChartDataset;
  bulletPoints?: string[];
  keywords: string[];
  hints: string[];
}

export interface ArenaTimerState {
  mode: ArenaMode;
  totalDurationMs: number;
  startedAt: number | null;
  pausedAt: number | null;
  accumulatedPausedMs: number;
  isPaused: boolean;
}

export interface PlanningNode {
  id: string;
  category: "argument" | "counter_argument" | "example" | "vocabulary";
  text: string;
}

export interface BrainstormWebResult {
  arguments: string[];
  counterArguments: string[];
  examples: string[];
  vocabulary: string[];
}

export interface ArenaDraft {
  promptId: string;
  mode: ArenaMode;
  text: string;
  planningNodes: PlanningNode[];
  customPlanningNote: string;
  timerState: ArenaTimerState;
  updatedAt: string;
}

export interface SavedEssay {
  id: string;
  promptId: string;
  promptTitle: string;
  promptText: string;
  track: ArenaTaskTrack;
  subtypeLabel: string;
  mode: ArenaMode;
  text: string;
  wordCount: number;
  minimumWords: number;
  timeUsedMs: number;
  planningNodes: PlanningNode[];
  createdAt: string;
}

export type ExaminerTaskType = "task1_academic" | "task1_gt" | "task2";
export type ExaminerCriterionKey = "task" | "coherence" | "lexical" | "grammar";

export interface CriterionEvaluation {
  key: ExaminerCriterionKey;
  title: string;
  estimatedBand: number;
  confidenceLow: number;
  confidenceHigh: number;
  explanation: string;
  strengths: string[];
  weaknesses: string[];
  evidenceQuotes: string[];
  improvementActions: string[];
}

export interface FlaggedSentence {
  original: string;
  criterion: ExaminerCriterionKey;
  issue: string;
  suggestedRevision: string;
  whyItWorks: string;
}

export interface EssayEvaluation {
  taskType: ExaminerTaskType;
  overallEstimate: number;
  overallConfidenceLow: number;
  overallConfidenceHigh: number;
  overallSummary: string;
  wordCountAssessment: string;
  offTopicFlag: boolean;
  topPriorities: string[];
  weakestParagraph: {
    paragraphNumber: number;
    excerpt: string;
    reason: string;
  };
  criteria: CriterionEvaluation[];
  flaggedSentences: FlaggedSentence[];
}

export interface SavedEvaluationRecord {
  id: string;
  inputHash: string;
  taskType: ExaminerTaskType;
  promptText: string;
  essayText: string;
  wordCount: number;
  mode: "ai" | "demo";
  disclaimer: string;
  hiddenQuoteCount: number;
  evaluation: EssayEvaluation;
  createdAt: string;
}

export interface BeforeAfterItem {
  id: string;
  criterion: ExaminerCriterionKey;
  original: string;
  revised: string;
  issue: string;
  whyItWorks: string;
  source: "sentence_surgery" | "rewrite_roulette";
  taskType: ExaminerTaskType;
  createdAt: string;
}

export interface RewriteFeedbackResult {
  mode: "ai" | "demo";
  improvements: string[];
  remainingIssues: string[];
  benefitingCriteria: string[];
  mentorSummary: string;
}

export type MicroChallengeType =
  | "vocabulary"
  | "grammar_transformation"
  | "topic_sentence"
  | "collocation"
  | "sentence_correction";

export interface HookSubmission {
  id: string;
  dateKey: string;
  promptId: string;
  promptTitle: string;
  text: string;
  wordCount: number;
  timeUsedSeconds: number;
  createdAt: string;
}

export interface HookFeedbackEntry {
  id: string;
  targetId: string;
  targetAuthorLabel: string;
  whatWorked: string;
  oneSuggestion: string;
  createdAt: string;
}

export interface MicroChallengeCompletion {
  id: string;
  challengeId: string;
  challengeType: MicroChallengeType;
  title: string;
  dateKey: string;
  userAnswer: string;
  completedAt: string;
}

export interface WallOfWinsState {
  hookSubmissions: HookSubmission[];
  sampleVotes: Record<string, { clarity: boolean; relevance: boolean }>;
  feedbackGiven: HookFeedbackEntry[];
  savedWinIds: string[];
  completedMicroChallenges: MicroChallengeCompletion[];
}

export interface StudyPlanSettings {
  targetBand: number;
  examDate: string;
  minutesPerDay: number;
  completedTasksByDate: Record<string, string[]>;
}

export interface StorageSchemaV1 {
  version: 1;
  settings: StudioSettings;
  notebook: NotebookEntry[];
  activityLog: ActivityEvent[];
  arenaDraft: ArenaDraft | null;
  savedEssays: SavedEssay[];
  bookmarkedAnatomyIds: string[];
  evaluations?: SavedEvaluationRecord[];
  beforeAfterMuseum?: BeforeAfterItem[];
  wallOfWins?: WallOfWinsState;
  studyPlan?: StudyPlanSettings;
}

export type BandStop = "5.5" | "6.5" | "7.5" | "9.0";

export type HighlightCategory =
  | "unchanged"
  | "vocabulary"
  | "grammar"
  | "structure";

export interface SentenceSegment {
  id: string;
  text: string;
  category: HighlightCategory;
  explanation: string;
}

export interface EvolutionDetail {
  title: string;
  summary: string;
  examples: Array<{
    before: string;
    after: string;
    reason: string;
  }>;
}

export interface TransformationLevel {
  band: BandStop;
  label: string;
  summary: string;
  segments: SentenceSegment[];
  vocabulary: EvolutionDetail;
  grammar: EvolutionDetail;
  structure: EvolutionDetail;
}

export interface AiTransformResult {
  rewrittenSentence: string;
  segments: Array<{
    text: string;
    category: HighlightCategory;
    explanation: string;
  }>;
  vocabularyNote: string;
  grammarNote: string;
  structureNote: string;
  mentorEncouragement: string;
}

export interface AiTransformApiResponse {
  mode: "ai";
  targetBand: string;
  originalSentence: string;
  disclaimer: string;
  result: AiTransformResult;
}
