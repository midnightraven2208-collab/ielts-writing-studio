export type ClicheCategory = "opening" | "idiom" | "transition" | "claim";

export interface ClicheAlternative {
  phrase: string;
  whenItFits: string;
  example: string;
}

export interface ClichePracticeItem {
  prompt: string;
  options: string[];
  bestIndex: number;
  explanation: string;
}

export interface ClicheEntry {
  id: string;
  phrase: string;
  variants: string[]; // case-insensitive substrings / patterns for Ghost mode
  category: ClicheCategory;
  epitaph: string;
  yearsServed: string;
  whyOverused: string;
  whyItWeakens: string;
  honestNuance: string;
  alternatives: ClicheAlternative[];
  practice: ClichePracticeItem;
}

export const CLICHE_GRAVEYARD_ENTRIES: ClicheEntry[] = [
  {
    id: "every-coin",
    phrase: "Every coin has two sides",
    variants: ["every coin has two sides", "every coin has 2 sides", "two sides of a coin"],
    category: "idiom",
    epitaph: "Rested after 400,000 Task 2 introductions.",
    yearsServed: "1998 – 2026",
    whyOverused:
      "Memorised in test-prep templates as a universal hook for advantages/disadvantages or discussion essays.",
    whyItWeakens:
      "Examiners recognise it instantly as pre-packaged filler. It announces that a topic has upsides and downsides without naming either of them.",
    honestNuance:
      "There is nothing grammatically wrong with this proverb—it simply belongs to casual conversation rather than concise academic prose.",
    alternatives: [
      {
        phrase: "carries both measurable benefits and practical drawbacks",
        whenItFits: "In a thesis statement introducing an advantages/disadvantages essay.",
        example:
          "Expanding remote work carries both measurable cost savings and risks of social isolation.",
      },
      {
        phrase: "presents a genuine trade-off between X and Y",
        whenItFits: "When two competing priorities actually clash (e.g. speed vs safety).",
        example:
          "Subsidising domestic flights presents a genuine trade-off between regional connectivity and carbon targets.",
      },
      {
        phrase: "offers clear gains, though not without unintended costs",
        whenItFits: "When you lean slightly toward one side while acknowledging nuance.",
        example:
          "Automated grading offers clear gains in turnaround speed, though not without unintended fairness costs.",
      },
    ],
    practice: {
      prompt:
        "Choose the clearest academic replacement for: 'Every coin has two sides when cities ban older cars.'",
      options: [
        "Banning older cars offers clear air-quality gains, though it burdens lower-income commuters.",
        "Every coin has two sides, and older cars in cities are a mixed bag.",
        "There are two faces to the coin of banning older vehicles in modern towns.",
      ],
      bestIndex: 0,
      explanation:
        "Naming the exact benefit (air quality) and exact drawback (commuter cost) immediately shows Task Response.",
    },
  },
  {
    id: "in-a-nutshell",
    phrase: "In a nutshell",
    variants: ["in a nutshell"],
    category: "transition",
    epitaph: "Cracked open once too often in final paragraphs.",
    yearsServed: "2001 – 2026",
    whyOverused:
      "Taught as a friendly synonym for 'In conclusion', especially by students trying to avoid repeating 'To conclude'.",
    whyItWeakens:
      "The tone is conversational and playful—closer to a podcast summary than an analytical essay conclusion.",
    honestNuance:
      "In an informal General Training letter to a friend, 'in a nutshell' is completely natural! In Academic Task 2, a calm closing marker works far better.",
    alternatives: [
      {
        phrase: "On balance",
        whenItFits: "When weighing competing arguments before stating your final judgement.",
        example:
          "On balance, targeted congestion charges reduce peak delays more fairly than blanket bans.",
      },
      {
        phrase: "Ultimately",
        whenItFits: "To signal your core takeaway cleanly without sounding robotic.",
        example:
          "Ultimately, preventive healthcare spending lowers hospital strain over the long term.",
      },
      {
        phrase: "Taken together",
        whenItFits: "When synthesising two body paragraphs into one concluding claim.",
        example:
          "Taken together, rising housing costs and stagnant wages explain why young families delay homeownership.",
      },
    ],
    practice: {
      prompt: "Which closing transition fits a balanced Academic Task 2 conclusion best?",
      options: [
        "In a nutshell, public libraries still deserve funding.",
        "On balance, public libraries remain vital community infrastructure.",
        "Long story short, libraries ought to stay open.",
      ],
      bestIndex: 1,
      explanation:
        "'On balance' signals reasoned judgement in an understated academic register.",
    },
  },
  {
    id: "nowadays",
    phrase: "Nowadays",
    variants: ["nowadays"],
    category: "opening",
    epitaph: "Started 72% of all essays before the writer had coffee.",
    yearsServed: "1995 – 2026",
    whyOverused:
      "It is an effortless first word whenever a prompt mentions modern society, work, or technology.",
    whyItWeakens:
      "It blurs time frames—does it mean the last five years, or the last fifty? Jumping straight into the concrete actor or trend reads more sharply.",
    honestNuance:
      "'Nowadays' is completely fine English when contrasting a grandparent's era with today in casual speech, though sparing use is wiser in formal essays.",
    alternatives: [
      {
        phrase: "In recent decades",
        whenItFits: "When describing a gradual shift such as urbanisation or ageing populations.",
        example:
          "In recent decades, average household sizes have shrunk across most industrialised cities.",
      },
      {
        phrase: "Across many contemporary workplaces",
        whenItFits: "When anchoring the timeframe to a specific setting.",
        example:
          "Across many contemporary workplaces, asynchronous messaging has replaced brief hallway conversations.",
      },
      {
        phrase: "(Omit the time marker and open with the subject)",
        whenItFits: "When the present tense already tells the reader it happens now.",
        example:
          "Urban commuters increasingly rely on app-based bicycles for short last-mile journeys.",
      },
    ],
    practice: {
      prompt: "Which opening avoids vague filler while keeping natural rhythm?",
      options: [
        "Nowadays, many universities record their lectures online.",
        "Many universities now make recorded lectures available online as standard practice.",
        "In these modern days, lectures are recorded on the internet.",
      ],
      bestIndex: 1,
      explanation:
        "Starting directly with 'Many universities now...' feels crisp, specific, and natural.",
    },
  },
  {
    id: "since-the-dawn-of-time",
    phrase: "Since the dawn of time",
    variants: [
      "since the dawn of time",
      "since the beginning of time",
      "from the dawn of human history",
    ],
    category: "opening",
    epitaph: "Wait—did Bronze Age farmers really worry about remote work?",
    yearsServed: "Prehistory – 2026",
    whyOverused:
      "Used to make an essay opening sound dramatic and sweeping regardless of the actual topic.",
    whyItWeakens:
      "Sweeping exaggerations erode credibility right at sentence one—especially when the prompt is about smartphones, air travel, or school uniforms.",
    honestNuance:
      "Poetic exaggeration has its place in speeches or storytelling, yet IELTS rewards grounded, defensible claims.",
    alternatives: [
      {
        phrase: "For much of modern history",
        whenItFits: "When tracing an established social norm like classroom schooling or print news.",
        example:
          "For much of modern history, formal qualifications functioned as the primary filter for white-collar hiring.",
      },
      {
        phrase: "Throughout recent generations",
        whenItFits: "For shifts in family structure, diet, or work habits.",
        example:
          "Throughout recent generations, extended households have gradually given way to smaller nuclear homes.",
      },
      {
        phrase: "Long before digital platforms emerged",
        whenItFits: "When contrasting an older practice with a new technological shift.",
        example:
          "Long before digital platforms emerged, local marketplaces anchored neighbourhood social life.",
      },
    ],
    practice: {
      prompt: "Pick the grounded opener for an essay about public museums:",
      options: [
        "Since the dawn of time, humanity has adored visiting museums.",
        "For over two centuries, public museums have preserved civic history and scientific curiosity.",
        "From the earliest cavemen onward, art galleries shaped our souls.",
      ],
      bestIndex: 1,
      explanation:
        "Accurate historical scope ('For over two centuries') sounds authoritative rather than theatrical.",
    },
  },
  {
    id: "last-but-not-least",
    phrase: "Last but not least",
    variants: ["last but not least"],
    category: "transition",
    epitaph: "Politely dismissed from its fourth consecutive body paragraph.",
    yearsServed: "1999 – 2026",
    whyOverused:
      "Borrowed from spoken award speeches and applied mechanically before the final point in a list.",
    whyItWeakens:
      "It signals sequential listing rather than logical progression—and sounds slightly folksy in an analytical argument.",
    honestNuance:
      "Perfectly warm in a thank-you toast or semi-formal speech; in formal writing, showing *why* the final point matters works better.",
    alternatives: [
      {
        phrase: "Equally consequential is",
        whenItFits: "When your final point carries comparable weight to earlier points.",
        example:
          "Equally consequential is the loss of informal mentoring when junior staff work exclusively from home.",
      },
      {
        phrase: "A further, often overlooked factor is",
        whenItFits: "When introducing a subtler closing reason.",
        example:
          "A further, often overlooked factor is how reliable night buses support shift workers.",
      },
      {
        phrase: "Finally, from a long-term perspective,",
        whenItFits: "When shifting from immediate effects to lasting consequences.",
        example:
          "Finally, from a long-term perspective, soil degradation threatens regional food prices.",
      },
    ],
    practice: {
      prompt: "Which phrase introduces a final supporting point with real analytical purpose?",
      options: [
        "Last but not least, green parks lower summer street temperatures.",
        "Equally important, urban tree canopies measurably lower summer street temperatures.",
        "To finish my third point, last and never least, parks cool cities.",
      ],
      bestIndex: 1,
      explanation:
        "'Equally important' connects the point logically by importance rather than spoken idiom.",
    },
  },
  {
    id: "goes-without-saying",
    phrase: "It goes without saying",
    variants: ["it goes without saying", "needless to say"],
    category: "claim",
    epitaph: "If it went without saying, nobody needed to type it.",
    yearsServed: "2000 – 2026",
    whyOverused:
      "Writers use it to sound confident before stating something obvious like 'health is important'.",
    whyItWeakens:
      "If a claim is truly obvious, stating it wastes precious words; if it is debatable, claiming 'it goes without saying' skips the evidence the examiner wants.",
    honestNuance:
      "Useful occasionally in spoken persuasion, but academic readers prefer evidence over assertions of obviousness.",
    alternatives: [
      {
        phrase: "Evidence consistently shows that",
        whenItFits: "When stating an established pattern before explaining why it matters.",
        example:
          "Evidence consistently shows that early literacy support narrows achievement gaps by secondary school.",
      },
      {
        phrase: "While few dispute that X matters,",
        whenItFits: "When conceding an obvious point briefly in order to pivot to your real argument.",
        example:
          "While few dispute that clean water is essential, funding mechanisms remain fiercely contested.",
      },
      {
        phrase: "A central consideration here is that",
        whenItFits: "When spotlighting a key premise clearly and calmly.",
        example:
          "A central consideration here is that rural clinics struggle to retain specialist nurses.",
      },
    ],
    practice: {
      prompt: "Choose the sentence that actually builds an academic argument:",
      options: [
        "It goes without saying that teachers matter a lot to children.",
        "While few dispute the value of dedicated teachers, manageable class sizes are what allow individual feedback.",
        "Needless to say, education is the key to everything.",
      ],
      bestIndex: 1,
      explanation:
        "Turning the obvious truth into a 'While...' concession lets you pivot straight to a sharp mechanism.",
    },
  },
  {
    id: "in-this-day-and-age",
    phrase: "In this day and age",
    variants: ["in this day and age", "in today's modern world", "in today's society"],
    category: "opening",
    epitaph: "Took five words to say 'today'—and still said less.",
    yearsServed: "1996 – 2026",
    whyOverused:
      "Easy syllable-padding that buys thinking time at the start of an introduction.",
    whyItWeakens:
      "Wordiness without precision slows down your thesis and feels like a memorised phrase.",
    honestNuance:
      "Natural in conversational emphasis ('In this day and age, you still need cash?'), yet clunky in formal prose.",
    alternatives: [
      {
        phrase: "Today",
        whenItFits: "Simple, direct, and never wrong when contrast with the past is needed.",
        example:
          "Today, consumers expect overnight delivery even for low-cost household items.",
      },
      {
        phrase: "Under current economic conditions",
        whenItFits: "When the reason lies in present-day costs, wages, or markets.",
        example:
          "Under current housing conditions, saving for a deposit takes dual-income households years.",
      },
      {
        phrase: "In an increasingly interconnected economy",
        whenItFits: "When globalisation or digital links are actually central to your point.",
        example:
          "In an increasingly interconnected economy, supply bottlenecks ripple across continents within days.",
      },
    ],
    practice: {
      prompt: "Which sentence trims filler and raises precision?",
      options: [
        "In this day and age, news travels very fast across the world.",
        "In an increasingly interconnected media landscape, unverified rumours cross borders within minutes.",
        "In today's modern society, information moves rapidly nowadays.",
      ],
      bestIndex: 1,
      explanation:
        "Naming the 'media landscape' and 'unverified rumours' adds genuine meaning instead of generic time-filler.",
    },
  },
  {
    id: "double-edged-sword",
    phrase: "A double-edged sword",
    variants: ["double-edged sword", "double edged sword", "two-edged sword"],
    category: "idiom",
    epitaph: "Sheathed gently after cutting through ten million AI essays.",
    yearsServed: "2002 – 2026",
    whyOverused:
      "A dramatic metaphor taught everywhere for technology, tourism, or social media topics.",
    whyItWeakens:
      "Overused metaphors lose vividness and read like clichés rather than original lexical resource.",
    honestNuance:
      "Not incorrect English—just far too predictable when an examiner sees it twenty times in one afternoon.",
    alternatives: [
      {
        phrase: "brings dual consequences",
        whenItFits: "Neutral academic framing for mixed outcomes.",
        example:
          "Mass tourism brings dual consequences: seasonal revenue alongside strained water supplies.",
      },
      {
        phrase: "yields uneven results",
        whenItFits: "When a policy helps one group while disadvantaging another.",
        example:
          "Congestion pricing yields uneven results unless affordable transit alternatives operate reliably.",
      },
      {
        phrase: "confers convenience at the expense of privacy",
        whenItFits: "Use 'at the expense of' to name the exact trade-off instead of a sword metaphor.",
        example:
          "Biometric check-in confers speed at the expense of sensitive personal data retention.",
      },
    ],
    practice: {
      prompt: "Replace 'Social media is a double-edged sword' with concrete precision:",
      options: [
        "Social media lowers barriers to civic organising while amplifying polarising misinformation.",
        "Social media is a sharp weapon that cuts both ways in modern times.",
        "Social media has two sides, one bright and one dark.",
      ],
      bestIndex: 0,
      explanation:
        "Specifying both effects immediately lifts Task Response and Lexical Resource.",
    },
  },
  {
    id: "rapid-development",
    phrase: "With the rapid development of",
    variants: [
      "with the rapid development of",
      "with the fast development of",
      "along with the rapid development of",
    ],
    category: "opening",
    epitaph: "Translated word-for-word into a million opening lines.",
    yearsServed: "2004 – 2026",
    whyOverused:
      "A direct calque from common essay-opening templates across several languages.",
    whyItWeakens:
      "Technology, medicine, or the economy rarely just 'develops rapidly' in the abstract—something specific changes.",
    honestNuance:
      "Grammatically acceptable, yet naming the actual change (automation, smartphone adoption, renewable grids) sounds markedly more authentic.",
    alternatives: [
      {
        phrase: "As [specific shift] has accelerated",
        whenItFits: "When describing an ongoing cause behind a social trend.",
        example:
          "As algorithmic hiring has accelerated, routine CV screening now relies heavily on keyword filtering.",
      },
      {
        phrase: "Driven by advances in",
        whenItFits: "When linking innovation cleanly to a concrete outcome.",
        example:
          "Driven by advances in battery storage, grid-scale solar power has become cost-competitive.",
      },
      {
        phrase: "The widespread adoption of",
        whenItFits: "Often it isn't invention that matters—it is everyday adoption.",
        example:
          "The widespread adoption of contactless payments has reduced cash handling for small retailers.",
      },
    ],
    practice: {
      prompt: "Choose the most natural academic opening:",
      options: [
        "With the rapid development of science and technology, people buy things online.",
        "The widespread adoption of mobile banking has transformed how households manage daily spending.",
        "With technology developing at a rapid pace, life becomes convenient.",
      ],
      bestIndex: 1,
      explanation:
        "'Widespread adoption of mobile banking' is specific, idiomatic English.",
    },
  },
  {
    id: "more-and-more",
    phrase: "More and more people",
    variants: ["more and more people", "more and more individuals", "more and more students"],
    category: "claim",
    epitaph: "Retired in favour of clearer verbs and quantifiers.",
    yearsServed: "1997 – 2026",
    whyOverused:
      "Translates directly from everyday speech when expressing an upward trend.",
    whyItWeakens:
      "Repeated across paragraphs, it sounds informal and repetitive—especially when stronger nouns or adverbs exist.",
    honestNuance:
      "Totally grammatical in speech or casual letters, yet slightly plain if it appears in every paragraph of a Band 7.5+ essay.",
    alternatives: [
      {
        phrase: "A growing proportion of [group]",
        whenItFits: "When referring to a share of commuters, graduates, or households.",
        example:
          "A growing proportion of university graduates now enter short-term project contracts.",
      },
      {
        phrase: "Increasingly, [specific group] are choosing to",
        whenItFits: "An adverb at the start keeps the sentence lean and active.",
        example:
          "Increasingly, mid-career workers are retraining in renewable-energy maintenance.",
      },
      {
        phrase: "Rising numbers of",
        whenItFits: "Great for concrete countable groups (applicants, residents, cyclists).",
        example:
          "Rising numbers of inner-city residents are turning balconies into productive herb gardens.",
      },
    ],
    practice: {
      prompt: "Select the smoothest upgrade for 'More and more people eat fast food':",
      options: [
        "More and more human beings consume fast food.",
        "Increasingly, time-pressed households rely on convenience meals.",
        "A lot of and a lot of residents buy takeaway.",
      ],
      bestIndex: 1,
      explanation:
        "'Time-pressed households rely on convenience meals' narrows the group and explains why.",
    },
  },
  {
    id: "indispensable-role",
    phrase: "Play an indispensable role",
    variants: [
      "play an indispensable role",
      "play a vital role in our daily life",
      "plays an important role in our life",
    ],
    category: "claim",
    epitaph: "Played every single role in every single essay since 2005.",
    yearsServed: "2005 – 2026",
    whyOverused:
      "Learners treat it as a Band-8 upgrade for 'is important', pasting it onto music, parks, cars, and smartphones alike.",
    whyItWeakens:
      "Saying something 'plays an indispensable role' hides *what it actually does*. Naming the function is far stronger.",
    honestNuance:
      "Fine once in a blue moon when something is genuinely essential (like clean water in sanitation), not for every topic.",
    alternatives: [
      {
        phrase: "underpins",
        whenItFits: "When one system quietly supports another (e.g. transit underpins employment access).",
        example:
          "Affordable childcare underpins higher workforce participation among young parents.",
      },
      {
        phrase: "serves as a cornerstone of",
        whenItFits: "For civic institutions like public libraries or primary healthcare.",
        example:
          "Preventive screening serves as a cornerstone of cost-effective public health.",
      },
      {
        phrase: "(State the concrete verb instead)",
        whenItFits: "Usually the best choice: replace 'plays a role' with the real action.",
        example:
          "Public transit links outer suburbs directly to hospital and university precincts.",
      },
    ],
    practice: {
      prompt: "Which sentence shows what parks actually do instead of claiming importance?",
      options: [
        "Urban parks play an indispensable role in people's lives.",
        "Urban parks absorb stormwater runoff and offer vital shade during heatwaves.",
        "Green areas play a very crucial and essential role nowadays.",
      ],
      bestIndex: 1,
      explanation:
        "Concrete verbs ('absorb', 'offer') make the argument tangible and persuasive.",
    },
  },
  {
    id: "broaden-horizons",
    phrase: "Broaden one's horizons",
    variants: ["broaden my horizons", "broaden their horizons", "broaden our horizons", "broaden horizons"],
    category: "idiom",
    epitaph: "Looked outward so long that nobody explained what they saw.",
    yearsServed: "2000 – 2026",
    whyOverused:
      "Reaches for travel, reading, language learning, or studying abroad prompts almost automatically.",
    whyItWeakens:
      "It substitutes a metaphor for an actual explanation of how travel or study changes someone's perspective.",
    honestNuance:
      "Charming and natural in an informal letter about an upcoming gap year, though vague in Task 2 analysis.",
    alternatives: [
      {
        phrase: "deepen cultural adaptability",
        whenItFits: "In essays on international study or multicultural workplaces.",
        example:
          "Exchange semesters help students deepen cultural adaptability and navigate unfamiliar communication norms.",
      },
      {
        phrase: "challenge unexamined assumptions",
        whenItFits: "When explaining *how* exposure to different viewpoints builds critical thinking.",
        example:
          "Reading translated literature can challenge unexamined assumptions about other societies.",
      },
      {
        phrase: "expose learners to unfamiliar problem-solving styles",
        whenItFits: "When linking travel or diversity to workplace or educational gains.",
        example:
          "Working in cross-border teams exposes engineers to unfamiliar problem-solving styles.",
      },
    ],
    practice: {
      prompt: "Pick the clear, concrete alternative to 'Travel broadens young people's horizons':",
      options: [
        "Independent travel builds adaptability by forcing young adults to navigate unfamiliar civic norms.",
        "Seeing the world widens everyone's mental horizons significantly.",
        "Travelling brings broadness to our daily outlook.",
      ],
      bestIndex: 0,
      explanation:
        "Explaining the mechanism ('forcing young adults to navigate...') raises Coherence and Task Response.",
    },
  },
  {
    id: "heated-debate",
    phrase: "Sparked a heated debate",
    variants: ["sparked a heated debate", "heated debate", "hotly debated issue"],
    category: "opening",
    epitaph: "Cooled gently after overheating for twenty years.",
    yearsServed: "2003 – 2026",
    whyOverused:
      "Used to paraphrase almost any Discussion ('Discuss both views') prompt.",
    whyItWeakens:
      "Most IELTS prompts are calm policy choices (libraries vs digital books, uniforms, transit fares)—calling them 'heated debates' feels melodramatic.",
    honestNuance:
      "Fits genuinely polarised political topics, but milder framing matches most IELTS essays better.",
    alternatives: [
      {
        phrase: "Opinions diverge over whether",
        whenItFits: "Calm, exact opener for a Discussion essay.",
        example:
          "Opinions diverge over whether municipal councils should subsidise cultural venues or prioritise roads.",
      },
      {
        phrase: "Policymakers remain divided on how best to",
        whenItFits: "When the prompt asks about government intervention or regulation.",
        example:
          "Policymakers remain divided on how best to curb single-use packaging without hurting small cafes.",
      },
      {
        phrase: "A persistent question in [field] is whether",
        whenItFits: "Refined, objective academic tone.",
        example:
          "A persistent question in urban planning is whether high-density towers ease or intensify housing stress.",
      },
    ],
    practice: {
      prompt: "Which opener sets an objective tone for a discussion essay?",
      options: [
        "Whether homework helps primary pupils has sparked a fiery, heated debate.",
        "Educators remain divided on whether daily homework benefits primary-aged children.",
        "Homework is a super hot topic debated fiercely everywhere.",
      ],
      bestIndex: 1,
      explanation:
        "'Educators remain divided on whether...' accurately identifies who disagrees and what the disagreement is.",
    },
  },
  {
    id: "in-conclusion-sum-up",
    phrase: "In conclusion, to sum up",
    variants: ["in conclusion, to sum up", "to sum up everything", "all in all, to conclude"],
    category: "transition",
    epitaph: "Two signposts nailed onto the very same post.",
    yearsServed: "2006 – 2026",
    whyOverused:
      "Writers sometimes stack two concluding markers hoping extra signposting boosts Cohesion.",
    whyItWeakens:
      "Redundant signposts add clutter and signal mechanical memorisation rather than genuine flow.",
    honestNuance:
      "One clean closing linker—such as 'In conclusion,' or 'On balance,'—is all you ever need.",
    alternatives: [
      {
        phrase: "In conclusion,",
        whenItFits: "Simple, timeless, and completely reliable on its own.",
        example:
          "In conclusion, pairing congestion charges with reliable regional rail offers the fairest path forward.",
      },
      {
        phrase: "To summarise,",
        whenItFits: "Clean when you briefly recap two distinct threads before stating your stance.",
        example:
          "To summarise, early language immersion improves recall without crowding out core numeracy.",
      },
      {
        phrase: "Overall,",
        whenItFits: "Works smoothly in both Academic Task 1 overviews and concise Task 2 endings.",
        example:
          "Overall, preventive investment yields stronger returns than emergency intervention alone.",
      },
    ],
    practice: {
      prompt: "Which closing sentence opens cleanly without stacked signposts?",
      options: [
        "In conclusion, to sum up all the above points, apprenticeships deserve parity.",
        "In conclusion, vocational apprenticeships merit the same funding priority as academic degrees.",
        "All in all, to finally conclude this essay, apprenticeships are good.",
      ],
      bestIndex: 1,
      explanation:
        "One crisp signpost lets the actual concluding idea shine.",
    },
  },
  {
    id: "cannot-be-ignored",
    phrase: "Cannot be ignored",
    variants: ["cannot be ignored", "can not be ignored", "must not be overlooked"],
    category: "claim",
    epitaph: "Looked straight at, then thoughtfully replaced with evidence.",
    yearsServed: "2001 – 2026",
    whyOverused:
      "Tacked onto the end of sentences ('Environmental harm cannot be ignored') instead of showing consequences.",
    whyItWeakens:
      "It tells the reader that something is serious instead of explaining *what happens if nothing changes*.",
    honestNuance:
      "Grammatically fine, yet specific consequences always persuade better than warnings.",
    alternatives: [
      {
        phrase: "carries long-term fiscal and health costs",
        whenItFits: "Name *who* pays the price when an issue goes unaddressed.",
        example:
          "Deferring bridge maintenance carries steep long-term fiscal and commuter costs.",
      },
      {
        phrase: "warrants sustained policy attention because",
        whenItFits: "Links urgency directly to an explicit reason.",
        example:
          "Groundwater depletion warrants sustained policy attention because aquifers recover slowly.",
      },
      {
        phrase: "poses a measurable risk to",
        whenItFits: "Objective, measured phrasing without sounding alarmed.",
        example:
          "Chronic sleep deprivation among adolescents poses a measurable risk to classroom focus.",
      },
    ],
    practice: {
      prompt: "Which sentence improves on 'Plastic waste cannot be ignored'?",
      options: [
        "Plastic waste is very serious and must never be ignored by anyone.",
        "Accumulating plastic waste clogs municipal drainage and raises microplastic exposure in coastal fisheries.",
        "We simply cannot turn a blind eye to plastic garbage.",
      ],
      bestIndex: 1,
      explanation:
        "Two concrete consequences immediately convince the reader why it matters.",
    },
  },
  {
    id: "brighter-future",
    phrase: "Pave the way for a brighter future",
    variants: [
      "pave the way for a brighter future",
      "create a brighter future",
      "build a better future",
    ],
    category: "idiom",
    epitaph: "Resurfaced with concrete policy recommendations instead.",
    yearsServed: "2000 – 2026",
    whyOverused:
      "Used as an uplifting final sentence in conclusions across education, energy, and city topics.",
    whyItWeakens:
      "Vague optimism sounds like a campaign slogan rather than the grounded close of an analytical essay.",
    honestNuance:
      "Warm and natural in motivational talks or graduation letters; in Task 2, tie your closing sentence back to the exact problem you analysed.",
    alternatives: [
      {
        phrase: "yield lasting gains in [specific metric]",
        whenItFits: "Closes with a realistic outcome connected to your body paragraphs.",
        example:
          "Coordinated rail investment will yield lasting gains in commuter reliability and regional air quality.",
      },
      {
        phrase: "foster more resilient [communities / cities / systems]",
        whenItFits: "Grounded academic optimism without slogan language.",
        example:
          "Diversifying local energy grids can foster more resilient rural economies.",
      },
      {
        phrase: "help ensure that [benefit] reaches wider groups",
        whenItFits: "Great for equity, education, or technology conclusions.",
        example:
          "Public digital training centres can help ensure that automation gains reach older workers as well.",
      },
    ],
    practice: {
      prompt: "Pick the grounded conclusion ending for an essay on vocational training:",
      options: [
        "Supporting trades will pave the way for a brighter, happier future for mankind.",
        "Expanding paid apprenticeships will foster a more adaptable workforce as industries shift.",
        "Better schooling guarantees a rosy tomorrow for everyone.",
      ],
      bestIndex: 1,
      explanation:
        "Linking apprenticeships to 'an adaptable workforce' keeps the ending anchored to the topic.",
    },
  },
  {
    id: "from-my-perspective",
    phrase: "From my perspective, personally",
    variants: [
      "from my perspective, personally",
      "in my humble opinion",
      "as far as i am concerned, personally",
    ],
    category: "transition",
    epitaph: "Trimmed from four words down to a quiet, confident claim.",
    yearsServed: "2002 – 2026",
    whyOverused:
      "Writers layer 'personally' onto 'from my perspective' or use 'in my humble opinion' to sound polite.",
    whyItWeakens:
      "It is redundant—your essay already represents your view—and 'humble' feels overly conversational.",
    honestNuance:
      "Using 'In my view,' or 'I would argue that' once in an Opinion essay is totally natural; doubling up adds noise.",
    alternatives: [
      {
        phrase: "In my view,",
        whenItFits: "Clean, clear, and polite anywhere you state your own stance.",
        example:
          "In my view, congestion fees work best when revenues directly fund local bus routes.",
      },
      {
        phrase: "I would argue that",
        whenItFits: "Measured academic phrasing—firm without sounding dogmatic.",
        example:
          "I would argue that early financial literacy belongs alongside core mathematics.",
      },
      {
        phrase: "The stronger case is that",
        whenItFits: "Ideal in Discussion essays when picking the more persuasive side without saying 'I'.",
        example:
          "The stronger case is that preventive dental care reduces emergency hospital demand.",
      },
    ],
    practice: {
      prompt: "Choose the cleanest way to state a position:",
      options: [
        "In my humble personal opinion, public parks ought to remain free.",
        "I would argue that keeping public parks free protects shared civic spaces.",
        "As far as I myself am personally concerned, parks shouldn't charge fees.",
      ],
      bestIndex: 1,
      explanation:
        "'I would argue that' is calm, authoritative, and concise.",
    },
  },
  {
    id: "effective-measures",
    phrase: "Take effective measures",
    variants: ["take effective measures", "take some measures", "adopt effective measures"],
    category: "claim",
    epitaph: "Replaced by naming at least one actual measure.",
    yearsServed: "2003 – 2026",
    whyOverused:
      "Appears in Problem/Solution essays when the writer hasn't decided what solution to recommend yet.",
    whyItWeakens:
      "Calling an action 'effective' doesn't tell the examiner what the government, school, or employer would actually *do*.",
    honestNuance:
      "Acceptable as a brief topic-sentence umbrella ONLY if the very next sentence names concrete steps.",
    alternatives: [
      {
        phrase: "introduce targeted subsidies for",
        whenItFits: "When financial encouragement helps shift behaviour cleanly.",
        example:
          "Municipalities could introduce targeted subsidies for household heat-pump installations.",
      },
      {
        phrase: "enforce stricter zoning / emissions standards",
        whenItFits: "When clear rules are needed rather than voluntary pledges.",
        example:
          "Regulators can enforce stricter packaging standards on large beverage distributors.",
      },
      {
        phrase: "pair regulation with public incentives",
        whenItFits: "Shows mature policy thinking rather than one-line fixes.",
        example:
          "Governments can pair carbon pricing with affordable commuter rail upgrades.",
      },
    ],
    practice: {
      prompt: "Which solution sentence earns higher Task Response?",
      options: [
        "The government must take effective measures to stop food waste immediately.",
        "Supermarkets can cut food waste by discounting near-expiry produce and donating safe surpluses.",
        "Authorities need to implement powerful steps regarding wasted groceries.",
      ],
      bestIndex: 1,
      explanation:
        "Naming the actor (supermarkets) and exact action (discounting + donating) replaces vague placeholders.",
    },
  },
  {
    id: "bring-convenience",
    phrase: "Bring great convenience to our lives",
    variants: [
      "bring great convenience",
      "brought great convenience",
      "bring convenience to",
    ],
    category: "claim",
    epitaph: "Unpacked into time saved, access widened, and effort reduced.",
    yearsServed: "2004 – 2026",
    whyOverused:
      "A common direct phrasing used to praise smartphones, online shopping, or high-speed rail.",
    whyItWeakens:
      "'Convenience' is uncountable and abstract—telling us *whose* time is saved and *how* makes the point far clearer.",
    honestNuance:
      "Readers understand it easily, yet native academic collocations lean toward 'streamline', 'simplify', or 'reduce travel time'.",
    alternatives: [
      {
        phrase: "streamline routine errands",
        whenItFits: "For apps, e-government portals, or digital banking.",
        example:
          "Digital municipal portals streamline routine tasks such as licence renewals and tax filings.",
      },
      {
        phrase: "dramatically cut commuting times",
        whenItFits: "For transport, rail, and remote-work essays.",
        example:
          "High-speed regional rail can dramatically cut commuting times between satellite towns and business districts.",
      },
      {
        phrase: "make essential services accessible around the clock",
        whenItFits: "For telehealth, online libraries, or 24-hour banking.",
        example:
          "Telehealth consultations make routine medical advice accessible to rural patients around the clock.",
      },
    ],
    practice: {
      prompt: "Pick the most natural phrasing for online grocery delivery:",
      options: [
        "Online groceries bring huge convenience to busy parents' daily life.",
        "Scheduled grocery delivery saves working parents several hours of weekend errands.",
        "Buying food online makes convenience happen very easily.",
      ],
      bestIndex: 1,
      explanation:
        "'Saves working parents several hours of weekend errands' translates vague convenience into reality.",
    },
  },
  {
    id: "pros-and-cons",
    phrase: "Has both pros and cons",
    variants: ["pros and cons", "advantages and disadvantages both"],
    category: "idiom",
    epitaph: "Retired to casual chats; replaced by concrete stakes.",
    yearsServed: "1999 – 2026",
    whyOverused:
      "Quickly echoes the prompt question without paraphrasing or adding substance.",
    whyItWeakens:
      "Informal register ('pros and cons' belongs to spoken decision-making) plus zero hint of your actual body-paragraph themes.",
    honestNuance:
      "Completely natural in everyday conversation or brainstorming notes—just polish it before submitting your final paragraph.",
    alternatives: [
      {
        phrase: "entails distinct trade-offs",
        whenItFits: "Brief, crisp academic framing before unpacking both sides.",
        example:
          "Replacing cash with central digital currencies entails distinct privacy and inclusion trade-offs.",
      },
      {
        phrase: "delivers clear efficiency gains alongside notable social risks",
        whenItFits: "Previews both body paragraphs cleanly inside your thesis.",
        example:
          "Warehouse automation delivers clear efficiency gains alongside notable regional job displacement.",
      },
      {
        phrase: "yields measurable advantages, yet imposes uneven costs",
        whenItFits: "Great when your stance weighs whether benefits outweigh harms.",
        example:
          "Congestion zones yield measurable air-quality advantages, yet impose uneven costs on night-shift tradespeople.",
      },
    ],
    practice: {
      prompt: "Upgrade 'Working from home has both pros and cons':",
      options: [
        "Remote work reduces commuting stress yet can erode spontaneous team mentoring.",
        "Working at home includes many pros as well as several cons.",
        "There are good points and bad points to working away from the office.",
      ],
      bestIndex: 0,
      explanation:
        "Directly naming the core benefit and core drawback signals Band 8 clarity.",
    },
  },
  {
    id: "raise-awareness",
    phrase: "Raise people's awareness",
    variants: [
      "raise people's awareness",
      "arouse people's awareness",
      "improve people's awareness",
    ],
    category: "claim",
    epitaph: "Awareness rose high enough—now people needed practical options.",
    yearsServed: "2002 – 2026",
    whyOverused:
      "Default fallback solution in environment, health, and safety essays.",
    whyItWeakens:
      "Awareness alone rarely changes behaviour if infrastructure or prices stay unchanged; moreover, 'arouse/improve awareness' is an unnatural verb pairing.",
    honestNuance:
      "'Raise public awareness' is a valid collocation! The trap is relying on it as a lazy magic fix without explaining *how* or pairing it with practical change.",
    alternatives: [
      {
        phrase: "Pair clear labelling with affordable alternatives",
        whenItFits: "Stronger than vague 'education campaigns' in health or climate essays.",
        example:
          "Pairing clear nutrition labelling with subsidies for fresh produce shifts household diets faster than posters alone.",
      },
      {
        phrase: "foster practical public understanding of",
        whenItFits: "More specific than generic 'awareness'.",
        example:
          "School media workshops can foster practical understanding of how sponsored influencers disclose ads.",
      },
      {
        phrase: "embed habit-building into everyday routines",
        whenItFits: "Shows deeper causal reasoning about behaviour change.",
        example:
          "Curbside sorting bins embed recycling habits into daily household routines far better than slogans.",
      },
    ],
    practice: {
      prompt: "Which solution goes beyond vague awareness-raising?",
      options: [
        "Schools must strongly arouse people's awareness about saving electricity.",
        "Installing smart household meters makes real-time energy costs visible and encourages lower peak use.",
        "Everyone needs higher awareness about power usage.",
      ],
      bestIndex: 1,
      explanation:
        "Explaining *why* visibility changes behaviour shows genuine analytical depth.",
    },
  },
  {
    id: "double-edged-society",
    phrase: "Society as a whole",
    variants: [
      "for society as a whole",
      "the whole society",
      "benefit the whole society",
    ],
    category: "claim",
    epitaph: "Zoomed back in to see actual communities and households.",
    yearsServed: "2001 – 2026",
    whyOverused:
      "Used to make any small benefit sound universally grand.",
    whyItWeakens:
      "Policies rarely affect 'the whole society' identically—naming which specific group benefits (rural clinics, entry-level workers, local councils) proves sharper analysis.",
    honestNuance:
      "'Society as a whole' is fine occasionally when contrasting individual choice against collective civic costs (e.g. healthcare budgets).",
    alternatives: [
      {
        phrase: "broader municipal budgets",
        whenItFits: "When talking about public costs saved or incurred.",
        example:
          "Preventive cycling infrastructure lowers strain on broader municipal healthcare budgets.",
      },
      {
        phrase: "low-income households and local communities",
        whenItFits: "Shows who actually feels a policy shift on the ground.",
        example:
          "Reliable night transit directly supports hospitality workers and outer-suburb households.",
      },
      {
        phrase: "the wider labour market",
        whenItFits: "Exact scope for education, training, and automation prompts.",
        example:
          "Portable micro-credentials help mid-career technicians adapt across the wider labour market.",
      },
    ],
    practice: {
      prompt: "Which phrasing replaces vague 'benefit the whole society' with precision?",
      options: [
        "Free early childcare benefits the entire whole society completely.",
        "Subsidised early childcare boosts workforce participation while supporting children's social readiness.",
        "Childcare helps every person in the whole world.",
      ],
      bestIndex: 1,
      explanation:
        "Pinpointing workforce participation and child readiness gives your essay real explanatory weight.",
    },
  },
];

export interface GhostMatch {
  start: number;
  end: number;
  matchedText: string;
  entry: ClicheEntry;
}

export function detectClichesInText(text: string): GhostMatch[] {
  if (!text.trim()) {
    return [];
  }

  const matches: GhostMatch[] = [];
  const lower = text.toLowerCase();

  for (const entry of CLICHE_GRAVEYARD_ENTRIES) {
    for (const variant of entry.variants) {
      const needle = variant.toLowerCase();
      let searchFrom = 0;
      while (searchFrom < lower.length) {
        const idx = lower.indexOf(needle, searchFrom);
        if (idx === -1) {
          break;
        }
        const beforeOk = idx === 0 || !/[a-z]/i.test(text[idx - 1] ?? "");
        const endIdx = idx + needle.length;
        const afterOk =
          endIdx >= text.length || !/[a-z]/i.test(text[endIdx] ?? "");

        if (beforeOk && afterOk) {
          matches.push({
            start: idx,
            end: endIdx,
            matchedText: text.slice(idx, endIdx),
            entry,
          });
        }
        searchFrom = endIdx;
      }
    }
  }

  // Sort by start position and resolve overlaps by keeping longest first
  matches.sort((a, b) => a.start - b.start || b.end - a.end);
  const nonOverlapping: GhostMatch[] = [];
  let lastEnd = -1;
  for (const match of matches) {
    if (match.start >= lastEnd) {
      nonOverlapping.push(match);
      lastEnd = match.end;
    }
  }
  return nonOverlapping;
}

export const GHOST_MODE_SAMPLES: Array<{ label: string; text: string }> = [
  {
    label: "Sample 1 · Technology & Work",
    text: "Nowadays, with the rapid development of technology, every coin has two sides when companies adopt remote work. It goes without saying that working from home brings great convenience to our lives. However, in this day and age, more and more people also feel isolated. In a nutshell, employers should take effective measures to balance flexibility and teamwork.",
  },
  {
    label: "Sample 2 · Environment & Cities",
    text: "Since the dawn of time, cities have tried to grow. Today, climate harm cannot be ignored for society as a whole. Mass transit plays an indispensable role, and governments must raise people's awareness. Last but not least, green buses will pave the way for a brighter future. In conclusion, to sum up, cleaner cities have both pros and cons.",
  },
];
