import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  buildExportBundle,
  createEmptyClearedState,
} from "../src/services/storage";
import {
  EXAMINER_DISCLAIMER,
  buildDemoEvaluationOutput,
  buildDemoRewriteFeedback,
} from "../src/services/gemini/evaluateEssay";

describe("Privacy, export, reset, and AI disclaimer integrity", () => {
  it("uses the exact non-official IELTS disclaimer string", () => {
    assert.equal(
      EXAMINER_DISCLAIMER,
      "AI estimate, not an official IELTS result.",
    );
  });

  it("builds a complete JSON export bundle and clean empty state", () => {
    const empty = createEmptyClearedState();
    assert.equal(empty.notebook.length, 0);
    assert.equal(empty.savedEssays.length, 0);
    assert.equal(empty.evaluations?.length ?? 0, 0);
    assert.equal(empty.activityLog.length, 0);

    const bundle = buildExportBundle(empty);
    assert.equal(bundle.app, "IELTS Writing Studio");
    assert.equal(bundle.schemaVersion, 1);
    assert.ok(bundle.disclaimer.includes("not an official IELTS result"));
    assert.deepEqual(bundle.data, empty);
  });

  it("produces demo evaluation and rewrite outputs marked strictly as DEMO MODE with verified disclaimer", () => {
    const samplePrompt =
      "Some cities invest in cycle lanes instead of wider roads. Discuss both views.";
    const sampleEssay =
      "Cycling lanes help commuters save fuel and reduce exhaust emissions across busy districts. For instance, protected bike paths encourage short trips without cars. However, delivery vans still depend on clear arterial roads to keep shops supplied. Therefore, municipal planners should balance dedicated bike networks with freight priority routes.";

    const evalOut = buildDemoEvaluationOutput({
      taskType: "task2",
      promptText: samplePrompt,
      essayText: sampleEssay,
    });
    assert.equal(evalOut.mode, "demo");
    assert.equal(evalOut.disclaimer, "AI estimate, not an official IELTS result.");
    assert.equal(evalOut.evaluation.criteria.length, 4);

    const rewriteOut = buildDemoRewriteFeedback({
      taskType: "task2",
      criterion: "lexical",
      originalSentence: "Cars make very bad air pollution in big cities.",
      studentRewrite: "Private vehicles steadily degrade urban air quality.",
    });
    assert.equal(rewriteOut.mode, "demo");
    assert.ok(rewriteOut.improvements.length >= 1);
    assert.ok(rewriteOut.mentorSummary.includes("DEMO MODE"));
  });
});
