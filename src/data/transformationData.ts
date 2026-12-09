import type { BandStop, TransformationLevel } from "../types/studio";

export const ORIGINAL_THOUGHT_SENTENCE =
  "Many people think cars are bad because they make pollution and traffic is big.";

export const BAND_STOPS: BandStop[] = ["5.5", "6.5", "7.5", "9.0"];

export const TRANSFORMATION_LEVELS: Record<BandStop, TransformationLevel> = {
  "5.5": {
    band: "5.5",
    label: "Band 5.5 style · Starting point",
    summary:
      "The core argument is already clear and logical, though spoken phrasing, general adjectives, and basic coordination hold back precision.",
    segments: [
      {
        id: "55-1",
        text: "Many people think ",
        category: "structure",
        explanation:
          "Conversational opener. Academic essays usually distance personal opinion with a more measured reporting structure.",
      },
      {
        id: "55-2",
        text: "cars",
        category: "vocabulary",
        explanation:
          "Accurate and understood, though 'private vehicles' clarifies policy focus in urban transport essays.",
      },
      {
        id: "55-3",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "55-4",
        text: "are bad",
        category: "vocabulary",
        explanation:
          "Overly broad adjective ('bad'). Readers need to know in what specific way cars are harmful.",
      },
      {
        id: "55-5",
        text: " because they ",
        category: "grammar",
        explanation:
          "Valid causal clause, though pairing 'because' with a simple finite clause keeps the rhythm repetitive.",
      },
      {
        id: "55-6",
        text: "make pollution",
        category: "vocabulary",
        explanation:
          "Informal verb-noun pairing. In English, vehicles 'produce', 'emit', or 'contribute to' air pollution.",
      },
      {
        id: "55-7",
        text: " and ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "55-8",
        text: "traffic is big.",
        category: "grammar",
        explanation:
          "Non-idiomatic collocation ('big' is rarely paired with 'traffic') and a sudden switch of grammatical subject.",
      },
    ],
    vocabulary: {
      title: "Conversational everyday words",
      summary:
        "Meaning comes across clearly, yet broad words like 'bad', 'make', and 'big' leave the reader doing extra work.",
      examples: [
        {
          before: "are bad",
          after: "cause harm / are harmful",
          reason: "Replaces a spoken filler adjective with an evaluative word.",
        },
        {
          before: "make pollution",
          after: "generate air pollution",
          reason: "Uses a natural academic verb-noun collocation.",
        },
      ],
    },
    grammar: {
      title: "Simple clause chaining",
      summary:
        "Relies on basic subject-verb-object patterns joined by 'because' and 'and', with a subject shift at the end.",
      examples: [
        {
          before: "they make pollution and traffic is big",
          after: "they generate pollution and worsen traffic",
          reason: "Maintains one consistent subject ('they') across both effects.",
        },
      ],
    },
    structure: {
      title: "Oral narrative rhythm",
      summary:
        "Begins with a spoken framing ('Many people think') rather than placing the central topic in focus.",
      examples: [
        {
          before: "Many people think cars are bad",
          after: "It is widely believed that private vehicles...",
          reason: "Shifts from casual opinion to objective essay register.",
        },
      ],
    },
  },

  "6.5": {
    band: "6.5",
    label: "Band 6.5 style · Developing precision",
    summary:
      "Vague spoken phrases are replaced by natural collocations and one consistent grammatical subject, making the claim immediately clearer.",
    segments: [
      {
        id: "65-1",
        text: "It is widely believed that",
        category: "structure",
        explanation:
          "Impersonal framing removes the casual 'Many people think' while keeping the statement easy to follow.",
      },
      {
        id: "65-2",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "65-3",
        text: "private vehicles",
        category: "vocabulary",
        explanation:
          "Distinguishes personal cars from public transport, adding immediate Task Response precision.",
      },
      {
        id: "65-4",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "65-5",
        text: "are harmful",
        category: "vocabulary",
        explanation:
          "Clear evaluative adjective that prepares the reader for specific consequences.",
      },
      {
        id: "65-6",
        text: " because they ",
        category: "grammar",
        explanation:
          "Clean causal connector leading into two parallel verb phrases.",
      },
      {
        id: "65-7",
        text: "generate air pollution",
        category: "vocabulary",
        explanation:
          "'Generate' pairs naturally with emissions and specifies 'air' pollution rather than leaving it vague.",
      },
      {
        id: "65-8",
        text: " and ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "65-9",
        text: "worsen traffic congestion.",
        category: "structure",
        explanation:
          "Keeps 'private vehicles' as the subject of both verbs ('generate... and worsen'), eliminating the awkward subject jump.",
      },
    ],
    vocabulary: {
      title: "Accurate everyday collocations",
      summary:
        "Replaces spoken generalities with natural academic pairings without sounding forced or artificial.",
      examples: [
        {
          before: "cars",
          after: "private vehicles",
          reason: "Clarifies personal transport versus buses or trains.",
        },
        {
          before: "traffic is big",
          after: "worsen traffic congestion",
          reason: "'Traffic congestion' is the standard idiomatic compound noun.",
        },
      ],
    },
    grammar: {
      title: "Parallel verb control",
      summary:
        "Two actions share the same subject ('they generate... and worsen'), avoiding a clunky clause reset.",
      examples: [
        {
          before: "because they make pollution and traffic is big",
          after: "because they generate air pollution and worsen traffic congestion",
          reason: "Parallel present-simple verbs create crisp grammatical symmetry.",
        },
      ],
    },
    structure: {
      title: "Objective essay opening",
      summary:
        "Impersonal passive reporting ('It is widely believed that') signals formal academic register right away.",
      examples: [
        {
          before: "Many people think...",
          after: "It is widely believed that...",
          reason: "Maintains an objective distance expected in Task 2 essays.",
        },
      ],
    },
  },

  "7.5": {
    band: "7.5",
    label: "Band 7.5 style · Tight synthesis",
    summary:
      "Fronting the topic noun and linking both consequences with parallel gerunds removes filler words and sharpens cause-and-effect nuance.",
    segments: [
      {
        id: "75-1",
        text: "Private vehicles",
        category: "structure",
        explanation:
          "Fronting the subject places the core topic at the start of the sentence instead of hiding behind 'It is believed that'.",
      },
      {
        id: "75-2",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "75-3",
        text: "are widely criticised for",
        category: "grammar",
        explanation:
          "Passive reporting verb + preposition ('criticised for') conveys public debate in four compact words.",
      },
      {
        id: "75-4",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "75-5",
        text: "contributing to air pollution",
        category: "vocabulary",
        explanation:
          "'Contributing to' shows logical nuance—cars are a major factor rather than the sole cause.",
      },
      {
        id: "75-6",
        text: " and ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "75-7",
        text: "intensifying",
        category: "grammar",
        explanation:
          "Parallel gerund ('contributing... and intensifying') pairs smoothly after the preposition 'for'.",
      },
      {
        id: "75-8",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "75-9",
        text: "urban traffic congestion.",
        category: "vocabulary",
        explanation:
          "Adding 'urban' grounds the claim in city infrastructure without lengthening the sentence.",
      },
    ],
    vocabulary: {
      title: "Nuanced causation & context",
      summary:
        "Words like 'criticised for', 'contributing to', and 'intensifying' avoid exaggeration and express exact degrees of impact.",
      examples: [
        {
          before: "are harmful because they generate",
          after: "are widely criticised for contributing to",
          reason: "Acknowledges multiple causes rather than overstating.",
        },
        {
          before: "worsen traffic congestion",
          after: "intensifying urban traffic congestion",
          reason: "Adds precision about both severity and setting.",
        },
      ],
    },
    grammar: {
      title: "Preposition + parallel gerunds",
      summary:
        "Replaces a 'because + clause' chain with compact gerund phrases governed by 'for'.",
      examples: [
        {
          before: "because they generate... and worsen...",
          after: "for contributing to... and intensifying...",
          reason: "Demonstrates effortless control of non-finite clauses.",
        },
      ],
    },
    structure: {
      title: "Topic-first information flow",
      summary:
        "Eliminates introductory padding so the reader meets the subject ('Private vehicles') on word one.",
      examples: [
        {
          before: "It is widely believed that private vehicles...",
          after: "Private vehicles are widely criticised...",
          reason: "Stronger thematic progression in body paragraphs.",
        },
      ],
    },
  },

  "9.0": {
    band: "9.0",
    label: "Band 9.0 style · Effortless authority",
    summary:
      "Nominalization shifts focus from cars as physical objects to human reliance on them, achieving dense clarity in just 16 words.",
    segments: [
      {
        id: "90-1",
        text: "Widespread reliance on private vehicles",
        category: "grammar",
        explanation:
          "Nominalization turns a habit into a crisp subject phrase, identifying the real policy issue—dependency—without extra clauses.",
      },
      {
        id: "90-2",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "90-3",
        text: "is often faulted for",
        category: "vocabulary",
        explanation:
          "Natural, measured academic phrasing that maintains an analytical tone without sounding stiff.",
      },
      {
        id: "90-4",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "90-5",
        text: "degrading urban air quality",
        category: "vocabulary",
        explanation:
          "'Degrading air quality' expresses environmental decline cleanly and idiomatically.",
      },
      {
        id: "90-6",
        text: " and ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "90-7",
        text: "exacerbating",
        category: "structure",
        explanation:
          "Links the second systemic effect smoothly, signalling escalating harm with a single well-chosen verb.",
      },
      {
        id: "90-8",
        text: " ",
        category: "unchanged",
        explanation: "",
      },
      {
        id: "90-9",
        text: "chronic congestion.",
        category: "vocabulary",
        explanation:
          "Two-word pairing ('chronic congestion') conveys long-term, persistent gridlock cleanly.",
      },
    ],
    vocabulary: {
      title: "Idiomatic precision without inflation",
      summary:
        "Every word earns its place: 'reliance', 'faulted', 'degrading', 'exacerbating', and 'chronic' carry exact meaning naturally.",
      examples: [
        {
          before: "contributing to air pollution",
          after: "degrading urban air quality",
          reason: "Shifts from generic 'pollution' to measurable environmental quality.",
        },
        {
          before: "intensifying urban traffic congestion",
          after: "exacerbating chronic congestion",
          reason: "Captures persistent, worsening gridlock in three words.",
        },
      ],
    },
    grammar: {
      title: "Strategic nominalization",
      summary:
        "Replacing 'cars' with 'Widespread reliance on private vehicles' frames the sentence around human behaviour and policy.",
      examples: [
        {
          before: "Private vehicles are widely criticised...",
          after: "Widespread reliance on private vehicles is often faulted...",
          reason: "Pinpoints the behavioural root of the issue cleanly.",
        },
      ],
    },
    structure: {
      title: "Compressed single-clause clarity",
      summary:
        "Achieves Band 9 sophistication in 16 words—proving that high-band prose is often shorter and cleaner, not longer.",
      examples: [
        {
          before: "Many people think cars are bad because they make pollution and traffic is big. (15 words)",
          after: "Widespread reliance on private vehicles is often faulted for degrading urban air quality and exacerbating chronic congestion. (17 words)",
          reason: "Almost the same word count, vastly greater precision and authority.",
        },
      ],
    },
  },
};

export const OVER_ENGINEERED_EXAMPLE = {
  sentence:
    "A preponderant contingent of the populace vehemently opines that the proliferation of personal automotive conveyances precipitates deleterious atmospheric contamination alongside insurmountable vehicular gridlock.",
  whyNotHigherBand: [
    {
      issue: "Unnatural collocations",
      detail:
        "'Vehemently opines' and 'personal automotive conveyances' are never used by skilled academic writers. IELTS examiners penalise forced thesaurus swaps under Lexical Resource.",
    },
    {
      issue: "Overstatement & distorted meaning",
      detail:
        "'Insurmountable vehicular gridlock' exaggerates the original thought ('traffic is big') into an extreme claim that weakens Task Response.",
    },
    {
      issue: "Reader fatigue hurts Coherence",
      detail:
        "Stacking heavy Latinate nouns slows reading comprehension. Clarity and natural control always score higher than artificial complexity.",
    },
  ],
};

export const SAMPLE_USER_SENTENCES = [
  "Governments should spend more money on schools instead of building big roads.",
  "Working from home is good because people save time and feel less stress.",
  "Fast food is popular today even though everyone knows it is not healthy.",
  "Technology helps students learn faster, but sometimes it makes them lazy.",
];
