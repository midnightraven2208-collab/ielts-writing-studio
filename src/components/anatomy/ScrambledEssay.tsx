import { useEffect, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  BookmarkPlus,
  CheckCircle2,
  GripVertical,
  RotateCcw,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import { playStudioTone } from "../../services/sound";
import type { AnatomyEssay, AnatomyParagraph } from "../../types/studio";
import { Button, Card } from "../ui";

export interface ScrambledEssayProps {
  essay: AnatomyEssay;
}

function scrambleParagraphs(paragraphs: AnatomyParagraph[]): AnatomyParagraph[] {
  if (paragraphs.length <= 1) {
    return [...paragraphs];
  }
  // Deterministic non-identity rotation/reversal so paragraphs are guaranteed scrambled
  const reversed = [...paragraphs].reverse();
  const isSame = reversed.every((p, idx) => p.id === paragraphs[idx]?.id);
  if (isSame) {
    return [...paragraphs.slice(1), paragraphs[0]!];
  }
  return reversed;
}

export function ScrambledEssay({ essay }: ScrambledEssayProps) {
  const { addNote, logActivity } = useStudio();
  const [ordered, setOrdered] = useState<AnatomyParagraph[]>(() =>
    scrambleParagraphs(essay.paragraphs),
  );
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    setOrdered(scrambleParagraphs(essay.paragraphs));
    setChecked(false);
    setDraggedIndex(null);
  }, [essay]);

  const moveItem = (fromIndex: number, toIndex: number) => {
    if (
      toIndex < 0 ||
      toIndex >= ordered.length ||
      fromIndex === toIndex
    ) {
      return;
    }
    const next = [...ordered];
    const [moved] = next.splice(fromIndex, 1);
    if (!moved) return;
    next.splice(toIndex, 0, moved);
    setOrdered(next);
    setChecked(false);
    playStudioTone("tick");
  };

  const correctCount = ordered.filter(
    (p, idx) => p.id === essay.paragraphs[idx]?.id,
  ).length;
  const allCorrect = correctCount === essay.paragraphs.length;

  const handleCheck = () => {
    setChecked(true);
    if (allCorrect) {
      playStudioTone("chime");
      logActivity({
        type: "anatomy_activity_completed",
        skill: "coherence",
        result: `Reordered "${essay.title}" in Scrambled Essay`,
      });
    }
  };

  return (
    <Card tone="elevated" padding="lg" className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Scrambled Essay · Coherence Practice
          </p>
          <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)]">
            Rebuild the logical paragraph architecture.
          </h3>
          <p className="text-xs text-[var(--text-muted)]">
            Drag paragraphs or use the Up / Down buttons to place them in the
            best academic sequence.
          </p>
        </div>

        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setOrdered(scrambleParagraphs(essay.paragraphs));
            setChecked(false);
          }}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reshuffle
        </Button>
      </div>

      <ol className="space-y-3">
        {ordered.map((para, idx) => {
          const isCorrectSlot =
            checked && para.id === essay.paragraphs[idx]?.id;
          const combinedText = para.sentences.map((s) => s.text).join(" ");

          return (
            <li
              key={para.id}
              draggable
              onDragStart={() => setDraggedIndex(idx)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (draggedIndex !== null) {
                  moveItem(draggedIndex, idx);
                }
                setDraggedIndex(null);
              }}
              className={`p-4 rounded-xl border transition-colors ${
                isCorrectSlot
                  ? "border-[var(--primary-forest)] bg-[var(--sage-soft)]/35"
                  : checked
                    ? "border-[var(--amber)]/70 bg-[var(--amber-soft)]/35"
                    : "border-[var(--border-hairline)] bg-[var(--bg-ivory)]"
              }`}
            >
              <div className="flex items-start gap-3">
                <div
                  className="pt-1 text-[var(--warm-gray)] cursor-grab shrink-0"
                  aria-hidden="true"
                >
                  <GripVertical className="w-4 h-4" />
                </div>

                <div className="flex-1 min-w-0 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="font-mono-num text-xs text-[var(--text-muted)]">
                      Position 0{idx + 1}
                      {checked &&
                        (isCorrectSlot
                          ? ` · Correct (${para.heading})`
                          : " · Try another position")}
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => moveItem(idx, idx - 1)}
                        aria-label={`Move paragraph ${idx + 1} up`}
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === ordered.length - 1}
                        onClick={() => moveItem(idx, idx + 1)}
                        aria-label={`Move paragraph ${idx + 1} down`}
                        className="p-1.5 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] disabled:opacity-35 cursor-pointer disabled:cursor-not-allowed"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addNote({
                            title: `Paragraph model: ${para.heading}`,
                            content: combinedText,
                            source: "Anatomy Lab · Scrambled Essay",
                          })
                        }
                        aria-label="Save paragraph to Notebook"
                        className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--primary-forest)] cursor-pointer"
                      >
                        <BookmarkPlus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
                    {combinedText}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ol>

      <div className="pt-2 flex flex-wrap items-center justify-between gap-4">
        {checked ? (
          <p className="text-sm font-medium text-[var(--text-charcoal)] flex items-center gap-2">
            <CheckCircle2
              className={`w-4 h-4 ${
                allCorrect
                  ? "text-[var(--primary-forest)]"
                  : "text-[var(--amber-ink)]"
              }`}
            />
            {allCorrect
              ? "All paragraphs are in their ideal logical flow."
              : `${correctCount} of ${essay.paragraphs.length} paragraphs are in position. Look at how topic anchors and linking words guide the order.`}
          </p>
        ) : (
          <span className="text-xs text-[var(--text-muted)]">
            {essay.paragraphs.length} structural blocks to arrange
          </span>
        )}

        <Button onClick={handleCheck}>Check paragraph order</Button>
      </div>
    </Card>
  );
}
