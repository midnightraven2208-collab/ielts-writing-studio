import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ANATOMY_ESSAYS } from "../src/data/anatomyEssays.ts";
import { validateAnatomyEssayDataset } from "../src/utils/anatomyValidator.ts";

describe("Anatomy Lab essays & datasets", () => {
  it("contains at least 12 original model essays covering all required formats", () => {
    assert.ok(ANATOMY_ESSAYS.length >= 12);

    const subtypes = new Set(ANATOMY_ESSAYS.map((e) => e.subtype));
    const requiredSubtypes = [
      "line_graph",
      "bar_chart",
      "pie_chart",
      "table",
      "map",
      "process",
      "mixed",
      "formal",
      "semi-formal",
      "informal",
      "opinion",
      "discussion",
      "advantages_disadvantages",
      "problem_solution",
      "two_part",
    ];

    for (const subtype of requiredSubtypes) {
      assert.ok(
        subtypes.has(subtype as (typeof ANATOMY_ESSAYS)[number]["subtype"]),
        `Missing required subtype: ${subtype}`,
      );
    }
  });

  it("ensures every pie chart totals 100% and every number in Task 1 essays matches its dataset", () => {
    for (const essay of ANATOMY_ESSAYS) {
      const issues = validateAnatomyEssayDataset(essay);
      assert.deepEqual(
        issues,
        [],
        `Dataset validation failed for ${essay.id}: ${JSON.stringify(issues)}`,
      );
    }
  });
});
