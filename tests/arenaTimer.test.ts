import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createTimerState,
  formatCountdownClock,
  formatElapsedClock,
  getCrossedAnnouncementMinute,
  getElapsedMs,
  getRemainingMs,
  getTimerPhase,
  pauseTimer,
  resumeTimer,
} from "../src/utils/arenaTimer.ts";

describe("arenaTimer", () => {
  it("tracks elapsed and remaining time accurately using Date.now timestamps across background gaps", () => {
    const start = 1_700_000_000_000;
    const duration = 40 * 60_000; // 40 minutes
    const state = createTimerState(duration, "practice", start, true);

    // Simulate background tab where 12 minutes passed without interval ticks
    const twelveMinLater = start + 12 * 60_000;
    assert.equal(getElapsedMs(state, twelveMinLater), 12 * 60_000);
    assert.equal(getRemainingMs(state, twelveMinLater), 28 * 60_000);
    assert.equal(formatCountdownClock(getRemainingMs(state, twelveMinLater)), "28:00");
  });

  it("pauses and resumes cleanly in Practice mode without losing elapsed accuracy", () => {
    const start = 1_000_000;
    const duration = 20 * 60_000;
    let state = createTimerState(duration, "practice", start, true);

    // Advance 3 minutes then pause
    const pauseTime = start + 3 * 60_000;
    state = pauseTimer(state, pauseTime);
    assert.equal(state.isPaused, true);

    // 5 minutes pass while paused
    const duringPause = pauseTime + 5 * 60_000;
    assert.equal(getElapsedMs(state, duringPause), 3 * 60_000);
    assert.equal(getRemainingMs(state, duringPause), 17 * 60_000);

    // Resume at +5 minutes, then advance 2 more minutes
    state = resumeTimer(state, duringPause);
    assert.equal(state.isPaused, false);
    const afterResume = duringPause + 2 * 60_000;
    assert.equal(getElapsedMs(state, afterResume), 5 * 60_000);
    assert.equal(getRemainingMs(state, afterResume), 15 * 60_000);
  });

  it("refuses to pause in Exam mode", () => {
    const start = 5_000_000;
    const state = createTimerState(40 * 60_000, "exam", start, true);
    const paused = pauseTimer(state, start + 60_000);
    assert.equal(paused.isPaused, false);
    assert.equal(getRemainingMs(paused, start + 120_000), 38 * 60_000);
  });

  it("transitions atmosphere phases from calm to neutral to amber to complete", () => {
    const total = 40 * 60_000;
    assert.equal(getTimerPhase(30 * 60_000, total, "practice"), "calm");
    assert.equal(getTimerPhase(12 * 60_000, total, "practice"), "neutral");
    assert.equal(getTimerPhase(4 * 60_000, total, "practice"), "amber");
    assert.equal(getTimerPhase(0, total, "practice"), "complete");
    assert.equal(getTimerPhase(0, 0, "free"), "calm");
  });

  it("detects 10, 5, and 1 minute threshold crossings once", () => {
    assert.equal(getCrossedAnnouncementMinute(10 * 60_000 + 500, 10 * 60_000), 10);
    assert.equal(getCrossedAnnouncementMinute(10 * 60_000, 9 * 60_000 + 59_000), null);
    assert.equal(getCrossedAnnouncementMinute(5 * 60_000 + 200, 4 * 60_000 + 59_800), 5);
    assert.equal(getCrossedAnnouncementMinute(60_400, 59_900), 1);
    assert.equal(formatElapsedClock(125_000), "02:05");
  });
});
