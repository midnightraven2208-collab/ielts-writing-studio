import type {
  SavedEssay,
  SavedEvaluationRecord,
} from "../types/studio";
import { analyzeEssayText, countWords, lemmatizeSimple } from "./xrayAnalyzer";

export const MIN_ESSAYS_FOR_DNA = 3;

export interface DnaEssaySource {
  id: string;
  title: string;
  text: string;
  createdAt: string;
  source: "arena" | "examiner";
}

export interface WordFrequencyItem {
  word: string;
  count: number;
  essayAppearances: number;
}

export interface RepeatedOpeningItem {
  opening: string;
  count: number;
}

export interface LinkerUsageItem {
  linker: string;
  count: number;
}

export interface ErrorCategoryItem {
  category: string;
  count: number;
  hint: string;
}

export interface WritingDnaReport {
  essayCount: number;
  minimumRequired: number;
  isReady: boolean;
  totalWords: number;
  averageEssayWords: number;
  mostUsedWords: WordFrequencyItem[];
  repeatedOpenings: RepeatedOpeningItem[];
  sentenceLengthDistribution: {
    totalSentences: number;
    shortCount: number; // <= 10 words
    mediumCount: number; // 11 - 22 words
    longCount: number; // 23+ words
    shortPct: number;
    mediumPct: number;
    longPct: number;
    averageLength: number;
  };
  vocabularyDiversity: {
    uniqueLemmas: number;
    totalContentWords: number;
    ttrPercent: number;
    label: string;
  };
  linkerUsage: LinkerUsageItem[];
  commonErrorCategories: ErrorCategoryItem[];
  personalRecommendation: string;
}

const DNA_STOP_WORDS = new Set([
  "the", "a", "an", "and", "or", "but", "in", "on", "at", "to", "for", "of",
  "with", "by", "from", "as", "is", "are", "was", "were", "be", "been", "being",
  "that", "this", "these", "those", "it", "its", "they", "them", "their", "we",
  "our", "us", "you", "your", "he", "she", "his", "her", "i", "my", "me",
  "can", "could", "will", "would", "should", "shall", "may", "might", "must",
  "have", "has", "had", "do", "does", "did", "not", "no", "nor", "so", "yet",
  "if", "when", "while", "where", "because", "since", "although", "though",
  "whereas", "unless", "which", "who", "whom", "whose", "what", "how", "why",
  "more", "most", "less", "least", "many", "much", "some", "any", "all",
  "both", "each", "every", "other", "another", "such", "very", "also", "too",
  "only", "just", "than", "then", "there", "here", "about", "into", "over",
  "under", "after", "before", "between", "among", "through", "during",
  "without", "within", "against", "toward", "towards", "one", "two", "three",
  "even", "still", "well", "own", "same", "make", "made",
]);

const TRACKED_LINKERS = [
  "however",
  "moreover",
  "furthermore",
  "therefore",
  "consequently",
  "nevertheless",
  "additionally",
  "meanwhile",
  "on the other hand",
  "for example",
  "for instance",
  "in conclusion",
  "to conclude",
  "in contrast",
  "as a result",
  "although",
  "whereas",
  "overall",
  "firstly",
  "secondly",
];

function normalizeEssayFingerprint(text: string): string {
  return text.toLowerCase().replace(/\s+/g, " ").trim();
}

export function collectUniqueUserEssays(
  savedEssays: SavedEssay[],
  evaluations: SavedEvaluationRecord[],
): DnaEssaySource[] {
  const seen = new Set<string>();
  const combined: DnaEssaySource[] = [];

  for (const essay of savedEssays) {
    const trimmed = essay.text.trim();
    if (!trimmed) continue;
    const fp = normalizeEssayFingerprint(trimmed);
    if (seen.has(fp)) continue;
    seen.add(fp);
    combined.push({
      id: essay.id,
      title: essay.promptTitle || "Arena Essay",
      text: trimmed,
      createdAt: essay.createdAt,
      source: "arena",
    });
  }

  for (const rec of evaluations) {
    const trimmed = rec.essayText.trim();
    if (!trimmed) continue;
    const fp = normalizeEssayFingerprint(trimmed);
    if (seen.has(fp)) continue;
    seen.add(fp);
    combined.push({
      id: rec.id,
      title: rec.promptText.slice(0, 56) || "Evaluated Essay",
      text: trimmed,
      createdAt: rec.createdAt,
      source: "examiner",
    });
  }

  return combined.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function analyzeWritingDna(
  essays: DnaEssaySource[],
  evaluations: SavedEvaluationRecord[] = [],
): WritingDnaReport {
  const essayCount = essays.length;
  const isReady = essayCount >= MIN_ESSAYS_FOR_DNA;

  if (!isReady) {
    const totalWords = essays.reduce((acc, e) => acc + countWords(e.text), 0);
    return {
      essayCount,
      minimumRequired: MIN_ESSAYS_FOR_DNA,
      isReady: false,
      totalWords,
      averageEssayWords: essayCount > 0 ? Math.round(totalWords / essayCount) : 0,
      mostUsedWords: [],
      repeatedOpenings: [],
      sentenceLengthDistribution: {
        totalSentences: 0,
        shortCount: 0,
        mediumCount: 0,
        longCount: 0,
        shortPct: 0,
        mediumPct: 0,
        longPct: 0,
        averageLength: 0,
      },
      vocabularyDiversity: {
        uniqueLemmas: 0,
        totalContentWords: 0,
        ttrPercent: 0,
        label: "Needs 3 essays",
      },
      linkerUsage: [],
      commonErrorCategories: [],
      personalRecommendation:
        `Write or evaluate ${MIN_ESSAYS_FOR_DNA - essayCount} more essay${MIN_ESSAYS_FOR_DNA - essayCount === 1 ? "" : "s"} to unlock a reliable Writing DNA fingerprint.`,
    };
  }

  let totalWords = 0;
  let totalContentWords = 0;
  const wordTotalCounts = new Map<string, number>();
  const wordEssayAppearances = new Map<string, number>();
  const uniqueLemmas = new Set<string>();
  const openingCounts = new Map<string, number>();
  const linkerCounts = new Map<string, number>();

  let shortCount = 0;
  let mediumCount = 0;
  let longCount = 0;
  let totalSentences = 0;
  let sentenceWordSum = 0;

  let repetitionFlags = 0;
  let grammarPotentialFlags = 0;
  let runOnCount = 0;
  let passiveCount = 0;

  for (const essay of essays) {
    totalWords += countWords(essay.text);

    // Tokenize words for most-used words & lemma diversity
    const tokens = essay.text.match(/\b[a-zA-Z]{2,}(?:-[a-zA-Z]+)?\b/g) ?? [];
    const seenInThisEssay = new Set<string>();

    for (const raw of tokens) {
      const lower = raw.toLowerCase();
      if (DNA_STOP_WORDS.has(lower)) continue;
      const lemma = lemmatizeSimple(lower);
      if (!lemma || DNA_STOP_WORDS.has(lemma)) continue;

      totalContentWords += 1;
      uniqueLemmas.add(lemma);
      wordTotalCounts.set(lower, (wordTotalCounts.get(lower) ?? 0) + 1);
      if (!seenInThisEssay.has(lower)) {
        seenInThisEssay.add(lower);
        wordEssayAppearances.set(
          lower,
          (wordEssayAppearances.get(lower) ?? 0) + 1,
        );
      }
    }

    // Sentences: distribution & repeated openings
    const rawSentences = essay.text
      .split(/(?<=[.!?])\s+|\n+/)
      .map((s) => s.trim())
      .filter((s) => countWords(s) >= 2);

    for (const sentence of rawSentences) {
      const wc = countWords(sentence);
      totalSentences += 1;
      sentenceWordSum += wc;

      if (wc <= 10) shortCount += 1;
      else if (wc <= 22) mediumCount += 1;
      else longCount += 1;

      if (wc > 42) runOnCount += 1;

      const openingWords = sentence
        .replace(/^[^a-zA-Z0-9]+/, "")
        .split(/\s+/)
        .slice(0, 2)
        .map((w) => w.toLowerCase().replace(/[^a-z'-]/g, ""))
        .filter(Boolean);

      if (openingWords.length >= 2) {
        const key = openingWords.join(" ");
        openingCounts.set(key, (openingCounts.get(key) ?? 0) + 1);
      }
    }

    // Linkers
    const lowerEssay = essay.text.toLowerCase();
    for (const linker of TRACKED_LINKERS) {
      const escaped = linker.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const rx = new RegExp(`\\b${escaped}\\b`, "gi");
      const matches = lowerEssay.match(rx);
      if (matches && matches.length > 0) {
        linkerCounts.set(
          linker,
          (linkerCounts.get(linker) ?? 0) + matches.length,
        );
      }
    }

    // X-Ray surface cues
    const xray = analyzeEssayText(essay.text);
    repetitionFlags += xray.counts.repetition;
    grammarPotentialFlags += xray.counts.grammar_potential;
    for (const span of xray.spans) {
      if (span.category === "complex" && span.reason.startsWith("Passive")) {
        passiveCount += 1;
      }
    }
  }

  const mostUsedWords: WordFrequencyItem[] = Array.from(
    wordTotalCounts.entries(),
  )
    .map(([word, count]) => ({
      word,
      count,
      essayAppearances: wordEssayAppearances.get(word) ?? 1,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10);

  const repeatedOpenings: RepeatedOpeningItem[] = Array.from(
    openingCounts.entries(),
  )
    .filter(([, count]) => count >= 2)
    .map(([opening, count]) => ({ opening, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const linkerUsage: LinkerUsageItem[] = Array.from(linkerCounts.entries())
    .map(([linker, count]) => ({ linker, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  const safeSentTotal = Math.max(1, totalSentences);
  const shortPct = Math.round((shortCount / safeSentTotal) * 100);
  const mediumPct = Math.round((mediumCount / safeSentTotal) * 100);
  const longPct = Math.max(0, 100 - shortPct - mediumPct);
  const averageLength = Number((sentenceWordSum / safeSentTotal).toFixed(1));

  const ttrPercent =
    totalContentWords > 0
      ? Math.round((uniqueLemmas.size / totalContentWords) * 100)
      : 0;

  let diversityLabel = "Developing range";
  if (ttrPercent >= 58) diversityLabel = "Rich lexical variety";
  else if (ttrPercent >= 45) diversityLabel = "Balanced variety";

  // Combine X-Ray issues + any saved Examiner evaluation criteria issues
  const errorMap = new Map<string, { count: number; hint: string }>();
  if (repetitionFlags > 0) {
    errorMap.set("Word-family repetition", {
      count: repetitionFlags,
      hint: "Trade repeated nouns/verbs for pronouns or natural synonyms in Lexical Alchemist.",
    });
  }
  if (grammarPotentialFlags > 0) {
    errorMap.set("Surface mechanics (articles / agreement / caps)", {
      count: grammarPotentialFlags,
      hint: "Run a quick final proofread for a/an, subject-verb agreement, and sentence openings.",
    });
  }
  if (runOnCount > 0) {
    errorMap.set("Overlong sentences (> 42 words)", {
      count: runOnCount,
      hint: "Split dense sentences at natural contrast or cause boundaries.",
    });
  }

  for (const evalRec of evaluations) {
    for (const flag of evalRec.evaluation.flaggedSentences) {
      const label =
        flag.criterion === "task"
          ? "Task clarity & precision"
          : flag.criterion === "coherence"
            ? "Cohesive flow & referencing"
            : flag.criterion === "lexical"
              ? "Collocation & register fit"
              : "Clause & punctuation control";
      const existing = errorMap.get(label);
      errorMap.set(label, {
        count: (existing?.count ?? 0) + 1,
        hint:
          existing?.hint ??
          "Review Sentence Surgery examples in Examiner's Mind to strengthen this pattern.",
      });
    }
  }

  const commonErrorCategories: ErrorCategoryItem[] = Array.from(
    errorMap.entries(),
  )
    .map(([category, data]) => ({
      category,
      count: data.count,
      hint: data.hint,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 5);

  // Build concrete evidence-citing recommendation
  const topRepeatedOpening = repeatedOpenings[0];
  const topWord = mostUsedWords[0];
  const topLinker = linkerUsage[0];

  let personalRecommendation = "";
  if (topRepeatedOpening && topRepeatedOpening.count >= 3) {
    personalRecommendation = `Across your ${essayCount} saved essays, you opened sentences with "${topRepeatedOpening.opening}" ${topRepeatedOpening.count} times. Try varying 2 of those openings with a concession ("While...") or a participle clause in your next Arena draft.`;
  } else if (longPct >= 48) {
    personalRecommendation = `${longPct}% of your sentences across ${essayCount} essays are 23+ words (average ${averageLength} words). Pairing one crisp under-10-word claim with a longer explanation will immediately improve pacing.`;
  } else if (shortPct >= 45) {
    personalRecommendation = `${shortPct}% of your sentences are 10 words or fewer across ${essayCount} essays. Practise combining two short claims with relative or subordinate clauses ("which", "whereas") to raise Grammatical Range.`;
  } else if (topWord && topWord.count >= 6) {
    personalRecommendation = `Your most frequent content word is "${topWord.word}" (${topWord.count} times across ${topWord.essayAppearances} essays)${topLinker ? ` alongside ${topLinker.count} uses of "${topLinker.linker}"` : ""}. Visit the Paraphrase Forge in Lexical Alchemist to build 3 natural alternatives.`;
  } else {
    personalRecommendation = `Across ${essayCount} essays (${totalWords} words), your sentence rhythm averages ${averageLength} words with ${ttrPercent}% content-word diversity${passiveCount > 0 ? ` and ${passiveCount} passive structures` : ""}. Focus next on upgrading your weakest criterion in Examiner's Mind.`;
  }

  return {
    essayCount,
    minimumRequired: MIN_ESSAYS_FOR_DNA,
    isReady: true,
    totalWords,
    averageEssayWords: Math.round(totalWords / essayCount),
    mostUsedWords,
    repeatedOpenings,
    sentenceLengthDistribution: {
      totalSentences,
      shortCount,
      mediumCount,
      longCount,
      shortPct,
      mediumPct,
      longPct,
      averageLength,
    },
    vocabularyDiversity: {
      uniqueLemmas: uniqueLemmas.size,
      totalContentWords,
      ttrPercent,
      label: diversityLabel,
    },
    linkerUsage,
    commonErrorCategories,
    personalRecommendation,
  };
}
