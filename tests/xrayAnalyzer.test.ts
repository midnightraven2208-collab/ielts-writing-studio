import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  analyzeEssayText,
  countWords,
  lemmatizeSimple,
} from "../src/utils/xrayAnalyzer.ts";

describe("xrayAnalyzer", () => {
  it("counts words and normalizes simple lemmas while ignoring stop words", () => {
    assert.equal(countWords("  Public transport reduces congestion.  "), 4);
    assert.equal(lemmatizeSimple("cars"), "car");
    assert.equal(lemmatizeSimple("cities"), "city");
    assert.equal(lemmatizeSimple("policies"), "policy");
  });

  it("detects repetition across simple lemmas when count exceeds 3", () => {
    const sample =
      "Car ownership rises quickly. One car causes noise, another car takes space, and these cars crowd narrow streets.";
    const result = analyzeEssayText(sample);
    assert.ok(result.repeatedLemmas.some((r) => r.lemma === "car" && r.count === 4));
    assert.ok(result.counts.repetition >= 4);
    assert.ok(
      result.spans.some(
        (s) => s.category === "repetition" && s.text.toLowerCase().startsWith("car"),
      ),
    );
  });

  it("highlights complex structures (subordinate clauses, passives) and academic vocabulary", () => {
    const sample =
      "Although public infrastructure is often underfunded, sustainable transport initiatives can mitigate urban congestion.";
    const result = analyzeEssayText(sample, ["transport"]);
    assert.ok(result.counts.complex >= 1);
    assert.ok(result.counts.vocabulary >= 2);
    assert.ok(
      result.spans.some(
        (s) => s.category === "complex" && s.text.toLowerCase().includes("although"),
      ),
    );
  });

  it("flags potential grammar issues cleanly without false positives on silent-h or 'university'", () => {
    const cleanSample = "It takes an hour to reach a university campus.";
    const cleanResult = analyzeEssayText(cleanSample);
    assert.equal(cleanResult.counts.grammar_potential, 0);

    const issueSample =
      "A apple fell from the the tree. next sentence lacked caps and people thinks so.";
    const issueResult = analyzeEssayText(issueSample);
    assert.ok(issueResult.counts.grammar_potential >= 4);
    assert.ok(
      issueResult.spans.every(
        (s) =>
          s.category !== "grammar_potential" ||
          s.reason.toLowerCase().includes("potential"),
      ),
    );
  });
});
