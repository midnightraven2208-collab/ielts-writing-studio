import type {
  ExaminerCriterionKey,
  SavedEvaluationRecord,
  StudyPlanSettings,
} from "../types/studio";
import { toLocalDateKey } from "./streaks";

export interface StudyPlanTask {
  id: string;
  dayLabel: string;
  title: string;
  description: string;
  criterion: ExaminerCriterionKey | "consistency";
  criterionLabel: string;
  minutes: number;
  route: string;
  routeLabel: string;
}

export interface GeneratedStudyPlan {
  targetBand: number;
  examDate: string;
  minutesPerDay: number;
  daysRemaining: number | null;
  countdownMessage: string;
  weakestCriteria: ExaminerCriterionKey[];
  weightedReason: string;
  weeklyPlan: StudyPlanTask[];
  todayTasks: StudyPlanTask[];
}

const CRITERION_LABELS: Record<ExaminerCriterionKey | "consistency", string> = {
  task: "Task Response / Achievement",
  coherence: "Coherence & Cohesion",
  lexical: "Lexical Resource",
  grammar: "Grammatical Range & Accuracy",
  consistency: "Daily Writing Rhythm",
};

const MODULE_TEMPLATES: Record<
  ExaminerCriterionKey,
  Array<Omit<StudyPlanTask, "id" | "dayLabel" | "minutes">>
> = {
  task: [
    {
      title: "Draft a full Task 2 essay with a planning web",
      description:
        "Use Practice mode in The Arena to map arguments and examples before writing.",
      criterion: "task",
      criterionLabel: CRITERION_LABELS.task,
      route: "/arena",
      routeLabel: "Open The Arena",
    },
    {
      title: "Practise the 60-Second Hook Challenge",
      description:
        "Answer today's prompt directly in one calm, focused opening paragraph.",
      criterion: "task",
      criterionLabel: CRITERION_LABELS.task,
      route: "/wall-of-wins",
      routeLabel: "Open Wall of Wins",
    },
    {
      title: "Run a diagnostic check in Examiner's Mind",
      description:
        "Check whether every part of your prompt received concrete evidence.",
      criterion: "task",
      criterionLabel: CRITERION_LABELS.task,
      route: "/examiners-mind",
      routeLabel: "Open Examiner's Mind",
    },
  ],
  coherence: [
    {
      title: "Dissect paragraph structure in Anatomy Lab",
      description:
        "Toggle Thesis and Linking layers on a Band 8.0 essay and inspect each topic sentence.",
      criterion: "coherence",
      criterionLabel: CRITERION_LABELS.coherence,
      route: "/anatomy-lab",
      routeLabel: "Open Anatomy Lab",
    },
    {
      title: "Complete the Scrambled Essay & Topic Sentence drills",
      description:
        "Rebuild paragraph flow from memory and test logical pronoun bridges.",
      criterion: "coherence",
      criterionLabel: CRITERION_LABELS.coherence,
      route: "/anatomy-lab",
      routeLabel: "Open Anatomy Lab",
    },
    {
      title: "Daily Topic Sentence micro-challenge",
      description:
        "Spend 3 minutes crafting a clear anchor sentence that carries one central idea.",
      criterion: "coherence",
      criterionLabel: CRITERION_LABELS.coherence,
      route: "/wall-of-wins",
      routeLabel: "Open Wall of Wins",
    },
  ],
  lexical: [
    {
      title: "Build natural pairs in Collocation Magnet",
      description:
        "Practise verb-noun pairings and save 3 expressions you would genuinely use.",
      criterion: "lexical",
      criterionLabel: CRITERION_LABELS.lexical,
      route: "/lexical-alchemist",
      routeLabel: "Open Lexical Alchemist",
    },
    {
      title: "Clear due Vocabulary Notebook review cards",
      description:
        "Complete today's spaced-repetition recall queue (up to 15 cards).",
      criterion: "lexical",
      criterionLabel: CRITERION_LABELS.lexical,
      route: "/lexical-alchemist?tab=notebook",
      routeLabel: "Review Notebook",
    },
    {
      title: "Audit your prose in the Cliché Graveyard",
      description:
        "Run Ghost Mode on a paragraph and trade tired templates for precise phrasing.",
      criterion: "lexical",
      criterionLabel: CRITERION_LABELS.lexical,
      route: "/lexical-alchemist",
      routeLabel: "Open Lexical Alchemist",
    },
  ],
  grammar: [
    {
      title: "Play Rewrite Roulette in Examiner's Mind",
      description:
        "Take a flagged sentence and rewrite it with a subordinate or participle clause.",
      criterion: "grammar",
      criterionLabel: CRITERION_LABELS.grammar,
      route: "/examiners-mind",
      routeLabel: "Open Examiner's Mind",
    },
    {
      title: "Complete Grammar Transformation & Correction drills",
      description:
        "Practise combining short ideas cleanly in under 3 minutes.",
      criterion: "grammar",
      criterionLabel: CRITERION_LABELS.grammar,
      route: "/wall-of-wins",
      routeLabel: "Open Wall of Wins",
    },
    {
      title: "Inspect Complex Grammar layer in Anatomy Lab",
      description:
        "Notice how Band 8+ writers balance concise claims with controlled multi-clause sentences.",
      criterion: "grammar",
      criterionLabel: CRITERION_LABELS.grammar,
      route: "/anatomy-lab",
      routeLabel: "Open Anatomy Lab",
    },
  ],
};

const WEEK_DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

export function computeWeakestCriteria(
  evaluations: SavedEvaluationRecord[],
): ExaminerCriterionKey[] {
  const defaultOrder: ExaminerCriterionKey[] = [
    "coherence",
    "lexical",
    "grammar",
    "task",
  ];
  if (evaluations.length === 0) {
    return defaultOrder;
  }

  const sums: Record<ExaminerCriterionKey, number> = {
    task: 0,
    coherence: 0,
    lexical: 0,
    grammar: 0,
  };
  const counts: Record<ExaminerCriterionKey, number> = {
    task: 0,
    coherence: 0,
    lexical: 0,
    grammar: 0,
  };

  for (const rec of evaluations.slice(0, 5)) {
    for (const c of rec.evaluation.criteria) {
      sums[c.key] += c.estimatedBand;
      counts[c.key] += 1;
    }
  }

  const keys: ExaminerCriterionKey[] = [
    "task",
    "coherence",
    "lexical",
    "grammar",
  ];

  return [...keys].sort((a, b) => {
    const avgA = counts[a] > 0 ? sums[a] / counts[a] : 6.5;
    const avgB = counts[b] > 0 ? sums[b] / counts[b] : 6.5;
    return avgA - avgB;
  });
}

export function computeDaysUntilExam(
  examDate: string,
  now: Date = new Date(),
): number | null {
  if (!examDate || !/^\d{4}-\d{2}-\d{2}$/.test(examDate)) {
    return null;
  }
  const [y, m, d] = examDate.split("-").map(Number);
  if (!y || !m || !d) return null;
  const target = new Date(y, m - 1, d);
  const todayStart = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
  );
  const diffMs = target.getTime() - todayStart.getTime();
  return Math.round(diffMs / 86_400_000);
}

export function generateStudyPlan(
  settings: StudyPlanSettings,
  evaluations: SavedEvaluationRecord[],
  dueVocabCount: number,
  now: Date = new Date(),
): GeneratedStudyPlan {
  const weakestCriteria = computeWeakestCriteria(evaluations);
  const primary = weakestCriteria[0] ?? "coherence";
  const secondary = weakestCriteria[1] ?? "lexical";
  const tertiary = weakestCriteria[2] ?? "grammar";
  const strongest = weakestCriteria[3] ?? "task";

  // Weight 7 days: 3x weakest, 2x second weakest, 1x third, 1x strongest/maintenance
  const dayCriteriaSchedule: ExaminerCriterionKey[] = [
    primary,
    secondary,
    primary,
    tertiary,
    secondary,
    primary,
    strongest,
  ];

  const weeklyPlan: StudyPlanTask[] = dayCriteriaSchedule.map(
    (criterion, index) => {
      const templates = MODULE_TEMPLATES[criterion];
      const chosen = templates[index % templates.length]!;
      return {
        ...chosen,
        id: `plan-day-${index}-${criterion}`,
        dayLabel: WEEK_DAYS[index] ?? `Day ${index + 1}`,
        minutes: Math.min(settings.minutesPerDay, criterion === "task" ? 40 : 25),
      };
    },
  );

  // Build "Today" view matching today's day of week + optional spaced vocab review if due
  const jsDay = now.getDay(); // 0 = Sun, 1 = Mon
  const mondayIdx = jsDay === 0 ? 6 : jsDay - 1;
  const primaryToday = weeklyPlan[mondayIdx] ?? weeklyPlan[0]!;

  const todayTasks: StudyPlanTask[] = [
    {
      ...primaryToday,
      id: `today-${toLocalDateKey(now)}-main`,
      dayLabel: "Today's Focus",
      minutes: Math.max(10, Math.round(settings.minutesPerDay * 0.6)),
    },
  ];

  if (dueVocabCount > 0 && settings.minutesPerDay >= 20) {
    todayTasks.push({
      id: `today-${toLocalDateKey(now)}-vocab`,
      dayLabel: "Today's Recall",
      title: `Review ${Math.min(15, dueVocabCount)} due Notebook card${dueVocabCount === 1 ? "" : "s"}`,
      description:
        "Gentle spaced recall keeps natural collocations ready when writing under time.",
      criterion: "lexical",
      criterionLabel: CRITERION_LABELS.lexical,
      minutes: 8,
      route: "/lexical-alchemist?tab=notebook",
      routeLabel: "Review Notebook",
    });
  }

  if (settings.minutesPerDay >= 30) {
    todayTasks.push({
      id: `today-${toLocalDateKey(now)}-hook`,
      dayLabel: "Today's Warm-up",
      title: "60-Second Hook or Micro-Challenge",
      description:
        "Spend 1 to 3 minutes warming up your phrasing on today's Wall of Wins prompt.",
      criterion: "consistency",
      criterionLabel: CRITERION_LABELS.consistency,
      minutes: 5,
      route: "/wall-of-wins",
      routeLabel: "Open Wall of Wins",
    });
  }

  const daysRemaining = computeDaysUntilExam(settings.examDate, now);
  let countdownMessage =
    "Set an exam date anytime for a gentle daily pacing guide.";
  if (daysRemaining !== null) {
    if (daysRemaining > 14) {
      countdownMessage = `${daysRemaining} calm days until your target date — steady small sessions add up smoothly.`;
    } else if (daysRemaining > 0) {
      countdownMessage = `${daysRemaining} day${daysRemaining === 1 ? "" : "s"} ahead — focus on clarity, calm pacing, and reviewing saved expressions.`;
    } else if (daysRemaining === 0) {
      countdownMessage =
        "Your target date is here. Trust the quiet habits you have already built.";
    } else {
      countdownMessage =
        "Your previous target date has passed — update it anytime to plan your next stretch.";
    }
  }

  const weightedReason =
    evaluations.length > 0
      ? `Weighted toward ${CRITERION_LABELS[primary]} and ${CRITERION_LABELS[secondary]} based on your AI-estimated evaluations.`
      : `Balanced studio rhythm across all four IELTS criteria (updates automatically once you run an evaluation in Examiner's Mind).`;

  return {
    targetBand: settings.targetBand,
    examDate: settings.examDate,
    minutesPerDay: settings.minutesPerDay,
    daysRemaining,
    countdownMessage,
    weakestCriteria,
    weightedReason,
    weeklyPlan,
    todayTasks,
  };
}
