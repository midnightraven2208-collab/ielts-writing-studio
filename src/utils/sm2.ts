import type { Sm2State, VocabCard } from "../types/studio";

export type ReviewQuality = 0 | 1 | 2 | 3 | 4 | 5;

export function addDaysIso(baseDate: Date, days: number): string {
  const next = new Date(baseDate.getTime());
  next.setUTCHours(0, 0, 0, 0);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString();
}

export function createInitialSm2State(now: Date = new Date()): Sm2State {
  return {
    easeFactor: 2.5,
    intervalDays: 0,
    repetitions: 0,
    dueDate: addDaysIso(now, 0),
  };
}

export function scheduleSm2Review(
  prev: Sm2State,
  quality: ReviewQuality,
  now: Date = new Date(),
): Sm2State {
  const clampedQuality = Math.min(5, Math.max(0, quality)) as ReviewQuality;

  let repetitions: number;
  let intervalDays: number;

  if (clampedQuality < 3) {
    repetitions = 0;
    intervalDays = 1;
  } else {
    if (prev.repetitions === 0) {
      intervalDays = 1;
    } else if (prev.repetitions === 1) {
      intervalDays = 6;
    } else {
      intervalDays = Math.max(1, Math.round(prev.intervalDays * prev.easeFactor));
    }
    repetitions = prev.repetitions + 1;
  }

  const delta =
    0.1 - (5 - clampedQuality) * (0.08 + (5 - clampedQuality) * 0.02);
  const nextEase = Math.max(1.3, Number((prev.easeFactor + delta).toFixed(2)));

  return {
    easeFactor: nextEase,
    intervalDays,
    repetitions,
    dueDate: addDaysIso(now, intervalDays),
    lastReviewedAt: now.toISOString(),
  };
}

export function isCardDue(card: VocabCard, now: Date = new Date()): boolean {
  const todayMidnight = new Date(now.getTime());
  todayMidnight.setUTCHours(23, 59, 59, 999);
  const due = new Date(card.sm2.dueDate);
  if (Number.isNaN(due.getTime())) {
    return true;
  }
  return due.getTime() <= todayMidnight.getTime();
}

export function buildDailyReviewQueue(
  cards: VocabCard[],
  now: Date = new Date(),
  maxCards: number = 15,
): VocabCard[] {
  const dueCards = cards.filter((card) => isCardDue(card, now));
  dueCards.sort((a, b) => {
    const aTime = new Date(a.sm2.dueDate).getTime();
    const bTime = new Date(b.sm2.dueDate).getTime();
    if (aTime !== bTime) {
      return aTime - bTime;
    }
    return a.sm2.repetitions - b.sm2.repetitions;
  });
  return dueCards.slice(0, maxCards);
}

function escapeCsvCell(value: string): string {
  const normalized = value.replace(/\r?\n/g, " ");
  if (/[",]/.test(normalized)) {
    return `"${normalized.replace(/"/g, '""')}"`;
  }
  return normalized;
}

export function vocabCardsToCsv(cards: VocabCard[]): string {
  const header = [
    "Term",
    "Type",
    "Definition",
    "Example",
    "Personal Note",
    "Collection",
    "Tags",
    "Review Status",
    "Ease Factor",
    "Interval (Days)",
    "Due Date",
  ].join(",");

  const rows = cards.map((card) =>
    [
      card.title,
      card.entryType,
      card.definition,
      card.example,
      card.personalNote,
      card.collection,
      card.tags.join("; "),
      card.reviewStatus,
      String(card.sm2.easeFactor),
      String(card.sm2.intervalDays),
      card.sm2.dueDate.slice(0, 10),
    ]
      .map(escapeCsvCell)
      .join(","),
  );

  return [header, ...rows].join("\n");
}
