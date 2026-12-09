import { useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Flame,
  PenTool,
  Sparkles,
  Telescope,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import {
  CONSTELLATION_CLUSTERS,
  buildConstellationEdges,
  buildConstellationStars,
} from "../../utils/constellation";
import { buildDailyReviewQueue } from "../../utils/sm2";
import {
  calculateGentleStreak,
  collectActiveDateKeys,
  computeStudioAchievements,
} from "../../utils/streaks";
import { generateStudyPlan } from "../../utils/studyPlan";
import { countWords } from "../../utils/xrayAnalyzer";
import { Button, Card } from "../ui";

export function ReturningDashboard() {
  const navigate = useNavigate();
  const {
    activityLog,
    notebook,
    vocabCards,
    savedEssays,
    evaluations,
    bookmarkedAnatomyIds,
    wallOfWins,
    studyPlan,
    settings,
  } = useStudio();

  const [quickDraft, setQuickDraft] = useState("");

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

  const dueVocabCount = useMemo(
    () => buildDailyReviewQueue(vocabCards).length,
    [vocabCards],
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

  const earnedAchievements = useMemo(
    () => achievements.filter((a) => a.earned).slice(0, 3),
    [achievements],
  );

  const plan = useMemo(
    () => generateStudyPlan(studyPlan, evaluations, dueVocabCount),
    [studyPlan, evaluations, dueVocabCount],
  );

  const nextRecommended = plan.todayTasks[0];
  const latestEvaluation = evaluations[0];

  const miniStars = useMemo(
    () => buildConstellationStars(activityLog, "all"),
    [activityLog],
  );
  const miniEdges = useMemo(
    () => buildConstellationEdges(miniStars),
    [miniStars],
  );

  const quickWords = countWords(quickDraft);

  return (
    <section
      aria-labelledby="returning-dashboard-heading"
      className="space-y-6"
    >
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Welcome Back · Your Studio Desk
          </p>
          <h2
            id="returning-dashboard-heading"
            className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)]"
          >
            Pick up gently where you left off.
          </h2>
        </div>
        <Link to="/constellation?tab=plan">
          <Button variant="secondary" size="sm">
            <Compass className="w-4 h-4" />
            Adjust Study Plan
          </Button>
        </Link>
      </div>

      {/* Top 4 Summary Cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Next Recommended Activity */}
        <Card
          tone="elevated"
          padding="md"
          className="flex flex-col justify-between gap-3 border-[var(--primary-forest)]"
        >
          <div className="space-y-1.5">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary-forest)]">
              <Compass className="w-3.5 h-3.5" />
              Next Recommended
            </span>
            <h3 className="text-sm font-medium text-[var(--text-charcoal)] leading-snug">
              {nextRecommended?.title ?? "Practise in The Arena"}
            </h3>
            <p className="text-xs text-[var(--text-muted)] line-clamp-2">
              {nextRecommended?.description ??
                "Choose a Task 1 or Task 2 prompt and write calmly."}
            </p>
          </div>
          <Link to={nextRecommended?.route ?? "/arena"}>
            <Button size="sm" className="w-full justify-between">
              {nextRecommended?.routeLabel ?? "Open Studio"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* 2. Last AI-Estimated Score */}
        <Card
          tone="cream"
          padding="md"
          className="flex flex-col justify-between gap-3"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <Sparkles className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
              Last AI Estimate
            </span>
            {latestEvaluation ? (
              <>
                <p className="font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
                  Band {latestEvaluation.evaluation.overallEstimate.toFixed(1)}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">
                  AI estimate, not an official IELTS result.
                </p>
              </>
            ) : (
              <>
                <p className="text-sm font-medium text-[var(--text-charcoal)]">
                  No evaluation yet
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  Get calm 4-criterion feedback whenever you have a draft.
                </p>
              </>
            )}
          </div>
          <Link to="/examiners-mind">
            <Button variant="subtle" size="sm">
              {latestEvaluation ? "View Evaluation" : "Open Examiner's Mind"}
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* 3. Streak with Rest-Day Protection */}
        <Card
          tone="cream"
          padding="md"
          className="flex flex-col justify-between gap-3"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <Flame className="w-3.5 h-3.5 text-[var(--amber)]" />
              Writing Rhythm
            </span>
            <p className="font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
              {streak.currentStreak} day{streak.currentStreak === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {streak.restDayAvailable
                ? "Rest-day cushion ready"
                : "Rest day gently applied"}
            </p>
          </div>
          <Link to="/wall-of-wins">
            <Button variant="subtle" size="sm">
              Daily Hook & Streak
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>

        {/* 4. Vocabulary Due */}
        <Card
          tone="cream"
          padding="md"
          className="flex flex-col justify-between gap-3"
        >
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)]">
              <BookOpen className="w-3.5 h-3.5 text-[var(--gold-ink)]" />
              Vocabulary Due
            </span>
            <p className="font-mono-num text-2xl font-medium text-[var(--text-charcoal)]">
              {dueVocabCount} card{dueVocabCount === 1 ? "" : "s"}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {notebook.length} total phrases saved locally
            </p>
          </div>
          <Link to="/lexical-alchemist?tab=notebook">
            <Button variant="subtle" size="sm">
              Review Notebook
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        </Card>
      </div>

      {/* Bottom Row: Quick-Start Editor + Mini Real Constellation + Recent Achievements */}
      <div className="grid lg:grid-cols-12 gap-6">
        {/* Quick-Start Editor */}
        <Card
          tone="elevated"
          padding="lg"
          className="lg:col-span-7 flex flex-col justify-between gap-4"
        >
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
                <PenTool className="w-3.5 h-3.5" />
                Quick-Start Editor
              </span>
              <span className="font-mono-num text-xs text-[var(--text-muted)]">
                {quickWords} word{quickWords === 1 ? "" : "s"}
              </span>
            </div>
            <p className="text-xs text-[var(--text-muted)]">
              Start an opening sentence or body paragraph right here, then carry it straight into The Arena or Examiner's Mind.
            </p>
            <textarea
              value={quickDraft}
              onChange={(e) => setQuickDraft(e.target.value)}
              rows={4}
              placeholder="Write a calm opening claim or test a paragraph idea..."
              aria-label="Quick-start essay draft"
              className="w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] px-3.5 py-3 text-[15.5px] leading-relaxed text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary-forest)]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                size="sm"
                onClick={() =>
                  navigate("/arena", {
                    state: quickDraft.trim()
                      ? { initialDraft: quickDraft.trim() }
                      : undefined,
                  })
                }
              >
                Continue in The Arena
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  navigate("/examiners-mind", {
                    state: quickDraft.trim()
                      ? { initialDraft: quickDraft.trim() }
                      : undefined,
                  })
                }
              >
                Send to Examiner's Mind
              </Button>
            </div>
          </div>

          {/* Recent Achievements strip */}
          <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1 font-medium text-[var(--text-charcoal)]">
                <Award className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
                Recent wins:
              </span>
              {earnedAchievements.length > 0 ? (
                earnedAchievements.map((ach) => (
                  <span
                    key={ach.id}
                    className="px-2 py-0.5 rounded bg-[var(--sage-soft)] text-[var(--sage-ink)]"
                  >
                    {ach.title}
                  </span>
                ))
              ) : (
                <span className="text-[var(--text-muted)]">
                  Complete one micro-challenge to unlock your first badge.
                </span>
              )}
            </div>
            <Link
              to="/wall-of-wins"
              className="text-xs font-medium text-[var(--primary-forest)] hover:underline"
            >
              All milestones
            </Link>
          </div>
        </Card>

        {/* Live Mini Constellation (strictly real ActivityEvent stars) */}
        <Card
          tone="elevated"
          padding="md"
          className="lg:col-span-5 flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
              <Telescope className="w-3.5 h-3.5" />
              Mini Constellation
            </span>
            <span className="font-mono-num text-xs text-[var(--text-muted)]">
              {miniStars.length} real star{miniStars.length === 1 ? "" : "s"}
            </span>
          </div>

          <div className="rounded-xl border border-white/10 bg-[#141714] text-[#EAE7DF] p-3 aspect-[16/10] flex items-center justify-center overflow-hidden">
            {miniStars.length === 0 ? (
              <p className="text-xs text-[#B8B5AC] text-center max-w-xs">
                Your first star is one short exercise away.
              </p>
            ) : (
              <svg
                viewBox="0 0 1000 620"
                className="w-full h-full"
                role="img"
                aria-label={`Mini constellation showing ${miniStars.length} completed activity stars`}
              >
                {CONSTELLATION_CLUSTERS.map((cluster) => (
                  <text
                    key={cluster.id}
                    x={cluster.anchorX}
                    y={cluster.anchorY - 96}
                    textAnchor="middle"
                    fill={cluster.color}
                    opacity={0.75}
                    fontSize="16"
                    fontFamily="Inter, sans-serif"
                  >
                    {cluster.shortLabel}
                  </text>
                ))}
                {miniEdges.map((edge) => (
                  <line
                    key={edge.id}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke="rgba(234, 231, 223, 0.25)"
                    strokeWidth="1.6"
                  />
                ))}
                {miniStars.map((star) => (
                  <g key={star.id}>
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={star.radius * 2.5}
                      fill={star.glowColor}
                      className={settings.reduceMotion ? "" : "animate-pulse"}
                    />
                    <circle
                      cx={star.x}
                      cy={star.y}
                      r={star.radius * 1.15}
                      fill={star.color}
                    />
                  </g>
                ))}
              </svg>
            )}
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="text-xs text-[var(--text-muted)]">
              6 skill clusters · click through to inspect or replay
            </span>
            <Link to="/constellation">
              <Button variant="secondary" size="sm">
                Open Sky
                <ArrowRight className="w-3.5 h-3.5" />
              </Button>
            </Link>
          </div>
        </Card>
      </div>
    </section>
  );
}
