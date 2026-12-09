import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowRight,
  Calendar,
  List,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Telescope,
  Trash2,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import type { ConstellationCluster } from "../../types/studio";
import {
  CONSTELLATION_CLUSTERS,
  buildConstellationEdges,
  buildConstellationStars,
  type ConstellationStar,
} from "../../utils/constellation";
import { Button, Card } from "../ui";

function useReducedMotionPreference(settingFlag: boolean): boolean {
  const [prefersReduced, setPrefersReduced] = useState<boolean>(() => {
    if (typeof window === "undefined" || !window.matchMedia) return settingFlag;
    return (
      settingFlag ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  });

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) {
      setPrefersReduced(settingFlag);
      return;
    }
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setPrefersReduced(settingFlag || mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, [settingFlag]);

  return prefersReduced;
}

export function NightSkyCanvas() {
  const {
    activityLog,
    removeActivityEvent,
    settings,
    showToast,
  } = useStudio();

  const reduceMotion = useReducedMotionPreference(settings.reduceMotion);

  const [clusterFilter, setClusterFilter] = useState<
    ConstellationCluster | "all"
  >("all");
  const [viewMode, setViewMode] = useState<"sky" | "list">("sky");
  const [selectedStarId, setSelectedStarId] = useState<string | null>(null);

  // Timelapse replay state
  const [isReplaying, setIsReplaying] = useState(false);
  const [replayIndex, setReplayIndex] = useState<number>(0);

  // Subtle slow parallax (0,0 when reduceMotion is active)
  const [parallax, setParallax] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const skyRef = useRef<HTMLDivElement | null>(null);

  const allStars = useMemo(
    () => buildConstellationStars(activityLog, "all"),
    [activityLog],
  );

  const filteredStars = useMemo(
    () => buildConstellationStars(activityLog, clusterFilter),
    [activityLog, clusterFilter],
  );

  const visibleStars = useMemo(() => {
    if (!isReplaying) {
      return filteredStars;
    }
    return filteredStars.slice(0, replayIndex);
  }, [filteredStars, isReplaying, replayIndex]);

  const edges = useMemo(
    () => buildConstellationEdges(visibleStars),
    [visibleStars],
  );

  const clusterCounts = useMemo(() => {
    const counts: Record<ConstellationCluster, number> = {
      task_response: 0,
      coherence: 0,
      vocabulary: 0,
      grammar: 0,
      writing_speed: 0,
      consistency: 0,
    };
    for (const s of allStars) {
      counts[s.cluster] += 1;
    }
    return counts;
  }, [allStars]);

  // Select latest or keep valid selection
  const selectedStar: ConstellationStar | null = useMemo(() => {
    if (visibleStars.length === 0) return null;
    if (selectedStarId) {
      const found = visibleStars.find((s) => s.id === selectedStarId);
      if (found) return found;
    }
    return null;
  }, [visibleStars, selectedStarId]);

  // Timelapse interval
  useEffect(() => {
    if (!isReplaying) {
      return;
    }
    if (replayIndex >= filteredStars.length) {
      const doneTimer = window.setTimeout(() => {
        setIsReplaying(false);
      }, 900);
      return () => window.clearTimeout(doneTimer);
    }
    const stepMs = reduceMotion ? 450 : 650;
    const id = window.setInterval(() => {
      setReplayIndex((prev) => {
        const next = prev + 1;
        const newest = filteredStars[next - 1];
        if (newest) {
          setSelectedStarId(newest.id);
        }
        return next;
      });
    }, stepMs);
    return () => window.clearInterval(id);
  }, [isReplaying, replayIndex, filteredStars, reduceMotion]);

  const handleToggleReplay = () => {
    if (filteredStars.length === 0) return;
    if (isReplaying) {
      setIsReplaying(false);
      return;
    }
    setViewMode("sky");
    setReplayIndex(1);
    setSelectedStarId(filteredStars[0]?.id ?? null);
    setIsReplaying(true);
  };

  const handleDeleteStar = (star: ConstellationStar) => {
    removeActivityEvent(star.id);
    if (selectedStarId === star.id) {
      setSelectedStarId(null);
    }
    showToast({
      title: "Activity removed",
      description: "Its star has been cleared from your constellation.",
      tone: "neutral",
    });
  };

  const handleMouseMove = (event: React.MouseEvent<HTMLDivElement>) => {
    if (reduceMotion || !skyRef.current) {
      return;
    }
    const rect = skyRef.current.getBoundingClientRect();
    const nx = (event.clientX - rect.left) / rect.width - 0.5;
    const ny = (event.clientY - rect.top) / rect.height - 0.5;
    setParallax({
      x: Number((nx * -10).toFixed(1)),
      y: Number((ny * -8).toFixed(1)),
    });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  const replayCaption =
    isReplaying && visibleStars.length > 0
      ? visibleStars[visibleStars.length - 1]
      : null;

  return (
    <div className="space-y-6">
      {/* Controls Bar: Filters + Timelapse + Accessible List View Toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter stars by skill cluster"
        >
          <button
            type="button"
            onClick={() => {
              setIsReplaying(false);
              setClusterFilter("all");
            }}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              clusterFilter === "all"
                ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                : "bg-[var(--surface-cream)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            All Clusters ({allStars.length})
          </button>
          {CONSTELLATION_CLUSTERS.map((cluster) => (
            <button
              key={cluster.id}
              type="button"
              onClick={() => {
                setIsReplaying(false);
                setClusterFilter(cluster.id);
              }}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors inline-flex items-center gap-1.5 ${
                clusterFilter === cluster.id
                  ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                  : "bg-[var(--surface-cream)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span
                className="w-2 h-2 rounded-full shrink-0"
                style={{ backgroundColor: cluster.color }}
                aria-hidden="true"
              />
              {cluster.label} ({clusterCounts[cluster.id]})
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={handleToggleReplay}
            disabled={filteredStars.length === 0}
          >
            {isReplaying ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                Pause Replay
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                Timelapse Replay
              </>
            )}
          </Button>
          {isReplaying && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsReplaying(false)}
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Show All
            </Button>
          )}
          <div className="inline-flex rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-cream)] p-0.5">
            <button
              type="button"
              onClick={() => setViewMode("sky")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === "sky"
                  ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
              }`}
              aria-pressed={viewMode === "sky"}
            >
              <Telescope className="w-3.5 h-3.5" />
              Sky Map
            </button>
            <button
              type="button"
              onClick={() => setViewMode("list")}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                viewMode === "list"
                  ? "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] shadow-xs"
                  : "text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
              }`}
              aria-pressed={viewMode === "list"}
            >
              <List className="w-3.5 h-3.5" />
              List View
            </button>
          </div>
        </div>
      </div>

      {/* Empty State when 0 real stars match */}
      {filteredStars.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-hairline)] bg-[#141714] text-[#EAE7DF] p-8 sm:p-12 text-center space-y-5">
          <div className="mx-auto w-12 h-12 rounded-full bg-[#1E231E] border border-white/10 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-[#D3B279]" />
          </div>
          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-serif-display text-2xl sm:text-3xl text-[#F5F2EB]">
              Your first star is one short exercise away
            </h2>
            <p className="text-sm text-[#B8B5AC] leading-relaxed">
              {clusterFilter === "all"
                ? "Every star in this sky comes strictly from a real activity you complete—no filler dots. Finish a 60-second hook, save a Notebook phrase, or submit a draft to light your first cluster."
                : "No recorded studio activities fall under this cluster yet. Try switching back to All Clusters or complete an exercise for this skill."}
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
            <Link to="/wall-of-wins">
              <Button size="md">
                Try 60-Second Hook
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Link to="/arena">
              <Button variant="secondary" size="md">
                Open The Arena
              </Button>
            </Link>
          </div>
        </div>
      ) : viewMode === "sky" ? (
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Night-Sky Canvas */}
          <div className="lg:col-span-8">
            <div
              ref={skyRef}
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              className="relative rounded-2xl border border-white/10 bg-[#141714] text-[#EAE7DF] overflow-hidden shadow-sm"
            >
              {/* Subtle nebula gradients only (zero fake stars) */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    "radial-gradient(circle at 22% 28%, rgba(83,107,89,0.16), transparent 45%), radial-gradient(circle at 78% 30%, rgba(197,163,107,0.10), transparent 42%), radial-gradient(circle at 50% 78%, rgba(134,168,192,0.11), transparent 46%)",
                }}
              />

              <svg
                viewBox="0 0 1000 620"
                className="w-full h-auto block select-none"
                role="region"
                aria-label={`Interactive constellation map with ${visibleStars.length} activity stars`}
                style={
                  reduceMotion
                    ? undefined
                    : {
                        transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
                        transition: "transform 450ms cubic-bezier(0.16, 1, 0.3, 1)",
                      }
                }
              >
                {/* Cluster region labels */}
                {CONSTELLATION_CLUSTERS.map((cluster) => {
                  const isDimmed =
                    clusterFilter !== "all" && clusterFilter !== cluster.id;
                  return (
                    <g
                      key={cluster.id}
                      opacity={isDimmed ? 0.25 : 0.88}
                    >
                      <circle
                        cx={cluster.anchorX}
                        cy={cluster.anchorY}
                        r={88}
                        fill="none"
                        stroke={cluster.color}
                        strokeOpacity={0.14}
                        strokeDasharray="3 5"
                        strokeWidth={1}
                      />
                      <text
                        x={cluster.anchorX}
                        y={cluster.anchorY - 98}
                        textAnchor="middle"
                        fill={cluster.color}
                        fontSize="13"
                        fontWeight="500"
                        letterSpacing="0.06em"
                        fontFamily="Inter, sans-serif"
                      >
                        {cluster.label.toUpperCase()}
                      </text>
                    </g>
                  );
                })}

                {/* Edges connecting related stars */}
                {edges.map((edge) => (
                  <line
                    key={edge.id}
                    x1={edge.x1}
                    y1={edge.y1}
                    x2={edge.x2}
                    y2={edge.y2}
                    stroke={
                      edge.sameCluster
                        ? "rgba(234, 231, 223, 0.28)"
                        : "rgba(168, 182, 160, 0.16)"
                    }
                    strokeWidth={edge.sameCluster ? 1.25 : 0.9}
                    strokeDasharray={edge.sameCluster ? undefined : "4 5"}
                  />
                ))}

                {/* Real Activity Stars ONLY */}
                {visibleStars.map((star) => {
                  const isSelected = selectedStar?.id === star.id;
                  return (
                    <g
                      key={star.id}
                      role="button"
                      tabIndex={0}
                      aria-label={`${star.clusterLabel}: ${star.typeLabel} — ${star.event.result}`}
                      onClick={() => setSelectedStarId(star.id)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedStarId(star.id);
                        }
                      }}
                      className="group cursor-pointer focus:outline-none"
                    >
                      {/* High-contrast keyboard focus ring */}
                      <circle
                        cx={star.x}
                        cy={star.y}
                        r={star.radius * 3.1}
                        fill="none"
                        stroke="#F7F5F0"
                        strokeWidth={1.8}
                        strokeDasharray="3 2"
                        className="opacity-0 group-focus-visible:opacity-100 pointer-events-none"
                      />
                      {/* Soft outer halo */}
                      <circle
                        cx={star.x}
                        cy={star.y}
                        r={isSelected ? star.radius * 3.4 : star.radius * 2.3}
                        fill={star.glowColor}
                        className={reduceMotion ? "" : "animate-pulse"}
                        style={
                          reduceMotion
                            ? undefined
                            : { animationDelay: `${star.twinkleDelaySec}s` }
                        }
                      />
                      {isSelected && (
                        <circle
                          cx={star.x}
                          cy={star.y}
                          r={star.radius * 2.2}
                          fill="none"
                          stroke="#F7F5F0"
                          strokeWidth={1.3}
                          strokeOpacity={0.85}
                        />
                      )}
                      {/* Star core */}
                      <circle
                        cx={star.x}
                        cy={star.y}
                        r={isSelected ? star.radius + 1.5 : star.radius}
                        fill={star.color}
                      />
                    </g>
                  );
                })}
              </svg>

              {/* Timelapse Live Caption Bar */}
              {isReplaying && replayCaption && (
                <div className="px-4 py-2.5 bg-[#1B1F1B]/95 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <span className="text-[#EAE7DF]">
                    <strong className="font-mono-num text-[#D3B279]">
                      Star {visibleStars.length} / {filteredStars.length}
                    </strong>{" "}
                    · {replayCaption.clusterLabel}: {replayCaption.event.result}
                  </span>
                  <span className="font-mono-num text-[#B8B5AC]">
                    {new Date(replayCaption.event.date).toLocaleDateString()}
                  </span>
                </div>
              )}
            </div>
            <p className="mt-2.5 text-xs text-[var(--text-muted)]">
              Every star represents one real activity logged in your browser. Click any star to inspect or remove it.
            </p>
          </div>

          {/* Selected Star Inspector Panel */}
          <div className="lg:col-span-4">
            {selectedStar ? (
              <Card tone="elevated" padding="lg" className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span
                      className="inline-flex items-center gap-1.5 text-xs font-medium"
                      style={{ color: selectedStar.color }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: selectedStar.color }}
                        aria-hidden="true"
                      />
                      {selectedStar.clusterLabel}
                    </span>
                    <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
                      {selectedStar.typeLabel}
                    </h3>
                  </div>
                </div>

                <p className="text-sm leading-relaxed text-[var(--text-charcoal)] bg-[var(--surface-cream)] border border-[var(--border-hairline)] rounded-xl p-3.5">
                  {selectedStar.event.result}
                </p>

                <div className="space-y-1.5 text-xs text-[var(--text-muted)]">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="font-mono-num">
                      {new Date(selectedStar.event.date).toLocaleString()}
                    </span>
                  </div>
                  <p>Skill tag: {selectedStar.event.skill.replace("_", " ")}</p>
                </div>

                <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2.5">
                  <Link to={selectedStar.link.route}>
                    <Button variant="secondary" size="sm">
                      {selectedStar.link.label}
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDeleteStar(selectedStar)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete activity
                  </Button>
                </div>
              </Card>
            ) : (
              <Card tone="cream" padding="lg" className="space-y-3">
                <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
                  Star Inspector
                </p>
                <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                  Select any star in the sky
                </h3>
                <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                  Click or press Enter on any star to view the exact exercise, date, cluster, and studio link—or remove that entry if you wish.
                </p>
                <p className="font-mono-num text-xs text-[var(--text-muted)] pt-2 border-t border-[var(--border-hairline)]">
                  Showing {visibleStars.length} real star
                  {visibleStars.length === 1 ? "" : "s"}
                </p>
              </Card>
            )}
          </div>
        </div>
      ) : (
        /* Accessible List View Alternative */
        <Card tone="elevated" padding="lg" className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
              Constellation Activity List ({filteredStars.length})
            </h2>
            <span className="text-xs text-[var(--text-muted)]">
              Sorted chronologically · Newest first
            </span>
          </div>
          <div className="divide-y divide-[var(--border-hairline)]">
            {[...filteredStars].reverse().map((star) => (
              <div
                key={star.id}
                className="py-3.5 flex flex-wrap items-center justify-between gap-4"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1.5 font-medium text-[var(--text-charcoal)]">
                      <span
                        className="w-2 h-2 rounded-full"
                        style={{ backgroundColor: star.color }}
                        aria-hidden="true"
                      />
                      {star.clusterLabel}
                    </span>
                    <span aria-hidden="true" className="text-[var(--warm-gray)]">
                      ·
                    </span>
                    <span className="text-[var(--text-muted)]">
                      {star.typeLabel}
                    </span>
                    <span aria-hidden="true" className="text-[var(--warm-gray)]">
                      ·
                    </span>
                    <span className="font-mono-num text-[var(--text-muted)]">
                      {new Date(star.event.date).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm text-[var(--text-charcoal)]">
                    {star.event.result}
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link to={star.link.route}>
                    <Button variant="secondary" size="sm">
                      Open
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Button>
                  </Link>
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Delete activity: ${star.event.result}`}
                    onClick={() => handleDeleteStar(star)}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
