import type {
  EssayEvaluation,
  ExaminerCriterionKey,
  ExaminerTaskType,
  FlaggedSentence,
  RewriteFeedbackResult,
} from "../../types/studio";
import {
  EXAMINER_DISCLAIMER,
  countEssayWords,
  getMinimumWordCount,
  getTaskCriterionTitle,
  hashEvaluationInput,
  runEssayPrechecks,
} from "./evaluationPrompt";
import {
  EssayEvaluationSchema,
  RewriteFeedbackSchema,
  assertNoFabricatedQuotes,
  sanitizeEvaluationQuotes,
  validateAndVerifyEvaluation,
} from "./evaluationSchema";

export {
  EXAMINER_DISCLAIMER,
  runEssayPrechecks,
  hashEvaluationInput,
  assertNoFabricatedQuotes,
  sanitizeEvaluationQuotes,
  validateAndVerifyEvaluation,
};

export interface EvaluateEssayOutput {
  mode: "ai" | "demo";
  cached: boolean;
  inputHash: string;
  wordCount: number;
  disclaimer: string;
  hiddenQuoteCount: number;
  evaluation: EssayEvaluation;
}

export class EssayEvaluationServiceError extends Error {
  public readonly code:
    | "INVALID_INPUT"
    | "OFFLINE"
    | "TIMEOUT"
    | "RATE_LIMIT"
    | "SAFETY_BLOCK"
    | "INVALID_RESPONSE"
    | "UPSTREAM_ERROR";

  constructor(
    message: string,
    code: EssayEvaluationServiceError["code"],
  ) {
    super(message);
    this.name = "EssayEvaluationServiceError";
    this.code = code;
  }
}

const CACHE_KEY = "ielts_studio_eval_cache_v1";
const memoryCache = new Map<string, EvaluateEssayOutput>();

function readCachedEvaluation(hash: string): EvaluateEssayOutput | null {
  const inMemory = memoryCache.get(hash);
  if (inMemory) {
    return { ...inMemory, cached: true };
  }
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    if (!raw) {
      return null;
    }
    const parsed = JSON.parse(raw) as Record<string, EvaluateEssayOutput>;
    const hit = parsed[hash];
    if (!hit) {
      return null;
    }
    // Re-validate cached payload before returning
    const verified = validateAndVerifyEvaluation(
      hit.evaluation,
      "",
      { strictQuotes: false },
    );
    if (!verified) {
      return null;
    }
    return { ...hit, cached: true };
  } catch {
    return null;
  }
}

function writeCachedEvaluation(
  hash: string,
  output: EvaluateEssayOutput,
): void {
  // Never cache demo fallback as permanent so user can retry AI once key is active
  if (output.mode === "demo") {
    return;
  }
  memoryCache.set(hash, output);
  if (typeof window === "undefined") {
    return;
  }
  try {
    const raw = window.localStorage.getItem(CACHE_KEY);
    const existing: Record<string, EvaluateEssayOutput> = raw
      ? (JSON.parse(raw) as Record<string, EvaluateEssayOutput>)
      : {};
    const keys = Object.keys(existing);
    if (keys.length >= 25 && keys[0]) {
      delete existing[keys[0]];
    }
    existing[hash] = output;
    window.localStorage.setItem(CACHE_KEY, JSON.stringify(existing));
  } catch {
    // Ignore storage quota issues cleanly
  }
}

function splitSentencesFromEssay(essay: string): string[] {
  return essay
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

export function buildDemoEssayEvaluation(params: {
  taskType: ExaminerTaskType;
  promptText: string;
  essayText: string;
  wordCount: number;
}): EssayEvaluation {
  const sentences = splitSentencesFromEssay(params.essayText);
  const paragraphs = params.essayText
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);

  const pickSentence = (index: number): string =>
    sentences[index] ??
    sentences[0] ??
    params.essayText.trim().slice(0, 90);

  const weakestIdx = paragraphs.length >= 2 ? 1 : 0;
  const weakestParaText = paragraphs[weakestIdx] ?? params.essayText.trim();
  const weakestExcerpt =
    splitSentencesFromEssay(weakestParaText)[0] ??
    weakestParaText.slice(0, 120);

  const minWords = getMinimumWordCount(params.taskType);
  const underLength = params.wordCount < minWords;
  const taskTitle = getTaskCriterionTitle(params.taskType);

  const s0 = pickSentence(0);
  const s1 = pickSentence(1);
  const s2 = pickSentence(2);
  const s3 = pickSentence(Math.max(0, sentences.length - 1));

  const flagged: FlaggedSentence[] = [s0, s1, s2]
    .filter((s, idx, arr) => s.length >= 12 && arr.indexOf(s) === idx)
    .map((sentence, idx) => ({
      original: sentence,
      criterion:
        idx === 0 ? "task" : idx === 1 ? "lexical" : "grammar",
      issue:
        idx === 0
          ? "Demo diagnostic: tightening the opening claim makes your stance immediately clear."
          : idx === 1
            ? "Demo diagnostic: swapping general modifiers for a topic collocation adds precision."
            : "Demo diagnostic: linking cause and outcome inside one subordinate clause improves flow.",
      suggestedRevision: sentence
        .replace(/\bvery\s+/gi, "")
        .replace(/\ba lot of\b/gi, "considerable")
        .replace(/\bnowadays\b/gi, "increasingly")
        .trim(),
      whyItWorks:
        "Keeps your exact meaning intact while sharpening concision and academic tone.",
    }));

  const rawDemo: EssayEvaluation = {
    taskType: params.taskType,
    overallEstimate: underLength ? 5.5 : 6.5,
    overallConfidenceLow: underLength ? 5.0 : 6.0,
    overallConfidenceHigh: underLength ? 6.0 : 7.0,
    overallSummary:
      "DEMO MODE preview: Live Gemini assessment is currently unavailable in this environment, so this sample diagnostic uses conservative placeholders anchored to quotes from your draft.",
    wordCountAssessment: underLength
      ? `Your draft has ${params.wordCount} words, below the ${minWords}-word minimum. Expanding body examples is the fastest path to fuller support.`
      : `Your draft reaches ${params.wordCount} words, meeting the ${minWords}-word minimum comfortably.`,
    offTopicFlag: false,
    topPriorities: [
      `Sharpen ${taskTitle} by naming concrete mechanisms rather than general claims.`,
      "Vary linking phrasing between body sentences instead of relying solely on sequential markers.",
      "Replace broad modifiers with topic-specific verb-noun collocations.",
    ],
    weakestParagraph: {
      paragraphNumber: weakestIdx + 1,
      excerpt: weakestExcerpt,
      reason:
        "Demo spotlight: this paragraph can gain immediate clarity by pairing its main claim with one concrete real-world illustration.",
    },
    criteria: [
      {
        key: "task",
        title: taskTitle,
        estimatedBand: underLength ? 5.5 : 6.5,
        confidenceLow: underLength ? 5.0 : 6.0,
        confidenceHigh: underLength ? 6.0 : 7.0,
        explanation:
          "Addresses the central prompt question clearly, with room to deepen supporting explanation.",
        strengths: [
          "Engages directly with the core issue raised in your prompt.",
          "Maintains a discernible central thread across paragraphs.",
        ],
        weaknesses: [
          underLength
            ? `Falls below the ${minWords}-word guideline, leaving key ideas under-extended.`
            : "One or two claims stop just short of explaining the underlying cause.",
        ],
        evidenceQuotes: [s0],
        improvementActions: [
          "Add one specific real-world mechanism after each topic sentence.",
          "Check that your conclusion explicitly resolves every part of the prompt.",
        ],
      },
      {
        key: "coherence",
        title: "Coherence & Cohesion",
        estimatedBand: 6.5,
        confidenceLow: 6.0,
        confidenceHigh: 7.0,
        explanation:
          "Paragraph boundaries guide the reader sensibly; inter-sentence transitions can feel smoother.",
        strengths: [
          "Logical progression from framing to supporting development.",
        ],
        weaknesses: [
          "Referencing with pronouns and summary nouns ('this shift') can replace repetitive linkers.",
        ],
        evidenceQuotes: [s1],
        improvementActions: [
          "Use 'this shift' or 'such measures' to tie consecutive sentences together.",
        ],
      },
      {
        key: "lexical",
        title: "Lexical Resource",
        estimatedBand: 6.5,
        confidenceLow: 6.0,
        confidenceHigh: 7.0,
        explanation:
          "Meaning stays accessible throughout with scope for tighter verb-noun collocations.",
        strengths: ["Natural, unforced readability without thesaurus clutter."],
        weaknesses: [
          "General phrasing appears where a sharper topic collocation would elevate precision.",
        ],
        evidenceQuotes: [s2],
        improvementActions: [
          "Practice upgrading broad adjectives like 'big', 'good', or 'bad' into specific collocations.",
        ],
      },
      {
        key: "grammar",
        title: "Grammatical Range & Accuracy",
        estimatedBand: 6.5,
        confidenceLow: 6.0,
        confidenceHigh: 7.0,
        explanation:
          "Sentence control is steady overall; introducing varied clause openings will widen range.",
        strengths: ["Core subject-verb structure remains largely clear."],
        weaknesses: [
          "Relies heavily on similar subject-first sentence openings.",
        ],
        evidenceQuotes: [s3],
        improvementActions: [
          "Combine two short adjacent claims using 'although' or 'whereas' once per paragraph.",
        ],
      },
    ],
    flaggedSentences: flagged,
  };

  return EssayEvaluationSchema.parse(rawDemo);
}

export function buildDemoEvaluationOutput(params: {
  taskType: ExaminerTaskType;
  promptText: string;
  essayText: string;
}): EvaluateEssayOutput {
  const wordCount = countEssayWords(params.essayText);
  const inputHash = hashEvaluationInput(
    params.taskType,
    params.promptText,
    params.essayText,
  );
  const demoEval = buildDemoEssayEvaluation({
    taskType: params.taskType,
    promptText: params.promptText,
    essayText: params.essayText,
    wordCount,
  });
  const verifiedDemo = sanitizeEvaluationQuotes(demoEval, params.essayText);
  return {
    mode: "demo",
    cached: false,
    inputHash,
    wordCount,
    disclaimer: EXAMINER_DISCLAIMER,
    hiddenQuoteCount: verifiedDemo.hiddenQuoteCount,
    evaluation: verifiedDemo.evaluation,
  };
}

async function sleep(ms: number): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

export async function evaluateEssay(params: {
  taskType: ExaminerTaskType;
  promptText: string;
  essayText: string;
  bypassCache?: boolean;
}): Promise<EvaluateEssayOutput> {
  const precheck = runEssayPrechecks(
    params.essayText,
    params.promptText,
    params.taskType,
  );
  if (!precheck.valid) {
    throw new EssayEvaluationServiceError(
      precheck.blockingReason || "Please check your prompt and essay input.",
      "INVALID_INPUT",
    );
  }

  const inputHash = hashEvaluationInput(
    params.taskType,
    params.promptText,
    params.essayText,
  );

  if (!params.bypassCache) {
    const cached = readCachedEvaluation(inputHash);
    if (cached) {
      return cached;
    }
  }

  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new EssayEvaluationServiceError(
      "You appear to be offline. Reconnect to the internet and press Retry.",
      "OFFLINE",
    );
  }

  const maxAttempts = 3;
  let lastError: EssayEvaluationServiceError | null = null;

  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeoutId = globalThis.setTimeout(() => controller.abort(), 38000);

    try {
      const response = await fetch("/api/evaluate-essay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          taskType: params.taskType,
          promptText: params.promptText.trim(),
          essayText: params.essayText.trim(),
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        mode?: "ai";
        disclaimer?: string;
        hiddenQuoteCount?: number;
        evaluation?: unknown;
        error?: string;
        code?: string;
      };

      if (!response.ok) {
        if (response.status === 503 || payload.code === "AI_UNAVAILABLE") {
          const demoEval = buildDemoEssayEvaluation({
            taskType: params.taskType,
            promptText: params.promptText,
            essayText: params.essayText,
            wordCount: precheck.wordCount,
          });
          const verifiedDemo = sanitizeEvaluationQuotes(
            demoEval,
            params.essayText,
          );
          return {
            mode: "demo",
            cached: false,
            inputHash,
            wordCount: precheck.wordCount,
            disclaimer: EXAMINER_DISCLAIMER,
            hiddenQuoteCount: verifiedDemo.hiddenQuoteCount,
            evaluation: verifiedDemo.evaluation,
          };
        }

        if (response.status === 422 || payload.code === "SAFETY_BLOCK") {
          throw new EssayEvaluationServiceError(
            payload.error ||
              "This submission triggered content safety filters. Adjust wording and retry.",
            "SAFETY_BLOCK",
          );
        }

        if (response.status === 400 || payload.code === "INVALID_INPUT") {
          throw new EssayEvaluationServiceError(
            payload.error || "Please review your prompt and essay text.",
            "INVALID_INPUT",
          );
        }

        if (response.status === 429) {
          lastError = new EssayEvaluationServiceError(
            payload.error ||
              "The AI evaluation service is momentarily busy. Retrying shortly...",
            "RATE_LIMIT",
          );
          if (attempt < maxAttempts - 1) {
            await sleep(900 * Math.pow(2, attempt));
            continue;
          }
          throw lastError;
        }

        lastError = new EssayEvaluationServiceError(
          payload.error || "Unable to complete evaluation right now.",
          payload.code === "INVALID_RESPONSE_FORMAT"
            ? "INVALID_RESPONSE"
            : "UPSTREAM_ERROR",
        );
        if (attempt < maxAttempts - 1) {
          await sleep(700 * Math.pow(2, attempt));
          continue;
        }
        throw lastError;
      }

      // Client-side Zod + Verbatim Quote Verification defense-in-depth
      const verified = validateAndVerifyEvaluation(
        payload.evaluation,
        params.essayText,
        { strictQuotes: false },
      );

      const result: EvaluateEssayOutput = {
        mode: "ai",
        cached: false,
        inputHash,
        wordCount: countEssayWords(params.essayText),
        disclaimer: payload.disclaimer || EXAMINER_DISCLAIMER,
        hiddenQuoteCount:
          (payload.hiddenQuoteCount ?? 0) + verified.hiddenQuoteCount,
        evaluation: verified.evaluation,
      };
      writeCachedEvaluation(inputHash, result);
      return result;
    } catch (error) {
      if (error instanceof EssayEvaluationServiceError) {
        if (
          error.code === "INVALID_INPUT" ||
          error.code === "SAFETY_BLOCK"
        ) {
          throw error;
        }
        lastError = error;
      } else if (error instanceof Error && error.name === "AbortError") {
        lastError = new EssayEvaluationServiceError(
          "The evaluation request timed out. Please press Retry.",
          "TIMEOUT",
        );
        if (attempt < maxAttempts - 1) {
          await sleep(800);
          continue;
        }
      } else {
        lastError = new EssayEvaluationServiceError(
          "Could not reach the evaluation server. Check your connection and press Retry.",
          "UPSTREAM_ERROR",
        );
        if (attempt < maxAttempts - 1) {
          await sleep(800);
          continue;
        }
      }
    } finally {
      globalThis.clearTimeout(timeoutId);
    }
  }

  throw (
    lastError ??
    new EssayEvaluationServiceError(
      "Could not complete the evaluation right now. Please retry.",
      "UPSTREAM_ERROR",
    )
  );
}

export function buildDemoRewriteFeedback(params: {
  taskType: ExaminerTaskType;
  criterion: ExaminerCriterionKey;
  originalSentence: string;
  studentRewrite: string;
}): RewriteFeedbackResult {
  const origWords = countEssayWords(params.originalSentence);
  const revWords = countEssayWords(params.studentRewrite);
  const changed =
    params.originalSentence.trim().toLowerCase() !==
    params.studentRewrite.trim().toLowerCase();
  const criterionTitle =
    params.criterion === "task"
      ? getTaskCriterionTitle(params.taskType)
      : params.criterion === "coherence"
        ? "Coherence & Cohesion"
        : params.criterion === "lexical"
          ? "Lexical Resource"
          : "Grammatical Range & Accuracy";

  return {
    mode: "demo",
    improvements: changed
      ? [
          "You actively reworked the phrasing instead of leaving the original intact.",
          revWords !== origWords
            ? `Adjusted sentence length from ${origWords} to ${revWords} words for clearer pacing.`
            : "Maintained concise pacing while updating word choice.",
        ]
      : [
          "Your text closely matches the original—try adjusting verb choice or clause order.",
        ],
    remainingIssues: changed
      ? [
          "Read the new sentence aloud to verify natural collocations and article usage.",
        ]
      : ["Rewrite a phrase or clause structure before comparing again."],
    benefitingCriteria: [criterionTitle, "Coherence & Cohesion"],
    mentorSummary:
      "DEMO MODE review: Practising deliberate sentence rewrites steadily builds clarity across drafts (connect a Gemini API key for live line-by-line feedback).",
  };
}

export async function evaluateRewriteAttempt(params: {
  taskType: ExaminerTaskType;
  criterion: ExaminerCriterionKey;
  originalSentence: string;
  studentRewrite: string;
}): Promise<RewriteFeedbackResult> {
  if (typeof navigator !== "undefined" && navigator.onLine === false) {
    throw new EssayEvaluationServiceError(
      "You appear to be offline. Reconnect and press Retry, or preview an offline Demo Review.",
      "OFFLINE",
    );
  }

  try {
    const response = await fetch("/api/rewrite-feedback", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(params),
    });
    const json = (await response.json().catch(() => ({}))) as {
      error?: string;
      code?: string;
    };

    if (!response.ok) {
      if (response.status === 503 || json.code === "AI_UNAVAILABLE") {
        return buildDemoRewriteFeedback(params);
      }
      throw new EssayEvaluationServiceError(
        json.error || "Unable to compare your rewrite right now. Please retry.",
        "UPSTREAM_ERROR",
      );
    }

    const parsed = RewriteFeedbackSchema.parse(json);
    return {
      mode: "ai",
      ...parsed,
    };
  } catch (err) {
    if (err instanceof EssayEvaluationServiceError) {
      throw err;
    }
    throw new EssayEvaluationServiceError(
      "Network error while contacting the rewrite coach. Check your connection and retry.",
      "UPSTREAM_ERROR",
    );
  }
}
