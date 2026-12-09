import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { VocabCard } from "../src/types/studio.ts";
import {
  buildDailyReviewQueue,
  createInitialSm2State,
  scheduleSm2Review,
  vocabCardsToCsv,
} from "../src/utils/sm2.ts";

describe("SM-2 spaced repetition scheduler", () => {
  it("progresses intervals from 1 day -> 6 days -> scaled ease factor on Good (4) reviews", () => {
    const day0 = new Date("2026-12-01T10:00:00.000Z");
    let state = createInitialSm2State(day0);

    // First review: Good (4) -> 1 day
    state = scheduleSm2Review(state, 4, day0);
    assert.equal(state.repetitions, 1);
    assert.equal(state.intervalDays, 1);
    assert.equal(state.dueDate.slice(0, 10), "2026-12-02");

    // Second review: Good (4) -> 6 days
    const day1 = new Date("2026-12-02T10:00:00.000Z");
    state = scheduleSm2Review(state, 4, day1);
    assert.equal(state.repetitions, 2);
    assert.equal(state.intervalDays, 6);
    assert.equal(state.dueDate.slice(0, 10), "2026-12-08");

    // Third review: Good (4) -> Math.round(6 * easeFactor)
    const day7 = new Date("2026-12-08T10:00:00.000Z");
    const expectedInterval = Math.round(6 * state.easeFactor);
    state = scheduleSm2Review(state, 4, day7);
    assert.equal(state.repetitions, 3);
    assert.equal(state.intervalDays, expectedInterval);
  });

  it("resets repetitions and drops interval to 1 day on lapse (quality < 3) while keeping easeFactor >= 1.3", () => {
    const now = new Date("2026-12-01T10:00:00.000Z");
    let state = createInitialSm2State(now);
    state = scheduleSm2Review(state, 5, now);
    state = scheduleSm2Review(state, 5, now);
    assert.equal(state.repetitions, 2);

    // Repeated lapses
    for (let i = 0; i < 6; i++) {
      state = scheduleSm2Review(state, 0, now);
      assert.equal(state.repetitions, 0);
      assert.equal(state.intervalDays, 1);
      assert.ok(state.easeFactor >= 1.3);
    }
  });

  it("caps the daily review queue at 15 due cards", () => {
    const now = new Date("2026-12-09T12:00:00.000Z");
    const cards: VocabCard[] = Array.from({ length: 24 }).map((_, idx) => ({
      id: `c-${idx}`,
      title: `term ${idx}`,
      entryType: "word",
      definition: `definition ${idx}`,
      example: `Example sentence using term ${idx}.`,
      personalNote: "",
      tags: ["urban"],
      collection: "Core",
      reviewStatus: "new",
      sm2: createInitialSm2State(now),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    }));

    const queue = buildDailyReviewQueue(cards, now, 15);
    assert.equal(queue.length, 15);
  });

  it("escapes CSV cells properly for commas and quotes", () => {
    const now = new Date("2026-12-09T12:00:00.000Z");
    const card: VocabCard = {
      id: "c1",
      title: "alleviate congestion",
      entryType: "collocation",
      definition: 'To reduce, ease, or "soften" severe traffic',
      example: "Better rail links help alleviate congestion in peak hours.",
      personalNote: "Good for Task 2 transport",
      tags: ["transport", "urban"],
      collection: "Urban Policy",
      reviewStatus: "learning",
      sm2: createInitialSm2State(now),
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
    };
    const csv = vocabCardsToCsv([card]);
    assert.ok(csv.includes('"To reduce, ease, or ""soften"" severe traffic"'));
    assert.ok(csv.includes("alleviate congestion"));
  });
});
