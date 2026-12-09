import { useState } from "react";
import { BookmarkPlus, CheckCircle2, Eye, RotateCcw } from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import type { AnatomyEssay } from "../../types/studio";
import { Button, Card } from "../ui";

export interface OverviewBuilderProps {
  essay: AnatomyEssay;
}

export function OverviewBuilder({ essay }: OverviewBuilderProps) {
  const { addNote, logActivity } = useStudio();
  const [studentDraft, setStudentDraft] = useState("");
  const [revealed, setRevealed] = useState(false);

  const isTask1 = essay.track === "academic_task1";
  const labelTitle = isTask1
    ? "Overview Builder"
    : essay.track === "gt_task1"
      ? "Purpose & Tone Builder"
      : "Thesis Builder";

  const handleReveal = () => {
    setRevealed(true);
    playStudioTone("chime");
    logActivity({
      type: "anatomy_activity_completed",
      skill: "task_response",
      result: `Completed ${labelTitle} for "${essay.title}"`,
    });
  };

  return (
    <Card tone="elevated" padding="lg" className="space-y-6">
      <div className="space-y-1.5">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          {labelTitle}
        </p>
        <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)]">
          {isTask1
            ? "Spot the big picture before diving into numbers."
            : "Frame your core position in one or two crisp sentences."}
        </h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {essay.overviewPromptHint}
        </p>
      </div>

      <div className="p-4 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] text-sm text-[var(--text-charcoal)] leading-relaxed">
        {essay.promptText}
      </div>

      <div className="space-y-2">
        <label
          htmlFor="overview-builder-input"
          className="block text-xs font-medium text-[var(--text-muted)]"
        >
          Your {isTask1 ? "overview" : "opening thesis"} draft
        </label>
        <textarea
          id="overview-builder-input"
          rows={3}
          value={studentDraft}
          onChange={(e) => setStudentDraft(e.target.value)}
          placeholder={
            isTask1
              ? "Overall, ..."
              : "Write your main stance or purpose sentence..."
          }
          className="w-full px-4 py-3 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-base text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] leading-relaxed resize-y"
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setStudentDraft("");
            setRevealed(false);
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset draft
        </Button>

        <Button onClick={handleReveal}>
          <Eye className="w-4 h-4" />
          {revealed ? "Comparing below" : "Compare with model"}
        </Button>
      </div>

      {revealed && (
        <div className="pt-5 border-t border-[var(--border-hairline)] grid md:grid-cols-2 gap-5">
          <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Your version
            </p>
            <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
              {studentDraft.trim() ||
                "You skipped typing a draft—read the model alongside the prompt hint to notice how it synthesises the main idea."}
            </p>
          </div>

          <div className="p-4 rounded-xl border border-[var(--primary-forest)]/40 bg-[var(--sage-soft)]/45 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--primary-forest)]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Model Band {essay.bandLevel}
              </span>
              <button
                type="button"
                onClick={() =>
                  addNote({
                    title: `Model ${isTask1 ? "Overview" : "Thesis"}: ${essay.title}`,
                    content: essay.modelOverviewText,
                    source: "Anatomy Lab · Overview Builder",
                  })
                }
                className="inline-flex items-center gap-1 text-xs text-[var(--primary-forest)] hover:underline cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save to Notebook
              </button>
            </div>
            <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
              {essay.modelOverviewText}
            </p>
          </div>
        </div>
      )}
    </Card>
  );
}
