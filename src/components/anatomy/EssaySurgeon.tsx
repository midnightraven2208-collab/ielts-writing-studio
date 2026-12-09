import React, { useState } from "react";
import { BookmarkPlus, ChevronDown, ChevronUp, Layers } from "lucide-react";
import { ANNOTATION_LAYER_META } from "../../data/anatomyEssays";
import { useStudio } from "../../hooks/useStudio";
import type {
  AnatomyEssay,
  AnatomyParagraph,
  AnatomySentence,
  AnnotationLayerKey,
  EssayAnnotation,
  StructuralRole,
} from "../../types/studio";
import { Card, Tooltip } from "../ui";

export interface EssaySurgeonProps {
  essay: AnatomyEssay;
  activeSentenceId: string | null;
  onSelectSentence: (sentence: AnatomySentence) => void;
  onHoverSentence: (sentence: AnatomySentence | null) => void;
}

const ROLE_LABELS: Record<StructuralRole, string> = {
  introduction: "Introduction",
  context: "Context",
  thesis: "Thesis",
  overview: "Overview",
  topic_sentence: "Topic Sentence",
  explanation: "Explanation",
  evidence: "Evidence",
  example: "Example",
  link: "Link",
  conclusion: "Conclusion",
};

function renderAnnotatedText(
  sentence: AnatomySentence,
  activeLayers: Set<AnnotationLayerKey>,
  onSavePhrase: (phrase: string, note: string) => void,
): React.ReactNode {
  const activeAnnotations = sentence.annotations.filter((ann) =>
    activeLayers.has(ann.layer),
  );

  if (activeAnnotations.length === 0) {
    return sentence.text;
  }

  // Locate non-overlapping matches in order of appearance
  const matches: Array<{
    start: number;
    end: number;
    ann: EssayAnnotation;
  }> = [];

  for (const ann of activeAnnotations) {
    const idx = sentence.text
      .toLowerCase()
      .indexOf(ann.phrase.toLowerCase());
    if (idx === -1) continue;
    const end = idx + ann.phrase.length;
    const overlaps = matches.some((m) => idx < m.end && end > m.start);
    if (!overlaps) {
      matches.push({ start: idx, end, ann });
    }
  }

  matches.sort((a, b) => a.start - b.start);

  if (matches.length === 0) {
    return sentence.text;
  }

  const pieces: React.ReactNode[] = [];
  let cursor = 0;

  matches.forEach((m, idx) => {
    if (m.start > cursor) {
      pieces.push(
        <span key={`plain-${idx}`}>{sentence.text.slice(cursor, m.start)}</span>,
      );
    }
    const meta = ANNOTATION_LAYER_META.find((l) => l.key === m.ann.layer);
    const matchedSlice = sentence.text.slice(m.start, m.end);

    pieces.push(
      <Tooltip
        key={`ann-${idx}`}
        content={
          <span className="block space-y-1">
            <span className="block font-medium text-[11px] uppercase tracking-wide text-[var(--primary-forest)]">
              {meta?.label}
            </span>
            <span className="block">{m.ann.note}</span>
            <span className="block text-[10px] opacity-75">
              Click phrase to save to Notebook
            </span>
          </span>
        }
      >
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onSavePhrase(matchedSlice, m.ann.note);
          }}
          className={`inline text-left cursor-pointer transition-opacity hover:opacity-85 ${meta?.highlightClass ?? ""}`}
        >
          {matchedSlice}
        </button>
      </Tooltip>,
    );

    cursor = m.end;
  });

  if (cursor < sentence.text.length) {
    pieces.push(
      <span key="tail">{sentence.text.slice(cursor)}</span>,
    );
  }

  return pieces;
}

export function EssaySurgeon({
  essay,
  activeSentenceId,
  onSelectSentence,
  onHoverSentence,
}: EssaySurgeonProps) {
  const { addNote } = useStudio();
  const [activeLayers, setActiveLayers] = useState<Set<AnnotationLayerKey>>(
    () => new Set(["thesis", "topic_sentence", "advanced_vocab"]),
  );
  const [expandedParaId, setExpandedParaId] = useState<string | null>(
    essay.paragraphs[0]?.id ?? null,
  );

  const toggleLayer = (key: AnnotationLayerKey) => {
    setActiveLayers((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const handleSaveSentence = (sentence: AnatomySentence) => {
    addNote({
      title: `${essay.title} · ${ROLE_LABELS[sentence.role]}`,
      content: `${sentence.text}\n\nWhy it works: ${sentence.roleWhy}`,
      source: "Anatomy Lab",
    });
  };

  const handleSavePhrase = (phrase: string, note: string) => {
    addNote({
      title: `Phrase: "${phrase}"`,
      content: `${note}\n\nFrom: ${essay.title}`,
      source: "Anatomy Lab",
    });
  };

  const isRoleHighlighted = (role: StructuralRole): string => {
    if (
      activeLayers.has("thesis") &&
      (role === "thesis" || role === "overview")
    ) {
      return "bg-[var(--sage-soft)]/55 border-b-2 border-[var(--primary-forest)] px-1 rounded-xs";
    }
    if (activeLayers.has("topic_sentence") && role === "topic_sentence") {
      return "bg-[var(--blue-soft)]/55 underline decoration-dashed decoration-[var(--dusty-blue)] decoration-2 underline-offset-4 px-1 rounded-xs";
    }
    if (activeLayers.has("example") && (role === "example" || role === "evidence")) {
      return "bg-[var(--surface-cream)] border-b-2 border-dotted border-[var(--warm-gray)] px-1 rounded-xs";
    }
    return "";
  };

  return (
    <div className="space-y-5">
      {/* Multi-select Annotation Layer Bar */}
      <Card tone="cream" padding="sm" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-charcoal)]">
            <Layers className="w-3.5 h-3.5 text-[var(--primary-forest)]" />
            Annotation Layers (multi-select)
          </span>
          <div className="flex items-center gap-3 text-xs">
            <button
              type="button"
              onClick={() =>
                setActiveLayers(
                  new Set(ANNOTATION_LAYER_META.map((m) => m.key)),
                )
              }
              className="text-[var(--primary-forest)] hover:underline cursor-pointer"
            >
              All on
            </button>
            <button
              type="button"
              onClick={() => setActiveLayers(new Set())}
              className="text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer"
            >
              Clear
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {ANNOTATION_LAYER_META.map((layer) => {
            const active = activeLayers.has(layer.key);
            return (
              <button
                key={layer.key}
                type="button"
                aria-pressed={active}
                onClick={() => toggleLayer(layer.key)}
                className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer ${
                  active
                    ? layer.chipClass
                    : "border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                }`}
              >
                {layer.label}
              </button>
            );
          })}
        </div>
      </Card>

      {/* Structural Paragraph Surgeon Blocks */}
      <div className="space-y-4">
        {essay.paragraphs.map((para: AnatomyParagraph) => {
          const isExpanded = expandedParaId === para.id;
          const structureChain = para.sentences
            .map((s) => ROLE_LABELS[s.role])
            .join(" → ");

          return (
            <Card
              key={para.id}
              tone="elevated"
              padding="md"
              className="space-y-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
                <div>
                  <h3 className="text-sm font-medium text-[var(--text-charcoal)]">
                    {para.heading}
                  </h3>
                  <p className="text-[11px] text-[var(--primary-forest)] mt-0.5">
                    {structureChain}
                  </p>
                </div>

                <button
                  type="button"
                  aria-expanded={isExpanded}
                  onClick={() =>
                    setExpandedParaId(isExpanded ? null : para.id)
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-cream)]/70 text-xs text-[var(--text-charcoal)] hover:border-[var(--border-strong)] cursor-pointer"
                >
                  <span>{isExpanded ? "Hide anatomy" : "Inspect anatomy"}</span>
                  {isExpanded ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {/* Interactive Sentence Prose */}
              <div className="space-y-3">
                {para.sentences.map((sentence) => {
                  const isSelected = activeSentenceId === sentence.id;
                  const roleHighlight = isRoleHighlighted(sentence.role);

                  return (
                    <div
                      key={sentence.id}
                      onMouseEnter={() => onHoverSentence(sentence)}
                      onMouseLeave={() => onHoverSentence(null)}
                      onClick={() => {
                        onSelectSentence(sentence);
                        setExpandedParaId(para.id);
                      }}
                      className={`group rounded-lg p-2.5 -mx-2.5 transition-colors cursor-pointer ${
                        isSelected
                          ? "bg-[var(--surface-cream)]"
                          : "hover:bg-[var(--surface-cream)]/45"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p
                          className={`text-[16px] leading-[1.7] text-[var(--text-charcoal)] ${roleHighlight}`}
                        >
                          {renderAnnotatedText(
                            sentence,
                            activeLayers,
                            handleSavePhrase,
                          )}
                        </p>

                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleSaveSentence(sentence);
                          }}
                          title="Save sentence to Notebook"
                          aria-label={`Save sentence: ${sentence.text.slice(0, 32)}`}
                          className="p-1.5 rounded-md text-[var(--text-muted)] hover:text-[var(--primary-forest)] hover:bg-[var(--surface-elevated)] shrink-0 opacity-75 group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                        >
                          <BookmarkPlus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Expanded Structural Breakdown */}
              {isExpanded && (
                <div className="pt-4 border-t border-[var(--border-hairline)] space-y-3">
                  <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                    <strong className="font-medium text-[var(--text-charcoal)]">
                      Paragraph design:{" "}
                    </strong>
                    {para.summaryWhy}
                  </p>

                  <ul className="space-y-2">
                    {para.sentences.map((sentence, idx) => (
                      <li
                        key={sentence.id}
                        className="p-3 rounded-lg bg-[var(--bg-ivory)] border border-[var(--border-hairline)] text-xs space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-[var(--primary-forest)]">
                            0{idx + 1}. {ROLE_LABELS[sentence.role]}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleSaveSentence(sentence)}
                            className="inline-flex items-center gap-1 text-[11px] text-[var(--text-muted)] hover:text-[var(--primary-forest)] cursor-pointer"
                          >
                            <BookmarkPlus className="w-3 h-3" />
                            Save to Notebook
                          </button>
                        </div>
                        <p className="text-[var(--text-muted)] leading-relaxed">
                          {sentence.roleWhy}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}
