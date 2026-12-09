import { useState } from "react";
import { ArrowRight, BookOpen, Trash2 } from "lucide-react";
import type { SavedEssay } from "../../types/studio";
import { formatElapsedClock } from "../../utils/arenaTimer";
import { Button, Card, EmptyState, Modal } from "../ui";

export interface SavedEssaysPanelProps {
  essays: SavedEssay[];
  onDelete: (id: string) => void;
  onEvaluate: (essay: SavedEssay) => void;
  onStartWriting: () => void;
}

export function SavedEssaysPanel({
  essays,
  onDelete,
  onEvaluate,
  onStartWriting,
}: SavedEssaysPanelProps) {
  const [inspecting, setInspecting] = useState<SavedEssay | null>(null);

  if (essays.length === 0) {
    return (
      <EmptyState
        icon={<BookOpen className="w-6 h-6" />}
        title="No saved essays yet"
        description="Complete a writing session in Practice, Exam, or Free mode and your saved essays will appear here."
        action={<Button onClick={onStartWriting}>Choose a prompt</Button>}
      />
    );
  }

  return (
    <div className="space-y-4">
      <div className="grid gap-4 md:grid-cols-2">
        {essays.map((essay) => (
          <Card
            key={essay.id}
            tone="elevated"
            padding="md"
            className="flex flex-col justify-between gap-4"
          >
            <div>
              <div className="flex items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
                <span>
                  {essay.subtypeLabel} ·{" "}
                  <span className="capitalize">{essay.mode} mode</span>
                </span>
                <span className="font-mono-num">
                  {new Date(essay.createdAt).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </div>
              <h3 className="mt-2 font-serif-display text-2xl text-[var(--text-charcoal)]">
                {essay.promptTitle}
              </h3>
              <p className="mt-2 text-sm text-[var(--text-muted)] line-clamp-3 leading-relaxed">
                {essay.text}
              </p>
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-2">
              <div className="font-mono-num text-xs text-[var(--text-muted)]">
                {essay.wordCount} words · {formatElapsedClock(essay.timeUsedMs)}
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => onDelete(essay.id)}
                  aria-label={`Delete saved essay ${essay.promptTitle}`}
                  className="p-2 rounded-lg text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
                <Button
                  variant="subtle"
                  size="sm"
                  onClick={() => setInspecting(essay)}
                >
                  Read
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => onEvaluate(essay)}
                >
                  Evaluate
                  <ArrowRight className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Modal
        open={inspecting !== null}
        onClose={() => setInspecting(null)}
        title={inspecting?.promptTitle ?? ""}
        description={
          inspecting
            ? `${inspecting.subtypeLabel} · ${inspecting.wordCount} words · ${formatElapsedClock(inspecting.timeUsedMs)}`
            : undefined
        }
        maxWidthClass="max-w-2xl"
      >
        {inspecting && (
          <div className="space-y-4 max-h-[65vh] overflow-y-auto pr-1">
            <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-cream)] p-3.5 rounded-lg leading-relaxed">
              {inspecting.promptText}
            </p>
            <div className="text-base leading-[1.7] text-[var(--text-charcoal)] whitespace-pre-wrap">
              {inspecting.text}
            </div>
            <div className="pt-3 border-t border-[var(--border-hairline)] flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setInspecting(null)}>
                Close
              </Button>
              <Button onClick={() => onEvaluate(inspecting)}>
                Evaluate in Examiner&apos;s Mind
                <ArrowRight className="w-4 h-4" />
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
