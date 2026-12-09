import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Circle,
  Compass,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import { buildDailyReviewQueue } from "../../utils/sm2";
import { toLocalDateKey } from "../../utils/streaks";
import { generateStudyPlan } from "../../utils/studyPlan";
import { Button, Card } from "../ui";

const BAND_TARGETS = [6.0, 6.5, 7.0, 7.5, 8.0, 8.5];
const MINUTE_OPTIONS = [15, 30, 45, 60, 90];

export function StudyPlanPanel() {
  const {
    studyPlan,
    patchStudyPlan,
    toggleStudyTask,
    evaluations,
    vocabCards,
  } = useStudio();

  const todayKey = useMemo(() => toLocalDateKey(), []);
  const dueVocabCount = useMemo(
    () => buildDailyReviewQueue(vocabCards).length,
    [vocabCards],
  );

  const generated = useMemo(
    () => generateStudyPlan(studyPlan, evaluations, dueVocabCount),
    [studyPlan, evaluations, dueVocabCount],
  );

  const completedTodayIds = useMemo(
    () => new Set(studyPlan.completedTasksByDate[todayKey] ?? []),
    [studyPlan.completedTasksByDate, todayKey],
  );

  return (
    <div className="space-y-8">
      {/* Plan Inputs + Calm Countdown */}
      <Card tone="elevated" padding="lg" className="space-y-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
              <Compass className="w-4 h-4" />
              Personal Study Plan
            </div>
            <h2 className="font-serif-display text-3xl text-[var(--text-charcoal)]">
              Calm pacing toward Band {generated.targetBand.toFixed(1)}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {generated.weightedReason}
            </p>
          </div>
          <div className="px-4 py-3 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] max-w-xs">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary-forest)]">
              <Calendar className="w-3.5 h-3.5" />
              Gentle Countdown
            </span>
            <p className="mt-1 text-xs text-[var(--text-charcoal)] leading-relaxed">
              {generated.countdownMessage}
            </p>
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-4 pt-2 border-t border-[var(--border-hairline)]">
          <div>
            <label
              htmlFor="plan-target-band"
              className="block text-xs font-medium text-[var(--text-charcoal)] mb-1.5"
            >
              Target Band
            </label>
            <select
              id="plan-target-band"
              value={studyPlan.targetBand}
              onChange={(e) =>
                patchStudyPlan({ targetBand: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm font-mono-num text-[var(--text-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
            >
              {BAND_TARGETS.map((band) => (
                <option key={band} value={band}>
                  Band {band.toFixed(1)}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="plan-exam-date"
              className="block text-xs font-medium text-[var(--text-charcoal)] mb-1.5"
            >
              Target Exam Date (optional)
            </label>
            <input
              id="plan-exam-date"
              type="date"
              value={studyPlan.examDate}
              onChange={(e) => patchStudyPlan({ examDate: e.target.value })}
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm font-mono-num text-[var(--text-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
            />
          </div>

          <div>
            <label
              htmlFor="plan-minutes"
              className="block text-xs font-medium text-[var(--text-charcoal)] mb-1.5"
            >
              Minutes per Day
            </label>
            <select
              id="plan-minutes"
              value={studyPlan.minutesPerDay}
              onChange={(e) =>
                patchStudyPlan({ minutesPerDay: Number(e.target.value) })
              }
              className="w-full rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3 py-2 text-sm font-mono-num text-[var(--text-charcoal)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
            >
              {MINUTE_OPTIONS.map((min) => (
                <option key={min} value={min}>
                  {min} minutes / day
                </option>
              ))}
            </select>
          </div>
        </div>
      </Card>

      {/* Today's Checkable Items */}
      <section aria-labelledby="today-plan-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <h3
              id="today-plan-heading"
              className="font-serif-display text-2xl text-[var(--text-charcoal)]"
            >
              Today's Practice ({todayKey})
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Check off items as you go — each completion adds a Consistency star in your Constellation.
            </p>
          </div>
          <span className="font-mono-num text-xs text-[var(--primary-forest)]">
            {
              generated.todayTasks.filter((t) => completedTodayIds.has(t.id))
                .length
            }{" "}
            / {generated.todayTasks.length} done today
          </span>
        </div>

        <div className="grid gap-3.5">
          {generated.todayTasks.map((task) => {
            const done = completedTodayIds.has(task.id);
            return (
              <Card
                key={task.id}
                tone={done ? "cream" : "elevated"}
                padding="md"
                className="flex flex-wrap items-center justify-between gap-4"
              >
                <div className="flex items-start gap-3.5 min-w-0 flex-1">
                  <button
                    type="button"
                    onClick={() => toggleStudyTask(todayKey, task.id, task.title)}
                    aria-pressed={done}
                    aria-label={
                      done
                        ? `Mark "${task.title}" incomplete`
                        : `Mark "${task.title}" complete`
                    }
                    className="mt-0.5 text-[var(--primary-forest)] hover:opacity-80 transition-opacity shrink-0"
                  >
                    {done ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : (
                      <Circle className="w-5 h-5 text-[var(--warm-gray)]" />
                    )}
                  </button>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[var(--text-muted)]">
                      <span className="font-medium text-[var(--primary-forest)]">
                        {task.criterionLabel}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono-num">~{task.minutes} min</span>
                    </div>
                    <p
                      className={`text-sm font-medium ${
                        done
                          ? "line-through text-[var(--text-muted)]"
                          : "text-[var(--text-charcoal)]"
                      }`}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                      {task.description}
                    </p>
                  </div>
                </div>

                <Link to={task.route} className="shrink-0">
                  <Button variant="secondary" size="sm">
                    {task.routeLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </Card>
            );
          })}
        </div>
      </section>

      {/* Weekly Curriculum Built From Real App Modules */}
      <section aria-labelledby="weekly-plan-heading" className="space-y-4">
        <div>
          <h3
            id="weekly-plan-heading"
            className="font-serif-display text-2xl text-[var(--text-charcoal)]"
          >
            Weekly Studio Rotation
          </h3>
          <p className="text-sm text-[var(--text-muted)]">
            Built exclusively from real studio rooms and weighted toward your priority areas.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {generated.weeklyPlan.map((slot) => (
            <Card
              key={slot.id}
              tone="elevated"
              padding="md"
              className="flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-medium text-[var(--primary-forest)]">
                    {slot.dayLabel}
                  </span>
                  <span className="font-mono-num text-[var(--text-muted)]">
                    {slot.minutes} min
                  </span>
                </div>
                <span className="inline-block text-[11px] px-2 py-0.5 rounded bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-[var(--text-muted)]">
                  {slot.criterionLabel}
                </span>
                <h4 className="text-sm font-medium text-[var(--text-charcoal)] leading-snug">
                  {slot.title}
                </h4>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {slot.description}
                </p>
              </div>
              <Link to={slot.route}>
                <Button variant="subtle" size="sm">
                  {slot.routeLabel}
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
