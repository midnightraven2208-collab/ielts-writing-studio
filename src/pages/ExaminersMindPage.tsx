import React, { useMemo, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import {
  AlertCircle,
  FileText,
  RefreshCw,
  Sparkles,
  Upload,
  WifiOff,
} from "lucide-react";
import { CriteriaLenses } from "../components/examiner/CriteriaLenses";
import { EvaluationHistory } from "../components/examiner/EvaluationHistory";
import { RewriteRoulette } from "../components/examiner/RewriteRoulette";
import { SentenceSurgery } from "../components/examiner/SentenceSurgery";
import { Button, Card, Skeleton, Tabs } from "../components/ui";
import { useStudio } from "../hooks/useStudio";
import {
  EXAMINER_DISCLAIMER,
  EssayEvaluationServiceError,
  buildDemoEvaluationOutput,
  evaluateEssay,
  runEssayPrechecks,
  type EvaluateEssayOutput,
} from "../services/gemini/evaluateEssay";
import { getSavedEssays } from "../services/storage";
import type {
  ExaminerTaskType,
  SavedEssay,
  SavedEvaluationRecord,
} from "../types/studio";

type ExaminerTab = "lenses" | "surgery" | "roulette" | "history";

const SAMPLE_PROMPT =
  "Some people think that local governments should invest more in public libraries even though digital books are widely available online. To what extent do you agree or disagree?";

const SAMPLE_ESSAY = `Nowadays, every coin has two sides when cities decide how to spend public money on libraries. Many residents download e-books on tablets, so some people say maintaining old library buildings wastes money. However, I strongly believe local governments must continue supporting public libraries because they provide essential quiet spaces and digital access for everyone.

Firstly, a lot of students and remote workers do not have quiet study desks or fast internet at home. Public libraries bridge this gap by offering warm rooms, computers, and reliable Wi-Fi completely free of charge. For example, community branches often become the main after-school study hub for children from crowded apartments. Without this support, inequality in education would grow wider.

Secondly, libraries are not just warehouses for paper books anymore. They host early reading workshops for toddlers, digital skill classes for older citizens, and local civic talks. If councils close these buildings to save a small fraction of their budget, towns lose a welcoming space where people of different ages still meet face to face.

In conclusion, digital reading makes convenience better, but it cannot replace a shared community room. Councils should invest in both modern digital lending and physical library branches.`;

function mapArenaTrackToExaminerType(
  track: SavedEssay["track"],
): ExaminerTaskType {
  if (track === "academic_task1") return "task1_academic";
  if (track === "gt_task1") return "task1_gt";
  return "task2";
}

export default function ExaminersMindPage() {
  const location = useLocation();
  const incomingDraft = (location.state as { initialDraft?: string } | null)
    ?.initialDraft;

  const { evaluations, saveEvaluation, removeEvaluation, showToast } =
    useStudio();

  const savedArenaEssays = useMemo(() => getSavedEssays(), []);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [taskType, setTaskType] = useState<ExaminerTaskType>("task2");
  const [promptText, setPromptText] = useState("");
  const [essayText, setEssayText] = useState(() => incomingDraft ?? "");
  const [selectedArenaId, setSelectedArenaId] = useState("");

  const [isEvaluating, setIsEvaluating] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [errorIsOffline, setErrorIsOffline] = useState(false);
  const [activeResult, setActiveResult] = useState<EvaluateEssayOutput | null>(
    null,
  );
  const [activeTab, setActiveTab] = useState<ExaminerTab>("lenses");

  const precheck = useMemo(
    () => runEssayPrechecks(essayText, promptText, taskType),
    [essayText, promptText, taskType],
  );

  const handleSelectArenaEssay = (id: string) => {
    setSelectedArenaId(id);
    const chosen = savedArenaEssays.find((e) => e.id === id);
    if (!chosen) {
      return;
    }
    setTaskType(mapArenaTrackToExaminerType(chosen.track));
    setPromptText(chosen.promptText);
    setEssayText(chosen.text);
    setErrorMsg(null);
  };

  const handleTxtUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (file.size > 200_000) {
      setErrorMsg("Please choose a .txt file smaller than 200 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      setEssayText(content);
      setErrorMsg(null);
      showToast({
        title: "Essay text loaded",
        description: file.name,
        tone: "success",
      });
    };
    reader.onerror = () => {
      setErrorMsg("Could not read that text file. Try pasting your essay directly.");
    };
    reader.readAsText(file);
    event.target.value = "";
  };

  const handleLoadSample = () => {
    setTaskType("task2");
    setPromptText(SAMPLE_PROMPT);
    setEssayText(SAMPLE_ESSAY);
    setSelectedArenaId("");
    setErrorMsg(null);
  };

  const runEvaluation = async (bypassCache = false) => {
    setErrorMsg(null);
    setErrorIsOffline(false);
    if (!precheck.valid) {
      setErrorMsg(
        precheck.blockingReason || "Please review your prompt and essay text.",
      );
      return;
    }

    setIsEvaluating(true);
    try {
      const output = await evaluateEssay({
        taskType,
        promptText,
        essayText,
        bypassCache,
      });
      setActiveResult(output);
      setActiveTab("lenses");

      // Avoid saving exact duplicate consecutive history entries when cached
      const alreadyLatest =
        evaluations[0]?.inputHash === output.inputHash &&
        evaluations[0]?.mode === output.mode;
      if (!alreadyLatest) {
        saveEvaluation({
          inputHash: output.inputHash,
          taskType,
          promptText: promptText.trim(),
          essayText: essayText.trim(),
          wordCount: output.wordCount,
          mode: output.mode,
          disclaimer: output.disclaimer,
          hiddenQuoteCount: output.hiddenQuoteCount,
          evaluation: output.evaluation,
        });
      }
    } catch (err) {
      if (err instanceof EssayEvaluationServiceError) {
        setErrorMsg(err.message);
        setErrorIsOffline(err.code === "OFFLINE");
      } else {
        setErrorMsg(
          "Could not evaluate this essay right now. Please press Retry.",
        );
      }
    } finally {
      setIsEvaluating(false);
    }
  };

  const handlePreviewDemoMode = () => {
    if (!precheck.valid) {
      setErrorMsg(
        precheck.blockingReason || "Please review your prompt and essay text.",
      );
      return;
    }
    setErrorMsg(null);
    setErrorIsOffline(false);
    const demoOut = buildDemoEvaluationOutput({
      taskType,
      promptText,
      essayText,
    });
    setActiveResult(demoOut);
    setActiveTab("lenses");
  };

  const handleLoadSavedRecord = (rec: SavedEvaluationRecord) => {
    setTaskType(rec.taskType);
    setPromptText(rec.promptText);
    setEssayText(rec.essayText);
    setActiveResult({
      mode: rec.mode,
      cached: true,
      inputHash: rec.inputHash,
      wordCount: rec.wordCount,
      disclaimer: rec.disclaimer,
      hiddenQuoteCount: rec.hiddenQuoteCount,
      evaluation: rec.evaluation,
    });
    setActiveTab("lenses");
  };

  const tabOptions: Array<{ id: ExaminerTab; label: string }> = activeResult
    ? [
        { id: "lenses", label: "Diagnostic Lenses" },
        { id: "surgery", label: "Sentence Surgery & Museum" },
        { id: "roulette", label: "Rewrite Roulette" },
        { id: "history", label: `History & Compare (${evaluations.length})` },
      ]
    : [
        { id: "history", label: `Evaluation History (${evaluations.length})` },
      ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <header className="space-y-3 pb-6 border-b border-[var(--border-hairline)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
              Examiner&apos;s Mind · {EXAMINER_DISCLAIMER}
            </p>
            <h1 className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] tracking-tight">
              Calm, evidence-anchored essay diagnostics
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
              Your writing is not bad—it is a skill that can be developed.
              Submit a draft alongside its original question for structured
              criterion feedback, verified verbatim quotes, and guided sentence
              practice.
            </p>
          </div>
          <Button variant="secondary" size="sm" onClick={handleLoadSample}>
            <FileText className="w-3.5 h-3.5" />
            Load practice sample
          </Button>
        </div>
      </header>

      {/* Input Panel */}
      <Card padding="lg" className="space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          {/* Task Type Selector */}
          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-[var(--text-muted)]">
              Task type
            </span>
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "task2", label: "Task 2 Essay (Task Response · 250w)" },
                  {
                    id: "task1_academic",
                    label: "Academic Task 1 (Task Achievement · 150w)",
                  },
                  {
                    id: "task1_gt",
                    label: "General Training Letter (Task Achievement · 150w)",
                  },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setTaskType(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                    taskType === opt.id
                      ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)]"
                      : "bg-[var(--surface-cream)] text-[var(--text-muted)] hover:text-[var(--text-charcoal)]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Import Arena Essay or Upload .txt */}
          <div className="flex flex-wrap items-end gap-2.5">
            {savedArenaEssays.length > 0 && (
              <div>
                <label
                  htmlFor="examiner-arena-pick"
                  className="block text-xs font-medium text-[var(--text-muted)] mb-1"
                >
                  Pick a saved Arena essay
                </label>
                <select
                  id="examiner-arena-pick"
                  value={selectedArenaId}
                  onChange={(e) => handleSelectArenaEssay(e.target.value)}
                  className="px-3 py-2 text-xs rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] max-w-[230px]"
                >
                  <option value="">Choose saved Arena essay...</option>
                  {savedArenaEssays.map((ev) => (
                    <option key={ev.id} value={ev.id}>
                      {ev.promptTitle} ({ev.wordCount}w)
                    </option>
                  ))}
                </select>
              </div>
            )}

            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept=".txt,text/plain"
                onChange={handleTxtUpload}
                className="sr-only"
                aria-label="Upload essay text file"
              />
              <Button
                variant="secondary"
                size="sm"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload className="w-3.5 h-3.5" />
                Upload .txt
              </Button>
            </div>
          </div>
        </div>

        {/* Original Prompt (Required) */}
        <div>
          <label
            htmlFor="examiner-prompt-input"
            className="block text-xs font-medium text-[var(--text-muted)] mb-1.5"
          >
            Original task prompt (required)
          </label>
          <textarea
            id="examiner-prompt-input"
            rows={2}
            required
            value={promptText}
            onChange={(e) => setPromptText(e.target.value)}
            placeholder="Paste the exact task question or chart/letter description so evaluation checks relevance accurately..."
            className="w-full px-4 py-2.5 text-sm rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)]"
          />
        </div>

        {/* Essay Textarea */}
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="examiner-essay-input"
              className="block text-xs font-medium text-[var(--text-muted)]"
            >
              Your essay draft
            </label>
            <span className="text-xs font-mono-num text-[var(--text-muted)]">
              {precheck.wordCount} words · minimum {precheck.minimumWords}
            </span>
          </div>
          <textarea
            id="examiner-essay-input"
            rows={10}
            value={essayText}
            onChange={(e) => setEssayText(e.target.value)}
            placeholder="Paste your essay here, choose one from The Arena, or upload a .txt file..."
            className="w-full px-4 py-3.5 text-[16px] leading-[1.7] rounded-xl border border-[var(--border-strong)] bg-[var(--bg-ivory)] text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] resize-y"
          />
        </div>

        {/* Live Pre-check Warning */}
        {precheck.valid && precheck.warnings.length > 0 && (
          <div className="p-3 rounded-xl bg-[var(--amber-soft)] border border-[var(--amber)]/40 text-xs text-[var(--text-charcoal)]">
            {precheck.warnings[0]}
          </div>
        )}

        {/* Error / Offline & Retry Banner */}
        {errorMsg && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-[var(--amber-soft)] border border-[var(--amber)]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--text-charcoal)]"
          >
            <div className="flex items-start gap-2">
              {errorIsOffline ? (
                <WifiOff className="w-4 h-4 text-[var(--amber-ink)] shrink-0 mt-0.5" />
              ) : (
                <AlertCircle className="w-4 h-4 text-[var(--amber-ink)] shrink-0 mt-0.5" />
              )}
              <div className="space-y-0.5">
                {errorIsOffline && (
                  <p className="font-mono-num text-[11px] font-semibold uppercase text-[var(--amber-ink)]">
                    OFFLINE
                  </p>
                )}
                <p>{errorMsg}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {precheck.valid && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handlePreviewDemoMode}
                  disabled={isEvaluating}
                >
                  Preview DEMO MODE
                </Button>
              )}
              <Button
                variant="secondary"
                size="sm"
                onClick={() => runEvaluation(true)}
                disabled={isEvaluating}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </Button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <p className="text-xs text-[var(--text-muted)]">
            Evaluations treat your essay strictly as text data and verify every
            evidence quote verbatim before showing it.
          </p>
          <div className="flex items-center gap-2">
            {activeResult && (
              <Button
                variant="ghost"
                size="sm"
                onClick={() => runEvaluation(true)}
                disabled={isEvaluating}
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Re-evaluate fresh
              </Button>
            )}
            <Button
              onClick={() => runEvaluation(false)}
              disabled={isEvaluating}
            >
              <Sparkles className="w-4 h-4" />
              {isEvaluating ? "Evaluating draft..." : "Evaluate essay"}
            </Button>
          </div>
        </div>
      </Card>

      {/* Loading Skeleton */}
      {isEvaluating && (
        <Card padding="lg" className="space-y-4">
          <p className="text-xs font-medium text-[var(--primary-forest)]">
            Reviewing all four IELTS criteria and verifying verbatim evidence
            quotes...
          </p>
          <Skeleton lines={6} />
        </Card>
      )}

      {/* Result Tabs / History */}
      {!isEvaluating && (activeResult || evaluations.length > 0) && (
        <div className="space-y-6">
          <div className="overflow-x-auto pb-1">
            <Tabs
              options={tabOptions}
              value={activeResult ? activeTab : "history"}
              onChange={(val) => setActiveTab(val)}
              ariaLabel="Examiner's Mind views"
            />
          </div>

          {activeResult && activeTab === "lenses" && (
            <CriteriaLenses
              evaluation={activeResult.evaluation}
              mode={activeResult.mode}
              disclaimer={activeResult.disclaimer}
              cached={activeResult.cached}
              hiddenQuoteCount={activeResult.hiddenQuoteCount}
              onJumpToRoulette={() => setActiveTab("roulette")}
            />
          )}

          {activeResult && activeTab === "surgery" && (
            <SentenceSurgery
              essayText={essayText}
              taskType={taskType}
              flaggedSentences={activeResult.evaluation.flaggedSentences}
            />
          )}

          {activeResult && activeTab === "roulette" && (
            <RewriteRoulette
              essayText={essayText}
              taskType={taskType}
              evaluation={activeResult.evaluation}
            />
          )}

          {(activeTab === "history" || !activeResult) && (
            <EvaluationHistory
              evaluations={evaluations}
              onLoadRecord={handleLoadSavedRecord}
              onDeleteRecord={removeEvaluation}
            />
          )}
        </div>
      )}
    </div>
  );
}
