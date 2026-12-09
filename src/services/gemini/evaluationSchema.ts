import { z } from "zod";
import type { EssayEvaluation } from "../../types/studio";

export const HalfBandSchema = z
  .number()
  .min(1)
  .max(9)
  .transform((val) => Math.round(val * 2) / 2);

export const ExaminerCriterionKeySchema = z.enum([
  "task",
  "coherence",
  "lexical",
  "grammar",
]);

export const CriterionEvaluationSchema = z.object({
  key: ExaminerCriterionKeySchema,
  title: z.string().min(1),
  estimatedBand: HalfBandSchema,
  confidenceLow: HalfBandSchema,
  confidenceHigh: HalfBandSchema,
  explanation: z.string().min(1),
  strengths: z.array(z.string().min(1)).min(1),
  weaknesses: z.array(z.string().min(1)).min(1),
  evidenceQuotes: z.array(z.string().min(1)),
  improvementActions: z.array(z.string().min(1)).min(1),
});

export const FlaggedSentenceSchema = z.object({
  original: z.string().min(3),
  criterion: ExaminerCriterionKeySchema,
  issue: z.string().min(1),
  suggestedRevision: z.string().min(3),
  whyItWorks: z.string().min(1),
});

export const EssayEvaluationSchema = z.object({
  taskType: z.enum(["task1_academic", "task1_gt", "task2"]),
  overallEstimate: HalfBandSchema,
  overallConfidenceLow: HalfBandSchema,
  overallConfidenceHigh: HalfBandSchema,
  overallSummary: z.string().min(1),
  wordCountAssessment: z.string().min(1),
  offTopicFlag: z.boolean(),
  topPriorities: z.array(z.string().min(1)).min(1).max(5),
  weakestParagraph: z.object({
    paragraphNumber: z.number().int().min(1),
    excerpt: z.string().min(1),
    reason: z.string().min(1),
  }),
  criteria: z.array(CriterionEvaluationSchema).length(4),
  flaggedSentences: z.array(FlaggedSentenceSchema),
});

export const RewriteFeedbackSchema = z.object({
  improvements: z.array(z.string().min(1)).min(1),
  remainingIssues: z.array(z.string().min(1)),
  benefitingCriteria: z.array(z.string().min(1)).min(1),
  mentorSummary: z.string().min(1),
});

export class FabricatedQuoteError extends Error {
  public readonly fabricatedQuotes: string[];

  constructor(fabricatedQuotes: string[]) {
    super(
      `Evaluation rejected: ${fabricatedQuotes.length} evidence quote(s) did not appear verbatim in the submitted essay.`,
    );
    this.name = "FabricatedQuoteError";
    this.fabricatedQuotes = fabricatedQuotes;
  }
}

export function normalizeWhitespace(text: string): string {
  return text
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/\s+/g, " ")
    .trim();
}

export function isVerbatimQuote(quote: string, essay: string): boolean {
  const normQuote = normalizeWhitespace(quote);
  if (normQuote.length < 4) {
    return false;
  }
  const normEssay = normalizeWhitespace(essay);
  return normEssay.includes(normQuote);
}

export function findFabricatedQuotes(
  evaluation: EssayEvaluation,
  essay: string,
): string[] {
  const missing: string[] = [];
  for (const criterion of evaluation.criteria) {
    for (const quote of criterion.evidenceQuotes) {
      if (!isVerbatimQuote(quote, essay)) {
        missing.push(quote);
      }
    }
  }
  return missing;
}

export function assertNoFabricatedQuotes(
  evaluation: EssayEvaluation,
  essay: string,
): void {
  const fabricated = findFabricatedQuotes(evaluation, essay);
  if (fabricated.length > 0) {
    throw new FabricatedQuoteError(fabricated);
  }
}

export function sanitizeEvaluationQuotes(
  evaluation: EssayEvaluation,
  essay: string,
): {
  evaluation: EssayEvaluation;
  hiddenQuoteCount: number;
  hiddenFlagCount: number;
} {
  let hiddenQuoteCount = 0;
  const cleanedCriteria = evaluation.criteria.map((criterion) => {
    const verifiedQuotes = criterion.evidenceQuotes.filter((q) => {
      const ok = isVerbatimQuote(q, essay);
      if (!ok) {
        hiddenQuoteCount += 1;
      }
      return ok;
    });
    return {
      ...criterion,
      evidenceQuotes: verifiedQuotes,
    };
  });

  let hiddenFlagCount = 0;
  const cleanedFlags = evaluation.flaggedSentences.filter((flag) => {
    const ok = isVerbatimQuote(flag.original, essay);
    if (!ok) {
      hiddenFlagCount += 1;
    }
    return ok;
  });

  return {
    evaluation: {
      ...evaluation,
      criteria: cleanedCriteria,
      flaggedSentences: cleanedFlags,
    },
    hiddenQuoteCount,
    hiddenFlagCount,
  };
}

export function validateAndVerifyEvaluation(
  raw: unknown,
  essay: string,
  options: { strictQuotes?: boolean } = {},
): {
  evaluation: EssayEvaluation;
  hiddenQuoteCount: number;
  hiddenFlagCount: number;
} {
  const parsed = EssayEvaluationSchema.parse(raw);
  if (options.strictQuotes) {
    assertNoFabricatedQuotes(parsed, essay);
  }
  return sanitizeEvaluationQuotes(parsed, essay);
}
