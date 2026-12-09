import React, { useEffect, useMemo, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  analyzeEssayText,
  type XRayAnalysisResult,
  type XRayCategory,
  type XRaySpan,
} from "../../utils/xrayAnalyzer";

export interface XRayEditorProps {
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  xrayAllowed: boolean;
  xrayEnabled: boolean;
  onToggleXray: () => void;
  promptKeywords?: string[];
  placeholder?: string;
}

const SPAN_STYLE_MAP: Record<XRayCategory, string> = {
  complex:
    "bg-[var(--blue-soft)] underline decoration-dashed decoration-[var(--dusty-blue)] decoration-2 underline-offset-4",
  vocabulary:
    "bg-[var(--gold-soft)] underline decoration-dotted decoration-[var(--gold)] decoration-2 underline-offset-4",
  repetition:
    "bg-[#E38D48]/20 underline decoration-wavy decoration-[#D17834] decoration-1 underline-offset-4",
  grammar_potential:
    "bg-transparent underline decoration-wavy decoration-[var(--amber)] decoration-1 underline-offset-4",
};

const CATEGORY_LABEL: Record<XRayCategory, string> = {
  complex: "Complex clause",
  vocabulary: "Academic / topic vocab",
  repetition: "Repeated > 3×",
  grammar_potential: "Potential grammar check",
};

export function XRayEditor({
  value,
  onChange,
  disabled = false,
  xrayAllowed,
  xrayEnabled,
  onToggleXray,
  promptKeywords = [],
  placeholder = "Begin drafting your response here...",
}: XRayEditorProps) {
  const [debouncedText, setDebouncedText] = useState(value);
  const [hoveredSpan, setHoveredSpan] = useState<{
    span: XRaySpan;
    x: number;
    y: number;
  } | null>(null);
  const [selectedSpan, setSelectedSpan] = useState<XRaySpan | null>(null);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const mirrorRef = useRef<HTMLDivElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const isActive = xrayAllowed && xrayEnabled;

  // Debounce analysis ~300ms so typing stays smooth
  useEffect(() => {
    if (!isActive) {
      return;
    }
    const timer = window.setTimeout(() => {
      setDebouncedText(value);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [value, isActive]);

  const analysis: XRayAnalysisResult = useMemo(() => {
    if (!isActive) {
      return {
        wordCount: 0,
        spans: [],
        counts: {
          complex: 0,
          vocabulary: 0,
          repetition: 0,
          grammar_potential: 0,
        },
        repeatedLemmas: [],
      };
    }
    // Only render overlay spans when debounced text matches current value
    // so highlight offsets never misalign during rapid keystrokes
    if (debouncedText !== value) {
      return {
        wordCount: 0,
        spans: [],
        counts: {
          complex: 0,
          vocabulary: 0,
          repetition: 0,
          grammar_potential: 0,
        },
        repeatedLemmas: [],
      };
    }
    return analyzeEssayText(debouncedText, promptKeywords);
  }, [isActive, debouncedText, value, promptKeywords]);

  const renderedSegments = useMemo(() => {
    if (!isActive || analysis.spans.length === 0) {
      return null;
    }
    const pieces: Array<{ text: string; span?: XRaySpan }> = [];
    let cursor = 0;
    for (const span of analysis.spans) {
      if (span.start > cursor) {
        pieces.push({ text: value.slice(cursor, span.start) });
      }
      pieces.push({ text: value.slice(span.start, span.end), span });
      cursor = span.end;
    }
    if (cursor < value.length) {
      pieces.push({ text: value.slice(cursor) });
    }
    return pieces;
  }, [isActive, analysis.spans, value]);

  const syncScroll = () => {
    if (textareaRef.current && mirrorRef.current) {
      mirrorRef.current.scrollTop = textareaRef.current.scrollTop;
    }
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLTextAreaElement>) => {
    if (!isActive || !mirrorRef.current || !containerRef.current) {
      if (hoveredSpan) setHoveredSpan(null);
      return;
    }
    const spanEls = mirrorRef.current.querySelectorAll<HTMLElement>("[data-xray-id]");
    let foundSpan: XRaySpan | null = null;
    for (const el of spanEls) {
      const rects = el.getClientRects();
      for (const rect of rects) {
        if (
          e.clientX >= rect.left &&
          e.clientX <= rect.right &&
          e.clientY >= rect.top &&
          e.clientY <= rect.bottom
        ) {
          const id = el.dataset.xrayId;
          foundSpan = analysis.spans.find((s) => s.id === id) ?? null;
          break;
        }
      }
      if (foundSpan) break;
    }

    if (foundSpan) {
      const box = containerRef.current.getBoundingClientRect();
      setHoveredSpan({
        span: foundSpan,
        x: Math.min(Math.max(16, e.clientX - box.left), box.width - 260),
        y: Math.max(8, e.clientY - box.top - 72),
      });
    } else if (hoveredSpan) {
      setHoveredSpan(null);
    }
  };

  return (
    <div className="space-y-3">
      {/* Toolbar: X-Ray toggle + Legend */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={!xrayAllowed}
            aria-pressed={isActive}
            onClick={onToggleXray}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed min-h-[36px] ${
              isActive
                ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                : "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
            }`}
          >
            {isActive ? (
              <Eye className="w-3.5 h-3.5" />
            ) : (
              <EyeOff className="w-3.5 h-3.5" />
            )}
            <span>X-Ray Vision</span>
          </button>
          {!xrayAllowed && (
            <span className="text-xs text-[var(--text-muted)]">
              Disabled in Exam mode
            </span>
          )}
        </div>

        {isActive && (
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[11px] text-[var(--text-muted)]">
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-dashed decoration-[var(--dusty-blue)] decoration-2 font-medium text-[var(--blue-ink)]">
                Dashed Blue
              </span>
              <span>Complex ({analysis.counts.complex})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-dotted decoration-[var(--gold)] decoration-2 font-medium text-[var(--gold-ink)]">
                Dotted Gold
              </span>
              <span>Academic ({analysis.counts.vocabulary})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-wavy decoration-[#D17834] decoration-1 font-medium text-[#B35D1E] dark:text-[#F0A46A]">
                Wavy Orange
              </span>
              <span>Repeated &gt;3× ({analysis.counts.repetition})</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="underline decoration-wavy decoration-[var(--amber)] decoration-1 font-medium text-[var(--amber-ink)]">
                Subtle Wavy
              </span>
              <span>Potential ({analysis.counts.grammar_potential})</span>
            </span>
          </div>
        )}
      </div>

      {/* Synchronized Editor Container */}
      <div
        ref={containerRef}
        className="relative rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] overflow-hidden"
      >
        {/* Non-blocking highlight mirror behind transparent textarea */}
        {isActive && (
          <div
            ref={mirrorRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 overflow-y-auto px-4 sm:px-5 py-4 sm:py-5 text-[17px] leading-[1.7] tracking-normal whitespace-pre-wrap break-words text-transparent select-none"
          >
            {renderedSegments
              ? renderedSegments.map((piece, idx) =>
                  piece.span ? (
                    <span
                      key={piece.span.id}
                      data-xray-id={piece.span.id}
                      className={SPAN_STYLE_MAP[piece.span.category]}
                    >
                      {piece.text}
                    </span>
                  ) : (
                    <span key={idx}>{piece.text}</span>
                  ),
                )
              : value}
            {/* Ensure trailing newline matches textarea height */}
            {value.endsWith("\n") ? "\n " : ""}
          </div>
        )}

        <textarea
          ref={textareaRef}
          value={value}
          disabled={disabled}
          onChange={(e) => onChange(e.target.value)}
          onScroll={syncScroll}
          onMouseMove={handleMouseMove}
          onMouseLeave={() => setHoveredSpan(null)}
          placeholder={placeholder}
          aria-label="Essay writing editor"
          spellCheck={false}
          className={`relative z-10 w-full min-h-[300px] sm:min-h-[440px] px-4 sm:px-5 py-4 sm:py-5 text-[17px] leading-[1.7] tracking-normal bg-transparent resize-y focus:outline-none placeholder:text-[var(--text-muted)]/75 ${
            isActive && renderedSegments
              ? "text-[var(--text-charcoal)]/88 caret-[var(--text-charcoal)]"
              : "text-[var(--text-charcoal)] caret-[var(--text-charcoal)]"
          }`}
        />

        {/* Floating non-blocking hover tooltip */}
        {isActive && hoveredSpan && (
          <div
            role="status"
            className="pointer-events-none absolute z-20 max-w-xs px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-xs shadow-lg"
            style={{
              left: `${hoveredSpan.x}px`,
              top: `${hoveredSpan.y}px`,
            }}
          >
            <p className="font-medium text-[var(--primary-forest)]">
              {CATEGORY_LABEL[hoveredSpan.span.category]}
            </p>
            <p className="mt-0.5 text-[var(--text-charcoal)] leading-relaxed">
              {hoveredSpan.span.reason}
            </p>
          </div>
        )}
      </div>

      {/* Keyboard / touch-friendly findings strip when X-Ray is active */}
      {isActive && analysis.spans.length > 0 && (
        <div className="p-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--surface-cream)]/55 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-medium text-[var(--text-muted)]">
              Hover highlights above or select a finding below to inspect:
            </p>
            {selectedSpan && (
              <button
                type="button"
                onClick={() => setSelectedSpan(null)}
                className="text-xs text-[var(--text-muted)] hover:text-[var(--text-charcoal)] cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-2">
            {analysis.spans.slice(0, 14).map((span) => (
              <button
                key={span.id}
                type="button"
                onClick={() => setSelectedSpan(span)}
                className={`px-2.5 py-1 rounded-md border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-xs text-[var(--text-charcoal)] hover:border-[var(--border-strong)] cursor-pointer truncate max-w-[200px] ${
                  selectedSpan?.id === span.id
                    ? "ring-1 ring-[var(--primary-forest)]"
                    : ""
                }`}
              >
                {span.text}
              </button>
            ))}
          </div>

          {selectedSpan && (
            <p className="pt-1 text-xs text-[var(--text-charcoal)] leading-relaxed">
              <strong className="font-medium">
                {CATEGORY_LABEL[selectedSpan.category]} · “{selectedSpan.text}”:{" "}
              </strong>
              <span className="text-[var(--text-muted)]">
                {selectedSpan.reason}
              </span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}
