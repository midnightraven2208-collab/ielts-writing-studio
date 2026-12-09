import type { AnatomyEssay } from "../types/studio";

export const ANATOMY_TASK2_ESSAYS: AnatomyEssay[] = [
  // 11. TASK 2 — OPINION (Also paired with Band 6.5 vs 8.0 Comparison!)
  {
    id: "t2-opinion-carfree",
    title: "Banning private cars in city centres during peak hours",
    track: "task2",
    subtype: "opinion",
    subtypeLabel: "Opinion",
    topic: "Urban Transport",
    bandLevel: "8.0",
    promptText:
      "Some city authorities believe that banning private cars from central districts during peak commuting hours is the most effective way to improve urban life. To what extent do you agree or disagree?",
    overviewPromptHint:
      "Take a clear, nuanced position: peak-hour restrictions work well for air quality and street life, provided reliable public transit and delivery exemptions exist.",
    modelOverviewText:
      "Restricting private vehicles in central districts during rush hour can substantially improve air quality and street safety, provided cities pair the ban with dependable public transport and practical exemptions.",
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction · Context & Thesis",
        summaryWhy:
          "Frames the urban debate briskly and states a clear conditional agreement.",
        sentences: [
          {
            id: "t2-op-s1",
            text: "Dense traffic congestion has prompted several municipal governments to consider barring private cars from city centres during morning and evening rush hours.",
            role: "context",
            roleWhy: "Opens directly with the real-world policy driver rather than generic filler.",
            annotations: [
              {
                phrase: "Dense traffic congestion",
                layer: "collocation",
                note: "Natural pairing establishing urgency cleanly.",
              },
              {
                phrase: "barring private cars from",
                layer: "advanced_vocab",
                note: "Crisp verb choice replacing 'not allowing'.",
              },
            ],
          },
          {
            id: "t2-op-s2",
            text: "I largely agree that such restrictions enhance urban liveability, provided authorities first guarantee frequent public transit and exempt essential service vehicles.",
            role: "thesis",
            roleWhy: "Gives an unmistakable stance ('largely agree') plus the scope of both body paragraphs.",
            annotations: [
              {
                phrase: "urban liveability",
                layer: "advanced_vocab",
                note: "Directly answers 'improve urban life' with precision.",
              },
              {
                phrase: "provided authorities first guarantee",
                layer: "complex_grammar",
                note: "Conditional linker sets up the qualifying paragraph naturally.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Environmental & Civic Gains",
        summaryWhy: "Follows Topic Sentence → Explanation → Example → Link cleanly.",
        sentences: [
          {
            id: "t2-op-s3",
            text: "Removing private vehicles from congested streets immediately lowers roadside emissions and creates safer spaces for pedestrians.",
            role: "topic_sentence",
            roleWhy: "States the paragraph's central argument in clear, direct English.",
            annotations: [
              {
                phrase: "roadside emissions",
                layer: "collocation",
                note: "Specific environmental term.",
              },
            ],
          },
          {
            id: "t2-op-s4",
            text: "When buses no longer sit behind single-occupant cars, journey times become far more predictable, encouraging more commuters to leave their vehicles at home.",
            role: "explanation",
            roleWhy: "Explains the positive feedback loop between clear bus lanes and commuter choice.",
            annotations: [
              {
                phrase: "single-occupant cars",
                layer: "advanced_vocab",
                note: "Pinpoints the inefficiency of peak-hour car commuting.",
              },
              {
                phrase: "encouraging more commuters to leave",
                layer: "complex_grammar",
                note: "Participle clause states the knock-on effect concisely.",
              },
            ],
          },
          {
            id: "t2-op-s5",
            text: "In Ljubljana, for instance, pedestrianising central avenues reduced local air pollutants noticeably while boosting footfall for independent street-level shops.",
            role: "example",
            roleWhy: "Uses a concrete city example connecting clean air to local commerce.",
            annotations: [
              {
                phrase: "for instance,",
                layer: "linking",
                note: "Unforced exemplification marker.",
              },
              {
                phrase: "boosting footfall",
                layer: "collocation",
                note: "Natural retail/urban economics collocation.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Practical Conditions",
        summaryWhy: "Addresses potential drawbacks without contradicting the main thesis.",
        sentences: [
          {
            id: "t2-op-s6",
            text: "Nevertheless, a peak-hour ban can penalise outer-suburb workers and small traders if introduced without reliable alternatives.",
            role: "topic_sentence",
            roleWhy: "Introduces the crucial condition mentioned in the thesis.",
            annotations: [
              {
                phrase: "Nevertheless,",
                layer: "linking",
                note: "Balanced transition into nuance.",
              },
            ],
          },
          {
            id: "t2-op-s7",
            text: "Residents living in poorly connected neighbourhoods or tradespeople carrying heavy equipment cannot simply switch to bicycles overnight.",
            role: "explanation",
            roleWhy: "Explains why blanket bans fail when transit equity is ignored.",
            annotations: [
              {
                phrase: "poorly connected neighbourhoods",
                layer: "collocation",
                note: "Clear, natural urban planning phrase.",
              },
            ],
          },
          {
            id: "t2-op-s8",
            text: "Expanding park-and-ride rail links alongside targeted permits for deliveries and disability access ensures the policy remains fair as well as effective.",
            role: "link",
            roleWhy: "Resolves the limitation constructively back to the central claim.",
            annotations: [
              {
                phrase: "targeted permits",
                layer: "collocation",
                note: "Practical policy vocabulary.",
              },
            ],
          },
        ],
      },
      {
        id: "p4",
        heading: "Conclusion",
        summaryWhy: "Restates the balanced position crisply with zero new arguments.",
        sentences: [
          {
            id: "t2-op-s9",
            text: "In conclusion, restricting peak-hour car access is a highly worthwhile measure for cleaner, calmer city centres, as long as accessible transit and thoughtful exemptions accompany the rule.",
            role: "conclusion",
            roleWhy: "Synthesises the thesis cleanly in fresh wording.",
            annotations: [
              {
                phrase: "In conclusion,",
                layer: "linking",
                note: "Clear, dependable closing signpost.",
              },
              {
                phrase: "as long as accessible transit",
                layer: "complex_grammar",
                note: "Echoes the conditional nuance from the opening.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 12. TASK 2 — DISCUSSION
  {
    id: "t2-discussion-healthai",
    title: "Automated diagnostics vs. human clinical judgement",
    track: "task2",
    subtype: "discussion",
    subtypeLabel: "Discussion",
    topic: "Technology & Work",
    bandLevel: "8.0",
    promptText:
      "Some medical researchers believe diagnostic software will soon outperform doctors in spotting early illness, while others argue that human clinical judgement remains irreplaceable. Discuss both views and give your own opinion.",
    overviewPromptHint:
      "Give balanced weight to pattern-recognition speed vs. patient context/trust, then position software as a diagnostic partner rather than a replacement.",
    modelOverviewText:
      "While diagnostic algorithms excel at scanning vast image datasets rapidly, human physicians remain essential for interpreting complex patient histories and building trust—making collaboration the strongest path forward.",
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction",
        summaryWhy: "Presents both viewpoints fairly before stating a clear synthesis opinion.",
        sentences: [
          {
            id: "t2-disc-s1",
            text: "Rapid advances in medical imaging software have sparked debate over whether automated systems can match or surpass experienced physicians in early diagnosis.",
            role: "context",
            roleWhy: "Grounds the topic in medical imaging without clichés like 'Nowadays technology is everywhere'.",
            annotations: [
              {
                phrase: "sparked debate over",
                layer: "collocation",
                note: "Natural academic framing for discussion prompts.",
              },
            ],
          },
          {
            id: "t2-disc-s2",
            text: "Although software offers remarkable speed and consistency in pattern detection, I believe clinical judgement remains indispensable for holistic care and ethical accountability.",
            role: "thesis",
            roleWhy: "Acknowledges View A and clearly champions View B as the anchor.",
            annotations: [
              {
                phrase: "Although software offers remarkable speed",
                layer: "complex_grammar",
                note: "Balances both sides inside the thesis.",
              },
              {
                phrase: "holistic care",
                layer: "advanced_vocab",
                note: "Captures whole-patient medical perspective concisely.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Case for Automated Tools",
        summaryWhy: "Explores the strongest argument for diagnostic software objectively.",
        sentences: [
          {
            id: "t2-disc-s3",
            text: "Supporters of automated diagnostics point out that algorithms never suffer from visual fatigue and can cross-check millions of scans within seconds.",
            role: "topic_sentence",
            roleWhy: "Names two concrete advantages: fatigue immunity and scale.",
            annotations: [
              {
                phrase: "visual fatigue",
                layer: "collocation",
                note: "Specific medical/ergonomic term.",
              },
            ],
          },
          {
            id: "t2-disc-s4",
            text: "In busy regional hospitals where radiologists face heavy backlogs, screening tools can flag subtle abnormalities early so urgent cases reach specialists sooner.",
            role: "example",
            roleWhy: "Shows realistic clinical benefit rather than sci-fi claims.",
            annotations: [
              {
                phrase: "flag subtle abnormalities",
                layer: "collocation",
                note: "Natural medical workflow language.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Irreplaceable Human Judgement",
        summaryWhy: "Develops the counter-view and reinforces the writer's own stance.",
        sentences: [
          {
            id: "t2-disc-s5",
            text: "Conversely, advocates of human-led care emphasise that real diagnoses rarely rest on a single scan alone.",
            role: "topic_sentence",
            roleWhy: "Shifts smoothly into the human context perspective.",
            annotations: [
              {
                phrase: "Conversely,",
                layer: "linking",
                note: "Signals the second viewpoint cleanly.",
              },
            ],
          },
          {
            id: "t2-disc-s6",
            text: "Clinicians read unspoken anxiety, weigh overlapping chronic conditions, and ask follow-up questions that standardised forms often miss.",
            role: "explanation",
            roleWhy: "Uses a tight three-part parallel verb list for persuasive clarity.",
            annotations: [
              {
                phrase: "overlapping chronic conditions",
                layer: "advanced_vocab",
                note: "Accurate phrasing for patient complexity.",
              },
            ],
          },
          {
            id: "t2-disc-s7",
            text: "Furthermore, when patients face life-altering treatment decisions, empathy and clear human accountability foster the trust needed to follow medical advice.",
            role: "link",
            roleWhy: "Connects communication directly to treatment adherence.",
            annotations: [
              {
                phrase: "life-altering treatment decisions",
                layer: "collocation",
                note: "Measured, dignified phrasing.",
              },
            ],
          },
        ],
      },
      {
        id: "p4",
        heading: "Conclusion",
        summaryWhy: "Synthesises both perspectives into a practical partnership model.",
        sentences: [
          {
            id: "t2-disc-s8",
            text: "In conclusion, diagnostic software is a powerful screening aid, yet human clinicians remain irreplaceable because safe medicine demands both analytical accuracy and compassionate judgement.",
            role: "conclusion",
            roleWhy: "Crisp concluding synthesis leaving zero doubt about the writer's opinion.",
            annotations: [
              {
                phrase: "analytical accuracy and compassionate judgement",
                layer: "collocation",
                note: "Balanced closing pair mirroring both body paragraphs.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 13. TASK 2 — ADVANTAGES / DISADVANTAGES
  {
    id: "t2-advdis-gapyear",
    title: "Taking a gap year before university",
    track: "task2",
    subtype: "advantages_disadvantages",
    subtypeLabel: "Advantages & Disadvantages",
    topic: "Education",
    bandLevel: "7.5",
    promptText:
      "In many countries, school leavers are encouraged to spend a year working or travelling before starting university. What are the main advantages and disadvantages of this choice?",
    overviewPromptHint:
      "Balance maturity, clearer degree choice, and savings against the risk of losing academic study momentum or widening inequality.",
    modelOverviewText:
      "Taking a structured year before university can strengthen personal maturity and financial readiness, though students risk losing academic rhythm or delaying entry into their career unless the year has clear purpose.",
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction",
        summaryWhy: "Introduces the trend naturally and previews both pros and cons.",
        sentences: [
          {
            id: "t2-ad-s1",
            text: "Stepping away from formal education for twelve months between secondary school and university has become an increasingly common milestone for young adults.",
            role: "context",
            roleWhy: "Paraphrases 'gap year' gracefully without repeating the prompt word-for-word.",
            annotations: [
              {
                phrase: "Stepping away from formal education",
                layer: "complex_grammar",
                note: "Gerund subject creates an engaging opening.",
              },
            ],
          },
          {
            id: "t2-ad-s2",
            text: "While this break can foster self-reliance and clearer academic focus, it can also disrupt study habits if spent without clear structure.",
            role: "thesis",
            roleWhy: "Previews both advantages and disadvantages concisely.",
            annotations: [
              {
                phrase: "foster self-reliance",
                layer: "collocation",
                note: "Natural verb-noun academic pairing.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Advantages",
        summaryWhy: "Develops maturity, savings, and informed major selection.",
        sentences: [
          {
            id: "t2-ad-s3",
            text: "The primary advantage of a gap year is that real-world work or independent travel builds practical maturity before students face university freedom.",
            role: "topic_sentence",
            roleWhy: "States the main benefit clearly.",
            annotations: [
              {
                phrase: "practical maturity",
                layer: "collocation",
                note: "Concise description of life skills.",
              },
            ],
          },
          {
            id: "t2-ad-s4",
            text: "For example, a teenager who spends nine months working in retail or volunteering at a community clinic often arrives on campus better able to manage budgets and choose a degree that fits genuine interests.",
            role: "example",
            roleWhy: "Concrete, realistic illustration tying work directly to degree clarity.",
            annotations: [
              {
                phrase: "For example,",
                layer: "linking",
                note: "Simple, clear example introducer.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Disadvantages",
        summaryWhy: "Explains academic rustiness and unequal access fairly.",
        sentences: [
          {
            id: "t2-ad-s5",
            text: "On the other hand, pausing formal study can make returning to intensive reading and quantitative coursework noticeably harder.",
            role: "topic_sentence",
            roleWhy: "Introduces the key drawback with natural contrast.",
            annotations: [
              {
                phrase: "On the other hand,",
                layer: "linking",
                note: "Smooth transition into drawbacks.",
              },
            ],
          },
          {
            id: "t2-ad-s6",
            text: "Moreover, international travel programs are expensive, meaning lower-income students may work low-paid shifts without gaining the same broadening experiences as wealthier peers.",
            role: "explanation",
            roleWhy: "Adds thoughtful socioeconomic nuance.",
            annotations: [
              {
                phrase: "meaning lower-income students may",
                layer: "complex_grammar",
                note: "Participle clause states the equity implication cleanly.",
              },
            ],
          },
        ],
      },
      {
        id: "p4",
        heading: "Conclusion",
        summaryWhy: "Wraps up both sides concisely.",
        sentences: [
          {
            id: "t2-ad-s7",
            text: "In summary, a gap year offers valuable perspective and savings when planned deliberately, yet carries risks of academic drift if treated merely as an extended holiday.",
            role: "conclusion",
            roleWhy: "Memorable contrast between purposeful planning and drift.",
            annotations: [
              {
                phrase: "academic drift",
                layer: "advanced_vocab",
                note: "Crisp noun phrase capturing lost momentum.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 14. TASK 2 — PROBLEM / SOLUTION
  {
    id: "t2-probsol-packaging",
    title: "Single-use packaging waste from online grocery delivery",
    track: "task2",
    subtype: "problem_solution",
    subtypeLabel: "Problem & Solution",
    topic: "Environment",
    bandLevel: "8.0",
    promptText:
      "Online grocery and meal delivery services generate vast quantities of single-use plastic and insulated packaging. What environmental problems does this create, and what practical measures can reduce the waste?",
    overviewPromptHint:
      "Connect unrecyclable mixed materials to landfill/microplastics, then propose reusable crate loops and deposit incentives.",
    modelOverviewText:
      "Excessive delivery packaging overwhelms municipal recycling streams with contaminated mixed plastics, yet deposit-return containers and reusable delivery crates offer realistic ways to cut waste at scale.",
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction",
        summaryWhy: "Sets the real-world habit and forecasts both problems and solutions.",
        sentences: [
          {
            id: "t2-ps-s1",
            text: "As doorstep food and grocery deliveries have become routine in modern cities, disposable bags, foil pouches, and chilled liners have multiplied rapidly.",
            role: "context",
            roleWhy: "Names specific packaging items so the essay feels grounded.",
            annotations: [
              {
                phrase: "doorstep food and grocery deliveries",
                layer: "collocation",
                note: "Concrete phrasing.",
              },
            ],
          },
          {
            id: "t2-ps-s2",
            text: "This surge strains urban recycling systems and pollutes waterways, though reusable container schemes and clearer packaging standards can curb much of the damage.",
            role: "thesis",
            roleWhy: "Directly outlines both halves of the prompt.",
            annotations: [
              {
                phrase: "curb much of the damage",
                layer: "collocation",
                note: "Measured academic verb-noun phrase.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Environmental Problems",
        summaryWhy: "Explains why multi-layer food packaging rarely gets recycled.",
        sentences: [
          {
            id: "t2-ps-s3",
            text: "The central problem is that food-stained containers and multi-layer thermal wraps are costly to clean and often rejected by sorting plants.",
            role: "topic_sentence",
            roleWhy: "Pinpoints contamination and mixed materials as the real technical bottleneck.",
            annotations: [
              {
                phrase: "sorting plants",
                layer: "advanced_vocab",
                note: "Accurate term for recycling facilities.",
              },
            ],
          },
          {
            id: "t2-ps-s4",
            text: "Consequently, tonnes of lightweight film end up in landfills or escape during collection, breaking down into microplastics that enter local rivers and coastal food chains.",
            role: "explanation",
            roleWhy: "Traces a clear ecological chain from kerbside waste to waterways.",
            annotations: [
              {
                phrase: "Consequently,",
                layer: "linking",
                note: "Strong cause-and-effect connector.",
              },
              {
                phrase: "breaking down into microplastics",
                layer: "complex_grammar",
                note: "Participle clause extends the consequence naturally.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Practical Solutions",
        summaryWhy: "Pairs solutions directly with delivery logistics.",
        sentences: [
          {
            id: "t2-ps-s5",
            text: "To address this, delivery platforms should replace disposable bags with returnable insulated crates collected on the customer's next order.",
            role: "topic_sentence",
            roleWhy: "Takes advantage of recurring delivery routes—a realistic operational fix.",
            annotations: [
              {
                phrase: "To address this,",
                layer: "linking",
                note: "Pivots smoothly from problem to action.",
              },
              {
                phrase: "returnable insulated crates",
                layer: "collocation",
                note: "Concrete industrial solution.",
              },
            ],
          },
          {
            id: "t2-ps-s6",
            text: "Governments can reinforce this shift by introducing small refundable deposits on takeaway tubs and banning non-recyclable foam trays, prompting retailers to adopt uniform, easily washed materials.",
            role: "example",
            roleWhy: "Combines business logistics with targeted regulation.",
            annotations: [
              {
                phrase: "refundable deposits",
                layer: "advanced_vocab",
                note: "Proven policy mechanism.",
              },
            ],
          },
        ],
      },
      {
        id: "p4",
        heading: "Conclusion",
        summaryWhy: "Closes cleanly by reiterating shared responsibility.",
        sentences: [
          {
            id: "t2-ps-s7",
            text: "In conclusion, while convenience delivery currently fuels unrecyclable plastic waste, pairing reusable return loops with sensible deposit rules can preserve convenience without sacrificing urban ecosystems.",
            role: "conclusion",
            roleWhy: "Balanced, hopeful ending.",
            annotations: [
              {
                phrase: "without sacrificing urban ecosystems",
                layer: "complex_grammar",
                note: "Crisp concluding prepositional phrase.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 15. TASK 2 — TWO-PART QUESTION
  {
    id: "t2-twopart-multigen",
    title: "Return of multigenerational households in cities",
    track: "task2",
    subtype: "two_part",
    subtypeLabel: "Two-Part Question",
    topic: "Society",
    bandLevel: "8.5",
    promptText:
      "In many major cities, more adults are choosing to live with their ageing parents and extended family under one roof. Why is this trend emerging, and how should urban housing design adapt to support it?",
    overviewPromptHint:
      "Answer Question 1 (housing costs + shared care) in Body 1 and Question 2 (flexible layouts + accessible ground-floor rooms) in Body 2.",
    modelOverviewText:
      "Rising urban housing costs and shared childcare or eldercare responsibilities are driving the return of multigenerational homes, calling for flexible apartment layouts with private suites and step-free access.",
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction",
        summaryWhy: "Addresses both direct questions clearly right from the start.",
        sentences: [
          {
            id: "t2-tp-s1",
            text: "After decades of smaller nuclear households dominating metropolitan life, three-generation living is quietly making a comeback in many cities.",
            role: "context",
            roleWhy: "Contrasts recent history with the emerging social trend.",
            annotations: [
              {
                phrase: "nuclear households",
                layer: "advanced_vocab",
                note: "Accurate sociological term.",
              },
            ],
          },
          {
            id: "t2-tp-s2",
            text: "This shift stems largely from steep housing costs and mutual care needs, and it requires architects to design adaptable homes that balance togetherness with privacy.",
            role: "thesis",
            roleWhy: "Answers both 'why' and 'how housing should adapt' in one clean arc.",
            annotations: [
              {
                phrase: "stems largely from",
                layer: "collocation",
                note: "Natural causal verb for explaining social trends.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Drivers of the Trend",
        summaryWhy: "Covers both financial pressure and reciprocal family support.",
        sentences: [
          {
            id: "t2-tp-s3",
            text: "Financial affordability is perhaps the strongest catalyst, as pooling incomes helps families secure larger dwellings near urban job markets.",
            role: "topic_sentence",
            roleWhy: "Leads with the primary economic driver.",
            annotations: [
              {
                phrase: "pooling incomes",
                layer: "collocation",
                note: "Concise, exact economic phrase.",
              },
            ],
          },
          {
            id: "t2-tp-s4",
            text: "Beyond rent or mortgages, grandparents often assist with after-school childcare while younger relatives help with daily errands and medical appointments, easing isolation for older adults.",
            role: "explanation",
            roleWhy: "Shows mutual benefit rather than one-sided dependency.",
            annotations: [
              {
                phrase: "easing isolation for older adults",
                layer: "complex_grammar",
                note: "Participle phrase highlights the social payoff.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Architectural Adaptation",
        summaryWhy: "Answers the second question with concrete design principles.",
        sentences: [
          {
            id: "t2-tp-s5",
            text: "To support multiple generations harmoniously, new urban housing must move beyond rigid single-family floor plans.",
            role: "topic_sentence",
            roleWhy: "Frames housing design directly around daily harmony.",
            annotations: [
              {
                phrase: "rigid single-family floor plans",
                layer: "collocation",
                note: "Specific architectural vocabulary.",
              },
            ],
          },
          {
            id: "t2-tp-s6",
            text: "Developers can include sound-insulated secondary bedrooms with compact kitchenettes, step-free entrances, and shared sunlit courtyards where family members meet by choice rather than obligation.",
            role: "example",
            roleWhy: "Translates 'adaptable design' into tangible building features.",
            annotations: [
              {
                phrase: "sound-insulated secondary bedrooms",
                layer: "advanced_vocab",
                note: "Concrete detail protecting privacy across generations.",
              },
            ],
          },
        ],
      },
      {
        id: "p4",
        heading: "Conclusion",
        summaryWhy: "Ties economic reality to human-centred architecture.",
        sentences: [
          {
            id: "t2-tp-s7",
            text: "In conclusion, shared financial resilience and family care explain why extended households are returning, and flexible, accessible housing design will determine how comfortably cities accommodate them.",
            role: "conclusion",
            roleWhy: "Clean, forward-looking closing statement.",
            annotations: [
              {
                phrase: "shared financial resilience",
                layer: "collocation",
                note: "Polished summary phrase.",
              },
            ],
          },
        ],
      },
    ],
  },
];

export interface BandComparisonSection {
  sectionName: string;
  band65Text: string;
  band80Text: string;
  why80Wins: string;
  highlightPhrase: string;
}

export const BAND_65_VS_80_COMPARISON = {
  promptTitle: "Banning private cars in city centres during peak hours",
  promptText:
    "Some city authorities believe that banning private cars from central districts during peak commuting hours is the most effective way to improve urban life. To what extent do you agree or disagree?",
  sections: [
    {
      sectionName: "Introduction",
      band65Text:
        "Nowadays, traffic jam is a big problem in many big cities around the world. Some governments want to ban private cars in city centres during busy hours. In my opinion, I agree with this idea because it helps the environment, even though some people may have difficulties.",
      band80Text:
        "Dense traffic congestion has prompted several municipal governments to consider barring private cars from city centres during morning and evening rush hours. I largely agree that such restrictions enhance urban liveability, provided authorities first guarantee frequent public transit and exempt essential service vehicles.",
      why80Wins:
        "Replaces generic 'Nowadays... big problem' filler with a specific policy cause, states a clear conditional stance, and forecasts both body paragraphs.",
      highlightPhrase: "enhance urban liveability, provided authorities first guarantee",
    },
    {
      sectionName: "Body Paragraph 1 · Core Argument",
      band65Text:
        "Firstly, banning cars is good because there will be less air pollution and less traffic. When there are fewer cars, buses can move faster and people can walk safely on the streets. For example, some European cities banned cars and the air became cleaner and shops got more customers.",
      band80Text:
        "Removing private vehicles from congested streets immediately lowers roadside emissions and creates safer spaces for pedestrians. When buses no longer sit behind single-occupant cars, journey times become far more predictable, encouraging more commuters to leave their vehicles at home. In Ljubljana, for instance, pedestrianising central avenues reduced local air pollutants noticeably while boosting footfall for independent street-level shops.",
      why80Wins:
        "Explains the exact causal mechanism (bus predictability → fewer cars), replaces 'got more customers' with 'boosting footfall', and names a real city example.",
      highlightPhrase: "boosting footfall for independent street-level shops",
    },
    {
      sectionName: "Body Paragraph 2 · Nuance & Balance",
      band65Text:
        "However, banning cars can also cause problems for some people. Workers who live far from the centre or people who carry heavy tools need their cars to go to work. Therefore, the government should improve trains and buses before making this rule so everyone is treated fairly.",
      band80Text:
        "Nevertheless, a peak-hour ban can penalise outer-suburb workers and small traders if introduced without reliable alternatives. Residents living in poorly connected neighbourhoods or tradespeople carrying heavy equipment cannot simply switch to bicycles overnight. Expanding park-and-ride rail links alongside targeted permits for deliveries and disability access ensures the policy remains fair as well as effective.",
      why80Wins:
        "Turns a general complaint into specific policy conditions ('park-and-ride rail links', 'targeted permits') while maintaining smooth cohesion.",
      highlightPhrase: "targeted permits for deliveries and disability access",
    },
  ] as BandComparisonSection[],
};
