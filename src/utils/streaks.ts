import type {
  ActivityEvent,
  NotebookEntry,
  SavedEssay,
  SavedEvaluationRecord,
  WallOfWinsState,
} from "../types/studio";

export function toLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function addDaysToDateKey(dateKey: string, deltaDays: number): string {
  const [yStr, mStr, dStr] = dateKey.split("-");
  const year = Number(yStr);
  const month = Number(mStr);
  const day = Number(dStr);
  const d = new Date(year, month - 1, day);
  d.setDate(d.getDate() + deltaDays);
  return toLocalDateKey(d);
}

export function collectActiveDateKeys(input: {
  activityLog: ActivityEvent[];
  savedEssays: SavedEssay[];
  evaluations: SavedEvaluationRecord[];
  wallOfWins?: WallOfWinsState;
}): string[] {
  const set = new Set<string>();

  const pushIso = (iso: string | undefined) => {
    if (!iso) return;
    const parsed = new Date(iso);
    if (!Number.isNaN(parsed.getTime())) {
      set.add(toLocalDateKey(parsed));
    }
  };

  for (const evt of input.activityLog) {
    pushIso(evt.date);
  }
  for (const essay of input.savedEssays) {
    pushIso(essay.createdAt);
  }
  for (const evalRec of input.evaluations) {
    pushIso(evalRec.createdAt);
  }
  if (input.wallOfWins) {
    for (const sub of input.wallOfWins.hookSubmissions) {
      if (sub.dateKey) set.add(sub.dateKey);
      else pushIso(sub.createdAt);
    }
    for (const comp of input.wallOfWins.completedMicroChallenges) {
      if (comp.dateKey) set.add(comp.dateKey);
      else pushIso(comp.completedAt);
    }
  }

  return Array.from(set).sort();
}

export interface StreakSummary {
  currentStreak: number;
  longestStreak: number;
  activeDaysCount: number;
  restDaysUsedInStreak: number;
  isActiveToday: boolean;
  restDayAvailable: boolean;
  statusMessage: string;
  activeDateKeys: string[];
}

/**
 * Gentle streak calculation with a built-in rest-day mechanic:
 * - Active days earn +1 toward your writing rhythm.
 * - Up to 1 missed day inside any 7-day rolling stretch is treated as a
 *   restorative "Rest day" so missing one day never wipes out your progress.
 * - Missing 2 consecutive days gently pauses the run until you return.
 */
export function calculateGentleStreak(
  activeDateKeys: string[],
  now: Date = new Date(),
): StreakSummary {
  const uniqueSorted = Array.from(new Set(activeDateKeys)).sort();
  if (uniqueSorted.length === 0) {
    return {
      currentStreak: 0,
      longestStreak: 0,
      activeDaysCount: 0,
      restDaysUsedInStreak: 0,
      isActiveToday: false,
      restDayAvailable: true,
      statusMessage: "Start today with one short prompt or sentence polish.",
      activeDateKeys: [],
    };
  }

  const activeSet = new Set(uniqueSorted);
  const todayKey = toLocalDateKey(now);
  const yesterdayKey = addDaysToDateKey(todayKey, -1);
  const isActiveToday = activeSet.has(todayKey);

  // Measure current streak backward starting from today (or yesterday if user hasn't written yet today)
  let currentStreak = 0;
  let restDaysUsedInStreak = 0;
  let cursor = isActiveToday
    ? todayKey
    : activeSet.has(yesterdayKey)
      ? yesterdayKey
      : "";

  if (cursor) {
    let daysSinceLastRest = 7; // Start eligible for 1 rest day inside the run
    let guard = 0;

    while (guard < 730) {
      guard += 1;
      if (activeSet.has(cursor)) {
        currentStreak += 1;
        daysSinceLastRest += 1;
        cursor = addDaysToDateKey(cursor, -1);
        continue;
      }

      // Not active on `cursor`: allow a gentle rest day if previous day was active AND rest allowance is ready
      const dayBefore = addDaysToDateKey(cursor, -1);
      if (daysSinceLastRest >= 6 && activeSet.has(dayBefore)) {
        restDaysUsedInStreak += 1;
        daysSinceLastRest = 0;
        cursor = dayBefore;
        continue;
      }

      break;
    }
  }

  // Also check if user missed ONLY yesterday (active day before yesterday) -> still bridges cleanly today!
  if (currentStreak === 0 && !isActiveToday) {
    const twoDaysAgoKey = addDaysToDateKey(todayKey, -2);
    if (activeSet.has(twoDaysAgoKey)) {
      let bridgedStreak = 0;
      let cursor2 = twoDaysAgoKey;
      let daysSinceRest = 0; // yesterday counts as today's rest day
      let guard = 0;
      while (guard < 730) {
        guard += 1;
        if (activeSet.has(cursor2)) {
          bridgedStreak += 1;
          daysSinceRest += 1;
          cursor2 = addDaysToDateKey(cursor2, -1);
          continue;
        }
        const dayBefore = addDaysToDateKey(cursor2, -1);
        if (daysSinceRest >= 6 && activeSet.has(dayBefore)) {
          daysSinceRest = 0;
          cursor2 = dayBefore;
          continue;
        }
        break;
      }
      currentStreak = bridgedStreak;
      restDaysUsedInStreak = 1;
    }
  }

  // Calculate longest streak over recorded history (with 1-day rest tolerance per 6 active days)
  let longestStreak = 0;
  if (uniqueSorted.length > 0) {
    const earliest = uniqueSorted[0]!;
    let walk = earliest;
    let running = 0;
    let restGapCredit = 1;
    let consecutiveMisses = 0;
    let safety = 0;

    while (walk <= todayKey && safety < 2000) {
      safety += 1;
      if (activeSet.has(walk)) {
        running += 1;
        consecutiveMisses = 0;
        if (running % 6 === 0) {
          restGapCredit = 1;
        }
        if (running > longestStreak) {
          longestStreak = running;
        }
      } else {
        consecutiveMisses += 1;
        if (consecutiveMisses === 1 && restGapCredit > 0 && running > 0) {
          restGapCredit = 0;
        } else {
          running = 0;
          restGapCredit = 1;
        }
      }
      walk = addDaysToDateKey(walk, 1);
    }
  }

  longestStreak = Math.max(longestStreak, currentStreak);
  const restDayAvailable = restDaysUsedInStreak === 0;

  let statusMessage = "Calm steady rhythm — your rest-day cushion is ready.";
  if (isActiveToday) {
    statusMessage = restDayAvailable
      ? "Logged today. You carry a free rest day whenever you need a breather."
      : "Logged today. Your rest day kept your rhythm intact.";
  } else if (currentStreak > 0 && !restDayAvailable) {
    statusMessage =
      "Yesterday counted as your rest day. One short exercise today continues your run.";
  } else if (currentStreak > 0) {
    statusMessage =
      "Pick up gently today — missing a day never breaks your momentum here.";
  } else {
    statusMessage =
      "Welcome back whenever you are ready. Every session begins fresh.";
  }

  return {
    currentStreak,
    longestStreak,
    activeDaysCount: uniqueSorted.length,
    restDaysUsedInStreak,
    isActiveToday,
    restDayAvailable,
    statusMessage,
    activeDateKeys: uniqueSorted,
  };
}

export interface StudioAchievement {
  id: string;
  title: string;
  description: string;
  earned: boolean;
  progressText: string;
  route: string;
}

export function computeStudioAchievements(input: {
  activityLog: ActivityEvent[];
  notebook: NotebookEntry[];
  savedEssays: SavedEssay[];
  evaluations: SavedEvaluationRecord[];
  bookmarkedAnatomyIds: string[];
  wallOfWins?: WallOfWinsState;
  streak: StreakSummary;
}): StudioAchievement[] {
  const hooksCount = input.wallOfWins?.hookSubmissions.length ?? 0;
  const microCount = input.wallOfWins?.completedMicroChallenges.length ?? 0;
  const anatomyCount =
    input.activityLog.filter((e) => e.type === "anatomy_activity_completed")
      .length + input.bookmarkedAnatomyIds.length;

  // Dedupe unique essays count across savedEssays and evaluations
  const essayBodies = new Set<string>();
  for (const e of input.savedEssays) {
    essayBodies.add(e.text.trim().toLowerCase());
  }
  for (const ev of input.evaluations) {
    essayBodies.add(ev.essayText.trim().toLowerCase());
  }
  const uniqueEssays = essayBodies.size;

  return [
    {
      id: "first-star",
      title: "First Studio Star",
      description: "Record your first deliberate writing activity.",
      earned: input.activityLog.length >= 1,
      progressText: `${Math.min(1, input.activityLog.length)} / 1`,
      route: "/constellation",
    },
    {
      id: "hook-starter",
      title: "60-Second Opener",
      description: "Complete a daily 60-Second Hook Challenge.",
      earned: hooksCount >= 1,
      progressText: `${Math.min(1, hooksCount)} / 1`,
      route: "/wall-of-wins",
    },
    {
      id: "micro-trio",
      title: "Daily Micro-Craft",
      description: "Complete 3 focused 3-minute micro-challenges.",
      earned: microCount >= 3,
      progressText: `${Math.min(3, microCount)} / 3`,
      route: "/wall-of-wins",
    },
    {
      id: "steady-rhythm",
      title: "3-Day Steady Rhythm",
      description: "Write across 3 active days (with rest-day protection).",
      earned: input.streak.longestStreak >= 3,
      progressText: `${Math.min(3, input.streak.longestStreak)} / 3 days`,
      route: "/wall-of-wins",
    },
    {
      id: "lexical-collector",
      title: "Lexical Collector",
      description: "Curate 8 or more expressions in your Vocabulary Notebook.",
      earned: input.notebook.length >= 8,
      progressText: `${Math.min(8, input.notebook.length)} / 8`,
      route: "/lexical-alchemist",
    },
    {
      id: "structure-explorer",
      title: "Essay Surgeon",
      description: "Explore or bookmark at least 2 model essays in Anatomy Lab.",
      earned: anatomyCount >= 2,
      progressText: `${Math.min(2, anatomyCount)} / 2`,
      route: "/anatomy-lab",
    },
    {
      id: "dna-ready",
      title: "Writing DNA Unlocked",
      description: "Complete 3 full essays to reveal your personal pattern map.",
      earned: uniqueEssays >= 3,
      progressText: `${Math.min(3, uniqueEssays)} / 3 essays`,
      route: "/constellation?tab=dna",
    },
    {
      id: "examiner-reflector",
      title: "Diagnostic Mindset",
      description: "Evaluate an essay through Examiner's Mind.",
      earned: input.evaluations.length >= 1,
      progressText: `${Math.min(1, input.evaluations.length)} / 1`,
      route: "/examiners-mind",
    },
  ];
}
