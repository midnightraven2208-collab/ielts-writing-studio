export interface HowItWorksStep {
  number: string;
  title: string;
  description: string;
}

export const HOW_IT_WORKS_STEPS: HowItWorksStep[] = [
  {
    number: "01",
    title: "Start with your honest thought",
    description:
      "Write what you actually mean in plain English. Strong ideas come first; refinement follows.",
  },
  {
    number: "02",
    title: "Compare living band shifts",
    description:
      "See exactly which word choice, clause link, or structural change raises clarity—and why.",
  },
  {
    number: "03",
    title: "Practise in focused studios",
    description:
      "Move from single sentences to timed essays, model essay dissection, and targeted collocations.",
  },
  {
    number: "04",
    title: "Save patterns to your Constellation",
    description:
      "Collect phrasing that feels natural to your voice and watch your writing fluency compound.",
  },
];

export interface StudioPreviewItem {
  id: string;
  title: string;
  subtitle: string;
  description: string;
  route: string;
  actionLabel: string;
  sampleSnippet: string;
}

export const STUDIO_PREVIEWS: StudioPreviewItem[] = [
  {
    id: "arena",
    title: "The Arena",
    subtitle: "Timed writing simulator",
    description:
      "Practise Task 1 and Task 2 under calm, realistic pacing with soft amber time cues, live word-count rhythm, and zero distractions.",
    route: "/arena",
    actionLabel: "Enter The Arena",
    sampleSnippet: "40:00 · Task 2 Essay · Quiet focus mode",
  },
  {
    id: "anatomy",
    title: "Anatomy Lab",
    subtitle: "Interactive model essays",
    description:
      "Dissect high-scoring essays paragraph by paragraph. Toggle highlights for thesis anchors, topic sentences, and cohesive bridges.",
    route: "/anatomy-lab",
    actionLabel: "Open Anatomy Lab",
    sampleSnippet: "Band 8.5 Sample · 4 structural layers",
  },
  {
    id: "alchemist",
    title: "Lexical Alchemist",
    subtitle: "Vocabulary playground",
    description:
      "Trade tired adjectives for natural academic collocations across environment, education, technology, and urban policy.",
    route: "/lexical-alchemist",
    actionLabel: "Visit Lexical Alchemist",
    sampleSnippet: "Collocation pairs · Register calibration",
  },
  {
    id: "examiner",
    title: "Examiner's Mind",
    subtitle: "AI assessment & feedback",
    description:
      "Receive calm, rubric-aligned diagnostic notes across all four IELTS criteria, showing what already works and what to refine next.",
    route: "/examiners-mind",
    actionLabel: "Explore Examiner's Mind",
    sampleSnippet: "AI estimate · 4-criterion breakdown",
  },
  {
    id: "wins",
    title: "Wall of Wins",
    subtitle: "Daily hooks & micro-challenges",
    description:
      "Draft a 60-second opening, compare Sample writer hooks with structured feedback, and keep a guilt-free streak with built-in rest days.",
    route: "/wall-of-wins",
    actionLabel: "Visit Wall of Wins",
    sampleSnippet: "60s Hook · 5 daily micro-drills",
  },
  {
    id: "constellation",
    title: "My Constellation",
    subtitle: "Star map, Writing DNA & Study Plan",
    description:
      "Watch real studio actions map onto six skill clusters, inspect your Writing DNA across saved essays, and follow an adaptive study plan.",
    route: "/constellation",
    actionLabel: "Open My Constellation",
    sampleSnippet: "6 skill clusters · Writing DNA",
  },
];

export interface CriterionCardData {
  id: string;
  code: string;
  title: string;
  plainMeaning: string;
  whatHelps: string;
  accentColor: "forest" | "sage" | "gold" | "blue";
}

export const IELTS_CRITERIA: CriterionCardData[] = [
  {
    id: "tr",
    code: "TR / TA",
    title: "Task Achievement & Response",
    plainMeaning:
      "Did you answer the whole question directly, take a clear position, and support your points with relevant reasoning?",
    whatHelps:
      "Address every part of the prompt and keep examples concrete rather than generic.",
    accentColor: "forest",
  },
  {
    id: "cc",
    code: "CC",
    title: "Coherence & Cohesion",
    plainMeaning:
      "Does your essay flow smoothly from sentence to sentence so the reader never has to guess how ideas connect?",
    whatHelps:
      "Use one clear central idea per paragraph and rely on logical pronoun references, not mechanical transition lists.",
    accentColor: "sage",
  },
  {
    id: "lr",
    code: "LR",
    title: "Lexical Resource",
    plainMeaning:
      "Do you choose accurate, natural words and collocations that fit the topic rather than forcing rare vocabulary?",
    whatHelps:
      "Learn verb-noun pairs ('alleviate congestion', 'allocate funding') instead of isolated difficult words.",
    accentColor: "gold",
  },
  {
    id: "gra",
    code: "GRA",
    title: "Grammatical Range & Accuracy",
    plainMeaning:
      "Can you vary sentence patterns—short punchy statements alongside complex clauses—with consistent punctuation and control?",
    whatHelps:
      "Mix simple, compound, and participle structures deliberately so your rhythm sounds natural and deliberate.",
    accentColor: "blue",
  },
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const HOME_FAQ: FaqItem[] = [
  {
    id: "official-scorer",
    question: "Is this an official IELTS scorer?",
    answer:
      "No. All scores are AI estimates for practice. Official IELTS band scores can only be awarded by certified human examiners on official test scripts.",
  },
  {
    id: "sentence-band",
    question: "Why does the demo say a single sentence cannot receive a band score?",
    answer:
      "Official IELTS assessment evaluates an entire essay across structure, argument development, paragraphing, and consistency. A single sentence can illustrate band-style habits, not an overall score.",
  },
  {
    id: "account-required",
    question: "Do I need to create an account to save my notes?",
    answer:
      "No. IELTS Writing Studio runs in guest mode with zero registration. Your Notebook entries, preferences, and practice log are stored locally in your browser.",
  },
  {
    id: "complex-words",
    question: "Will using very long or rare words raise my score?",
    answer:
      "Almost never on their own. Examiners reward natural precision and clarity. Over-engineered prose often introduces awkward collocations that lower your Lexical Resource and Coherence scores.",
  },
];
