import { Link, useLocation } from "react-router-dom";
import { ArrowLeft, BookMarked } from "lucide-react";
import { Button, Card, ProgressRing } from "../components/ui";
import { useStudio } from "../hooks/useStudio";

export interface UpcomingStudioPageProps {
  title: string;
  subtitle: string;
  description: string;
  plannedFeatures: string[];
  showActivitySummary?: boolean;
}

export default function UpcomingStudioPage({
  title,
  subtitle,
  description,
  plannedFeatures,
  showActivitySummary = false,
}: UpcomingStudioPageProps) {
  const { setNotebookOpen, activityLog, notebook } = useStudio();
  const location = useLocation();
  const navState = (location.state ?? null) as {
    essayTitle?: string;
    essayWordCount?: number;
  } | null;

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-10 py-14 sm:py-20 space-y-8">
      <div>
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Coming in the next stage
        </p>
        <h1 className="mt-2 font-serif-display text-4xl sm:text-5xl text-[var(--text-charcoal)] text-balance">
          {title}
        </h1>
        <p className="mt-2 text-sm font-medium text-[var(--text-muted)]">
          {subtitle}
        </p>
      </div>

      {navState?.essayTitle && (
        <div className="p-4 rounded-xl border border-[var(--primary-forest)]/40 bg-[var(--sage-soft)] text-sm text-[var(--text-charcoal)]">
          <strong>Saved from The Arena:</strong> “{navState.essayTitle}” (
          <span className="font-mono-num">{navState.essayWordCount ?? 0}</span>{" "}
          words) is stored safely in your Saved Essays list and ready for
          evaluation when this room opens.
        </div>
      )}

      <Card tone="elevated" padding="lg" className="space-y-6">
        <p className="text-base text-[var(--text-charcoal)] leading-relaxed">
          {description}
        </p>

        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
          <h2 className="text-xs font-medium tracking-wider uppercase text-[var(--text-muted)]">
            What is being crafted for this room
          </h2>
          <ul className="space-y-2.5 text-sm text-[var(--text-muted)]">
            {plannedFeatures.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono-num text-xs text-[var(--primary-forest)] mt-0.5">
                  0{idx + 1}
                </span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {showActivitySummary && (
          <div className="p-4 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)] flex items-center gap-4">
            <ProgressRing
              value={Math.min(100, (notebook.length + activityLog.length) * 10)}
              size={64}
              strokeWidth={5}
              label={`${notebook.length + activityLog.length}`}
              sublabel="events"
            />
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--text-charcoal)]">
                Your local studio record so far
              </p>
              <p className="text-xs text-[var(--text-muted)]">
                <span className="font-mono-num text-[var(--text-charcoal)]">
                  {notebook.length}
                </span>{" "}
                Notebook entries ·{" "}
                <span className="font-mono-num text-[var(--text-charcoal)]">
                  {activityLog.length}
                </span>{" "}
                completed learning events logged locally.
              </p>
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center gap-3">
          <Link to="/">
            <Button variant="primary">
              <ArrowLeft className="w-4 h-4" />
              Back to Home & Live Transformation
            </Button>
          </Link>
          <Button variant="secondary" onClick={() => setNotebookOpen(true)}>
            <BookMarked className="w-4 h-4" />
            Open Notebook
          </Button>
        </div>
      </Card>

      <p className="text-xs text-[var(--text-muted)]">
        All AI estimates across IELTS Writing Studio are for practice, not an
        official IELTS result.
      </p>
    </div>
  );
}
