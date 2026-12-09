import type { ArenaMode, ArenaTimerState } from "../types/studio";

export type TimerAtmospherePhase = "calm" | "neutral" | "amber" | "complete";

export function createTimerState(
  totalDurationMs: number,
  mode: ArenaMode,
  now: number = Date.now(),
  autoStart: boolean = true,
): ArenaTimerState {
  return {
    mode,
    totalDurationMs: mode === "free" ? 0 : Math.max(0, totalDurationMs),
    startedAt: autoStart ? now : null,
    pausedAt: null,
    accumulatedPausedMs: 0,
    isPaused: false,
  };
}

export function getElapsedMs(
  state: ArenaTimerState,
  now: number = Date.now(),
): number {
  if (state.startedAt === null) {
    return 0;
  }
  const effectiveNow =
    state.isPaused && state.pausedAt !== null ? state.pausedAt : now;
  const rawElapsed =
    effectiveNow - state.startedAt - state.accumulatedPausedMs;
  return Math.max(0, rawElapsed);
}

export function getRemainingMs(
  state: ArenaTimerState,
  now: number = Date.now(),
): number {
  if (state.mode === "free") {
    return 0;
  }
  const elapsed = getElapsedMs(state, now);
  return Math.max(0, state.totalDurationMs - elapsed);
}

export function pauseTimer(
  state: ArenaTimerState,
  now: number = Date.now(),
): ArenaTimerState {
  if (state.mode === "exam" || state.isPaused || state.startedAt === null) {
    return state;
  }
  return {
    ...state,
    isPaused: true,
    pausedAt: now,
  };
}

export function resumeTimer(
  state: ArenaTimerState,
  now: number = Date.now(),
): ArenaTimerState {
  if (!state.isPaused || state.pausedAt === null) {
    return state;
  }
  const pauseDelta = Math.max(0, now - state.pausedAt);
  return {
    ...state,
    isPaused: false,
    pausedAt: null,
    accumulatedPausedMs: state.accumulatedPausedMs + pauseDelta,
  };
}

export function formatCountdownClock(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function formatElapsedClock(elapsedMs: number): string {
  const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
}

export function getTimerPhase(
  remainingMs: number,
  totalDurationMs: number,
  mode: ArenaMode,
): TimerAtmospherePhase {
  if (mode === "free") {
    return "calm";
  }
  if (remainingMs <= 0) {
    return "complete";
  }
  if (totalDurationMs <= 0) {
    return "calm";
  }
  const ratio = remainingMs / totalDurationMs;
  if (ratio > 0.4) {
    return "calm";
  }
  if (ratio > 0.15 && remainingMs > 5 * 60_000) {
    return "neutral";
  }
  return "amber";
}

const ANNOUNCEMENT_MINUTES = [10, 5, 1] as const;

export function getCrossedAnnouncementMinute(
  prevRemainingMs: number,
  nextRemainingMs: number,
): 10 | 5 | 1 | null {
  for (const minute of ANNOUNCEMENT_MINUTES) {
    const threshold = minute * 60_000;
    if (prevRemainingMs > threshold && nextRemainingMs <= threshold) {
      return minute;
    }
  }
  return null;
}
