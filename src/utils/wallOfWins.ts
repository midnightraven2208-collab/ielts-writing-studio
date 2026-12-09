import {
  HOOK_PROMPTS,
  MICRO_CHALLENGES,
  type DailyHookPrompt,
  type MicroChallengeItem,
} from "../data/wallOfWins";
import { toLocalDateKey } from "./streaks";

function dateKeyToNumber(dateKey: string): number {
  const parts = dateKey.split("-");
  const y = Number(parts[0] ?? 2026);
  const m = Number(parts[1] ?? 1);
  const d = Number(parts[2] ?? 1);
  // Deterministic integer index across calendar days
  return Math.floor(Date.UTC(y, m - 1, d) / 86_400_000);
}

export function getDailyHookPrompt(date: Date = new Date()): {
  dateKey: string;
  prompt: DailyHookPrompt;
} {
  const dateKey = toLocalDateKey(date);
  const dayNum = Math.abs(dateKeyToNumber(dateKey));
  const prompt = HOOK_PROMPTS[dayNum % HOOK_PROMPTS.length] ?? HOOK_PROMPTS[0]!;
  return { dateKey, prompt };
}

export function getDailyMicroChallenges(
  date: Date = new Date(),
): MicroChallengeItem[] {
  const dateKey = toLocalDateKey(date);
  const dayNum = Math.abs(dateKeyToNumber(dateKey));
  // Ensure one challenge from each of the 5 types is always featured daily
  const types = [
    "vocabulary",
    "grammar_transformation",
    "topic_sentence",
    "collocation",
    "sentence_correction",
  ] as const;

  return types.map((type, idx) => {
    const pool = MICRO_CHALLENGES.filter((item) => item.type === type);
    const chosen = pool[(dayNum + idx) % pool.length] ?? pool[0]!;
    return chosen;
  });
}
