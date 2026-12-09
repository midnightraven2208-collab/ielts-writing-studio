import { useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowRight,
  Check,
  HelpCircle,
  Lightbulb,
  RefreshCw,
  Sparkles,
  WifiOff,
} from "lucide-react";
import type {
  ArenaPrompt,
  BrainstormWebResult,
  PlanningNode,
} from "../../types/studio";
import { Button, Modal, Skeleton } from "../ui";

export interface PanicBrainstormModalProps {
  open: boolean;
  onClose: () => void;
  prompt: ArenaPrompt;
  onSaveNodes: (nodes: PlanningNode[]) => void;
}

interface QuestionConfig {
  key: "economic" | "tenYear" | "example";
  question: string;
  hint: string;
  exampleIdea: string;
}

const GUIDED_QUESTIONS: QuestionConfig[] = [
  {
    key: "economic",
    question: "Who benefits or loses money from this situation?",
    hint: "Consider households, daily commuters, local businesses, public budgets, or employers.",
    exampleIdea: "Households save transport costs; taxpayers fund upfront infrastructure.",
  },
  {
    key: "tenYear",
    question: "What could happen in the next ten years?",
    hint: "Think about long-term habits, city growth, health outcomes, or skill shifts over a decade.",
    exampleIdea: "Gradual shift in daily habits once reliable alternatives feel normal.",
  },
  {
    key: "example",
    question: "What is one realistic example?",
    hint: "Pick an everyday city, school, workplace, or family scenario anyone can picture.",
    exampleIdea: "A mid-sized city introducing electric buses and safer cycling lanes.",
  },
];

function buildCuratedDemoWeb(prompt: ArenaPrompt): BrainstormWebResult {
  const topKeywords = prompt.keywords.slice(0, 5);
  return {
    arguments: [
      `Core driver behind ${prompt.title.toLowerCase()}`,
      "Short-term cost vs. long-term public benefit",
      "Who gains practical day-to-day stability?",
    ],
    counterArguments: [
      "Implementation cost or transition friction?",
      "Could one group still be left behind?",
    ],
    examples: [
      prompt.hints[1] ?? "Everyday municipal or workplace case study",
      "Comparison between urban centres and smaller towns",
    ],
    vocabulary:
      topKeywords.length > 0
        ? topKeywords
        : ["infrastructure", "long-term impact", "practical balance", "sustainable", "residents"],
  };
}

export function PanicBrainstormModal({
  open,
  onClose,
  prompt,
  onSaveNodes,
}: PanicBrainstormModalProps) {
  const [answers, setAnswers] = useState({
    economic: "",
    tenYear: "",
    example: "",
  });
  // Help ladder: 0 = question only, 1 = hint visible, 2 = example idea visible
  const [ladderStep, setLadderStep] = useState<Record<string, number>>({
    economic: 0,
    tenYear: 0,
    example: 0,
  });
  const [secondsLeft, setSecondsLeft] = useState(30);
  const [status, setStatus] = useState<
    "questions" | "loading" | "web" | "error" | "offline" | "unavailable"
  >("questions");
  const [errorMessage, setErrorMessage] = useState("");
  const [web, setWeb] = useState<BrainstormWebResult | null>(null);
  const [isDemoMode, setIsDemoMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  // Reset state gently when opened for a prompt
  useEffect(() => {
    if (!open) {
      return;
    }
    setSecondsLeft(30);
  }, [open]);

  // Soft 30-second guided timer while on the questions view
  useEffect(() => {
    if (!open || status !== "questions" || secondsLeft <= 0) {
      return;
    }
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, status, secondsLeft]);

  const advanceLadder = (key: QuestionConfig["key"]) => {
    setLadderStep((prev) => ({
      ...prev,
      [key]: Math.min(2, (prev[key] ?? 0) + 1),
    }));
  };

  const openDemoBrainstorm = () => {
    setWeb(buildCuratedDemoWeb(prompt));
    setIsDemoMode(true);
    setErrorMessage("");
    setSelectedIds(new Set());
    setStatus("unavailable");
  };

  const generateWeb = async () => {
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      setStatus("offline");
      setErrorMessage(
        "You appear to be offline. Reconnect and retry, or use curated prompt starter nodes right away.",
      );
      return;
    }

    setStatus("loading");
    setErrorMessage("");
    setIsDemoMode(false);
    setSelectedIds(new Set());

    try {
      const response = await fetch("/api/brainstorm", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          promptTitle: prompt.title,
          promptText: prompt.promptText,
          track: prompt.track,
          answers,
        }),
      });

      const data = (await response.json()) as
        | { mode: "ai"; web: BrainstormWebResult }
        | { error?: string; code?: string };

      if (!response.ok) {
        const err = data as { error?: string; code?: string };
        if (response.status === 503 || err.code === "AI_UNAVAILABLE") {
          setStatus("unavailable");
          setErrorMessage(
            err.error ?? "Gemini AI is unavailable in this environment.",
          );
          setWeb(buildCuratedDemoWeb(prompt));
          setIsDemoMode(true);
          return;
        }
        setStatus("error");
        setErrorMessage(
          err.error ?? "Could not build the brainstorming web right now.",
        );
        return;
      }

      const payload = data as { mode: "ai"; web: BrainstormWebResult };
      setWeb(payload.web);
      setIsDemoMode(false);
      setStatus("web");
    } catch {
      setStatus("error");
      setErrorMessage(
        "Network error while reaching the studio AI helper. Please retry.",
      );
    }
  };

  const allNodes: PlanningNode[] = web
    ? [
        ...web.arguments.map((text, idx) => ({
          id: `arg-${idx}`,
          category: "argument" as const,
          text,
        })),
        ...web.counterArguments.map((text, idx) => ({
          id: `ctr-${idx}`,
          category: "counter_argument" as const,
          text,
        })),
        ...web.examples.map((text, idx) => ({
          id: `ex-${idx}`,
          category: "example" as const,
          text,
        })),
        ...web.vocabulary.map((text, idx) => ({
          id: `voc-${idx}`,
          category: "vocabulary" as const,
          text,
        })),
      ]
    : [];

  const toggleNode = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSaveSelected = () => {
    const picked = allNodes.filter((n) => selectedIds.has(n.id));
    onSaveNodes(picked);
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Stuck? Find an idea."
      description="Timer paused. Take 30 calm seconds to spark angles in your own words."
      maxWidthClass="max-w-2xl"
    >
      <div className="space-y-5 max-h-[72vh] overflow-y-auto pr-1">
        {status === "questions" && (
          <>
            <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-lg bg-[var(--surface-cream)] border border-[var(--border-hairline)]">
              <span className="text-xs text-[var(--text-muted)]">
                Quick 30-second spark (jot short keywords—full sentences not
                needed)
              </span>
              <span className="font-mono-num text-xs font-medium text-[var(--primary-forest)] shrink-0">
                {secondsLeft > 0 ? `00:${String(secondsLeft).padStart(2, "0")}` : "Ready"}
              </span>
            </div>

            <div className="space-y-4">
              {GUIDED_QUESTIONS.map((q, idx) => {
                const step = ladderStep[q.key] ?? 0;
                return (
                  <div
                    key={q.key}
                    className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <label
                        htmlFor={`panic-q-${q.key}`}
                        className="text-sm font-medium text-[var(--text-charcoal)]"
                      >
                        <span className="font-mono-num text-xs text-[var(--primary-forest)] mr-2">
                          0{idx + 1}
                        </span>
                        {q.question}
                      </label>
                      {step < 2 && (
                        <button
                          type="button"
                          onClick={() => advanceLadder(q.key)}
                          className="inline-flex items-center gap-1 text-xs text-[var(--primary-forest)] hover:underline shrink-0 cursor-pointer"
                        >
                          <HelpCircle className="w-3.5 h-3.5" />
                          {step === 0 ? "Hint" : "Example idea"}
                        </button>
                      )}
                    </div>

                    {step >= 1 && (
                      <p className="text-xs text-[var(--text-muted)] bg-[var(--surface-cream)] px-3 py-2 rounded-md">
                        <strong className="font-medium text-[var(--text-charcoal)]">
                          Hint:{" "}
                        </strong>
                        {q.hint}
                      </p>
                    )}

                    {step >= 2 && (
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--gold-ink)] bg-[var(--gold-soft)] px-3 py-2 rounded-md">
                        <span>
                          <strong>Example idea: </strong>
                          {q.exampleIdea}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setAnswers((prev) => ({
                              ...prev,
                              [q.key]: q.exampleIdea,
                            }))
                          }
                          className="underline shrink-0 cursor-pointer"
                        >
                          Use
                        </button>
                      </div>
                    )}

                    <input
                      id={`panic-q-${q.key}`}
                      type="text"
                      value={answers[q.key]}
                      onChange={(e) =>
                        setAnswers((prev) => ({
                          ...prev,
                          [q.key]: e.target.value,
                        }))
                      }
                      placeholder="Short phrase or two..."
                      className="w-full px-3.5 py-2 rounded-lg border border-[var(--border-hairline)] bg-[var(--surface-elevated)] text-sm text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
                    />
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <Button variant="ghost" onClick={onClose}>
                Back to writing
              </Button>
              <Button onClick={() => void generateWeb()}>
                <Sparkles className="w-4 h-4" />
                Build brainstorming web
              </Button>
            </div>
          </>
        )}

        {status === "loading" && (
          <div className="py-6 space-y-4">
            <p className="text-sm font-medium text-[var(--primary-forest)]">
              Organising short angles, contrasts, examples, and vocabulary...
            </p>
            <Skeleton lines={5} />
          </div>
        )}

        {(status === "error" || status === "offline") && (
          <div
            role="alert"
            className="p-5 rounded-xl border border-[var(--amber)]/60 bg-[var(--amber-soft)] space-y-4"
          >
            <div className="flex items-start gap-3">
              {status === "offline" ? (
                <WifiOff className="w-4 h-4 mt-0.5 text-[var(--amber-ink)] shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 mt-0.5 text-[var(--amber-ink)] shrink-0" />
              )}
              <div>
                <p className="text-sm font-medium text-[var(--text-charcoal)]">
                  {status === "offline"
                    ? "Offline — live brainstorming unavailable"
                    : "Could not reach the brainstorming helper"}
                </p>
                <p className="mt-1 text-xs text-[var(--text-muted)]">
                  {errorMessage}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatus("questions")}
              >
                Edit answers
              </Button>
              <Button
                variant="secondary"
                size="sm"
                onClick={openDemoBrainstorm}
              >
                Use Demo Brainstorm
              </Button>
              <Button size="sm" onClick={() => void generateWeb()}>
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        {(status === "web" || status === "unavailable") && web && (
          <div className="space-y-5">
            {isDemoMode && (
              <div className="p-3.5 rounded-lg border border-[var(--amber)]/60 bg-[var(--amber-soft)] flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 text-xs">
                  <span className="px-2 py-0.5 rounded-md border border-[var(--amber)] bg-[var(--surface-elevated)] font-mono-num font-medium text-[var(--amber-ink)]">
                    DEMO MODE
                  </span>
                  <span className="text-[var(--text-charcoal)]">
                    Live AI is unavailable—showing curated prompt starter nodes.
                  </span>
                </div>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => void generateWeb()}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Retry AI
                </Button>
              </div>
            )}

            <div className="text-center p-3.5 rounded-xl border border-[var(--primary-forest)]/40 bg-[var(--surface-cream)]">
              <p className="text-[11px] uppercase tracking-wider text-[var(--primary-forest)] font-medium">
                Central Prompt
              </p>
              <p className="mt-1 font-serif-display text-lg text-[var(--text-charcoal)]">
                {prompt.title}
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Select any short phrases below to add them to your Planning Pad.
              </p>
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <WebCluster
                title="Arguments"
                accentClass="border-[var(--primary-forest)]/30"
                nodes={allNodes.filter((n) => n.category === "argument")}
                selectedIds={selectedIds}
                onToggle={toggleNode}
              />
              <WebCluster
                title="Counter-arguments & Nuance"
                accentClass="border-[var(--dusty-blue)]/40"
                nodes={allNodes.filter((n) => n.category === "counter_argument")}
                selectedIds={selectedIds}
                onToggle={toggleNode}
              />
              <WebCluster
                title="Realistic Examples"
                accentClass="border-[var(--sage)]/45"
                nodes={allNodes.filter((n) => n.category === "example")}
                selectedIds={selectedIds}
                onToggle={toggleNode}
              />
              <WebCluster
                title="Useful Vocabulary"
                accentClass="border-[var(--gold)]/45"
                nodes={allNodes.filter((n) => n.category === "vocabulary")}
                selectedIds={selectedIds}
                onToggle={toggleNode}
              />
            </div>

            <div className="pt-3 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setStatus("questions")}
              >
                <Lightbulb className="w-3.5 h-3.5" />
                Refine answers
              </Button>
              <div className="flex items-center gap-2.5">
                <Button variant="secondary" onClick={onClose}>
                  Close
                </Button>
                <Button
                  disabled={selectedIds.size === 0}
                  onClick={handleSaveSelected}
                >
                  Save {selectedIds.size > 0 ? `${selectedIds.size} ` : ""}to
                  Planning Pad
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

function WebCluster({
  title,
  accentClass,
  nodes,
  selectedIds,
  onToggle,
}: {
  title: string;
  accentClass: string;
  nodes: PlanningNode[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}) {
  return (
    <div
      className={`p-3.5 rounded-xl border ${accentClass} bg-[var(--bg-ivory)] space-y-2.5`}
    >
      <p className="text-xs font-medium text-[var(--text-muted)]">{title}</p>
      <div className="flex flex-col gap-2">
        {nodes.map((node) => {
          const selected = selectedIds.has(node.id);
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => onToggle(node.id)}
              aria-pressed={selected}
              className={`w-full flex items-start justify-between gap-2 px-3 py-2 rounded-lg border text-left text-xs leading-snug transition-colors cursor-pointer ${
                selected
                  ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                  : "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]"
              }`}
            >
              <span>{node.text}</span>
              {selected && <Check className="w-3.5 h-3.5 shrink-0 mt-0.5" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
