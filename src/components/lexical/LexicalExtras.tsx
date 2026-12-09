import React, { useMemo, useState } from "react";
import {
  BookmarkPlus,
  GitBranch,
  PenTool,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  WifiOff,
} from "lucide-react";
import {
  PARAPHRASE_CHALLENGES,
  REGISTER_ITEMS,
  WORD_FAMILY_TREES,
  buildDemoWordExplanation,
  type RegisterStop,
  type WordExplanationPayload,
} from "../../data/lexicalExtras";
import { useStudio } from "../../hooks/useStudio";
import { Button, Card, Skeleton } from "../ui";

const STOP_WORDS = new Set([
  "the",
  "a",
  "an",
  "to",
  "of",
  "in",
  "on",
  "for",
  "and",
  "or",
  "is",
  "are",
  "be",
  "should",
  "that",
  "this",
  "some",
  "many",
  "more",
  "than",
  "their",
  "can",
  "with",
  "from",
  "do",
  "what",
  "it",
  "as",
]);

function findRepeatedContentWords(original: string, draft: string): string[] {
  const origWords = new Set(
    (original.toLowerCase().match(/[a-z]{3,}/g) ?? []).filter(
      (w) => !STOP_WORDS.has(w),
    ),
  );
  const draftWords = draft.toLowerCase().match(/[a-z]{3,}/g) ?? [];
  const matches = new Set<string>();
  draftWords.forEach((w) => {
    if (origWords.has(w)) {
      matches.add(w);
    }
  });
  return Array.from(matches);
}

export function LexicalExtras() {
  const { addNote, logActivity } = useStudio();

  // Paraphrase Forge state
  const [paraIndex, setParaIndex] = useState(0);
  const [paraDrafts, setParaDrafts] = useState<Record<string, string>>({});
  const [showParaModels, setShowParaModels] = useState<Record<string, boolean>>(
    {},
  );

  // Register Slider state
  const [registerItemId, setRegisterItemId] = useState(
    REGISTER_ITEMS[0]?.id ?? "reg-cars",
  );
  const [registerStop, setRegisterStop] = useState<RegisterStop>("neutral");

  // Word Family Tree state
  const [familyId, setFamilyId] = useState(
    WORD_FAMILY_TREES[0]?.id ?? "wf-sustain",
  );

  // Gemini Word Explorer state
  const [queryTerm, setQueryTerm] = useState("mitigate");
  const [queryContext, setQueryContext] = useState("");
  const [aiLoading, setAiLoading] = useState(false);
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiOffline, setAiOffline] = useState(false);
  const [aiMode, setAiMode] = useState<"ai" | "demo" | null>(null);
  const [aiPayload, setAiPayload] = useState<WordExplanationPayload | null>(
    null,
  );
  const [explainedTerm, setExplainedTerm] = useState<string>("");

  const activeChallenge = PARAPHRASE_CHALLENGES[paraIndex]!;
  const currentParaDraft = paraDrafts[activeChallenge.id] ?? "";
  const repeatedContent = useMemo(
    () =>
      findRepeatedContentWords(
        activeChallenge.originalQuestion,
        currentParaDraft,
      ),
    [activeChallenge.originalQuestion, currentParaDraft],
  );

  const activeRegisterItem = useMemo(
    () =>
      REGISTER_ITEMS.find((r) => r.id === registerItemId) ?? REGISTER_ITEMS[0]!,
    [registerItemId],
  );
  const activeRegisterData = activeRegisterItem[registerStop];

  const activeFamily = useMemo(
    () =>
      WORD_FAMILY_TREES.find((f) => f.id === familyId) ?? WORD_FAMILY_TREES[0]!,
    [familyId],
  );

  const handleExplainWord = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault();
    }
    const clean = queryTerm.trim();
    if (clean.length < 2) {
      setAiOffline(false);
      setAiError("Please enter at least 2 characters.");
      return;
    }

    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setAiOffline(true);
      setAiError(
        "You appear to be offline. Reconnect and press Retry, or preview an offline Demo Note.",
      );
      return;
    }

    setAiLoading(true);
    setAiError(null);
    setAiOffline(false);

    try {
      const response = await fetch("/api/word-explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          term: clean,
          context: queryContext.trim() || undefined,
        }),
      });
      const json = (await response.json()) as {
        mode?: "ai";
        term?: string;
        explanation?: WordExplanationPayload;
        error?: string;
        code?: string;
      };

      if (!response.ok) {
        if (response.status === 503 || json.code === "AI_UNAVAILABLE") {
          setAiMode("demo");
          setExplainedTerm(clean);
          setAiPayload(buildDemoWordExplanation(clean));
          setAiError(null);
          return;
        }
        throw new Error(json.error || "Unable to explain this term right now.");
      }

      if (json.explanation) {
        setAiMode("ai");
        setExplainedTerm(json.term ?? clean);
        setAiPayload(json.explanation);
        logActivity({
          type: "lexical_activity_completed",
          skill: "lexical",
          result: `Explored "${clean}" with Word Explorer`,
        });
      }
    } catch (err) {
      setAiError(
        err instanceof Error
          ? err.message
          : "Network issue while contacting Word Explorer.",
      );
    } finally {
      setAiLoading(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* 1. Paraphrase Forge */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[var(--border-hairline)]">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
              <PenTool className="w-3.5 h-3.5" />
              Paraphrase Forge ·{" "}
              <span className="font-mono-num">
                {paraIndex + 1} / {PARAPHRASE_CHALLENGES.length}
              </span>
            </p>
            <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
              Paraphrase the exam question without thesaurus traps
            </h3>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {PARAPHRASE_CHALLENGES.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setParaIndex(idx)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  idx === paraIndex
                    ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                    : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                }`}
              >
                {item.topic}
              </button>
            ))}
          </div>
        </div>

        <div className="p-4 rounded-xl bg-[var(--surface-cream)] border border-[var(--border-hairline)] space-y-1.5">
          <p className="text-[11px] uppercase tracking-wider text-[var(--text-muted)] font-medium">
            Practice Prompt ({activeChallenge.topic})
          </p>
          <p className="text-base font-serif-display text-[var(--text-charcoal)] leading-relaxed">
            “{activeChallenge.originalQuestion}”
          </p>
          <p className="text-xs text-[var(--text-muted)]">
            <strong className="text-[var(--primary-forest)]">Coach hint:</strong>{" "}
            {activeChallenge.focusTrap}
          </p>
        </div>

        <div className="space-y-2">
          <label
            htmlFor="paraphrase-forge-input"
            className="block text-xs font-medium text-[var(--text-muted)]"
          >
            Your opening paraphrase
          </label>
          <textarea
            id="paraphrase-forge-input"
            rows={3}
            value={currentParaDraft}
            onChange={(e) =>
              setParaDrafts((prev) => ({
                ...prev,
                [activeChallenge.id]: e.target.value,
              }))
            }
            placeholder="Rewrite the topic in your own structure before revealing the models..."
            className="w-full px-4 py-3 text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] resize-y"
          />
          {currentParaDraft.trim() && (
            <p className="text-xs text-[var(--text-muted)]">
              {repeatedContent.length === 0
                ? "Nice freshness—zero repeated content words from the prompt."
                : `Reused words from prompt (${repeatedContent.length}): ${repeatedContent.join(", ")}. (Keep essential nouns like 'rail' or 'school' if synonyms sound unnatural!)`}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between gap-3">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => {
              const nextOpen = !showParaModels[activeChallenge.id];
              setShowParaModels((prev) => ({
                ...prev,
                [activeChallenge.id]: nextOpen,
              }));
              if (nextOpen && currentParaDraft.trim().length > 10) {
                logActivity({
                  type: "lexical_activity_completed",
                  skill: "lexical",
                  result: `Paraphrased "${activeChallenge.topic}"`,
                });
              }
            }}
          >
            {showParaModels[activeChallenge.id]
              ? "Hide model paraphrases"
              : "Compare with natural models"}
          </Button>
          {currentParaDraft.trim() && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() =>
                addNote({
                  title: currentParaDraft.trim().slice(0, 64),
                  content: currentParaDraft.trim(),
                  entryType: "expression",
                  definition: `My paraphrase for ${activeChallenge.topic}`,
                  example: currentParaDraft.trim(),
                  collection: "Paraphrase Forge",
                  tags: ["paraphrase", activeChallenge.topic.toLowerCase()],
                  source: "Paraphrase Forge",
                })
              }
            >
              <BookmarkPlus className="w-3.5 h-3.5" />
              Save my paraphrase
            </Button>
          )}
        </div>

        {showParaModels[activeChallenge.id] && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
            {activeChallenge.models.map((m) => (
              <div
                key={m.keyShift}
                className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2"
              >
                <p className="text-sm text-[var(--text-charcoal)] leading-relaxed">
                  “{m.text}”
                </p>
                <p className="text-xs text-[var(--text-muted)]">
                  {m.whyItWorks}
                </p>
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      addNote({
                        title: m.keyShift,
                        content: m.text,
                        entryType: "expression",
                        definition: m.whyItWorks,
                        example: m.text,
                        collection: "Paraphrase Forge",
                        tags: ["paraphrase", "model"],
                        source: "Paraphrase Forge",
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[var(--primary-forest)] hover:underline cursor-pointer"
                  >
                    <BookmarkPlus className="w-3.5 h-3.5" />
                    Save pattern
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* 2. Register Slider & 3. Word Family Tree */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Register Slider */}
        <Card padding="lg" className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Register Slider
            </p>
            <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
              Informal ↔ Neutral ↔ Formal
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Slide across tones to match General Training letters or Academic
              Task 2 without drifting into robotic stiffness.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {REGISTER_ITEMS.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setRegisterItemId(item.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  item.id === activeRegisterItem.id
                    ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                    : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                }`}
              >
                {item.idea}
              </button>
            ))}
          </div>

          {/* 3-stop interactive range + buttons */}
          <div className="space-y-3">
            <label
              htmlFor="register-range-slider"
              className="sr-only"
            >
              Tone register level
            </label>
            <input
              id="register-range-slider"
              type="range"
              min={0}
              max={2}
              step={1}
              value={
                registerStop === "informal"
                  ? 0
                  : registerStop === "neutral"
                    ? 1
                    : 2
              }
              onChange={(e) => {
                const idx = Number(e.target.value);
                setRegisterStop(
                  idx === 0 ? "informal" : idx === 1 ? "neutral" : "formal",
                );
              }}
              className="w-full accent-[var(--primary-forest)] cursor-pointer"
            />
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: "informal", label: "Informal", sub: "GT friend letter" },
                  { id: "neutral", label: "Neutral", sub: "Clear body prose" },
                  { id: "formal", label: "Formal", sub: "Academic policy" },
                ] as const
              ).map((stop) => (
                <button
                  key={stop.id}
                  type="button"
                  onClick={() => setRegisterStop(stop.id)}
                  className={`p-2.5 rounded-xl border text-center transition-colors cursor-pointer ${
                    registerStop === stop.id
                      ? "border-[var(--primary-forest)] bg-[var(--surface-cream)] text-[var(--text-charcoal)]"
                      : "border-[var(--border-hairline)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                  }`}
                >
                  <span className="block text-xs font-semibold">
                    {stop.label}
                  </span>
                  <span className="block text-[10px] text-[var(--text-muted)]">
                    {stop.sub}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] space-y-2.5">
            <p className="text-base text-[var(--text-charcoal)] leading-relaxed font-serif-display">
              “{activeRegisterData.sentence}”
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              {activeRegisterData.note}
            </p>
            <div className="flex justify-end">
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  addNote({
                    title: `${activeRegisterItem.idea} (${registerStop})`,
                    content: activeRegisterData.sentence,
                    entryType: "expression",
                    definition: activeRegisterData.note,
                    example: activeRegisterData.sentence,
                    collection: "Register & Tone",
                    tags: [registerStop, "register"],
                    source: "Register Slider",
                  })
                }
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save to Notebook
              </Button>
            </div>
          </div>
        </Card>

        {/* Word Family Tree */}
        <Card padding="lg" className="lg:col-span-6 space-y-5">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
              <GitBranch className="w-3.5 h-3.5" />
              Word Family Tree
            </p>
            <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
              One root, four grammatical roles
            </h3>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Shifting part of speech (verb → noun or adjective) is the cleanest
              way to paraphrase without unnatural synonyms.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {WORD_FAMILY_TREES.map((fam) => (
              <button
                key={fam.id}
                type="button"
                onClick={() => setFamilyId(fam.id)}
                className={`px-2.5 py-1 rounded-md text-xs font-mono-num font-medium transition-colors cursor-pointer ${
                  fam.id === activeFamily.id
                    ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                    : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                }`}
              >
                {fam.root}
              </button>
            ))}
          </div>

          <div className="space-y-3">
            <div className="text-center p-3 rounded-xl bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]">
              <p className="font-serif-display text-2xl tracking-wide">
                {activeFamily.root}
              </p>
              <p className="text-[11px] opacity-90">{activeFamily.coreMeaning}</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {activeFamily.nodes.map((node) => (
                <div
                  key={`${activeFamily.id}-${node.word}`}
                  className="p-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-1.5 flex flex-col justify-between"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-mono-num uppercase tracking-wider text-[var(--primary-forest)] font-semibold">
                        {node.pos}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          addNote({
                            title: node.word,
                            content: `${node.note}. Example: "${node.example}"`,
                            entryType: "word",
                            definition: node.note,
                            example: node.example,
                            collection: `Word Family · ${activeFamily.root}`,
                            tags: [node.pos.toLowerCase(), activeFamily.root.toLowerCase()],
                            source: "Word Family Tree",
                          })
                        }
                        aria-label={`Save ${node.word} to Notebook`}
                        className="text-[11px] text-[var(--primary-forest)] hover:underline cursor-pointer"
                      >
                        + Save
                      </button>
                    </div>
                    <p className="font-serif-display text-lg text-[var(--text-charcoal)]">
                      {node.word}
                    </p>
                    <p className="text-xs text-[var(--text-muted)]">
                      {node.note}
                    </p>
                  </div>
                  <p className="text-[11px] italic text-[var(--text-charcoal)]/85 border-l-2 border-[var(--gold)]/70 pl-2">
                    “{node.example}”
                  </p>
                </div>
              ))}
            </div>
          </div>
        </Card>
      </div>

      {/* 4. Optional Gemini Word Explorer */}
      <Card padding="lg" className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <p className="text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[var(--gold)]" />
              Word & Phrasing Explorer
            </p>
            <h3 className="mt-1 font-serif-display text-2xl text-[var(--text-charcoal)]">
              Check how any word or expression behaves in IELTS writing
            </h3>
          </div>
          {aiMode === "ai" && (
            <span className="text-xs font-mono-num px-2.5 py-1 rounded-md bg-[var(--blue-soft)] text-[var(--blue-ink)] self-start">
              AI-generated
            </span>
          )}
          {aiMode === "demo" && (
            <span className="text-xs font-mono-num px-2.5 py-1 rounded-md bg-[var(--amber-soft)] text-[var(--amber-ink)] self-start">
              DEMO MODE · Offline preview
            </span>
          )}
        </div>

        <form
          onSubmit={handleExplainWord}
          className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
        >
          <div className="md:col-span-4">
            <label
              htmlFor="word-explorer-term"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1"
            >
              Word or collocation
            </label>
            <input
              id="word-explorer-term"
              type="text"
              value={queryTerm}
              onChange={(e) => setQueryTerm(e.target.value)}
              placeholder="e.g. mitigate, exacerbate, housing affordability"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
            />
          </div>
          <div className="md:col-span-5">
            <label
              htmlFor="word-explorer-context"
              className="block text-xs font-medium text-[var(--text-muted)] mb-1"
            >
              Optional essay topic context
            </label>
            <input
              id="word-explorer-context"
              type="text"
              value={queryContext}
              onChange={(e) => setQueryContext(e.target.value)}
              placeholder="e.g. climate policy, urban transport"
              className="w-full px-3.5 py-2.5 text-sm rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)]"
            />
          </div>
          <div className="md:col-span-3">
            <Button type="submit" fullWidth disabled={aiLoading}>
              {aiLoading ? "Checking..." : "Explain usage"}
            </Button>
          </div>
        </form>

        {aiLoading && <Skeleton lines={4} />}

        {aiError && (
          <div
            role="alert"
            className="p-3.5 rounded-xl border border-[var(--amber)]/50 bg-[var(--amber-soft)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-charcoal)]"
          >
            <span className="inline-flex items-start gap-2">
              {aiOffline && (
                <WifiOff className="w-4 h-4 text-[var(--amber-ink)] shrink-0 mt-0.5" />
              )}
              <span>{aiError}</span>
            </span>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {queryTerm.trim().length >= 2 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    const clean = queryTerm.trim();
                    setAiError(null);
                    setAiOffline(false);
                    setAiMode("demo");
                    setExplainedTerm(clean);
                    setAiPayload(buildDemoWordExplanation(clean));
                  }}
                >
                  Preview Demo Note
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => handleExplainWord()}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {!aiLoading && aiPayload && (
          <div className="p-5 rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs text-[var(--text-muted)]">
                  {aiMode === "ai"
                    ? "AI-generated lexical note for practice"
                    : "Demo guidance (connect Gemini API key for live explanations)"}
                </p>
                <h4 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                  {explainedTerm}
                </h4>
              </div>
              <Button
                variant="secondary"
                size="sm"
                onClick={() =>
                  addNote({
                    title: explainedTerm,
                    content: aiPayload.meaning,
                    entryType: explainedTerm.includes(" ")
                      ? "expression"
                      : "word",
                    definition: aiPayload.meaning,
                    example: aiPayload.exampleSentence,
                    personalNote: aiPayload.commonPitfall,
                    collection: "Word Explorer",
                    tags: [aiMode === "ai" ? "ai-explored" : "explorer"],
                    source: "Word Explorer",
                  })
                }
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save to Notebook
              </Button>
            </div>

            <p className="text-sm text-[var(--text-charcoal)] leading-relaxed">
              {aiPayload.meaning}
            </p>
            <p className="text-xs text-[var(--text-muted)]">
              <strong className="text-[var(--text-charcoal)]">Register:</strong>{" "}
              {aiPayload.registerNote}
            </p>
            <p className="text-xs text-[var(--text-charcoal)]">
              <strong className="text-[var(--primary-forest)]">
                Natural collocations:
              </strong>{" "}
              {aiPayload.naturalCollocations.join("  ·  ")}
            </p>
            <p className="text-sm italic text-[var(--text-charcoal)] border-l-2 border-[var(--gold)] pl-3">
              “{aiPayload.exampleSentence}”
            </p>
            <p className="text-xs text-[var(--amber-ink)] bg-[var(--amber-soft)] px-3 py-2 rounded-lg">
              <strong>Watch out for:</strong> {aiPayload.commonPitfall}
            </p>
          </div>
        )}
      </Card>
    </div>
  );
}
