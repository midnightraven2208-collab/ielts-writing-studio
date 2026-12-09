import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import type { ArenaTimerState } from "../../types/studio";
import {
  formatCountdownClock,
  formatElapsedClock,
  getCrossedAnnouncementMinute,
  getElapsedMs,
  getRemainingMs,
  getTimerPhase,
  type TimerAtmospherePhase,
} from "../../utils/arenaTimer";

export interface HeartbeatTimerProps {
  timerState: ArenaTimerState;
  onPause: () => void;
  onResume: () => void;
}

const PHASE_STYLES: Record<
  TimerAtmospherePhase,
  { container: string; ringStroke: string; text: string; label: string }
> = {
  calm: {
    container:
      "bg-[var(--blue-soft)] border-[var(--dusty-blue)]/60 text-[var(--blue-ink)]",
    ringStroke: "var(--dusty-blue)",
    text: "text-[var(--blue-ink)]",
    label: "Plenty of time",
  },
  neutral: {
    container:
      "bg-[var(--surface-cream)] border-[var(--border-strong)] text-[var(--text-charcoal)]",
    ringStroke: "var(--warm-gray)",
    text: "text-[var(--text-charcoal)]",
    label: "Steady pace",
  },
  amber: {
    container:
      "bg-[var(--amber-soft)] border-[var(--amber)]/70 text-[var(--amber-ink)]",
    ringStroke: "var(--amber)",
    text: "text-[var(--amber-ink)]",
    label: "Final minutes",
  },
  complete: {
    container:
      "bg-[var(--amber-soft)] border-[var(--amber)]/80 text-[var(--amber-ink)]",
    ringStroke: "var(--amber)",
    text: "text-[var(--amber-ink)]",
    label: "Time reached",
  },
};

export function HeartbeatTimer({
  timerState,
  onPause,
  onResume,
}: HeartbeatTimerProps) {
  const { settings } = useStudio();
  const [now, setNow] = useState(() => Date.now());
  const [announcement, setAnnouncement] = useState("");
  const prevRemainingRef = useRef<number>(
    getRemainingMs(timerState, Date.now()),
  );

  // Accurate interval backed by Date.now() timestamps, cleaned up on unmount
  useEffect(() => {
    setNow(Date.now());
    const id = window.setInterval(() => {
      setNow(Date.now());
    }, 500);
    return () => window.clearInterval(id);
  }, [timerState]);

  const remainingMs = getRemainingMs(timerState, now);
  const elapsedMs = getElapsedMs(timerState, now);
  const phase = getTimerPhase(
    remainingMs,
    timerState.totalDurationMs,
    timerState.mode,
  );
  const style = PHASE_STYLES[phase];

  // Polite screen-reader announcements at 10, 5, and 1 minute remaining
  useEffect(() => {
    if (timerState.mode === "free" || timerState.isPaused) {
      prevRemainingRef.current = remainingMs;
      return;
    }
    const crossed = getCrossedAnnouncementMinute(
      prevRemainingRef.current,
      remainingMs,
    );
    if (crossed !== null) {
      setAnnouncement(
        crossed === 1
          ? "1 minute remaining."
          : `${crossed} minutes remaining.`,
      );
    }
    prevRemainingRef.current = remainingMs;
  }, [remainingMs, timerState.mode, timerState.isPaused]);

  const ratio =
    timerState.mode === "free" || timerState.totalDurationMs <= 0
      ? 1
      : Math.max(0, Math.min(1, remainingMs / timerState.totalDurationMs));

  const radius = 15;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - ratio);

  return (
    <div
      className={`inline-flex items-center gap-3 px-3.5 py-2 rounded-xl border transition-colors duration-700 ${style.container}`}
    >
      <div className="relative w-9 h-9 flex items-center justify-center shrink-0">
        {!settings.reduceMotion && !timerState.isPaused && phase !== "complete" && (
          <span
            aria-hidden="true"
            className="absolute inset-0 rounded-full border opacity-35 animate-ping"
            style={{
              borderColor: style.ringStroke,
              animationDuration: "3.6s",
            }}
          />
        )}
        <svg
          width="36"
          height="36"
          viewBox="0 0 36 36"
          className="-rotate-90"
          aria-hidden="true"
        >
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke="var(--border-hairline)"
            strokeWidth="3"
          />
          <circle
            cx="18"
            cy="18"
            r={radius}
            fill="none"
            stroke={style.ringStroke}
            strokeWidth="3"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={dashOffset}
            className="transition-[stroke-dashoffset,stroke] duration-500"
          />
        </svg>
      </div>

      <div className="min-w-0">
        <div className="font-mono-num text-base font-medium leading-none">
          {timerState.mode === "free"
            ? formatElapsedClock(elapsedMs)
            : formatCountdownClock(remainingMs)}
        </div>
        <div className="text-[11px] opacity-85 mt-1 whitespace-nowrap">
          {timerState.mode === "free"
            ? "Free mode · Elapsed"
            : timerState.isPaused
              ? "Paused"
              : style.label}
        </div>
      </div>

      {timerState.mode === "practice" && (
        <button
          type="button"
          onClick={timerState.isPaused ? onResume : onPause}
          aria-label={timerState.isPaused ? "Resume timer" : "Pause timer"}
          className="ml-1 p-2 rounded-lg bg-[var(--surface-elevated)]/75 hover:bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border border-[var(--border-hairline)] transition-colors cursor-pointer"
        >
          {timerState.isPaused ? (
            <Play className="w-3.5 h-3.5" />
          ) : (
            <Pause className="w-3.5 h-3.5" />
          )}
        </button>
      )}

      {/* Polite live region for 10, 5, and 1 minute warnings */}
      <span className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </span>
    </div>
  );
}
