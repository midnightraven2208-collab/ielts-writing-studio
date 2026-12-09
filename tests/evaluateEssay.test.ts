import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  FabricatedQuoteError,
  assertNoFabricatedQuotes,
  sanitizeEvaluationQuotes,
  validateAndVerifyEvaluation,
} from "../src/services/gemini/evaluationSchema";
import {
  buildWordDiff,
  runEssayPrechecks,
} from "../src/services/gemini/evaluationPrompt";
import type { EssayEvaluation } from "../src/types/studio";

const SAMPLE_ESSAY = `Public libraries remain vital neighbourhood hubs even though digital books are widely available today. In many towns, municipal libraries offer quiet study desks, free broadband access, and early literacy workshops for families.

Opponents sometimes argue that maintaining physical buildings wastes taxpayer money when residents can download articles onto tablets. However, reliable home internet and private study space are still unavailable to many lower-income students. For example, community branches often serve as the only warm, mentored study room after school hours.

Therefore, councils should continue funding shared libraries alongside digital collections rather than closing local doors.`;

function makeSampleEvaluation(evidenceQuotesOverride?: string[]): EssayEvaluation {
  return {
    taskType: "task2",
    overallEstimate: 7.0,
    overallConfidenceLow: 6.5,
    overallConfidenceHigh: 7.5,
    overallSummary: "Clear, balanced response with specific real-world examples.",
    wordCountAssessment: "Meets expectations for a concise draft.",
    offTopicFlag: false,
    topPriorities: [
      "Expand counter-argument nuance.",
      "Vary opening transitions.",
      "Tighten final recommendation.",
    ],
    weakestParagraph: {
      paragraphNumber: 3,
      excerpt:
        "Therefore, councils should continue funding shared libraries alongside digital collections rather than closing local doors.",
      reason: "Could briefly synthesise both economic and equity arguments.",
    },
    criteria: [
      {
        key: "task",
        title: "Task Response",
        estimatedBand: 7.0,
        confidenceLow: 6.5,
        confidenceHigh: 7.5,
        explanation: "Directly addresses both funding pressure and social access.",
        strengths: ["Clear position throughout."],
        weaknesses: ["Conclusion could widen slightly."],
        evidenceQuotes: evidenceQuotesOverride ?? [
          "municipal libraries offer quiet study desks, free broadband access, and early literacy workshops for families",
        ],
        improvementActions: ["Summarise the core equity rationale in closing."],
      },
      {
        key: "coherence",
        title: "Coherence & Cohesion",
        estimatedBand: 7.0,
        confidenceLow: 6.5,
        confidenceHigh: 7.5,
        explanation: "Smooth progression across three paragraphs.",
        strengths: ["Effective contrast with 'However'."],
        weaknesses: ["Short final paragraph."],
        evidenceQuotes: [
          "However, reliable home internet and private study space are still unavailable to many lower-income students.",
        ],
        improvementActions: ["Expand conclusion by one sentence."],
      },
      {
        key: "lexical",
        title: "Lexical Resource",
        estimatedBand: 7.0,
        confidenceLow: 6.5,
        confidenceHigh: 7.5,
        explanation: "Natural collocations without forced vocabulary.",
        strengths: ["Natural phrasing like 'early literacy workshops'."],
        weaknesses: ["Could vary 'study' slightly."],
        evidenceQuotes: ["maintaining physical buildings wastes taxpayer money"],
        improvementActions: ["Vary 'study space' with 'learning hubs'."],
      },
      {
        key: "grammar",
        title: "Grammatical Range & Accuracy",
        estimatedBand: 7.0,
        confidenceLow: 6.5,
        confidenceHigh: 7.5,
        explanation: "Good mix of subordination and clean simple claims.",
        strengths: ["Accurate concessive clauses."],
        weaknesses: ["Add one participle or conditional sentence."],
        evidenceQuotes: ["even though digital books are widely available today"],
        improvementActions: ["Include a conditional sentence on long-term access."],
      },
    ],
    flaggedSentences: [
      {
        original:
          "Therefore, councils should continue funding shared libraries alongside digital collections rather than closing local doors.",
        criterion: "task",
        issue: "Solid ending, though adding one clause on why both matter strengthens closure.",
        suggestedRevision:
          "Therefore, councils should sustain public libraries alongside digital collections so access never depends on household income.",
        whyItWorks: "Ties the final policy stance directly back to equity.",
      },
    ],
  };
}

describe("Examiner's Mind evaluation reliability", () => {
  it("rejects an evaluation containing a fabricated quote not found verbatim in the essay", () => {
    const fabricatedEval = makeSampleEvaluation([
      "This invented sentence was never written by the student anywhere in the draft.",
    ]);

    assert.throws(
      () => assertNoFabricatedQuotes(fabricatedEval, SAMPLE_ESSAY),
      (err: unknown) =>
        err instanceof FabricatedQuoteError &&
        err.fabricatedQuotes.length === 1 &&
        err.fabricatedQuotes[0]!.includes("invented sentence"),
    );

    assert.throws(
      () =>
        validateAndVerifyEvaluation(fabricatedEval, SAMPLE_ESSAY, {
          strictQuotes: true,
        }),
      FabricatedQuoteError,
    );
  });

  it("hides unverified fabricated quotes after sanitization and preserves verbatim quotes even across newline/whitespace differences", () => {
    const mixedEval = makeSampleEvaluation([
      "Public libraries remain vital neighbourhood hubs\n   even though digital books are widely available today.",
      "Completely fabricated hallucinated quote.",
    ]);

    const { evaluation, hiddenQuoteCount } = sanitizeEvaluationQuotes(
      mixedEval,
      SAMPLE_ESSAY,
    );

    assert.equal(hiddenQuoteCount, 1);
    assert.equal(evaluation.criteria[0]?.evidenceQuotes.length, 1);
    assert.ok(
      evaluation.criteria[0]?.evidenceQuotes[0]?.includes(
        "Public libraries remain vital",
      ),
    );
  });

  it("blocks empty, too-short, and non-English drafts during pre-checks while warning on word-count shortfalls", () => {
    const empty = runEssayPrechecks("", "Should cities fund libraries?", "task2");
    assert.equal(empty.valid, false);

    const tooShort = runEssayPrechecks(
      "Libraries are good for everyone in modern cities today.",
      "Should cities fund libraries?",
      "task2",
    );
    assert.equal(tooShort.valid, false);

    const nonEnglish = runEssayPrechecks(
      "这是一篇完全不是英文写的文章，用来测试语言检查功能是否可以正确识别并提示用户使用英语作答，谢谢您的配合与理解，祝学习顺利愉快。",
      "Should cities fund libraries?",
      "task2",
    );
    assert.equal(nonEnglish.valid, false);

    const shortValid = runEssayPrechecks(
      SAMPLE_ESSAY,
      "Some people argue public libraries are outdated. Do you agree?",
      "task2",
    );
    assert.equal(shortValid.valid, true);
    assert.ok(shortValid.warnings.length >= 1);
  });

  it("produces an accurate word-level diff between original and revised sentences", () => {
    const tokens = buildWordDiff(
      "Cars make very bad pollution in cities.",
      "Private cars worsen urban air quality.",
    );
    assert.ok(tokens.some((t) => t.type === "removed" && t.text === "very"));
    assert.ok(tokens.some((t) => t.type === "added" && t.text === "worsen"));
  });
});
