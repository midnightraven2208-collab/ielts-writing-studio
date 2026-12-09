import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  Coffee,
  Flame,
  Sparkles,
} from "lucide-react";
import { HOOK_PROMPTS } from "../../data/wallOfWins";
import { useStudio } from "../../hooks/useStudio";
import {
  addDaysToDateKey,
  calculateGentleStreak,
  collectActiveDateKeys,
  computeStudioAchievements,
  toLocalDateKey,
} from "../../utils/streaks";
import { Button, Card } from "../ui";

export function WinsProfile() {
  const {
    activityLog,
    notebook,
    savedEssays,
    evaluations,
    bookmarkedAnatomyIds,
    wallOfWins,
  } = useStudio();

  const activeDateKeys = useMemo(
    () =>
      collectActiveDateKeys({
        activityLog,
        savedEssays,
        evaluations,
        wallOfWins,
      }),
    [activityLog, savedEssays, evaluations, wallOfWins],
  );

  const streak = useMemo(
    () => calculateGentleStreak(activeDateKeys),
    [activeDateKeys],
  );

  const achievements = useMemo(
    () =>
      computeStudioAchievements({
        activityLog,
        notebook,
        savedEssays,
        evaluations,
        bookmarkedAnatomyIds,
        wallOfWins,
        streak,
      }),
    [
      activityLog,
      notebook,
      savedEssays,
      evaluations,
      bookmarkedAnatomyIds,
      wallOfWins,
      streak,
    ],
  );

  const recent14Days = useMemo(() => {
    const today = toLocalDateKey();
    const activeSet = new Set(activeDateKeys);
    const days: Array<{
      key: string;
      label: string;
      status: "active" | "rest" | "quiet";
    }> = [];
    for (let offset = -13; offset <= 0; offset += 1) {
      const key = addDaysToDateKey(today, offset);
      const prevKey = addDaysToDateKey(key, -1);
      const nextKey = addDaysToDateKey(key, 1);
      const isActive = activeSet.has(key);
      // Mark single-day gaps flanked by active practice as restorative rest days
      const isRest =
        !isActive && activeSet.has(prevKey) && activeSet.has(nextKey);
      days.push({
        key,
        label: key.slice(5),
        status: isActive ? "active" : isRest ? "rest" : "quiet",
      });
    }
    return days;
  }, [activeDateKeys]);

  const savedSamples = useMemo(() => {
    const map = new Map<
      string,
      { id: string; authorLabel: string; text: string; promptTitle: string }
    >();
    for (const p of HOOK_PROMPTS) {
      for (const s of p.samples) {
        map.set(s.id, {
          id: s.id,
          authorLabel: s.authorLabel,
          text: s.text,
          promptTitle: p.topic,
        });
      }
    }
    return wallOfWins.savedWinIds
      .map((id) => map.get(id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
  }, [wallOfWins.savedWinIds]);

  const earnedCount = achievements.filter((a) => a.earned).length;

  return (
    <div className="space-y-8">
      {/* Gentle Streak + Rest-Day Card */}
      <Card tone="elevated" padding="lg" className="space-y-6">
        <div className="grid md:grid-cols-12 gap-6 items-center">
          <div className="md:col-span-7 space-y-2.5">
            <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
              <Flame className="w-4 h-4" aria-hidden="true" />
              Steady Rhythm & Rest Days
            </div>
            <h2 className="font-serif-display text-3xl text-[var(--text-charcoal)]">
              {streak.currentStreak === 0
                ? "Start your gentle writing rhythm"
                : `${streak.currentStreak}-day steady writing rhythm`}
            </h2>
            <p className="text-sm text-[var(--text-muted)] leading-relaxed">
              {streak.statusMessage}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-[var(--text-muted)]">
              <span className="inline-flex items-center gap-1.5">
                <Coffee className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
                Rest-day cushion:{" "}
                <strong className="text-[var(--text-charcoal)]">
                  {streak.restDayAvailable ? "Available" : "Used gently"}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Longest run:{" "}
                <strong className="font-mono-num text-[var(--text-charcoal)]">
                  {streak.longestStreak} day
                  {streak.longestStreak === 1 ? "" : "s"}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Total active days:{" "}
                <strong className="font-mono-num text-[var(--text-charcoal)]">
                  {streak.activeDaysCount}
                </strong>
              </span>
            </div>
          </div>

          <div className="md:col-span-5">
            <div className="p-4 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] space-y-3">
              <p className="text-xs font-medium text-[var(--text-charcoal)]">
                Past 14 days
              </p>
              <div className="grid grid-cols-7 gap-2">
                {recent14Days.map((day) => (
                  <div
                    key={day.key}
                    title={`${day.key} — ${
                      day.status === "active"
                        ? "Active writing day"
                        : day.status === "rest"
                          ? "Protected rest day"
                          : "Quiet day"
                    }`}
                    className={`h-8 rounded-lg flex items-center justify-center font-mono-num text-[10px] border ${
                      day.status === "active"
                        ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent font-medium"
                        : day.status === "rest"
                          ? "bg-[var(--sage-soft)] text-[var(--sage-ink)] border-[var(--sage)]"
                          : "bg-[var(--bg-ivory)] text-[var(--text-muted)] border-[var(--border-hairline)]"
                    }`}
                  >
                    {day.status === "rest" ? "Rest" : day.label.slice(3)}
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-[var(--text-muted)] leading-snug">
                Taking a single rest day preserves your rhythm without resetting progress.
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Completed Challenges Summary */}
      <div className="grid sm:grid-cols-3 gap-4">
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            60-Second Hooks
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {wallOfWins.hookSubmissions.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Completed introductions
          </p>
        </Card>
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            Micro-Challenges
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {wallOfWins.completedMicroChallenges.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Focused 3-minute drills
          </p>
        </Card>
        <Card tone="cream" padding="md">
          <span className="text-xs text-[var(--text-muted)]">
            Peer Reviews Given
          </span>
          <p className="mt-1 font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
            {wallOfWins.feedbackGiven.length}
          </p>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Structured observations
          </p>
        </Card>
      </div>

      {/* Achievements & Milestones */}
      <section aria-labelledby="achievements-heading" className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h3
              id="achievements-heading"
              className="font-serif-display text-2xl text-[var(--text-charcoal)]"
            >
              Achievements & Milestones
            </h3>
            <p className="text-sm text-[var(--text-muted)]">
              Quiet markers of deliberate craft across the studio.
            </p>
          </div>
          <span className="font-mono-num text-xs text-[var(--primary-forest)] font-medium">
            {earnedCount} / {achievements.length} unlocked
          </span>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {achievements.map((ach) => (
            <Card
              key={ach.id}
              tone={ach.earned ? "elevated" : "cream"}
              padding="md"
              className={`flex flex-col justify-between gap-3 ${
                ach.earned ? "border-[var(--primary-forest)]" : "opacity-85"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  {ach.earned ? (
                    <Award className="w-4 h-4 text-[var(--primary-forest)]" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-[var(--warm-gray)]" />
                  )}
                  <span className="font-mono-num text-[11px] text-[var(--text-muted)]">
                    {ach.progressText}
                  </span>
                </div>
                <h4 className="text-sm font-medium text-[var(--text-charcoal)]">
                  {ach.title}
                </h4>
                <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                  {ach.description}
                </p>
              </div>
              {ach.earned ? (
                <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-forest)]">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Unlocked
                </span>
              ) : (
                <Link to={ach.route}>
                  <Button variant="ghost" size="sm" className="px-0">
                    Practise next
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              )}
            </Card>
          ))}
        </div>
      </section>

      {/* Saved Good Examples */}
      {savedSamples.length > 0 && (
        <section aria-labelledby="saved-wins-heading" className="space-y-3">
          <h3
            id="saved-wins-heading"
            className="font-serif-display text-2xl text-[var(--text-charcoal)]"
          >
            Saved Opening Examples
          </h3>
          <div className="grid gap-4">
            {savedSamples.map((item) => (
              <Card key={item.id} tone="elevated" padding="md" className="space-y-1.5">
                <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                  <span className="font-medium text-[var(--text-charcoal)]">
                    {item.authorLabel}
                  </span>
                  <span>{item.promptTitle}</span>
                </div>
                <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
                  {item.text}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
