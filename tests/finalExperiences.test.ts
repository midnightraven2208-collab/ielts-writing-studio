import assert from "node:assert/strict";
import test from "node:test";
import { HOOK_PROMPTS } from "../src/data/wallOfWins";
import type {
  ActivityEvent,
  SavedEssay,
  SavedEvaluationRecord,
  StudyPlanSettings,
} from "../src/types/studio";
import {
  buildConstellationEdges,
  buildConstellationStars,
  mapEventToConstellationCluster,
} from "../src/utils/constellation";
import { calculateGentleStreak } from "../src/utils/streaks";
import { generateStudyPlan } from "../src/utils/studyPlan";
import { getDailyHookPrompt, getDailyMicroChallenges } from "../src/utils/wallOfWins";
import {
  analyzeWritingDna,
  collectUniqueUserEssays,
} from "../src/utils/writingDna";

test("daily hook prompt selection is deterministic by date and sample writers are clearly labelled", () => {
  const dayA1 = getDailyHookPrompt(new Date(2026, 11, 9));
  const dayA2 = getDailyHookPrompt(new Date(2026, 11, 9));
  const dayB = getDailyHookPrompt(new Date(2026, 11, 10));

  assert.equal(dayA1.prompt.id, dayA2.prompt.id);
  assert.equal(dayA1.dateKey, "2026-12-09");
  assert.notEqual(dayA1.prompt.id, dayB.prompt.id);

  for (const prompt of HOOK_PROMPTS) {
    assert.ok(prompt.samples.length >= 2);
    for (const sample of prompt.samples) {
      assert.ok(
        sample.authorLabel.startsWith("Sample writer"),
        `Expected Sample writer label, got "${sample.authorLabel}"`,
      );
      for (const fb of sample.sampleFeedback) {
        assert.ok(fb.authorLabel.startsWith("Sample writer"));
      }
    }
  }

  const dailyMicro = getDailyMicroChallenges(new Date(2026, 11, 9));
  assert.equal(dailyMicro.length, 5);
  const types = new Set(dailyMicro.map((m) => m.type));
  assert.equal(types.size, 5);
});

test("gentle streak includes rest-day forgiveness without punishing a single missed day", () => {
  const today = new Date(2026, 11, 9);
  // Active on Dec 9, Dec 7, Dec 6 (Dec 8 is 1 missed day -> protected rest day)
  const streak = calculateGentleStreak(
    ["2026-12-06", "2026-12-07", "2026-12-09"],
    today,
  );
  assert.equal(streak.currentStreak, 3);
  assert.equal(streak.restDaysUsedInStreak, 1);

  // Missing 2 consecutive days pauses current run cleanly
  const paused = calculateGentleStreak(["2026-12-06"], today);
  assert.equal(paused.currentStreak, 0);
  assert.equal(paused.longestStreak, 1);
});

test("constellation renders zero fake stars when activityLog is empty and maps all 6 clusters from real events", () => {
  const emptyStars = buildConstellationStars([]);
  assert.equal(emptyStars.length, 0);
  assert.equal(buildConstellationEdges(emptyStars).length, 0);

  const events: ActivityEvent[] = [
    {
      id: "e1",
      type: "sentence_transformed",
      skill: "grammar",
      date: "2026-12-05T10:00:00.000Z",
      result: "Clause refinement",
    },
    {
      id: "e2",
      type: "note_saved",
      skill: "lexical",
      date: "2026-12-06T10:00:00.000Z",
      result: "Saved collocation",
    },
    {
      id: "e3",
      type: "anatomy_activity_completed",
      skill: "coherence",
      date: "2026-12-07T10:00:00.000Z",
      result: "Dissected overview",
    },
    {
      id: "e4",
      type: "essay_submitted",
      skill: "task_response",
      date: "2026-12-08T10:00:00.000Z",
      result: "Timed sprint",
    },
    {
      id: "e5",
      type: "essay_evaluated",
      skill: "task_response",
      date: "2026-12-08T12:00:00.000Z",
      result: "Examiner check",
    },
    {
      id: "e6",
      type: "study_task_completed",
      skill: "general",
      date: "2026-12-09T10:00:00.000Z",
      result: "Checked plan task",
    },
  ];

  const mappedClusters = new Set(
    events.map((e) => mapEventToConstellationCluster(e)),
  );
  assert.equal(mappedClusters.size, 6);

  const stars = buildConstellationStars(events);
  assert.equal(stars.length, events.length);

  // Deleting an event removes its star 1:1
  const afterDelete = buildConstellationStars(
    events.filter((e) => e.id !== "e2"),
  );
  assert.equal(afterDelete.length, 5);
  assert.ok(!afterDelete.some((s) => s.id === "e2"));
});

test("Writing DNA requires at least 3 unique essays and extracts real stats when ready", () => {
  const mkEssay = (id: string, text: string): SavedEssay => ({
    id,
    promptId: "p1",
    promptTitle: `Prompt ${id}`,
    promptText: "Sample prompt",
    track: "task2",
    subtypeLabel: "Opinion",
    mode: "practice",
    text,
    wordCount: text.split(/\s+/).length,
    minimumWords: 250,
    timeUsedMs: 600_000,
    planningNodes: [],
    createdAt: "2026-12-09T10:00:00.000Z",
  });

  const twoEssays = collectUniqueUserEssays(
    [
      mkEssay("1", "Public transport reduces congestion. However, buses need priority."),
      mkEssay("2", "Libraries support learning. Moreover, cities need quiet rooms."),
    ],
    [],
  );
  const notReady = analyzeWritingDna(twoEssays);
  assert.equal(notReady.isReady, false);
  assert.equal(notReady.essayCount, 2);

  const threeEssays = collectUniqueUserEssays(
    [
      mkEssay(
        "1",
        "Public transport reduces congestion across dense cities. However, buses need dedicated lanes to stay reliable. Public transport also lowers household emissions.",
      ),
      mkEssay(
        "2",
        "Libraries support community learning for students. Moreover, cities need quiet study spaces. Public libraries bridge digital gaps fairly.",
      ),
      mkEssay(
        "3",
        "Urban parks improve mental wellbeing dramatically. However, many neighbourhoods lack green spaces. Public parks encourage daily walking.",
      ),
    ],
    [],
  );
  const ready = analyzeWritingDna(threeEssays);
  assert.equal(ready.isReady, true);
  assert.equal(ready.essayCount, 3);
  assert.ok(ready.mostUsedWords.some((w) => w.word === "public"));
  assert.ok(ready.linkerUsage.some((l) => l.linker === "however"));
  assert.ok(ready.personalRecommendation.length > 20);
});

test("Study plan weights toward weakest evaluation criteria", () => {
  const settings: StudyPlanSettings = {
    targetBand: 7.5,
    examDate: "2027-01-20",
    minutesPerDay: 30,
    completedTasksByDate: {},
  };

  const evalRec: SavedEvaluationRecord = {
    id: "ev1",
    inputHash: "abc",
    taskType: "task2",
    promptText: "Prompt",
    essayText: "Essay",
    wordCount: 250,
    mode: "demo",
    disclaimer: "AI estimate",
    hiddenQuoteCount: 0,
    createdAt: "2026-12-08T10:00:00.000Z",
    evaluation: {
      taskType: "task2",
      overallEstimate: 6.5,
      overallConfidenceLow: 6.0,
      overallConfidenceHigh: 7.0,
      overallSummary: "Summary",
      wordCountAssessment: "Adequate",
      offTopicFlag: false,
      topPriorities: ["Grammar"],
      weakestParagraph: {
        paragraphNumber: 2,
        excerpt: "Text",
        reason: "Reason",
      },
      criteria: [
        {
          key: "task",
          title: "Task Response",
          estimatedBand: 7.5,
          confidenceLow: 7,
          confidenceHigh: 8,
          explanation: "",
          strengths: [],
          weaknesses: [],
          evidenceQuotes: [],
          improvementActions: [],
        },
        {
          key: "coherence",
          title: "Coherence",
          estimatedBand: 7.0,
          confidenceLow: 6.5,
          confidenceHigh: 7.5,
          explanation: "",
          strengths: [],
          weaknesses: [],
          evidenceQuotes: [],
          improvementActions: [],
        },
        {
          key: "lexical",
          title: "Lexical",
          estimatedBand: 6.5,
          confidenceLow: 6,
          confidenceHigh: 7,
          explanation: "",
          strengths: [],
          weaknesses: [],
          evidenceQuotes: [],
          improvementActions: [],
        },
        {
          key: "grammar",
          title: "Grammar",
          estimatedBand: 5.5,
          confidenceLow: 5,
          confidenceHigh: 6,
          explanation: "",
          strengths: [],
          weaknesses: [],
          evidenceQuotes: [],
          improvementActions: [],
        },
      ],
      flaggedSentences: [],
    },
  };

  const plan = generateStudyPlan(settings, [evalRec], 4, new Date(2026, 11, 9));
  assert.equal(plan.weakestCriteria[0], "grammar");
  assert.equal(plan.weakestCriteria[1], "lexical");
  assert.ok(plan.weeklyPlan.filter((d) => d.criterion === "grammar").length >= 3);
  assert.ok(plan.todayTasks.length >= 2);
});
