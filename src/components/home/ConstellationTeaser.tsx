import { useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import {
  CONSTELLATION_CLUSTERS,
  buildConstellationEdges,
  buildConstellationStars,
} from "../../utils/constellation";
import { Button, Card } from "../ui";

export function ConstellationTeaser() {
  const { activityLog, notebook, settings } = useStudio();

  const stars = useMemo(
    () => buildConstellationStars(activityLog, "all"),
    [activityLog],
  );
  const edges = useMemo(() => buildConstellationEdges(stars), [stars]);

  return (
    <Card tone="cream" padding="lg" className="overflow-hidden">
      <div className="grid lg:grid-cols-12 gap-8 items-center">
        <div className="lg:col-span-6 space-y-4">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            My Constellation
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance">
            Watch quiet habits connect into mastery.
          </h2>
          <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
            Every sentence you refine, every essay you dissect, and every phrase
            saved in your Notebook lights a real star in your personal writing
            constellation. No fake filler dots—only genuine evidence of growth.
          </p>
          <div className="pt-1 flex flex-wrap items-center gap-6 text-xs text-[var(--text-muted)]">
            <span>
              <strong className="font-mono-num text-sm text-[var(--text-charcoal)]">
                {notebook.length}
              </strong>{" "}
              saved notes
            </span>
            <span aria-hidden="true">·</span>
            <span>
              <strong className="font-mono-num text-sm text-[var(--text-charcoal)]">
                {stars.length}
              </strong>{" "}
              real activity star{stars.length === 1 ? "" : "s"}
            </span>
          </div>
          <div className="pt-2">
            <Link to="/constellation">
              <Button variant="secondary">
                Open My Constellation
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative rounded-xl border border-white/10 bg-[#141714] text-[#EAE7DF] p-5 aspect-[16/10] flex items-center justify-center overflow-hidden">
            {stars.length === 0 ? (
              <div className="text-center space-y-2 max-w-xs">
                <p className="font-serif-display text-xl text-[#F5F2EB]">
                  Your first star is one short exercise away
                </p>
                <p className="text-xs text-[#B8B5AC] leading-relaxed">
                  Finish a 60-second hook, save a Notebook phrase, or complete a practice sprint to light your first cluster.
                </p>
              </div>
            ) : (
              <svg
                viewBox="0 0 1000 620"
                className="w-full h-full"
                role="img"
                aria-label={`Your constellation map with ${stars.length} logged activity stars`}
              >
                {CONSTELLATION_CLUSTERS.map((cluster) => (
                  <text
                    key={cluster.id}
                    x={cluster.anchorX}
                    y={cluster.anchorY - 96}
                    textAnchor="middle"
                    fill={cluster.color}
                    opacity={0.78}
                    fontSize="16"
                    fontFamily="Inter, sans-serif"
                  >
                    {cluster.shortLabel}
                  </text>
                ))}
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
                    strokeWidth="1.5"
                  />
                ))}
                {stars.map((star) => (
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
                      r={star.radius * 1.1}
                      fill={star.color}
                    />
                  </g>
                ))}
              </svg>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
