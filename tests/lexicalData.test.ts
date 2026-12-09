import { describe, it } from "node:test";
import assert from "node:assert/strict";
import {
  CLICHE_GRAVEYARD_ENTRIES,
  detectClichesInText,
} from "../src/data/clicheGraveyard";
import { COLLOCATION_TOPICS } from "../src/data/collocationMagnet";

describe("Lexical Alchemist datasets", () => {
  it("contains at least 20 clichés including all required IELTS phrases with >= 3 alternatives each", () => {
    assert.ok(CLICHE_GRAVEYARD_ENTRIES.length >= 20);
    const phrases = CLICHE_GRAVEYARD_ENTRIES.map((e) =>
      e.phrase.toLowerCase(),
    );
    const required = [
      "every coin has two sides",
      "in a nutshell",
      "nowadays",
      "since the dawn of time",
      "last but not least",
      "it goes without saying",
      "in this day and age",
      "a double-edged sword",
    ];
    for (const target of required) {
      assert.ok(
        phrases.includes(target),
        `Missing required cliché: ${target}`,
      );
    }
    for (const entry of CLICHE_GRAVEYARD_ENTRIES) {
      assert.ok(
        entry.alternatives.length >= 3,
        `${entry.phrase} should have >= 3 alternatives`,
      );
    }
  });

  it("detects clichés in Ghost Mode text without overlap", () => {
    const sample =
      "Nowadays, every coin has two sides, and in a nutshell it goes without saying.";
    const matches = detectClichesInText(sample);
    assert.equal(matches.length, 4);
    for (let i = 1; i < matches.length; i++) {
      assert.ok(matches[i]!.start >= matches[i - 1]!.end);
    }
  });

  it("includes INFRASTRUCTURE first plus at least 15 additional collocation nouns with both valid pairs and distractors", () => {
    assert.ok(COLLOCATION_TOPICS.length >= 16);
    assert.equal(COLLOCATION_TOPICS[0]?.noun, "INFRASTRUCTURE");
    for (const topic of COLLOCATION_TOPICS) {
      const valid = topic.chips.filter((c) => c.valid);
      const distractors = topic.chips.filter((c) => !c.valid);
      assert.ok(valid.length >= 4, `${topic.noun} needs >= 4 valid chips`);
      assert.ok(
        distractors.length >= 2,
        `${topic.noun} needs >= 2 distractors`,
      );
    }
  });
});
