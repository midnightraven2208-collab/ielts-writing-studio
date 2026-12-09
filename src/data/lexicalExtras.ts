export interface ParaphraseChallenge {
  id: string;
  topic: string;
  originalQuestion: string;
  focusTrap: string;
  models: Array<{
    text: string;
    whyItWorks: string;
    keyShift: string;
  }>;
}

export const PARAPHRASE_CHALLENGES: ParaphraseChallenge[] = [
  {
    id: "para-1",
    topic: "Cities & Transport",
    originalQuestion:
      "Some people think governments should spend more money on railways rather than roads. To what extent do you agree or disagree?",
    focusTrap:
      "Avoid swapping every noun clumsily ('railroads', 'automotive paths'). Change grammar structure + focus on 'public budget priorities'.",
    models: [
      {
        text: "There is ongoing debate over whether public transport budgets should prioritise expanding rail networks over building and widening highways.",
        whyItWorks:
          "Shifts 'spend more money on' → 'prioritise ... budgets' and flips the clause into an impersonal opening.",
        keyShift: "prioritise expanding rail networks over highways",
      },
      {
        text: "Opinions differ on whether state funding is better directed toward passenger and freight rail rather than road infrastructure.",
        whyItWorks:
          "Keeps core technical nouns ('rail', 'road') clear while varying the framing cleanly.",
        keyShift: "direct state funding toward rail rather than road infrastructure",
      },
    ],
  },
  {
    id: "para-2",
    topic: "Work & Remote Flexibility",
    originalQuestion:
      "Nowadays, more companies allow employees to work from home several days a week. Do the advantages outweigh the disadvantages?",
    focusTrap:
      "Drop 'Nowadays' and 'allow employees' repetition; turn the action into a noun phrase ('hybrid working arrangements').",
    models: [
      {
        text: "An increasing number of employers now offer hybrid arrangements that let staff split their week between home and the office.",
        whyItWorks:
          "Replaces generic 'nowadays, more companies' with crisp 'An increasing number of employers'.",
        keyShift: "hybrid working arrangements",
      },
      {
        text: "Flexible remote-work policies have become commonplace across white-collar industries, raising questions about whether their gains exceed their drawbacks.",
        whyItWorks:
          "Combines context and the essay question seamlessly in one natural sentence.",
        keyShift: "gains exceed their drawbacks",
      },
    ],
  },
  {
    id: "para-3",
    topic: "Education & Arts",
    originalQuestion:
      "Some educators believe music and art should be optional at secondary school so teenagers can focus on science and mathematics.",
    focusTrap:
      "Do not paraphrase 'science and mathematics' as 'logical subjects' or 'teenagers' as 'adolescent human beings'. Keep plain nouns crisp.",
    models: [
      {
        text: "It is sometimes argued that creative subjects ought to become electives in high school so students can devote greater time to STEM fields.",
        whyItWorks:
          "Groups music & art naturally as 'creative subjects' and uses passive framing smoothly.",
        keyShift: "devote greater time to creative electives vs STEM",
      },
      {
        text: "A recurring curriculum debate asks whether secondary pupils would benefit from dropping compulsory arts in favour of deeper scientific and mathematical study.",
        whyItWorks:
          "Turns nouns into adjectives ('scientific and mathematical study')—an easy Band 8 grammatical shift.",
        keyShift: "compulsory arts vs deeper scientific study",
      },
    ],
  },
  {
    id: "para-4",
    topic: "Environment & Packaging",
    originalQuestion:
      "Plastic waste continues to rise despite public recycling campaigns. What are the main causes of this problem, and what measures could tackle it?",
    focusTrap:
      "Avoid writing 'Plastic rubbish keeps going up'. Pair 'plastic waste' with 'accumulate' or 'packaging consumption'.",
    models: [
      {
        text: "Single-use plastic continues to accumulate globally even though household recycling schemes have become widespread.",
        whyItWorks:
          "Uses precise verb 'accumulate' and contrasts cleanly with 'even though'.",
        keyShift: "single-use plastic continues to accumulate",
      },
      {
        text: "Despite years of public awareness drives, discarded packaging volumes keep climbing, prompting calls for both structural causes and policy remedies to be examined.",
        whyItWorks:
          "Natural noun substitution ('public recycling campaigns' → 'awareness drives', 'waste' → 'discarded packaging').",
        keyShift: "discarded packaging volumes keep climbing",
      },
    ],
  },
  {
    id: "para-5",
    topic: "Ageing Populations",
    originalQuestion:
      "In many countries, people are living longer than ever before. What challenges does this create for individuals and governments?",
    focusTrap:
      "Don't replace 'old people' with 'the aged elders'. Use 'older citizens', 'longer life expectancy', or 'an ageing demographic'.",
    models: [
      {
        text: "Rising life expectancy across much of the world presents distinct financial and healthcare pressures for both households and public budgets.",
        whyItWorks:
          "Converts 'living longer' into the crisp nominal phrase 'Rising life expectancy'.",
        keyShift: "rising life expectancy presents fiscal pressures",
      },
      {
        text: "As populations age rapidly in industrialised nations, families and policymakers alike face growing questions over pensions and long-term care.",
        whyItWorks:
          "Unpacks 'challenges' gently into concrete domains without over-answering.",
        keyShift: "as populations age, pressures over pensions and care grow",
      },
    ],
  },
  {
    id: "para-6",
    topic: "News & Social Media",
    originalQuestion:
      "Young people today increasingly get their news from short social-media clips rather than traditional newspapers. Is this a positive or negative development?",
    focusTrap:
      "Keep 'news' as 'news'—don't invent 'current happenings'! Vary the delivery channel ('algorithmic feeds' vs 'print outlets').",
    models: [
      {
        text: "Younger audiences now turn primarily to brief social-media videos for current affairs rather than established print or broadcast journalism.",
        whyItWorks:
          "Natural contrast between 'brief social-media videos' and 'established journalism'.",
        keyShift: "turn primarily to brief videos rather than established journalism",
      },
      {
        text: "Algorithmic social feeds have largely overtaken legacy newspapers as the main news source for young adults.",
        whyItWorks:
          "Active verb 'overtaken' makes the comparison immediate and vivid.",
        keyShift: "algorithmic feeds have overtaken legacy newspapers",
      },
    ],
  },
];

export type RegisterStop = "informal" | "neutral" | "formal";

export interface RegisterItem {
  id: string;
  idea: string;
  informal: {
    sentence: string;
    note: string;
  };
  neutral: {
    sentence: string;
    note: string;
  };
  formal: {
    sentence: string;
    note: string;
  };
}

export const REGISTER_ITEMS: RegisterItem[] = [
  {
    id: "reg-cars",
    idea: "Cars polluting city air",
    informal: {
      sentence:
        "Loads of cars in town make the air super dirty for everyone walking around.",
      note: "Natural in casual speech or an informal letter to a friend; too conversational for Task 2.",
    },
    neutral: {
      sentence:
        "Heavy car traffic seriously worsens air quality for inner-city residents and pedestrians.",
      note: "Clear, direct, and ideal for body sentences when explaining a concrete cause.",
    },
    formal: {
      sentence:
        "Sustained private-vehicle congestion markedly degrades urban air quality across densely populated districts.",
      note: "Measured academic phrasing using precise collocations ('degrades urban air quality').",
    },
  },
  {
    id: "reg-phones",
    idea: "Children using screens before bed",
    informal: {
      sentence:
        "Kids stay up way too late scrolling on their phones and end up exhausted in class.",
      note: "Warm spoken idiom ('way too late', 'scrolling')—great for dialogue, casual for academic essays.",
    },
    neutral: {
      sentence:
        "Children who use smartphones late at night often struggle to concentrate at school the next morning.",
      note: "Balanced everyday academic English—nothing forced, completely readable.",
    },
    formal: {
      sentence:
        "Evening exposure to handheld screens disrupts adolescent sleep cycles and diminishes classroom attentiveness.",
      note: "Concise nominalisation ('Evening exposure') that links two effects cleanly.",
    },
  },
  {
    id: "reg-money",
    idea: "Government spending on public transit",
    informal: {
      sentence:
        "The government ought to put tons more cash into buses and trains right away.",
      note: "'Tons more cash' belongs strictly to friendly conversation.",
    },
    neutral: {
      sentence:
        "Governments should direct greater public funding toward reliable bus and rail networks.",
      note: "Clear, natural Band 7.5–8.0 sentence without stiffness.",
    },
    formal: {
      sentence:
        "Municipal authorities ought to allocate sustained capital investment to high-capacity public transit.",
      note: "Polished policy register—best paired with concrete examples so it stays grounded.",
    },
  },
  {
    id: "reg-stress",
    idea: "Long working hours & burnout",
    informal: {
      sentence:
        "Working overtime every week totally burns people out and ruins family time.",
      note: "'Totally burns out' is vivid in speech and informal GT letters.",
    },
    neutral: {
      sentence:
        "Frequent overtime leaves employees exhausted and cuts into valuable family life.",
      note: "Strong active verbs ('leaves', 'cuts into') keep the tone steady and clear.",
    },
    formal: {
      sentence:
        "Chronic overwork erodes employee wellbeing and undermines sustained household stability.",
      note: "High lexical precision while remaining readable and jargon-free.",
    },
  },
  {
    id: "reg-old",
    idea: "Supporting older residents",
    informal: {
      sentence:
        "Old folks often get lonely when their children move away to big cities for work.",
      note: "Affectionate conversational tone—avoid 'old folks' in academic writing.",
    },
    neutral: {
      sentence:
        "Older adults can experience social isolation when younger relatives relocate for employment.",
      note: "Respectful, clear, and completely natural in both Task 2 and semi-formal writing.",
    },
    formal: {
      sentence:
        "Ageing residents face heightened risks of social isolation as rural-to-urban labour migration accelerates.",
      note: "Connects individual experience directly to demographic shift.",
    },
  },
  {
    id: "reg-fix",
    idea: "Addressing housing costs",
    informal: {
      sentence:
        "Cities need to fix crazy rent prices before normal workers get priced out.",
      note: "Punchy and emotional—works in a friendly letter complaining about local rent.",
    },
    neutral: {
      sentence:
        "Cities must curb steep rent increases so essential workers can afford to live near their jobs.",
      note: "Direct, human, and effective—shows empathy alongside policy clarity.",
    },
    formal: {
      sentence:
        "Municipal planners must expand affordable residential supply to prevent essential workers from being priced out of urban centres.",
      note: "Solution-oriented policy language with natural academic collocations.",
    },
  },
  {
    id: "reg-learn",
    idea: "Learning practical life skills at school",
    informal: {
      sentence:
        "Schools should teach handy everyday stuff like budgeting instead of just test facts.",
      note: "'Handy stuff' signals casual conversation.",
    },
    neutral: {
      sentence:
        "Secondary schools should cover practical skills such as personal budgeting alongside academic exams.",
      note: "Clean contrast ('alongside') without unnecessary complexity.",
    },
    formal: {
      sentence:
        "Secondary curricula would benefit from integrating foundational financial literacy alongside traditional examination subjects.",
      note: "Cautious modal phrasing ('would benefit from') suited to opinion essays.",
    },
  },
  {
    id: "reg-letter",
    idea: "Requesting a repair or change (GT Task 1 lens)",
    informal: {
      sentence:
        "Hey, could you possibly sort out that broken heater before it gets freezing?",
      note: "Warm, polite informal request to a housemate or friend.",
    },
    neutral: {
      sentence:
        "Could you please arrange for someone to repair the heating system before next week?",
      note: "Semi-formal register—courteous and direct for a landlord or colleague.",
    },
    formal: {
      sentence:
        "I would be grateful if you could schedule an urgent inspection of the heating unit at your earliest convenience.",
      note: "Classic formal General Training letter closing request.",
    },
  },
];

export interface WordFamilyNode {
  pos: "Noun" | "Verb" | "Adjective" | "Adverb";
  word: string;
  note: string;
  example: string;
}

export interface WordFamilyTreeData {
  id: string;
  root: string;
  coreMeaning: string;
  nodes: WordFamilyNode[];
}

export const WORD_FAMILY_TREES: WordFamilyTreeData[] = [
  {
    id: "wf-sustain",
    root: "SUSTAIN",
    coreMeaning: "Keep going steadily over the long term without exhausting resources or energy.",
    nodes: [
      {
        pos: "Verb",
        word: "sustain",
        note: "Maintain or support steadily over time",
        example: "Clean groundwater reserves can no longer sustain unchecked agricultural expansion.",
      },
      {
        pos: "Noun",
        word: "sustainability",
        note: "Long-term ecological or financial balance",
        example: "City planners now weigh housing growth against long-term environmental sustainability.",
      },
      {
        pos: "Adjective",
        word: "sustainable / sustained",
        note: "'sustainable' = eco-friendly / viable; 'sustained' = continuous over time",
        example: "Sustained investment in bus corridors produces more sustainable commuter habits.",
      },
      {
        pos: "Adverb",
        word: "sustainably",
        note: "In a way that can continue without depletion",
        example: "Timber harvests certified as managed sustainably command steadier export prices.",
      },
    ],
  },
  {
    id: "wf-urban",
    root: "URBAN",
    coreMeaning: "Relating to towns and cities—vital for housing, traffic, and population prompts.",
    nodes: [
      {
        pos: "Adjective",
        word: "urban",
        note: "Located in or characteristic of a city",
        example: "Shaded pedestrian plazas cool dense urban neighbourhoods during heatwaves.",
      },
      {
        pos: "Noun",
        word: "urbanisation",
        note: "The demographic shift from countryside to cities",
        example: "Rapid urbanisation often outpaces municipal sewage and school capacity.",
      },
      {
        pos: "Verb",
        word: "urbanise",
        note: "Transform a rural area into a city district",
        example: "Coastal fishing villages urbanised dramatically once the port highway opened.",
      },
      {
        pos: "Noun",
        word: "suburban sprawl",
        note: "Related compound for low-density outward expansion",
        example: "Unchecked suburban sprawl lengthens daily car commutes.",
      },
    ],
  },
  {
    id: "wf-regulate",
    root: "REGULATE",
    coreMeaning: "Guide or restrict behaviour through formal rules and standards.",
    nodes: [
      {
        pos: "Verb",
        word: "regulate",
        note: "Control an activity by clear legal standards",
        example: "Independent agencies regulate food labelling to protect allergy sufferers.",
      },
      {
        pos: "Noun",
        word: "regulation",
        note: "Countable ('new regulations') or uncountable ('strict regulation')",
        example: "Consistent regulation curbs river dumping far better than voluntary pledges.",
      },
      {
        pos: "Adjective",
        word: "regulatory",
        note: "Describing oversight bodies, rules, or frameworks",
        example: "Clear regulatory oversight builds public confidence in digital banking.",
      },
      {
        pos: "Noun",
        word: "deregulation",
        note: "Removing state restrictions (great for nuance)",
        example: "Sudden fare deregulation lowered ticket prices briefly before rural routes disappeared.",
      },
    ],
  },
  {
    id: "wf-consume",
    root: "CONSUME",
    coreMeaning: "Use up energy, food, goods, or media over time.",
    nodes: [
      {
        pos: "Verb",
        word: "consume",
        note: "Slightly more formal than 'use' or 'eat' when discussing scale",
        example: "Older appliances consume nearly twice as much standby electricity.",
      },
      {
        pos: "Noun",
        word: "consumption",
        note: "The amount used (energy, sugar, media); avoid 'consumation'",
        example: "Time-of-use billing encourages households to shift peak electricity consumption.",
      },
      {
        pos: "Noun",
        word: "consumerism",
        note: "Culture centred on buying ever more material goods",
        example: "Repair cafes offer a quiet counterpoint to disposable consumerism.",
      },
      {
        pos: "Adjective",
        word: "time-consuming",
        note: "Compound adjective meaning requiring considerable time",
        example: "Cross-town bus transfers remain frustratingly time-consuming for shift workers.",
      },
    ],
  },
  {
    id: "wf-innovate",
    root: "INNOVATE",
    coreMeaning: "Introduce practical new ideas, methods, or technologies.",
    nodes: [
      {
        pos: "Verb",
        word: "innovate",
        note: "Develop genuinely new processes or products",
        example: "Clean-energy startups innovate rapidly when guaranteed predictable grid access.",
      },
      {
        pos: "Noun",
        word: "innovation",
        note: "Uncountable for the process; countable ('medical innovations') for breakthroughs",
        example: "Public research grants often fund foundational science long before commercial innovation.",
      },
      {
        pos: "Adjective",
        word: "innovative",
        note: "Creative and forward-looking in practice",
        example: "Modular timber construction offers an innovative way to speed up mid-rise housing.",
      },
      {
        pos: "Adverb",
        word: "innovatively",
        note: "In an inventive, resourceful way",
        example: "Several port cities have innovatively repurposed disused warehouses into workshops.",
      },
    ],
  },
  {
    id: "wf-equity",
    root: "EQUITY",
    coreMeaning: "Fairness of access and opportunity across different backgrounds.",
    nodes: [
      {
        pos: "Noun",
        word: "equity / inequality",
        note: "Fairness vs unequal gaps in wealth or opportunity",
        example: "Regional broadband investment advances educational equity beyond capital cities.",
      },
      {
        pos: "Adjective",
        word: "equitable",
        note: "Fair and impartial—slightly warmer and sharper than 'equal' when needs differ",
        example: "Income-tiered transit passes offer a more equitable model than flat fares.",
      },
      {
        pos: "Adverb",
        word: "equitably",
        note: "Distributed fairly according to need or contribution",
        example: "Public parks ensure green space is shared equitably across dense districts.",
      },
      {
        pos: "Adjective",
        word: "inequitable",
        note: "Unfairly tilted against specific communities",
        example: "Funding schools solely via local property taxes creates inequitable classroom resources.",
      },
    ],
  },
  {
    id: "wf-productive",
    root: "PRODUCTIVE",
    coreMeaning: "Achieving meaningful, valuable output cleanly and efficiently.",
    nodes: [
      {
        pos: "Noun",
        word: "productivity",
        note: "Output generated per hour worked",
        example: "Reliable regional trains lift overall economic productivity.",
      },
      {
        pos: "Adjective",
        word: "productive",
        note: "Yielding useful results (meetings, study hours, land)",
        example: "Protected four-hour morning blocks enable deeply productive analytical work.",
      },
      {
        pos: "Adjective",
        word: "counterproductive",
        note: "High-value IELTS word meaning producing the opposite of the intended result",
        example: "Punitive fines on struggling borrowers often prove counterproductive.",
      },
      {
        pos: "Adverb",
        word: "productively",
        note: "In a way that yields real progress",
        example: "Smaller seminar groups let shy students participate more productively.",
      },
    ],
  },
  {
    id: "wf-congest",
    root: "CONGEST",
    coreMeaning: "Crowd roads, cities, or airways beyond comfortable capacity.",
    nodes: [
      {
        pos: "Noun",
        word: "congestion",
        note: "Uncountable noun for severe crowding or gridlock",
        example: "Dedicated cycle highways have eased morning congestion near central stations.",
      },
      {
        pos: "Adjective",
        word: "congested",
        note: "Blocked with slow-moving vehicles or crowds",
        example: "Delivery vans stall for hours on congested inner-ring roads.",
      },
      {
        pos: "Verb",
        word: "decongest",
        note: "Relieve crowding across a transport corridor",
        example: "Ring-rail links help decongest downtown terminal stations.",
      },
      {
        pos: "Noun",
        word: "bottleneck",
        note: "Concrete metaphor for a narrow choke-point in a system",
        example: "Single-lane bridges act as daily bottlenecks for regional freight.",
      },
    ],
  },
];

export interface WordExplanationPayload {
  meaning: string;
  registerNote: string;
  naturalCollocations: string[];
  exampleSentence: string;
  commonPitfall: string;
}

export function buildDemoWordExplanation(term: string): WordExplanationPayload {
  const clean = term.trim() || "mitigate";
  return {
    meaning: `Demo preview for "${clean}": connect a Gemini API key in environment secrets to generate live explanations, register notes, and custom IELTS examples for any phrase you type.`,
    registerNote:
      "Works best when matched thoughtfully to your task register—check whether the phrasing feels natural in calm academic prose before adding it to an essay.",
    naturalCollocations: [
      `${clean} (check surrounding verb/noun fit)`,
      "Pair with concrete actors rather than vague 'people'",
      "Verify countable vs uncountable grammar",
    ],
    exampleSentence: `Writers strengthen clarity when they test "${clean}" inside a specific, everyday policy sentence first.`,
    commonPitfall:
      "Avoid forcing unfamiliar synonyms purely to sound advanced—accuracy and natural collocation count more.",
  };
}
