import type { MicroChallengeType } from "../types/studio";

export interface SampleHookFeedback {
  id: string;
  authorLabel: string; // Always explicitly labelled "Sample writer"
  whatWorked: string;
  oneSuggestion: string;
}

export interface SampleHookSubmission {
  id: string;
  authorLabel: string; // Always explicitly labelled "Sample writer"
  text: string;
  clarityCount: number;
  relevanceCount: number;
  focusTag: string;
  sampleFeedback: SampleHookFeedback[];
}

export interface DailyHookPrompt {
  id: string;
  topic: string;
  taskType: string;
  promptText: string;
  hookTip: string;
  samples: SampleHookSubmission[];
}

export const COMMUNITY_GUIDELINES: string[] = [
  "Lead with what already works before suggesting one specific improvement.",
  "Comment on clarity, precision, and relevance to the prompt—never judge the writer personally.",
  "Keep suggestions concrete (e.g., naming a vague noun or missing stance) rather than vague praise.",
  "All community examples below are clearly marked \"Sample writer\" so you can practise peer review offline without fake social metrics.",
];

export const HOOK_PROMPTS: DailyHookPrompt[] = [
  {
    id: "hook-remote-cities",
    topic: "Cities & Work",
    taskType: "Task 2 · Opinion",
    promptText:
      "As remote work expands, many professionals are leaving major cities for smaller towns. Do the advantages of this shift outweigh the disadvantages?",
    hookTip:
      "Open with a grounded real-world shift in one crisp sentence, then state your clear balance of advantages vs. disadvantages in sentence two.",
    samples: [
      {
        id: "sample-rc-1",
        authorLabel: "Sample writer · Lisbon",
        text: "Rising housing costs and broadband reliability have prompted thousands of knowledge workers to trade crowded capitals for smaller regional towns. While municipal transit budgets in major cities face short-term strain, this decentralisation brings clear net benefits by easing urban housing pressure and reviving rural economies.",
        clarityCount: 14,
        relevanceCount: 12,
        focusTag: "Direct stance + concession",
        sampleFeedback: [
          {
            id: "sfb-rc-1",
            authorLabel: "Sample writer · Mentor note",
            whatWorked: "Pairs a calm concession ('While municipal transit budgets...') with an unmistakable thesis.",
            oneSuggestion: "Specify which regional services gain most (e.g., local schools or clinics) in Body 1.",
          },
        ],
      },
      {
        id: "sample-rc-2",
        authorLabel: "Sample writer · Seoul",
        text: "Digital connectivity now allows employees in software, finance, and design to collaborate without daily commutes into city centres. Although smaller towns risk steep rent increases if newcomers arrive too quickly, I believe the broader distribution of talent and income makes this trend largely beneficial.",
        clarityCount: 11,
        relevanceCount: 10,
        focusTag: "Nuanced risk awareness",
        sampleFeedback: [
          {
            id: "sfb-rc-2",
            authorLabel: "Sample writer · Mentor note",
            whatWorked: "Names specific industries right away instead of writing 'many people'.",
            oneSuggestion: "Replace 'I believe' with a slightly stronger evaluative verb like 'the shift remains predominantly constructive.'",
          },
        ],
      },
      {
        id: "sample-rc-3",
        authorLabel: "Sample writer · Toronto",
        text: "When offices no longer dictate where workers live, regional towns become realistic homes rather than weekend stops. Although inner-city cafes and transit lines lose commuter footfall, dispersing skilled jobs reduces overcrowding and gives families affordable living space.",
        clarityCount: 9,
        relevanceCount: 11,
        focusTag: "Vivid contrast",
        sampleFeedback: [],
      },
    ],
  },
  {
    id: "hook-ai-education",
    topic: "Education & AI",
    taskType: "Task 2 · Discussion",
    promptText:
      "Some educators believe university essays should be written without digital editing tools, while others argue students must learn to write alongside automated software. Discuss both views and give your opinion.",
    hookTip:
      "Summarise both sides cleanly without exaggerating either view, then signal your position clearly.",
    samples: [
      {
        id: "sample-ae-1",
        authorLabel: "Sample writer · Edinburgh",
        text: "Automated writing software has sparked debate over how universities should assess independent thought. While some lecturers favour handwritten, tool-free tasks to verify authentic reasoning, others argue that excluding software leaves graduates unprepared for modern workplaces. In my view, separating foundational drafting from supervised editing solves both concerns.",
        clarityCount: 15,
        relevanceCount: 14,
        focusTag: "Balanced synthesis",
        sampleFeedback: [
          {
            id: "sfb-ae-1",
            authorLabel: "Sample writer · Mentor note",
            whatWorked: "All three sentences do distinct work: context, both perspectives, and a pragmatic thesis.",
            oneSuggestion: "Keep the word 'sparked debate' fresh by varying with 'prompted universities to reconsider...'",
          },
        ],
      },
      {
        id: "sample-ae-2",
        authorLabel: "Sample writer · Melbourne",
        text: "Digital grammar and drafting assistants are now embedded in everyday word processors. Critics warn that constant reliance weakens a student's ability to structure an argument unaided, whereas advocates view these tools as practical learning aids. I contend that unassisted drafting should remain central in early semesters before tools are introduced.",
        clarityCount: 10,
        relevanceCount: 12,
        focusTag: "Clear thesis boundary",
        sampleFeedback: [],
      },
      {
        id: "sample-ae-3",
        authorLabel: "Sample writer · Warsaw",
        text: "Whether academic writing should exclude automated tools has become an urgent curriculum question. Defenders of traditional assessment rightly value unassisted clarity, yet workplace communication increasingly involves software-assisted revision. Requiring unedited drafts alongside reflective edits offers a fair middle path.",
        clarityCount: 8,
        relevanceCount: 9,
        focusTag: "Practical middle path",
        sampleFeedback: [],
      },
    ],
  },
  {
    id: "hook-public-libraries",
    topic: "Community & Culture",
    taskType: "Task 2 · Agree / Disagree",
    promptText:
      "Even though digital books and online courses are widely available, local governments should continue investing in physical public libraries. To what extent do you agree or disagree?",
    hookTip:
      "Avoid clichés like 'Every coin has two sides'. Name the real function of physical libraries straight away.",
    samples: [
      {
        id: "sample-pl-1",
        authorLabel: "Sample writer · Dublin",
        text: "Although smartphones place millions of digital volumes within reach, physical libraries serve civic roles that screens cannot replicate. I strongly agree that municipal funding for neighbourhood branches remains essential because they provide quiet study spaces and equitable access to technology.",
        clarityCount: 13,
        relevanceCount: 13,
        focusTag: "Zero-cliché opener",
        sampleFeedback: [],
      },
      {
        id: "sample-pl-2",
        authorLabel: "Sample writer · Nairobi",
        text: "As councils tighten public budgets, some question the cost of maintaining physical library buildings in a digital era. However, libraries act as democratic shelters for students, jobseekers, and older residents, making continued investment vital.",
        clarityCount: 12,
        relevanceCount: 11,
        focusTag: "Strong concrete nouns",
        sampleFeedback: [],
      },
      {
        id: "sample-pl-3",
        authorLabel: "Sample writer · Singapore",
        text: "Online archives have lowered the barrier to reading, yet access to calm workspace and human guidance remains deeply unequal. Maintaining local libraries is therefore a sound long-term investment in community literacy rather than an outdated expense.",
        clarityCount: 10,
        relevanceCount: 12,
        focusTag: "Reframing value",
        sampleFeedback: [],
      },
    ],
  },
  {
    id: "hook-urban-cycling",
    topic: "Environment & Transport",
    taskType: "Task 2 · Problem / Solution",
    promptText:
      "Many cities encourage residents to cycle to work, yet commuter cycling rates remain low. What are the main barriers, and what practical measures could increase daily cycling?",
    hookTip:
      "Name the gap between policy encouragement and actual road experience, then preview both causes and fixes.",
    samples: [
      {
        id: "sample-uc-1",
        authorLabel: "Sample writer · Amsterdam",
        text: "Public campaigns urging commuters to cycle often fail when riders still have to share narrow lanes with heavy traffic. Low cycling uptake stems primarily from safety fears and sparse bike storage, yet protected lane networks and workplace shower facilities can shift habits quickly.",
        clarityCount: 14,
        relevanceCount: 15,
        focusTag: "Previewing both questions",
        sampleFeedback: [],
      },
      {
        id: "sample-uc-2",
        authorLabel: "Sample writer · Bogota",
        text: "Despite rising fuel prices and environmental awareness, most urban workers still avoid two-wheeled commutes. Fragmented cycle paths and unpredictable weather deter everyday riders, meaning cities must invest in continuous, physically separated lanes and secure transit-hub parking.",
        clarityCount: 11,
        relevanceCount: 11,
        focusTag: "Precise adjectives",
        sampleFeedback: [],
      },
      {
        id: "sample-uc-3",
        authorLabel: "Sample writer · Lyon",
        text: "Encouraging cycling through posters alone rarely persuades cautious commuters onto busy avenues. Addressing both physical road danger and end-of-trip theft risks through dedicated infrastructure offers far more reliable results.",
        clarityCount: 9,
        relevanceCount: 10,
        focusTag: "Concise two-sentence hook",
        sampleFeedback: [],
      },
    ],
  },
  {
    id: "hook-food-miles",
    topic: "Sustainability & Trade",
    taskType: "Task 2 · Two-Part",
    promptText:
      "Supermarkets increasingly sell fresh produce imported year-round from distant countries. Why has this become so common, and is it a positive or negative development?",
    hookTip:
      "Answer both prompts in miniature inside your opening—one clause on why it happens, one sentence on your evaluation.",
    samples: [
      {
        id: "sample-fm-1",
        authorLabel: "Sample writer · Auckland",
        text: "Year-round supermarket shelves stocked with tropical fruit reflect both global cold-chain logistics and consumer expectations of constant variety. Although this availability widens household diets, I view heavy reliance on air-freighted produce as largely negative given its transport emissions and pressure on local growers.",
        clarityCount: 13,
        relevanceCount: 14,
        focusTag: "Both parts answered cleanly",
        sampleFeedback: [],
      },
      {
        id: "sample-fm-2",
        authorLabel: "Sample writer · Madrid",
        text: "Advances in refrigerated shipping and competitive retail pricing have turned seasonal crops into permanent fixtures. While cross-border trade supports farmers in exporting regions, discounting local harvests weakens rural resilience and rewards high-emission supply chains.",
        clarityCount: 10,
        relevanceCount: 11,
        focusTag: "Balanced cause & evaluation",
        sampleFeedback: [],
      },
      {
        id: "sample-fm-3",
        authorLabel: "Sample writer · Osaka",
        text: "Consumers accustomed to buying berries in midwinter rarely pause to consider the logistics behind them. Driven by retail competition and global freight efficiency, this convenience comes at an environmental and nutritional cost that outweighs its appeal.",
        clarityCount: 9,
        relevanceCount: 10,
        focusTag: "Engaging lead-in",
        sampleFeedback: [],
      },
    ],
  },
  {
    id: "hook-intergenerational-housing",
    topic: "Society & Demographics",
    taskType: "Task 2 · Opinion",
    promptText:
      "In many countries, young adults are living with their parents for longer than previous generations did. Is this a positive or negative trend for families and society?",
    hookTip:
      "Acknowledge economic reality first so your thesis feels empathetic and analytical rather than moralistic.",
    samples: [
      {
        id: "sample-ih-1",
        authorLabel: "Sample writer · Milan",
        text: "Steep entry-level rents and prolonged university study have made multi-generational households increasingly common among young adults. Although delayed independence can postpone personal autonomy, sharing housing costs and mutual care makes this arrangement broadly constructive when chosen freely.",
        clarityCount: 12,
        relevanceCount: 13,
        focusTag: "Measured qualifier ('when chosen freely')",
        sampleFeedback: [],
      },
      {
        id: "sample-ih-2",
        authorLabel: "Sample writer · Taipei",
        text: "Staying in the family home well into one's twenties is no longer an exception in major cities. While close proximity strengthens family ties and helps young earners build savings, it can also strain living space and slow the transition to independent adulthood.",
        clarityCount: 11,
        relevanceCount: 10,
        focusTag: "Clear dual-lens framing",
        sampleFeedback: [],
      },
      {
        id: "sample-ih-3",
        authorLabel: "Sample writer · Montreal",
        text: "Rising housing prices have quietly reshaped the timeline of adult independence. Despite the obvious financial relief of shared roofs, this trend highlights troubling affordability gaps that place extra strain on retiring parents.",
        clarityCount: 10,
        relevanceCount: 12,
        focusTag: "Policy-aware thesis",
        sampleFeedback: [],
      },
    ],
  },
];

export interface MicroChallengeItem {
  id: string;
  type: MicroChallengeType;
  typeLabel: string;
  estimatedMinutes: number;
  title: string;
  instruction: string;
  sourceSentence: string;
  options?: string[];
  correctOptionIndex?: number;
  sampleAnswer: string;
  explanation: string;
}

export const MICRO_CHALLENGES: MicroChallengeItem[] = [
  {
    id: "mc-vocab-1",
    type: "vocabulary",
    typeLabel: "Vocabulary",
    estimatedMinutes: 2,
    title: "Trade a vague intensifier for precise academic tone",
    instruction:
      "Choose the natural replacement for 'very big problem' in a formal Task 2 essay on housing.",
    sourceSentence:
      "Affordable housing has become a very big problem for young nurses and teachers.",
    options: [
      "a pressing civic challenge",
      "a gigantic headache",
      "an enormously huge crisis",
      "a mega trouble",
    ],
    correctOptionIndex: 0,
    sampleAnswer:
      "Affordable housing has become a pressing civic challenge for young nurses and teachers.",
    explanation:
      "'Pressing civic challenge' conveys urgency and public policy relevance without sounding informal or overblown.",
  },
  {
    id: "mc-vocab-2",
    type: "vocabulary",
    typeLabel: "Vocabulary",
    estimatedMinutes: 2,
    title: "Precision verb for reducing harm",
    instruction:
      "Pick the verb that collocates naturally with 'the economic shock of automation'.",
    sourceSentence:
      "Early retraining grants can make the economic shock of automation smaller.",
    options: [
      "cushion",
      "shrinken",
      "cancelize",
      "downgrade",
    ],
    correctOptionIndex: 0,
    sampleAnswer:
      "Early retraining grants can cushion the economic shock of automation.",
    explanation:
      "'Cushion the shock / impact' is an accurate, idiomatic academic metaphor often rewarded at Band 7.5–8.5.",
  },
  {
    id: "mc-grammar-1",
    type: "grammar_transformation",
    typeLabel: "Grammar Transformation",
    estimatedMinutes: 3,
    title: "Combine two choppy sentences with 'whereas'",
    instruction:
      "Rewrite both sentences into one balanced contrast sentence using 'whereas' or 'while'.",
    sourceSentence:
      "Urban rail lines receive steady upgrades. Rural bus routes are frequently cut.",
    sampleAnswer:
      "While urban rail lines receive steady upgrades, rural bus routes are frequently curtailed.",
    explanation:
      "Subordinating one clause with 'While' or 'Whereas' eliminates choppy pacing and signals controlled complex grammar.",
  },
  {
    id: "mc-grammar-2",
    type: "grammar_transformation",
    typeLabel: "Grammar Transformation",
    estimatedMinutes: 3,
    title: "Use a participle clause for cause and effect",
    instruction:
      "Join the cause and result concisely using '-ing' or 'resulting in'.",
    sourceSentence:
      "Many companies allow hybrid schedules. This reduces morning peak-hour traffic.",
    sampleAnswer:
      "Many companies now permit hybrid schedules, reducing morning peak-hour congestion.",
    explanation:
      "A comma + participle clause ('reducing...') flows smoothly and replaces repetitive 'This + verb' starters.",
  },
  {
    id: "mc-topic-1",
    type: "topic_sentence",
    typeLabel: "Topic Sentence",
    estimatedMinutes: 3,
    title: "Anchor a paragraph on green spaces",
    instruction:
      "Write a single clear topic sentence introducing the mental health benefit of urban parks (no examples yet).",
    sourceSentence:
      "Draft idea: Parks help people relax and feel less stressed when cities are noisy.",
    sampleAnswer:
      "Beyond ecological value, neighbourhood parks offer essential psychological relief from the pace of dense city life.",
    explanation:
      "A strong topic sentence states the single central claim clearly and leaves room for explanation and evidence afterward.",
  },
  {
    id: "mc-topic-2",
    type: "topic_sentence",
    typeLabel: "Topic Sentence",
    estimatedMinutes: 3,
    title: "Pivot cleanly to a counter-argument",
    instruction:
      "Write a topic sentence that introduces the financial downside of subsidising electric cars.",
    sourceSentence:
      "Draft idea: Electric car subsidies cost a lot of money and mostly help rich buyers.",
    sampleAnswer:
      "Nevertheless, direct purchase subsidies risk directing public funds toward higher-income households who could already afford electric vehicles.",
    explanation:
      "Starting with 'Nevertheless' signals the shift clearly, while keeping the claim focused and measurable.",
  },
  {
    id: "mc-collocation-1",
    type: "collocation",
    typeLabel: "Collocation",
    estimatedMinutes: 2,
    title: "Natural pairing with 'research'",
    instruction:
      "Select the verb that collocates naturally with 'longitudinal research'.",
    sourceSentence:
      "Universities need steady funding to ____ longitudinal research into sleep habits.",
    options: [
      "conduct",
      "manufacture",
      "operate",
      "perform out",
    ],
    correctOptionIndex: 0,
    sampleAnswer:
      "Universities need steady funding to conduct longitudinal research into sleep habits.",
    explanation:
      "In academic English, writers 'conduct' or 'carry out' research—never 'manufacture' or 'make' research.",
  },
  {
    id: "mc-collocation-2",
    type: "collocation",
    typeLabel: "Collocation",
    estimatedMinutes: 2,
    title: "Natural adjective before 'gap'",
    instruction:
      "Pick the adjective that pairs naturally with 'income gap'.",
    sourceSentence:
      "Unequal school funding can deepen a ____ income gap across generations.",
    options: [
      "widening",
      "fattening",
      "tall",
      "heavy",
    ],
    correctOptionIndex: 0,
    sampleAnswer:
      "Unequal school funding can deepen a widening income gap across generations.",
    explanation:
      "Gaps 'widen' or 'narrow' in formal prose; physical size adjectives like 'tall' or 'heavy' clash.",
  },
  {
    id: "mc-correction-1",
    type: "sentence_correction",
    typeLabel: "Sentence Correction",
    estimatedMinutes: 2,
    title: "Fix subject-verb agreement and countability",
    instruction:
      "Repair the two grammar slips in this Task 2 draft sentence.",
    sourceSentence:
      "Many peoples believes that modern equipments always improve productivity.",
    sampleAnswer:
      "Many people believe that modern equipment always improves productivity.",
    explanation:
      "'People' is already plural (taking 'believe'), and 'equipment' is uncountable (no '-s', paired with singular 'improves').",
  },
  {
    id: "mc-correction-2",
    type: "sentence_correction",
    typeLabel: "Sentence Correction",
    estimatedMinutes: 2,
    title: "Repair a comma splice cleanly",
    instruction:
      "Fix the comma splice between these two independent clauses.",
    sourceSentence:
      "Airfares fell sharply in the 2010s, many tourists began taking shorter weekend flights.",
    sampleAnswer:
      "Because airfares fell sharply in the 2010s, many tourists began taking shorter weekend flights.",
    explanation:
      "Two complete clauses joined only by a comma create a comma splice. Adding 'Because', a semicolon, or ', so' restores clean syntax.",
  },
];
