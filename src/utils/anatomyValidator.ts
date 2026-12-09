import type { AnatomyEssay, AnatomyVisualSpec } from "../types/studio";

export interface ValidationIssue {
  essayId: string;
  message: string;
}

function collectValidVisualNumbers(visual: AnatomyVisualSpec): Set<number> {
  const valid = new Set<number>();

  const extractYearsFromString = (str: string) => {
    const matches = str.match(/\b\d+(?:\.\d+)?\b/g) ?? [];
    for (const m of matches) {
      valid.add(Number(m));
    }
  };

  extractYearsFromString(visual.title);

  if (
    visual.kind === "line_graph" ||
    visual.kind === "bar_chart" ||
    visual.kind === "table"
  ) {
    for (const label of visual.labels) {
      extractYearsFromString(label);
    }
    for (const s of visual.series) {
      extractYearsFromString(s.name);
      for (const val of s.values) {
        valid.add(val);
      }
    }
  } else if (visual.kind === "pie_chart") {
    valid.add(100);
    for (const pie of visual.pies) {
      extractYearsFromString(pie.pieTitle);
      for (const val of pie.values) {
        valid.add(val);
      }
    }
  } else if (visual.kind === "mixed") {
    valid.add(100);
    extractYearsFromString(visual.barTitle);
    extractYearsFromString(visual.pieTitle);
    for (const label of visual.barLabels) {
      extractYearsFromString(label);
    }
    for (const s of visual.barSeries) {
      extractYearsFromString(s.name);
      for (const val of s.values) {
        valid.add(val);
      }
    }
    for (const val of visual.pieValues) {
      valid.add(val);
    }
  } else if (visual.kind === "map") {
    extractYearsFromString(visual.beforeYear);
    extractYearsFromString(visual.afterYear);
    for (const zone of visual.zones) {
      extractYearsFromString(zone.beforeText);
      extractYearsFromString(zone.afterText);
    }
  } else if (visual.kind === "process") {
    for (const step of visual.steps) {
      valid.add(step.stepNumber);
      extractYearsFromString(step.title);
      extractYearsFromString(step.detail);
    }
  }

  return valid;
}

function collectValidChartTargetIds(visual: AnatomyVisualSpec): Set<string> {
  const ids = new Set<string>();

  if (
    visual.kind === "line_graph" ||
    visual.kind === "bar_chart" ||
    visual.kind === "table"
  ) {
    visual.series.forEach((_s, sIdx) => {
      visual.labels.forEach((_l, lIdx) => {
        ids.add(`s${sIdx}-l${lIdx}`);
      });
    });
  } else if (visual.kind === "pie_chart") {
    visual.pies.forEach((pie, pIdx) => {
      pie.labels.forEach((_l, sIdx) => {
        ids.add(`pie${pIdx}-s${sIdx}`);
      });
    });
  } else if (visual.kind === "mixed") {
    visual.barSeries.forEach((_s, sIdx) => {
      visual.barLabels.forEach((_l, lIdx) => {
        ids.add(`bar-s${sIdx}-l${lIdx}`);
      });
    });
    visual.pieLabels.forEach((_l, idx) => {
      ids.add(`pie-s${idx}`);
    });
  } else if (visual.kind === "map") {
    visual.zones.forEach((z) => ids.add(z.id));
  } else if (visual.kind === "process") {
    visual.steps.forEach((st) => ids.add(st.id));
  }

  return ids;
}

export function validateAnatomyEssayDataset(
  essay: AnatomyEssay,
): ValidationIssue[] {
  const issues: ValidationIssue[] = [];

  if (!essay.visual) {
    return issues;
  }

  const visual = essay.visual;

  // 1. Check pie chart totals = 100%
  if (visual.kind === "pie_chart") {
    visual.pies.forEach((pie) => {
      const sum = pie.values.reduce((acc, n) => acc + n, 0);
      if (sum !== 100) {
        issues.push({
          essayId: essay.id,
          message: `Pie "${pie.pieTitle}" sums to ${sum} instead of 100.`,
        });
      }
    });
  }

  if (visual.kind === "mixed") {
    const sum = visual.pieValues.reduce((acc, n) => acc + n, 0);
    if (sum !== 100) {
      issues.push({
        essayId: essay.id,
        message: `Mixed chart pie "${visual.pieTitle}" sums to ${sum} instead of 100.`,
      });
    }
  }

  // 2. Check all numbers in essay prose match dataset numbers
  const validNumbers = collectValidVisualNumbers(visual);
  const validTargets = collectValidChartTargetIds(visual);

  for (const para of essay.paragraphs) {
    for (const sentence of para.sentences) {
      // Remove commas inside thousands like 1,500 before extracting numbers
      const normalizedText = sentence.text.replace(/(\d),(\d{3})/g, "$1$2");
      const numericMatches = normalizedText.match(/\b\d+(?:\.\d+)?\b/g) ?? [];
      for (const rawNum of numericMatches) {
        const parsed = Number(rawNum);
        if (!validNumbers.has(parsed)) {
          issues.push({
            essayId: essay.id,
            message: `Sentence "${sentence.id}" cites number ${rawNum} which is not in its dataset.`,
          });
        }
      }

      if (sentence.chartTargets) {
        for (const target of sentence.chartTargets) {
          if (!validTargets.has(target.id)) {
            issues.push({
              essayId: essay.id,
              message: `Sentence "${sentence.id}" links to unknown chart target "${target.id}".`,
            });
          }
        }
      }
    }
  }

  return issues;
}
