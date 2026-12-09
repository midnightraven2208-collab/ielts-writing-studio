export type XRayCategory =
  | "complex"
  | "vocabulary"
  | "repetition"
  | "grammar_potential";

export interface XRaySpan {
  id: string;
  start: number;
  end: number;
  text: string;
  category: XRayCategory;
  reason: string;
}

export interface XRayAnalysisResult {
  wordCount: number;
  spans: XRaySpan[];
  counts: Record<XRayCategory, number>;
  repeatedLemmas: Array<{ lemma: string; count: number }>;
}

const STOP_WORDS = new Set([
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
  "without", "within", "against", "toward", "towards", "however", "therefore",
  "moreover", "furthermore", "additionally", "overall", "one", "two", "three",
]);

const ACADEMIC_VOCABULARY = new Set([
  "academic", "access", "accessible", "address", "adequate", "advantageous",
  "adversely", "affordable", "allocate", "allocation", "alleviate",
  "alternative", "alternatives", "analyse", "analyze", "approach", "argument",
  "aspect", "assess", "assessment", "automation", "autonomous", "benefit",
  "beneficial", "broaden", "burden", "capacity", "carbon", "challenge",
  "challenges", "chronic", "civic", "collaboration", "commute", "commuters",
  "comprehensive", "consequently", "consequence", "consequences", "considerable",
  "consistent", "consumer", "consumption", "contemporary", "contribute",
  "contributing", "controversial", "conventional", "correlation", "criteria",
  "critical", "crucial", "curriculum", "decline", "degrading", "demographic",
  "dependency", "deteriorate", "detrimental", "disparity", "distinct",
  "diverse", "diversity", "domestic", "dominant", "dramatic", "dramatically",
  "economic", "economical", "ecosystem", "effective", "efficiency", "efficient",
  "elevate", "emission", "emissions", "emphasis", "emphasise", "emphasize",
  "employability", "enable", "encourage", "enhance", "enormous", "ensure",
  "environment", "environmental", "equitable", "essential", "establish",
  "evaluate", "evidence", "exacerbate", "exacerbating", "excessive",
  "expenditure", "expertise", "factor", "factors", "feasible", "financial",
  "flexible", "fluctuate", "fluctuation", "foster", "framework", "funding",
  "fundamental", "furthermore", "generate", "global", "globalisation",
  "globalization", "governance", "gradually", "healthcare", "household",
  "households", "impact", "implement", "implementation", "implication",
  "implications", "incentive", "incentives", "incentivise", "inclusive",
  "inequality", "inevitable", "infrastructure", "initiative", "initiatives",
  "innovation", "innovative", "insufficient", "integrate", "integration",
  "intensify", "intensifying", "intervention", "invest", "investment",
  "isolated", "isolation", "legislation", "leisure", "literacy", "longevity",
  "long-term", "maintain", "maintenance", "measure", "measures", "mechanism",
  "mental", "methodology", "migrate", "migration", "minimise", "minimize",
  "mitigate", "mobility", "modernisation", "modernization", "monitor",
  "municipal", "necessitate", "neglect", "notably", "nutrition", "nutritional",
  "objective", "obligation", "obstacle", "obstacles", "obvious", "outcome",
  "outcomes", "overcrowding", "oversight", "paradigm", "participate",
  "participation", "particular", "particularly", "pattern", "patterns",
  "pedestrian", "pedestrians", "perspective", "perspectives", "phenomenon",
  "policy", "policies", "pollution", "potential", "potentially", "practical",
  "predominant", "predominantly", "preserve", "preservation", "prevalent",
  "preventative", "primary", "primarily", "priority", "prioritise",
  "prioritize", "privacy", "productive", "productivity", "prohibit",
  "prolonged", "promote", "proportion", "prosperity", "provision",
  "psychological", "public", "qualitative", "quality", "rapidly", "rational",
  "reduce", "reduction", "reform", "regulate", "regulation", "regulations",
  "reliable", "reliance", "rely", "remote", "renewable", "research",
  "resident", "residents", "residential", "resilience", "resource",
  "resources", "respectively", "responsibility", "responsible", "restrict",
  "restriction", "retention", "revenue", "rural", "sector", "sectors",
  "security", "sedentary", "shift", "significant", "significantly",
  "simultaneously", "social", "societal", "society", "socioeconomic",
  "solution", "solutions", "stability", "stabilise", "stabilize", "standard",
  "standards", "strategy", "strategies", "stress", "structural", "subsidies",
  "subsidise", "subsidy", "substantial", "substantially", "sufficient",
  "supervision", "supportive", "sustainability", "sustainable", "systemic",
  "technological", "technology", "temporary", "tendency", "therefore",
  "traffic", "congestion", "transform", "transformation", "transition",
  "transparency", "transport", "transportation", "trend", "trends",
  "ubiquitous", "ultimately", "underfunded", "undermine", "unemployment",
  "universal", "urban", "urbanisation", "urbanization", "utilise", "utilize",
  "valuable", "vehicle", "vehicles", "viable", "vital", "vulnerable",
  "welfare", "wellbeing", "widespread", "workforce", "workload",
]);

const IRREGULAR_LEMMAS: Record<string, string> = {
  children: "child",
  men: "man",
  women: "woman",
  people: "person",
  persons: "person",
  mice: "mouse",
  teeth: "tooth",
  feet: "foot",
  lives: "life",
  leaves: "leaf",
  policies: "policy",
  cities: "city",
  studies: "study",
  countries: "country",
  families: "family",
  companies: "company",
  communities: "community",
  technologies: "technology",
  opportunities: "opportunity",
  priorities: "priority",
  strategies: "strategy",
  subsidies: "subsidy",
};

const SILENT_H_WORDS = new Set([
  "hour",
  "hours",
  "honest",
  "honestly",
  "honour",
  "honor",
  "heir",
  "heirs",
  "heiress",
]);

const CONSONANT_SOUND_VOWEL_PREFIXES = [
  "uni",
  "use",
  "user",
  "usual",
  "eu",
  "one",
  "once",
  "utensil",
  "ubiquit",
];

const PAST_PARTICIPLE_IRREGULARS = new Set([
  "built", "made", "seen", "known", "shown", "given", "taken", "written",
  "driven", "chosen", "found", "held", "kept", "left", "paid", "sent",
  "spent", "taught", "told", "thought", "understood", "brought", "bought",
  "caught", "done", "drawn", "eaten", "fallen", "felt", "forgotten", "frozen",
  "grown", "hidden", "heard", "lost", "met", "put", "read", "run", "said",
  "sold", "set", "spoken", "stood", "struck", "won", "worn",
]);

export function countWords(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) {
    return 0;
  }
  return trimmed.split(/\s+/).length;
}

export function lemmatizeSimple(rawWord: string): string {
  const word = rawWord.toLowerCase().replace(/[^a-z-]/g, "");
  if (!word) {
    return "";
  }
  const irregular = IRREGULAR_LEMMAS[word];
  if (irregular) {
    return irregular;
  }
  if (word.length > 4 && word.endsWith("ies")) {
    return `${word.slice(0, -3)}y`;
  }
  if (
    word.length > 4 &&
    (word.endsWith("ches") ||
      word.endsWith("shes") ||
      word.endsWith("xes") ||
      word.endsWith("zes") ||
      word.endsWith("sses"))
  ) {
    return word.slice(0, -2);
  }
  if (
    word.length > 3 &&
    word.endsWith("s") &&
    !word.endsWith("ss") &&
    !word.endsWith("us") &&
    !word.endsWith("is")
  ) {
    return word.slice(0, -1);
  }
  return word;
}

interface CandidateSpan {
  start: number;
  end: number;
  text: string;
  category: XRayCategory;
  reason: string;
  priority: number;
}

function addSpanIfNonOverlapping(
  accepted: CandidateSpan[],
  candidate: CandidateSpan,
): void {
  if (candidate.start >= candidate.end) {
    return;
  }
  const overlaps = accepted.some(
    (item) => candidate.start < item.end && candidate.end > item.start,
  );
  if (!overlaps) {
    accepted.push(candidate);
  }
}

export function analyzeEssayText(
  text: string,
  promptKeywords: string[] = [],
): XRayAnalysisResult {
  const wordCount = countWords(text);
  if (!text.trim()) {
    return {
      wordCount: 0,
      spans: [],
      counts: {
        complex: 0,
        vocabulary: 0,
        repetition: 0,
        grammar_potential: 0,
      },
      repeatedLemmas: [],
    };
  }

  const candidates: CandidateSpan[] = [];
  const keywordSet = new Set(
    promptKeywords.map((k) => k.toLowerCase().trim()).filter(Boolean),
  );

  // 1. Potential grammar checks (Priority 4 - highest)
  // 1a. Doubled words (e.g. "the the")
  const doubledRegex = /\b([a-zA-Z]+)\s+\1\b/gi;
  let match: RegExpExecArray | null;
  while ((match = doubledRegex.exec(text)) !== null) {
    candidates.push({
      start: match.index,
      end: match.index + match[0].length,
      text: match[0],
      category: "grammar_potential",
      reason: `Potential repeated consecutive word ("${match[1]}").`,
      priority: 4,
    });
  }

  // 1b. Missing capital letter after sentence punctuation (. ! ?)
  const missingCapRegex = /([.!?]\s+)([a-z][a-z']*)/g;
  while ((match = missingCapRegex.exec(text)) !== null) {
    const wordStart = match.index + match[1]!.length;
    const word = match[2]!;
    candidates.push({
      start: wordStart,
      end: wordStart + word.length,
      text: word,
      category: "grammar_potential",
      reason: `Potential capitalization issue: "${word}" follows sentence-ending punctuation.`,
      priority: 4,
    });
  }

  // 1c. a / an article check
  const articleRegex = /\b(a|an)\s+([a-zA-Z]+)\b/gi;
  while ((match = articleRegex.exec(text)) !== null) {
    const article = match[1]!;
    const nextWord = match[2]!;
    const lowerNext = nextWord.toLowerCase();
    const startsWithVowelLetter = /^[aeiou]/.test(lowerNext);
    const hasConsonantSound = CONSONANT_SOUND_VOWEL_PREFIXES.some((prefix) =>
      lowerNext.startsWith(prefix),
    );
    const isSilentH = SILENT_H_WORDS.has(lowerNext);
    const expectsAn =
      (startsWithVowelLetter && !hasConsonantSound) || isSilentH;

    if (article.toLowerCase() === "a" && expectsAn) {
      candidates.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        category: "grammar_potential",
        reason: `Potential article mismatch: consider "an ${nextWord}" before a vowel sound.`,
        priority: 4,
      });
    } else if (article.toLowerCase() === "an" && !expectsAn) {
      candidates.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        category: "grammar_potential",
        reason: `Potential article mismatch: consider "a ${nextWord}" before a consonant sound.`,
        priority: 4,
      });
    }
  }

  // 1d. Simple subject-verb agreement checks
  const svaPatterns: Array<{ regex: RegExp; reason: string }> = [
    {
      regex: /\bthere\s+is\s+(?:many|several|numerous|two|three|four|five)\b/gi,
      reason:
        'Potential agreement issue: plural nouns after "there" usually take "there are".',
    },
    {
      regex: /\b(?:many\s+)?people\s+(?:is|has|thinks|believes|wants|makes)\b/gi,
      reason:
        'Potential agreement issue: "people" is plural and takes a plural verb (e.g. "are", "think").',
    },
    {
      regex:
        /\b(?:cars|vehicles|cities|students|children|problems|issues|governments)\s+(?:is|was|has)\b/gi,
      reason:
        "Potential agreement issue: plural subject paired with a singular verb.",
    },
    {
      regex: /\b(?:he|she|it)\s+(?:have|make|go|do|cause|show)\b/gi,
      reason:
        "Potential agreement issue: third-person singular subject usually takes -s or 'has/does'.",
    },
  ];
  for (const pattern of svaPatterns) {
    while ((match = pattern.regex.exec(text)) !== null) {
      candidates.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        category: "grammar_potential",
        reason: pattern.reason,
        priority: 4,
      });
    }
  }

  // 1e. Very long run-on sentence (> 42 words)
  const sentenceSplitRegex = /[^.!?]+[.!?]?/g;
  while ((match = sentenceSplitRegex.exec(text)) !== null) {
    const rawSentence = match[0];
    const wc = countWords(rawSentence);
    if (wc > 42) {
      const leadingSpaces = rawSentence.length - rawSentence.trimStart().length;
      const start = match.index + leadingSpaces;
      const trimmed = rawSentence.trim();
      candidates.push({
        start,
        end: start + trimmed.length,
        text: trimmed,
        category: "grammar_potential",
        reason: `Potential run-on sentence (${wc} words). Splitting into two sentences can sharpen clarity.`,
        priority: 3, // lower than fine-grained word fixes, higher than complex/vocab
      });
    }
  }

  // 2. Repetition analysis (lemmas repeated > 3 times, ignoring stop words)
  const wordMatches: Array<{ start: number; end: number; raw: string; lemma: string }> =
    [];
  const lemmaCounts = new Map<string, number>();
  const wordTokenRegex = /\b[a-zA-Z]{2,}(?:-[a-zA-Z]+)?\b/g;

  while ((match = wordTokenRegex.exec(text)) !== null) {
    const raw = match[0];
    const lower = raw.toLowerCase();
    const lemma = lemmatizeSimple(raw);
    if (!lemma || STOP_WORDS.has(lower) || STOP_WORDS.has(lemma)) {
      continue;
    }
    wordMatches.push({
      start: match.index,
      end: match.index + raw.length,
      raw,
      lemma,
    });
    lemmaCounts.set(lemma, (lemmaCounts.get(lemma) ?? 0) + 1);
  }

  const repeatedLemmas: Array<{ lemma: string; count: number }> = [];
  for (const [lemma, count] of lemmaCounts.entries()) {
    if (count > 3) {
      repeatedLemmas.push({ lemma, count });
    }
  }
  repeatedLemmas.sort((a, b) => b.count - a.count);

  const repeatedSet = new Set(repeatedLemmas.map((item) => item.lemma));

  for (const token of wordMatches) {
    if (repeatedSet.has(token.lemma)) {
      const count = lemmaCounts.get(token.lemma) ?? 0;
      candidates.push({
        start: token.start,
        end: token.end,
        text: token.raw,
        category: "repetition",
        reason: `Repeated word family "${token.lemma}" appears ${count} times. Consider pronouns or synonyms for variety.`,
        priority: 2,
      });
    }
  }

  // 3. Complex structures (subordinate clauses, relative clauses, conditionals, participles, passives)
  const complexPatterns: Array<{ regex: RegExp; reason: string }> = [
    {
      regex:
        /\b(?:although|whereas|even though|despite the fact that|provided that|unless)\b[^.!?,;]*/gi,
      reason: "Complex clause: subordination adds contrast or condition.",
    },
    {
      regex: /\bif\b[^.!?,;]+,\s*[^.!?]+/gi,
      reason: "Conditional clause: links condition and outcome.",
    },
    {
      regex: /,\s*(?:which|who|whom|whose|whereby)\b[^.!?;]*/gi,
      reason: "Relative clause: expands an idea smoothly without restarting.",
    },
    {
      regex:
        /(?:^|[.;]\s*|,\s*)(?:having\s+[a-z]+ed|leading to|resulting in|causing|allowing|creating|reducing|increasing)\b[^.!?,;]*/gi,
      reason: "Participle clause: connects cause and effect concisely.",
    },
  ];

  for (const pattern of complexPatterns) {
    while ((match = pattern.regex.exec(text)) !== null) {
      const rawSpan = match[0];
      const trimStartOffset = rawSpan.length - rawSpan.trimStart().length;
      const trimmed = rawSpan.trim();
      candidates.push({
        start: match.index + trimStartOffset,
        end: match.index + trimStartOffset + trimmed.length,
        text: trimmed,
        category: "complex",
        reason: pattern.reason,
        priority: 2,
      });
    }
  }

  // Passive voice detection
  const passiveRegex =
    /\b(?:is|are|was|were|be|been|being)\s+(?:[a-z]+ly\s+)?([a-z]+)\b/gi;
  while ((match = passiveRegex.exec(text)) !== null) {
    const participle = match[1]!.toLowerCase();
    if (
      participle.endsWith("ed") ||
      PAST_PARTICIPLE_IRREGULARS.has(participle)
    ) {
      candidates.push({
        start: match.index,
        end: match.index + match[0].length,
        text: match[0],
        category: "complex",
        reason: "Passive structure: shifts focus onto the process or result.",
        priority: 2,
      });
    }
  }

  // 4. Academic & topic vocabulary (Priority 1)
  for (const token of wordMatches) {
    const lower = token.raw.toLowerCase();
    if (
      ACADEMIC_VOCABULARY.has(lower) ||
      ACADEMIC_VOCABULARY.has(token.lemma) ||
      keywordSet.has(lower) ||
      keywordSet.has(token.lemma)
    ) {
      candidates.push({
        start: token.start,
        end: token.end,
        text: token.raw,
        category: "vocabulary",
        reason: keywordSet.has(lower) || keywordSet.has(token.lemma)
          ? `Topic-relevant term ("${token.raw}") aligned with the prompt.`
          : `Academic vocabulary ("${token.raw}") that adds precision.`,
        priority: 1,
      });
    }
  }

  // Resolve overlaps: higher priority wins, then earlier start, then shorter/tighter or longer
  candidates.sort((a, b) => {
    if (b.priority !== a.priority) {
      return b.priority - a.priority;
    }
    if (a.start !== b.start) {
      return a.start - b.start;
    }
    return b.end - a.end;
  });

  const accepted: CandidateSpan[] = [];
  for (const candidate of candidates) {
    addSpanIfNonOverlapping(accepted, candidate);
  }

  accepted.sort((a, b) => a.start - b.start);

  const counts: Record<XRayCategory, number> = {
    complex: 0,
    vocabulary: 0,
    repetition: 0,
    grammar_potential: 0,
  };

  const spans: XRaySpan[] = accepted.map((item, idx) => {
    counts[item.category] += 1;
    return {
      id: `xray-${idx}-${item.start}`,
      start: item.start,
      end: item.end,
      text: item.text,
      category: item.category,
      reason: item.reason,
    };
  });

  return {
    wordCount,
    spans,
    counts,
    repeatedLemmas,
  };
}
