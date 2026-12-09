import { useMemo, useState } from "react";
import {
  Archive,
  Check,
  Edit3,
  RotateCcw,
  Scissors,
  Trash2,
} from "lucide-react";
import { useStudio } from "../../hooks/useStudio";
import { buildWordDiff } from "../../services/gemini/evaluationPrompt";
import type {
  ExaminerCriterionKey,
  ExaminerTaskType,
  FlaggedSentence,
} from "../../types/studio";
import { Button, Card, EmptyState } from "../ui";

const CRITERION_LABELS: Record<ExaminerCriterionKey, string> = {
  task: "Task Response / Achievement",
  coherence: "Coherence & Cohesion",
  lexical: "Lexical Resource",
  grammar: "Grammatical Range & Accuracy",
};

interface SentenceDecision {
  status: "accepted" | "edited" | "kept";
  text: string;
}

interface SentenceSurgeryProps {
  essayText: string;
  taskType: ExaminerTaskType;
  flaggedSentences: FlaggedSentence[];
}

export function SentenceSurgery({
  essayText,
  taskType,
  flaggedSentences,
}: SentenceSurgeryProps) {
  const { beforeAfterMuseum, saveBeforeAfter, removeBeforeAfter } = useStudio();

  const [selectedIdx, setSelectedIdx] = useState<number>(0);
  const [decisions, setDecisions] = useState<Record<number, SentenceDecision>>(
    {},
  );
  const [isEditingManually, setIsEditingManually] = useState(false);
  const [manualText, setManualText] = useState("");
  const [showMuseum, setShowMuseum] = useState(false);

  const activeFlag = flaggedSentences[selectedIdx] ?? null;

  // Render essay paragraphs with inline clickable highlights for flagged sentences
  const paragraphs = useMemo(
    () =>
      essayText
        .split(/\n\s*\n/)
        .map((p) => p.trim())
        .filter(Boolean),
    [essayText],
  );

  const diffTokens = useMemo(() => {
    if (!activeFlag) {
      return [];
    }
    const currentDec = decisions[selectedIdx];
    const targetRev =
      currentDec && (currentDec.status === "accepted" || currentDec.status === "edited")
        ? currentDec.text
        : activeFlag.suggestedRevision;
    return buildWordDiff(activeFlag.original, targetRev);
  }, [activeFlag, decisions, selectedIdx]);

  const renderParagraphInline = (para: string, paraKey: string) => {
    // Find non-overlapping occurrences of flagged sentences inside this paragraph
    interface Segment {
      start: number;
      end: number;
      flagIndex: number;
    }
    const found: Segment[] = [];
    flaggedSentences.forEach((flag, idx) => {
      const pos = para.indexOf(flag.original);
      if (pos !== -1) {
        found.push({
          start: pos,
          end: pos + flag.original.length,
          flagIndex: idx,
        });
      }
    });
    found.sort((a, b) => a.start - b.start);

    const nonOverlap: Segment[] = [];
    let cursor = 0;
    for (const seg of found) {
      if (seg.start >= cursor) {
        nonOverlap.push(seg);
        cursor = seg.end;
      }
    }

    if (nonOverlap.length === 0) {
      return <p key={paraKey}>{para}</p>;
    }

    const parts: React.ReactNode[] = [];
    let pos = 0;
    nonOverlap.forEach((seg) => {
      if (seg.start > pos) {
        parts.push(
          <span key={`${paraKey}-t-${pos}`}>
            {para.slice(pos, seg.start)}
          </span>,
        );
      }
      const flag = flaggedSentences[seg.flagIndex]!;
      const dec = decisions[seg.flagIndex];
      const isSelected = seg.flagIndex === selectedIdx;
      const isRevised = dec?.status === "accepted" || dec?.status === "edited";
      const displayString = isRevised ? dec.text : flag.original;

      parts.push(
        <button
          key={`${paraKey}-f-${seg.flagIndex}`}
          type="button"
          onClick={() => {
            setSelectedIdx(seg.flagIndex);
            setIsEditingManually(false);
          }}
          className={`inline text-left px-1.5 py-0.5 mx-0.5 rounded transition-colors cursor-pointer border-b-2 ${
            isSelected
              ? "bg-[var(--gold-soft)] border-[var(--primary-forest)] text-[var(--text-charcoal)] font-medium"
              : isRevised
                ? "bg-[var(--sage-soft)] border-[var(--primary-forest)]/60 text-[var(--text-charcoal)]"
                : "bg-[var(--amber-soft)] border-dashed border-[var(--amber)] text-[var(--text-charcoal)] hover:bg-[var(--gold-soft)]"
          }`}
        >
          {displayString}
        </button>,
      );
      pos = seg.end;
    });
    if (pos < para.length) {
      parts.push(
        <span key={`${paraKey}-end-${pos}`}>{para.slice(pos)}</span>,
      );
    }

    return <p key={paraKey}>{parts}</p>;
  };

  const handleAccept = () => {
    if (!activeFlag) {
      return;
    }
    const revised = activeFlag.suggestedRevision.trim();
    setDecisions((prev) => ({
      ...prev,
      [selectedIdx]: { status: "accepted", text: revised },
    }));
    setIsEditingManually(false);
    saveBeforeAfter({
      criterion: activeFlag.criterion,
      original: activeFlag.original,
      revised,
      issue: activeFlag.issue,
      whyItWorks: activeFlag.whyItWorks,
      source: "sentence_surgery",
      taskType,
    });
  };

  const handleStartManualEdit = () => {
    if (!activeFlag) {
      return;
    }
    const current = decisions[selectedIdx]?.text ?? activeFlag.suggestedRevision;
    setManualText(current);
    setIsEditingManually(true);
  };

  const handleSaveManualEdit = () => {
    if (!activeFlag || !manualText.trim()) {
      return;
    }
    const revised = manualText.trim();
    setDecisions((prev) => ({
      ...prev,
      [selectedIdx]: { status: "edited", text: revised },
    }));
    setIsEditingManually(false);
    saveBeforeAfter({
      criterion: activeFlag.criterion,
      original: activeFlag.original,
      revised,
      issue: activeFlag.issue,
      whyItWorks: activeFlag.whyItWorks,
      source: "sentence_surgery",
      taskType,
    });
  };

  const handleKeepOriginal = () => {
    if (!activeFlag) {
      return;
    }
    setDecisions((prev) => ({
      ...prev,
      [selectedIdx]: { status: "kept", text: activeFlag.original },
    }));
    setIsEditingManually(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)] flex items-center gap-2">
            <Scissors className="w-5 h-5 text-[var(--primary-forest)]" />
            Sentence Surgery
          </h2>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Click any highlighted sentence in your essay to inspect a word-level
            revision, edit it yourself, or keep your original phrasing.
          </p>
        </div>

        <Button
          variant="secondary"
          size="sm"
          onClick={() => setShowMuseum((prev) => !prev)}
        >
          <Archive className="w-3.5 h-3.5" />
          Before & After Museum ({beforeAfterMuseum.length})
        </Button>
      </div>

      {flaggedSentences.length === 0 ? (
        <EmptyState
          title="No flagged sentences matched verbatim"
          description="Either the essay was clean on key sentence checks or unverified sentence references were filtered out."
        />
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
          {/* Interactive Essay with Inline Highlights */}
          <Card padding="lg" className="xl:col-span-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)] text-xs text-[var(--text-muted)]">
              <span>
                Your draft ·{" "}
                <span className="font-mono-num">{flaggedSentences.length}</span>{" "}
                flagged sentence{flaggedSentences.length === 1 ? "" : "s"}
              </span>
              <span className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--amber-soft)] border border-[var(--amber)]" />
                  Flagged
                </span>
                <span className="inline-flex items-center gap-1">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[var(--sage-soft)] border border-[var(--primary-forest)]" />
                  Revised
                </span>
              </span>
            </div>

            <div className="space-y-4 text-[16px] leading-[1.75] text-[var(--text-charcoal)]">
              {paragraphs.map((p, idx) =>
                renderParagraphInline(p, `surgery-p-${idx}`),
              )}
            </div>

            {/* Quick selector buttons in case two flags overlap or scroll is long */}
            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap gap-1.5">
              {flaggedSentences.map((flag, idx) => {
                const dec = decisions[idx];
                return (
                  <button
                    key={`${flag.original.slice(0, 24)}-${idx}`}
                    type="button"
                    onClick={() => {
                      setSelectedIdx(idx);
                      setIsEditingManually(false);
                    }}
                    className={`px-2.5 py-1 rounded-md text-xs font-mono-num transition-colors cursor-pointer ${
                      idx === selectedIdx
                        ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                        : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                    }`}
                  >
                    Sentence {idx + 1}
                    {dec?.status === "accepted" || dec?.status === "edited"
                      ? " ✓"
                      : ""}
                  </button>
                );
              })}
            </div>
          </Card>

          {/* Surgery Detail Panel */}
          <div className="xl:col-span-6 xl:sticky xl:top-6">
            {activeFlag && (
              <Card padding="lg" className="space-y-4">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                  <span className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
                    Sentence{" "}
                    <span className="font-mono-num">{selectedIdx + 1}</span> ·{" "}
                    {CRITERION_LABELS[activeFlag.criterion]}
                  </span>
                  {decisions[selectedIdx] && (
                    <span className="text-xs font-mono-num px-2 py-0.5 rounded bg-[var(--sage-soft)] text-[var(--sage-ink)] capitalize">
                      {decisions[selectedIdx]?.status}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Original
                  </h3>
                  <p className="mt-1 p-3 rounded-lg bg-[var(--surface-cream)] text-sm text-[var(--text-charcoal)] leading-relaxed">
                    {activeFlag.original}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--amber-ink)]">
                    The Issue
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-charcoal)] leading-relaxed">
                    {activeFlag.issue}
                  </p>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--primary-forest)]">
                    Suggested Revision (Word-level diff)
                  </h3>
                  <div className="mt-1 p-3.5 rounded-xl bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-sm leading-relaxed flex flex-wrap gap-x-1.5 gap-y-1">
                    {diffTokens.map((tok, i) =>
                      tok.type === "equal" ? (
                        <span key={`${i}-${tok.text}`}>{tok.text}</span>
                      ) : tok.type === "removed" ? (
                        <del
                          key={`${i}-${tok.text}`}
                          className="px-1 rounded bg-[var(--amber-soft)] text-[var(--amber-ink)] line-through decoration-[var(--amber)]"
                        >
                          {tok.text}
                        </del>
                      ) : (
                        <ins
                          key={`${i}-${tok.text}`}
                          className="px-1 rounded bg-[var(--sage-soft)] text-[var(--sage-ink)] no-underline font-medium"
                        >
                          {tok.text}
                        </ins>
                      ),
                    )}
                  </div>
                </div>

                <div>
                  <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                    Why It Works
                  </h3>
                  <p className="mt-1 text-sm text-[var(--text-charcoal)] leading-relaxed">
                    {activeFlag.whyItWorks}
                  </p>
                </div>

                {isEditingManually ? (
                  <div className="space-y-2.5 pt-2 border-t border-[var(--border-hairline)]">
                    <label
                      htmlFor="surgery-manual-edit"
                      className="block text-xs font-medium text-[var(--text-muted)]"
                    >
                      Edit manually in your own voice
                    </label>
                    <textarea
                      id="surgery-manual-edit"
                      rows={3}
                      value={manualText}
                      onChange={(e) => setManualText(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
                    />
                    <div className="flex items-center justify-end gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => setIsEditingManually(false)}
                      >
                        Cancel
                      </Button>
                      <Button size="sm" onClick={handleSaveManualEdit}>
                        Save edit to Museum
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[var(--border-hairline)]">
                    <Button size="sm" onClick={handleAccept}>
                      <Check className="w-3.5 h-3.5" />
                      Accept revision
                    </Button>
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={handleStartManualEdit}
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit manually
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleKeepOriginal}
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      Keep original
                    </Button>
                  </div>
                )}
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Before & After Museum Gallery */}
      {showMuseum && (
        <Card padding="lg" className="space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-[var(--border-hairline)]">
            <div>
              <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                Before & After Museum
              </h3>
              <p className="text-xs text-[var(--text-muted)]">
                Every accepted or manually crafted sentence upgrade saved from
                your revisions.
              </p>
            </div>
          </div>

          {beforeAfterMuseum.length === 0 ? (
            <EmptyState
              title="The museum gallery is ready"
              description="Accept or craft a revision in Sentence Surgery to curate your personal before-and-after upgrades."
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {beforeAfterMuseum.map((item) => (
                <div
                  key={item.id}
                  className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[11px] text-[var(--text-muted)]">
                    <span className="uppercase tracking-wider text-[var(--primary-forest)] font-medium">
                      {CRITERION_LABELS[item.criterion]} ·{" "}
                      {item.source.replace("_", " ")}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeBeforeAfter(item.id)}
                      aria-label="Remove museum item"
                      className="p-1 rounded hover:bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-xs text-[var(--text-muted)] line-through decoration-[var(--amber)]">
                    {item.original}
                  </p>
                  <p className="text-sm font-medium text-[var(--text-charcoal)] border-l-2 border-[var(--primary-forest)] pl-2.5">
                    {item.revised}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {item.whyItWorks}
                  </p>
                </div>
              ))}
            </div>
          )}
        </Card>
      )}
    </div>
  );
}
