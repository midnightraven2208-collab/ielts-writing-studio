import { motion } from "motion/react";
import { ArrowRight, BookmarkPlus, Check, RotateCcw } from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import type { SavedEssay } from "../../types/studio";
import { formatElapsedClock } from "../../utils/arenaTimer";
import { Button, Card } from "../ui";

export interface SubmissionSummaryProps {
  essay: SavedEssay;
  onEvaluateInExaminer: (essay: SavedEssay) => void;
  onSaveToNotebook: (essay: SavedEssay) => void;
  onWriteAgain: () => void;
}

export function SubmissionSummary({
  essay,
  onEvaluateInExaminer,
  onSaveToNotebook,
  onWriteAgain,
}: SubmissionSummaryProps) {
  const { settings } = useStudio();
  const metMinimum = essay.wordCount >= essay.minimumWords;

  return (
    <motion.div
      initial={settings.reduceMotion ? false : { opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-2xl mx-auto py-8"
    >
      <Card tone="elevated" padding="lg" className="text-center space-y-6">
        <div className="mx-auto w-14 h-14 rounded-full bg-[var(--sage-soft)] border border-[var(--sage)] flex items-center justify-center text-[var(--primary-forest)]">
          <Check className="w-6 h-6" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Draft saved to your studio
          </p>
          <h2 className="font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance">
            Well done showing up to the page.
          </h2>
          <p className="text-sm text-[var(--text-muted)] max-w-md mx-auto">
            {essay.promptTitle} · {essay.subtypeLabel}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-4 py-4 border-y border-[var(--border-hairline)]">
          <div>
            <p className="font-mono-num text-xl font-medium text-[var(--text-charcoal)]">
              {essay.wordCount}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Words (min {essay.minimumWords})
            </p>
          </div>
          <div>
            <p className="font-mono-num text-xl font-medium text-[var(--text-charcoal)]">
              {formatElapsedClock(essay.timeUsedMs)}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Time used</p>
          </div>
          <div>
            <p className="font-mono-num text-xl font-medium text-[var(--text-charcoal)] capitalize">
              {essay.mode}
            </p>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">Mode</p>
          </div>
        </div>

        {!metMinimum && (
          <p className="text-xs text-[var(--amber-ink)] bg-[var(--amber-soft)] px-4 py-2.5 rounded-lg">
            Gentle note: this draft has {essay.wordCount} words, below the{" "}
            {essay.minimumWords}-word target. Your ideas are saved—next time you
            can expand one supporting example.
          </p>
        )}

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Button onClick={() => onEvaluateInExaminer(essay)}>
            Evaluate in Examiner&apos;s Mind
            <ArrowRight className="w-4 h-4" />
          </Button>
          <Button
            variant="secondary"
            onClick={() => onSaveToNotebook(essay)}
          >
            <BookmarkPlus className="w-4 h-4" />
            Save to Notebook
          </Button>
          <Button variant="ghost" onClick={onWriteAgain}>
            <RotateCcw className="w-4 h-4" />
            Write again
          </Button>
        </div>
      </Card>
    </motion.div>
  );
}
