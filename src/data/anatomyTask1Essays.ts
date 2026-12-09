import type { AnatomyEssay } from "../types/studio";

export const ANATOMY_TASK1_AND_GT_ESSAYS: AnatomyEssay[] = [
  // 1. LINE GRAPH (Academic Task 1)
  {
    id: "ac1-line",
    title: "Household renewable heating adoption (2012–2024)",
    track: "academic_task1",
    subtype: "line_graph",
    subtypeLabel: "Line Graph",
    topic: "Energy & Environment",
    bandLevel: "8.0",
    promptText:
      "The line graph shows the percentage of households using renewable heating systems across three European regions—Northland, Midvale, and Southport—between 2012 and 2024.",
    overviewPromptHint:
      "Notice which region started in the lead, which region grew fastest to overtake the others, and the overall direction across all three lines.",
    modelOverviewText:
      "Overall, renewable heating uptake increased in every region over the twelve-year period, with Northland experiencing the steepest rise and overtaking Midvale after 2016 to lead by a wide margin in 2024.",
    visual: {
      kind: "line_graph",
      title: "Households with renewable heating (%)",
      unit: "%",
      labels: ["2012", "2016", "2020", "2024"],
      series: [
        { name: "Northland", values: [12, 19, 34, 48] },
        { name: "Midvale", values: [18, 22, 27, 31] },
        { name: "Southport", values: [7, 10, 16, 22] },
      ],
      textSummary:
        "Northland rose from 12% in 2012 to 19% in 2016, 34% in 2020, and 48% in 2024. Midvale grew from 18% to 22%, 27%, and 31%. Southport increased from 7% to 10%, 16%, and 22%.",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction",
        summaryWhy:
          "Paraphrases the chart subject, unit (percentage), and full timeframe concisely in one clear sentence.",
        sentences: [
          {
            id: "ac1-line-s1",
            text: "The line graph compares the proportion of households relying on renewable heating in Northland, Midvale, and Southport from 2012 to 2024.",
            role: "introduction",
            roleWhy:
              "Replaces 'shows the percentage' with 'compares the proportion' and states the exact regions and years.",
            annotations: [
              {
                phrase: "compares the proportion",
                layer: "collocation",
                note: "Natural Task 1 verb-noun pairing for line graphs.",
              },
              {
                phrase: "relying on",
                layer: "advanced_vocab",
                note: "Precise paraphrase of 'using'.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Northland 2012" },
              { id: "s1-l0", label: "Midvale 2012" },
              { id: "s2-l0", label: "Southport 2012" },
            ],
            dataStory: {
              trend: "Baseline comparison across three regions",
              numbers: "2012–2024 (%)",
              academicLanguage: "compares the proportion of households",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Overview",
        summaryWhy:
          "Summarises the universal upward trend and the dramatic crossover without citing detailed numbers.",
        sentences: [
          {
            id: "ac1-line-s2",
            text: "Overall, renewable heating adoption rose across all three regions, with Northland accelerating most rapidly to overtake Midvale and finish far ahead in 2024.",
            role: "overview",
            roleWhy:
              "Delivers the high-level takeaway examiners check for Band 7+ Task Achievement.",
            annotations: [
              {
                phrase: "Overall,",
                layer: "linking",
                note: "Clear, natural signpost introducing the overview.",
              },
              {
                phrase: "renewable heating adoption",
                layer: "collocation",
                note: "Concise noun phrase replacing a full clause.",
              },
              {
                phrase: "with Northland accelerating most rapidly",
                layer: "complex_grammar",
                note: "'with + noun + participle' embeds the standout leader smoothly.",
              },
            ],
            chartTargets: [
              { id: "s0-l2", label: "Northland 2020" },
              { id: "s0-l3", label: "Northland 2024" },
              { id: "s1-l3", label: "Midvale 2024" },
            ],
            dataStory: {
              trend: "Universal rise; Northland overtakes Midvale",
              numbers: "Northland 48% vs Midvale 31% in 2024",
              academicLanguage: "accelerating most rapidly to overtake",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 1 · Northland Surge",
        summaryWhy:
          "Tracks the standout leader chronologically, grouping key inflection years cleanly.",
        sentences: [
          {
            id: "ac1-line-s3",
            text: "In 2012, Northland began behind Midvale at just 12%, before climbing modestly to 19% in 2016.",
            role: "topic_sentence",
            roleWhy:
              "Establishes Northland's lower starting point before its dramatic expansion.",
            annotations: [
              {
                phrase: "before climbing modestly",
                layer: "complex_grammar",
                note: "Preposition + gerund joins two time points effortlessly.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Northland 2012 (12%)" },
              { id: "s0-l1", label: "Northland 2016 (19%)" },
            ],
            dataStory: {
              trend: "Modest initial growth",
              numbers: "12% (2012) → 19% (2016)",
              academicLanguage: "climbing modestly",
            },
          },
          {
            id: "ac1-line-s4",
            text: "Growth then accelerated sharply, pushing Northland to 34% in 2020 and reaching 48% by 2024, four times its initial share.",
            role: "evidence",
            roleWhy:
              "Links exact data points with a clear proportional comparison ('four times').",
            annotations: [
              {
                phrase: "accelerated sharply",
                layer: "collocation",
                note: "Natural verb-adverb pairing for steep line slopes.",
              },
              {
                phrase: "pushing Northland to 34%",
                layer: "complex_grammar",
                note: "Participle phrase connects the cause of growth directly to the figure.",
              },
            ],
            chartTargets: [
              { id: "s0-l2", label: "Northland 2020 (34%)" },
              { id: "s0-l3", label: "Northland 2024 (48%)" },
            ],
            dataStory: {
              trend: "Steep acceleration to market lead",
              numbers: "34% (2020) → 48% (2024)",
              academicLanguage: "accelerated sharply; four times its initial share",
            },
          },
        ],
      },
      {
        id: "p4",
        heading: "Body Paragraph 2 · Midvale & Southport",
        summaryWhy:
          "Contrasts the steadier, lower trajectories of the remaining two regions in parallel.",
        sentences: [
          {
            id: "ac1-line-s5",
            text: "By contrast, Midvale followed a steady path from 18% in 2012 to 22% in 2016 and 27% in 2020, edging up to 31% in 2024.",
            role: "explanation",
            roleWhy:
              "Contrasts Midvale's linear trajectory directly against Northland's surge.",
            annotations: [
              {
                phrase: "By contrast,",
                layer: "linking",
                note: "Explicitly signals a shift in trend speed.",
              },
              {
                phrase: "edging up",
                layer: "advanced_vocab",
                note: "Accurate phrasal verb for a slight, gradual increase.",
              },
            ],
            chartTargets: [
              { id: "s1-l0", label: "Midvale 2012 (18%)" },
              { id: "s1-l1", label: "Midvale 2016 (22%)" },
              { id: "s1-l2", label: "Midvale 2020 (27%)" },
              { id: "s1-l3", label: "Midvale 2024 (31%)" },
            ],
            dataStory: {
              trend: "Linear, moderate progression",
              numbers: "18% → 22% → 27% → 31%",
              academicLanguage: "followed a steady path; edging up",
            },
          },
          {
            id: "ac1-line-s6",
            text: "Southport remained lowest throughout, rising gradually from 7% in 2012 to 10% in 2016, 16% in 2020, and 22% by the end of the period.",
            role: "evidence",
            roleWhy:
              "Completes coverage of the third region with concise parallel listing.",
            annotations: [
              {
                phrase: "remained lowest throughout",
                layer: "collocation",
                note: "Concise positional summary before listing milestones.",
              },
            ],
            chartTargets: [
              { id: "s2-l0", label: "Southport 2012 (7%)" },
              { id: "s2-l1", label: "Southport 2016 (10%)" },
              { id: "s2-l2", label: "Southport 2020 (16%)" },
              { id: "s2-l3", label: "Southport 2024 (22%)" },
            ],
            dataStory: {
              trend: "Consistent lowest position despite steady gain",
              numbers: "7% → 10% → 16% → 22%",
              academicLanguage: "remained lowest throughout; rising gradually",
            },
          },
        ],
      },
    ],
  },

  // 2. BAR CHART (Academic Task 1)
  {
    id: "ac1-bar",
    title: "Daily commuter trips in Northbridge (2010 vs. 2024)",
    track: "academic_task1",
    subtype: "bar_chart",
    subtypeLabel: "Bar Chart",
    topic: "Urban Transport",
    bandLevel: "8.5",
    promptText:
      "The bar chart compares daily commuter journeys (in thousands of trips) across four transport modes in Northbridge in 2010 and 2024.",
    overviewPromptHint:
      "Compare which mode dominated in both years despite falling, and which two sustainable modes expanded strongly.",
    modelOverviewText:
      "Overall, private cars remained the most common transport choice in both years, yet car and bus journeys fell slightly while metro rail and cycling trips expanded substantially.",
    visual: {
      kind: "bar_chart",
      title: "Daily commuter trips in Northbridge (thousands)",
      unit: "k trips",
      labels: ["Private Car", "Metro Rail", "Bus", "Cycling"],
      series: [
        { name: "2010", values: [85, 32, 40, 11] },
        { name: "2024", values: [64, 58, 38, 26] },
      ],
      textSummary:
        "Private car journeys dropped from 85 thousand in 2010 to 64 thousand in 2024. Metro rail climbed from 32 to 58 thousand, buses edged down from 40 to 38 thousand, and cycling rose from 11 to 26 thousand.",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy:
          "Combines prompt paraphrase and the main shift into a crisp two-sentence opening.",
        sentences: [
          {
            id: "ac1-bar-s1",
            text: "The bar chart illustrates daily commuter volumes in thousands of trips across four transport options in Northbridge in 2010 and 2024.",
            role: "introduction",
            roleWhy: "Establishes the exact unit ('thousands of trips') immediately.",
            annotations: [
              {
                phrase: "daily commuter volumes",
                layer: "advanced_vocab",
                note: "Natural academic synonym for 'number of journeys'.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Car 2010" },
              { id: "s1-l0", label: "Car 2024" },
            ],
            dataStory: {
              trend: "Two-year modal comparison",
              numbers: "2010 vs 2024 (thousand trips)",
              academicLanguage: "illustrates daily commuter volumes",
            },
          },
          {
            id: "ac1-bar-s2",
            text: "Overall, private cars still carried the highest number of commuters in both years, although metro rail and cycling grew sharply as car and bus usage declined.",
            role: "overview",
            roleWhy: "Contrasts rising rail/active travel against falling road vehicles.",
            annotations: [
              {
                phrase: "Overall,",
                layer: "linking",
                note: "Signals the main takeaway clearly.",
              },
              {
                phrase: "although metro rail and cycling grew sharply",
                layer: "complex_grammar",
                note: "Concessive clause balances continuity with change.",
              },
            ],
            chartTargets: [
              { id: "s1-l1", label: "Metro 2024 (58k)" },
              { id: "s1-l3", label: "Cycling 2024 (26k)" },
            ],
            dataStory: {
              trend: "Road decline vs rail & cycling growth",
              numbers: "Cars 85k→64k; Metro 32k→58k; Cycling 11k→26k",
              academicLanguage: "carried the highest number; grew sharply",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Declining Modes",
        summaryWhy: "Groups the two modes that saw decreases: private cars and buses.",
        sentences: [
          {
            id: "ac1-bar-s3",
            text: "Private vehicle journeys accounted for 85 thousand daily trips in 2010 before dropping to 64 thousand in 2024.",
            role: "topic_sentence",
            roleWhy: "Leads with the largest category and its notable decline.",
            annotations: [
              {
                phrase: "accounted for",
                layer: "collocation",
                note: "Classic Task 1 verb for stating share or volume.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Car 2010 (85k)" },
              { id: "s1-l0", label: "Car 2024 (64k)" },
            ],
            dataStory: {
              trend: "Marked drop in car commuting",
              numbers: "85k (2010) → 64k (2024)",
              academicLanguage: "accounted for ... before dropping to",
            },
          },
          {
            id: "ac1-bar-s4",
            text: "Bus ridership remained relatively stable by comparison, slipping only slightly from 40 thousand journeys to 38 thousand.",
            role: "evidence",
            roleWhy: "Contrasts a steep drop with a minor dip ('slipping only slightly').",
            annotations: [
              {
                phrase: "slipping only slightly",
                layer: "advanced_vocab",
                note: "Conveys a very small numerical decrease accurately.",
              },
            ],
            chartTargets: [
              { id: "s0-l2", label: "Bus 2010 (40k)" },
              { id: "s1-l2", label: "Bus 2024 (38k)" },
            ],
            dataStory: {
              trend: "Near-flat stability for buses",
              numbers: "40k (2010) → 38k (2024)",
              academicLanguage: "remained relatively stable; slipping only slightly",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Expanding Modes",
        summaryWhy: "Groups the two growth categories—metro rail and cycling—into one cohesive paragraph.",
        sentences: [
          {
            id: "ac1-bar-s5",
            text: "Conversely, metro rail nearly doubled in popularity, climbing from 32 thousand trips in 2010 to 58 thousand in 2024 and overtaking buses to become the second busiest mode.",
            role: "explanation",
            roleWhy: "Highlights the ranking change (metro overtaking buses), a Band 8 analytical detail.",
            annotations: [
              {
                phrase: "Conversely,",
                layer: "linking",
                note: "Sharp contrast link between paragraphs.",
              },
              {
                phrase: "nearly doubled in popularity",
                layer: "collocation",
                note: "Translates 32→58 into intuitive proportional language.",
              },
            ],
            chartTargets: [
              { id: "s0-l1", label: "Metro 2010 (32k)" },
              { id: "s1-l1", label: "Metro 2024 (58k)" },
            ],
            dataStory: {
              trend: "Sharp rail expansion; overtakes bus",
              numbers: "32k (2010) → 58k (2024)",
              academicLanguage: "nearly doubled; overtaking buses",
            },
          },
          {
            id: "ac1-bar-s6",
            text: "Cycling recorded the smallest absolute totals yet grew more than twofold, rising from 11 thousand journeys to 26 thousand.",
            role: "evidence",
            roleWhy: "Notes both small scale and rapid proportional growth.",
            annotations: [
              {
                phrase: "yet grew more than twofold",
                layer: "complex_grammar",
                note: "Balances 'smallest absolute totals' against rapid relative gain.",
              },
            ],
            chartTargets: [
              { id: "s0-l3", label: "Cycling 2010 (11k)" },
              { id: "s1-l3", label: "Cycling 2024 (26k)" },
            ],
            dataStory: {
              trend: "Rapid relative growth from a low base",
              numbers: "11k (2010) → 26k (2024)",
              academicLanguage: "smallest absolute totals yet grew more than twofold",
            },
          },
        ],
      },
    ],
  },

  // 3. PIE CHART (Academic Task 1 - totals strictly = 100%)
  {
    id: "ac1-pie",
    title: "Veridia municipal budget allocation (2015 vs. 2025)",
    track: "academic_task1",
    subtype: "pie_chart",
    subtypeLabel: "Pie Chart",
    topic: "Public Finance",
    bandLevel: "8.0",
    promptText:
      "The two pie charts compare how the city of Veridia allocated its municipal spending across five public sectors in 2015 and 2025.",
    overviewPromptHint:
      "Identify which two categories took over half the budget in both years and how priorities shifted toward healthcare and housing.",
    modelOverviewText:
      "Overall, healthcare and education together absorbed more than half of Veridia's budget in both years, while spending shifted upward for healthcare and housing at the expense of transport and culture.",
    visual: {
      kind: "pie_chart",
      title: "Veridia municipal spending breakdown (%)",
      unit: "%",
      pies: [
        {
          pieTitle: "2015 Budget (100%)",
          labels: [
            "Healthcare",
            "Education",
            "Transport",
            "Housing",
            "Culture & Parks",
          ],
          values: [32, 26, 20, 12, 10],
        },
        {
          pieTitle: "2025 Budget (100%)",
          labels: [
            "Healthcare",
            "Education",
            "Transport",
            "Housing",
            "Culture & Parks",
          ],
          values: [38, 24, 15, 16, 7],
        },
      ],
      textSummary:
        "In 2015: Healthcare 32%, Education 26%, Transport 20%, Housing 12%, Culture & Parks 10% (total 100%). In 2025: Healthcare 38%, Education 24%, Transport 15%, Housing 16%, Culture & Parks 7% (total 100%).",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy: "Frames the five-sector distribution and highlights the two dominant budget items.",
        sentences: [
          {
            id: "ac1-pie-s1",
            text: "The two pie charts show the distribution of Veridia's municipal expenditure across five categories in 2015 and 2025.",
            role: "introduction",
            roleWhy: "Uses accurate finance terminology ('municipal expenditure').",
            annotations: [
              {
                phrase: "municipal expenditure",
                layer: "advanced_vocab",
                note: "Natural formal synonym for 'city spending'.",
              },
            ],
            chartTargets: [
              { id: "pie0-s0", label: "2015 Healthcare" },
              { id: "pie1-s0", label: "2025 Healthcare" },
            ],
            dataStory: {
              trend: "Ten-year budget reallocation",
              numbers: "2015 & 2025 (100% total each)",
              academicLanguage: "distribution of municipal expenditure",
            },
          },
          {
            id: "ac1-pie-s2",
            text: "Overall, healthcare and education remained the largest priorities in both years, whereas allocations for healthcare and housing expanded while transport, education, and culture contracted.",
            role: "overview",
            roleWhy: "Groups winners vs. shrinking slices cleanly without drowning in digits.",
            annotations: [
              {
                phrase: "whereas allocations for healthcare and housing expanded",
                layer: "complex_grammar",
                note: "Contrasting adverbial clause separates rising vs. falling shares.",
              },
            ],
            chartTargets: [
              { id: "pie1-s0", label: "2025 Healthcare (38%)" },
              { id: "pie1-s3", label: "2025 Housing (16%)" },
            ],
            dataStory: {
              trend: "Healthcare & housing rise; other three decline",
              numbers: "Healthcare +6 pts; Housing +4 pts",
              academicLanguage: "remained the largest priorities; contracted",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Growing Sectors",
        summaryWhy: "Details the two expanding budget areas: healthcare and housing.",
        sentences: [
          {
            id: "ac1-pie-s3",
            text: "Healthcare held the single largest share throughout, climbing from 32% of total spending in 2015 to 38% in 2025.",
            role: "topic_sentence",
            roleWhy: "Spotlights the dominant category first with exact percentages.",
            annotations: [
              {
                phrase: "held the single largest share",
                layer: "collocation",
                note: "Crisp pie-chart phrasing.",
              },
            ],
            chartTargets: [
              { id: "pie0-s0", label: "2015 Healthcare (32%)" },
              { id: "pie1-s0", label: "2025 Healthcare (38%)" },
            ],
            dataStory: {
              trend: "Largest share grows further",
              numbers: "32% (2015) → 38% (2025)",
              academicLanguage: "held the single largest share",
            },
          },
          {
            id: "ac1-pie-s4",
            text: "Housing experienced a comparable rise, expanding from 12% in 2015 to 16% in 2025 and overtaking transport.",
            role: "evidence",
            roleWhy: "Notes that housing moved ahead of transport in rank by 2025.",
            annotations: [
              {
                phrase: "and overtaking transport",
                layer: "complex_grammar",
                note: "Participle phrase highlights the ranking swap cleanly.",
              },
            ],
            chartTargets: [
              { id: "pie0-s3", label: "2015 Housing (12%)" },
              { id: "pie1-s3", label: "2025 Housing (16%)" },
            ],
            dataStory: {
              trend: "Housing overtakes transport",
              numbers: "12% (2015) → 16% (2025)",
              academicLanguage: "experienced a comparable rise; overtaking",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Contracting Sectors",
        summaryWhy: "Covers the three sectors whose shares fell, keeping numbers exact.",
        sentences: [
          {
            id: "ac1-pie-s5",
            text: "Education stayed in second place despite dipping slightly from 26% to 24%, while transport saw a sharper reduction from 20% to 15%.",
            role: "explanation",
            roleWhy: "Distinguishes a minor dip (education) from a steeper cut (transport).",
            annotations: [
              {
                phrase: "despite dipping slightly",
                layer: "complex_grammar",
                note: "Concise prepositional contrast phrase.",
              },
            ],
            chartTargets: [
              { id: "pie0-s1", label: "2015 Education (26%)" },
              { id: "pie1-s1", label: "2025 Education (24%)" },
              { id: "pie0-s2", label: "2015 Transport (20%)" },
              { id: "pie1-s2", label: "2025 Transport (15%)" },
            ],
            dataStory: {
              trend: "Slight dip in education; steeper drop in transport",
              numbers: "Education 26%→24%; Transport 20%→15%",
              academicLanguage: "stayed in second place; sharper reduction",
            },
          },
          {
            id: "ac1-pie-s6",
            text: "Culture and parks received the smallest allocation in both charts, declining from 10% in 2015 to 7% in 2025.",
            role: "evidence",
            roleWhy: "Closes the breakdown cleanly so every slice adds up to 100%.",
            annotations: [
              {
                phrase: "smallest allocation",
                layer: "collocation",
                note: "Natural financial phrasing for the smallest slice.",
              },
            ],
            chartTargets: [
              { id: "pie0-s4", label: "2015 Culture (10%)" },
              { id: "pie1-s4", label: "2025 Culture (7%)" },
            ],
            dataStory: {
              trend: "Smallest slice shrinks further",
              numbers: "10% (2015) → 7% (2025)",
              academicLanguage: "received the smallest allocation",
            },
          },
        ],
      },
    ],
  },

  // 4. TABLE (Academic Task 1)
  {
    id: "ac1-table",
    title: "International enrolments by faculty (2018–2024)",
    track: "academic_task1",
    subtype: "table",
    subtypeLabel: "Data Table",
    topic: "Education",
    bandLevel: "7.5",
    promptText:
      "The table details the number of international students enrolled across four university faculties in 2018, 2021, and 2024.",
    overviewPromptHint:
      "Spot which faculty overtook Business to become the largest in 2024, and which faculty declined consistently.",
    modelOverviewText:
      "Overall, Engineering and Health Sciences recorded strong sustained growth, with Engineering overtaking Business as the largest faculty by 2024, whereas Humanities saw steady declines.",
    visual: {
      kind: "table",
      title: "International student enrolments by faculty (headcount)",
      unit: "students",
      labels: ["2018", "2021", "2024"],
      series: [
        { name: "Engineering", values: [420, 510, 680] },
        { name: "Business", values: [590, 540, 610] },
        { name: "Health Sciences", values: [260, 390, 470] },
        { name: "Humanities", values: [310, 285, 250] },
      ],
      textSummary:
        "Engineering rose from 420 in 2018 to 510 in 2021 and 680 in 2024. Business dipped from 590 to 540 before recovering to 610. Health Sciences climbed from 260 to 390 and 470. Humanities fell from 310 to 285 and 250.",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy: "States what the table measures and captures the key ranking shift.",
        sentences: [
          {
            id: "ac1-tbl-s1",
            text: "The table presents international student headcounts across four university faculties in 2018, 2021, and 2024.",
            role: "introduction",
            roleWhy: "Concise paraphrase specifying exact years and faculties.",
            annotations: [
              {
                phrase: "student headcounts",
                layer: "collocation",
                note: "Precise noun phrase for absolute student numbers.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Engineering 2018" },
              { id: "s1-l0", label: "Business 2018" },
            ],
            dataStory: {
              trend: "Multi-year faculty headcounts",
              numbers: "2018, 2021, 2024",
              academicLanguage: "presents international student headcounts",
            },
          },
          {
            id: "ac1-tbl-s2",
            text: "Overall, Engineering and Health Sciences expanded continuously, enabling Engineering to overtake Business by 2024, while Humanities declined across every period.",
            role: "overview",
            roleWhy: "Summarises three distinct patterns (growth, dip-and-recovery, decline).",
            annotations: [
              {
                phrase: "enabling Engineering to overtake Business",
                layer: "complex_grammar",
                note: "Participle clause connects growth rate to final ranking.",
              },
            ],
            chartTargets: [
              { id: "s0-l2", label: "Engineering 2024 (680)" },
              { id: "s3-l2", label: "Humanities 2024 (250)" },
            ],
            dataStory: {
              trend: "STEM/Health rise; Humanities fall",
              numbers: "Engineering 680 vs Business 610 in 2024",
              academicLanguage: "expanded continuously; declined across every period",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Growing Faculties",
        summaryWhy: "Groups Engineering and Health Sciences together as steady gainers.",
        sentences: [
          {
            id: "ac1-tbl-s3",
            text: "Engineering climbed from 420 students in 2018 to 510 in 2021 before reaching a peak of 680 in 2024.",
            role: "topic_sentence",
            roleWhy: "Presents the full three-point arc of the fastest-growing faculty.",
            annotations: [
              {
                phrase: "before reaching a peak of",
                layer: "collocation",
                note: "Smooth chronological transition.",
              },
            ],
            chartTargets: [
              { id: "s0-l0", label: "Engineering 2018 (420)" },
              { id: "s0-l1", label: "Engineering 2021 (510)" },
              { id: "s0-l2", label: "Engineering 2024 (680)" },
            ],
            dataStory: {
              trend: "Consistent upward trajectory",
              numbers: "420 → 510 → 680",
              academicLanguage: "climbed ... before reaching a peak of",
            },
          },
          {
            id: "ac1-tbl-s4",
            text: "Health Sciences recorded a similarly strong gain, rising from 260 in 2018 to 390 in 2021 and 470 in 2024.",
            role: "evidence",
            roleWhy: "Links Health Sciences naturally as a parallel growth case.",
            annotations: [
              {
                phrase: "similarly strong gain",
                layer: "linking",
                note: "Builds cohesion with the preceding Engineering sentence.",
              },
            ],
            chartTargets: [
              { id: "s2-l0", label: "Health 2018 (260)" },
              { id: "s2-l1", label: "Health 2021 (390)" },
              { id: "s2-l2", label: "Health 2024 (470)" },
            ],
            dataStory: {
              trend: "Strong expansion from lowest 2018 base",
              numbers: "260 → 390 → 470",
              academicLanguage: "recorded a similarly strong gain",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Business & Humanities",
        summaryWhy: "Contrasts Business's V-shaped rebound with Humanities' steady contraction.",
        sentences: [
          {
            id: "ac1-tbl-s5",
            text: "Business started highest at 590 enrolments in 2018, dipped to 540 in 2021, and then rebounded to 610 in 2024.",
            role: "explanation",
            roleWhy: "Describes the U-shaped fluctuation succinctly.",
            annotations: [
              {
                phrase: "rebounded to",
                layer: "advanced_vocab",
                note: "Exact verb for recovering after a temporary dip.",
              },
            ],
            chartTargets: [
              { id: "s1-l0", label: "Business 2018 (590)" },
              { id: "s1-l1", label: "Business 2021 (540)" },
              { id: "s1-l2", label: "Business 2024 (610)" },
            ],
            dataStory: {
              trend: "Mid-period dip followed by recovery",
              numbers: "590 → 540 → 610",
              academicLanguage: "dipped to ... and then rebounded to",
            },
          },
          {
            id: "ac1-tbl-s6",
            text: "In contrast, Humanities fell steadily from 310 students in 2018 to 285 in 2021 and 250 in 2024, finishing lowest overall.",
            role: "evidence",
            roleWhy: "Notes the sole downward trajectory in the table.",
            annotations: [
              {
                phrase: "In contrast,",
                layer: "linking",
                note: "Clear transitional contrast.",
              },
            ],
            chartTargets: [
              { id: "s3-l0", label: "Humanities 2018 (310)" },
              { id: "s3-l1", label: "Humanities 2021 (285)" },
              { id: "s3-l2", label: "Humanities 2024 (250)" },
            ],
            dataStory: {
              trend: "Gradual, uninterrupted decline",
              numbers: "310 → 285 → 250",
              academicLanguage: "fell steadily; finishing lowest overall",
            },
          },
        ],
      },
    ],
  },

  // 5. MAP (Academic Task 1)
  {
    id: "ac1-map",
    title: "Harbourfront redevelopment plan (2005 vs. 2025)",
    track: "academic_task1",
    subtype: "map",
    subtypeLabel: "Map",
    topic: "Urban Planning",
    bandLevel: "8.0",
    promptText:
      "The two site maps illustrate how the Harbourfront district was redeveloped between 2005 and 2025.",
    overviewPromptHint:
      "Notice the core transformation: industrial cargo and parking zones became public arts, park, and pedestrian spaces, while the rail hub and market remained anchored.",
    modelOverviewText:
      "Overall, the Harbourfront shifted from a functional industrial port into a pedestrian-friendly cultural and recreational quarter, while retaining its rail connection and riverside market.",
    visual: {
      kind: "map",
      title: "Harbourfront District Transformation",
      beforeYear: "2005",
      afterYear: "2025",
      zones: [
        {
          id: "zone-warehouse",
          name: "West Quay",
          x: 10,
          y: 15,
          w: 36,
          h: 32,
          beforeText: "Timber Warehouses",
          afterText: "Waterfront Arts Studios",
          changed: true,
        },
        {
          id: "zone-parking",
          name: "Central Plot",
          x: 52,
          y: 15,
          w: 38,
          h: 32,
          beforeText: "Asphalt Car Park",
          afterText: "Riverside Botanical Park",
          changed: true,
        },
        {
          id: "zone-pier",
          name: "South Pier",
          x: 10,
          y: 56,
          w: 36,
          h: 30,
          beforeText: "Freight Cargo Pier",
          afterText: "Pedestrian Promenade & Ferry",
          changed: true,
        },
        {
          id: "zone-station",
          name: "North-East Corner",
          x: 52,
          y: 56,
          w: 18,
          h: 30,
          beforeText: "Rail Terminus",
          afterText: "Modernised Transit Hub",
          changed: true,
        },
        {
          id: "zone-market",
          name: "East Bank",
          x: 74,
          y: 56,
          w: 16,
          h: 30,
          beforeText: "Fish Market",
          afterText: "Covered Farmers Hall",
          changed: false,
        },
      ],
      textSummary:
        "Between 2005 and 2025, West Quay timber warehouses became Waterfront Arts Studios; the central asphalt car park became a Riverside Botanical Park; South Freight Pier converted into a Pedestrian Promenade & Ferry terminal; the Rail Terminus was modernised; and the eastern Fish Market became a Covered Farmers Hall.",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy: "Frames the map dates and states the big spatial theme (industrial → civic/leisure).",
        sentences: [
          {
            id: "ac1-map-s1",
            text: "The two maps depict the redevelopment of the Harbourfront district between 2005 and 2025.",
            role: "introduction",
            roleWhy: "Direct map introduction with exact dates.",
            annotations: [
              {
                phrase: "depict the redevelopment",
                layer: "collocation",
                note: "Accurate Task 1 map verb-noun pairing.",
              },
            ],
            chartTargets: [{ id: "zone-warehouse", label: "West Quay" }],
            dataStory: {
              trend: "Twenty-year urban renewal",
              numbers: "2005 vs 2025 (5 district zones)",
              academicLanguage: "depict the redevelopment",
            },
          },
          {
            id: "ac1-map-s2",
            text: "Overall, the waterfront was transformed from an industrial cargo and parking zone into a green, pedestrian-oriented cultural area, while keeping key transport and market hubs.",
            role: "overview",
            roleWhy: "Synthesises both change and continuity across the site.",
            annotations: [
              {
                phrase: "was transformed from",
                layer: "complex_grammar",
                note: "Passive voice suits urban planning changes naturally.",
              },
              {
                phrase: "pedestrian-oriented",
                layer: "advanced_vocab",
                note: "Concise compound modifier.",
              },
            ],
            chartTargets: [
              { id: "zone-parking", label: "Central Plot" },
              { id: "zone-pier", label: "South Pier" },
            ],
            dataStory: {
              trend: "Industrial port → green cultural district",
              numbers: "3 zones converted, 2 civic anchors kept",
              academicLanguage: "was transformed from ... into",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Western & Central Zones",
        summaryWhy: "Uses compass/spatial anchors ('west quay', 'central plot') clearly.",
        sentences: [
          {
            id: "ac1-map-s3",
            text: "On the western quay, the old timber warehouses from 2005 were converted into waterfront arts studios by 2025.",
            role: "topic_sentence",
            roleWhy: "Locates the change spatially before stating what replaced what.",
            annotations: [
              {
                phrase: "were converted into",
                layer: "collocation",
                note: "Standard passive map phrasing for repurposed buildings.",
              },
            ],
            chartTargets: [{ id: "zone-warehouse", label: "West Quay" }],
            dataStory: {
              trend: "Adaptive reuse of warehouses",
              numbers: "West Quay (2005 → 2025)",
              academicLanguage: "were converted into",
            },
          },
          {
            id: "ac1-map-s4",
            text: "Immediately to the east, the central asphalt car park was cleared to create a landscaped riverside botanical park.",
            role: "explanation",
            roleWhy: "Connects adjacent zones smoothly using 'Immediately to the east'.",
            annotations: [
              {
                phrase: "Immediately to the east,",
                layer: "linking",
                note: "Spatial cohesion link keeping the reader oriented.",
              },
            ],
            chartTargets: [{ id: "zone-parking", label: "Central Plot" }],
            dataStory: {
              trend: "Surface parking replaced by green space",
              numbers: "Central Plot",
              academicLanguage: "cleared to create a landscaped...",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Pier & Eastern Anchors",
        summaryWhy: "Covers southern pier conversion plus the preserved rail and market facilities.",
        sentences: [
          {
            id: "ac1-map-s5",
            text: "Along the southern pier, freight cargo operations were removed to make way for a pedestrian promenade and passenger ferry terminal.",
            role: "evidence",
            roleWhy: "Details the waterfront access upgrade.",
            annotations: [
              {
                phrase: "to make way for",
                layer: "collocation",
                note: "Idiomatic map expression for replacement.",
              },
            ],
            chartTargets: [{ id: "zone-pier", label: "South Pier" }],
            dataStory: {
              trend: "Freight pier opened to pedestrians",
              numbers: "South Pier",
              academicLanguage: "removed to make way for",
            },
          },
          {
            id: "ac1-map-s6",
            text: "Meanwhile, the rail terminus was modernised into a transit hub, and the adjacent fish market evolved into a covered farmers hall.",
            role: "evidence",
            roleWhy: "Shows continuity in location alongside functional modernisation.",
            annotations: [
              {
                phrase: "Meanwhile,",
                layer: "linking",
                note: "Balances concurrent developments.",
              },
            ],
            chartTargets: [
              { id: "zone-station", label: "Transit Hub" },
              { id: "zone-market", label: "East Bank Market" },
            ],
            dataStory: {
              trend: "Existing transport & market anchors upgraded",
              numbers: "North-East Corner & East Bank",
              academicLanguage: "modernised into; evolved into",
            },
          },
        ],
      },
    ],
  },

  // 6. PROCESS DIAGRAM (Academic Task 1)
  {
    id: "ac1-process",
    title: "Closed-loop glass bottle recycling process",
    track: "academic_task1",
    subtype: "process",
    subtypeLabel: "Process Diagram",
    topic: "Sustainability",
    bandLevel: "8.5",
    promptText:
      "The diagram illustrates the closed-loop recycling process through which used glass bottles are turned into new retail containers.",
    overviewPromptHint:
      "Count the total number of stages, identify where sorting/cleaning happens vs. high-heat remoulding, and note that it forms a continuous loop.",
    modelOverviewText:
      "Overall, the process consists of six sequential stages, beginning with household collection and optical sorting before moving through crushing, high-temperature melting, remoulding, and retail refilling.",
    visual: {
      kind: "process",
      title: "Closed-Loop Glass Bottle Recycling Cycle",
      steps: [
        {
          id: "step-1",
          stepNumber: 1,
          title: "Kerbside Collection",
          detail: "Used bottles gathered from homes and bins",
        },
        {
          id: "step-2",
          stepNumber: 2,
          title: "Optical Sorting",
          detail: "Sensors separate clear, green, and amber glass",
        },
        {
          id: "step-3",
          stepNumber: 3,
          title: "Cullet Crushing",
          detail: "Washed glass crushed into fine pieces (cullet)",
        },
        {
          id: "step-4",
          stepNumber: 4,
          title: "Furnace Melting",
          detail: "Melted at 1500°C into molten liquid glass",
        },
        {
          id: "step-5",
          stepNumber: 5,
          title: "Moulding & Cooling",
          detail: "Shaped into new bottles and annealed",
        },
        {
          id: "step-6",
          stepNumber: 6,
          title: "Refilling & Return",
          detail: "Bottles filled, sold, and returned to cycle",
        },
      ],
      textSummary:
        "Stage 1: Kerbside Collection. Stage 2: Optical Sorting by colour. Stage 3: Washing and crushing into cullet. Stage 4: Melting in a furnace at 1500°C. Stage 5: Moulding and annealing. Stage 6: Refilling and retail return.",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy: "Identifies the linear-to-circular nature and counts the stages cleanly.",
        sentences: [
          {
            id: "ac1-proc-s1",
            text: "The diagram outlines the closed-loop system used to recycle discarded glass bottles into new commercial containers.",
            role: "introduction",
            roleWhy: "Paraphrases 'illustrates the process' concisely.",
            annotations: [
              {
                phrase: "closed-loop system",
                layer: "advanced_vocab",
                note: "Captures circular manufacturing cleanly.",
              },
            ],
            chartTargets: [{ id: "step-1", label: "Stage 1" }],
            dataStory: {
              trend: "Circular manufacturing overview",
              numbers: "6 stages",
              academicLanguage: "closed-loop system",
            },
          },
          {
            id: "ac1-proc-s2",
            text: "Overall, the cycle comprises six main stages, progressing from collection and colour sorting to thermal melting, moulding, and eventual reuse.",
            role: "overview",
            roleWhy: "Groups the six steps into two logical phases (preparation → manufacturing).",
            annotations: [
              {
                phrase: "comprises six main stages",
                layer: "collocation",
                note: "Natural process overview structure.",
              },
            ],
            chartTargets: [
              { id: "step-1", label: "Stage 1" },
              { id: "step-6", label: "Stage 6" },
            ],
            dataStory: {
              trend: "Preparation phase followed by thermal remoulding",
              numbers: "Stage 1 → Stage 6",
              academicLanguage: "comprises ... progressing from ... to",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Collection & Preparation",
        summaryWhy: "Covers stages 1–3 using smooth passive sequencers.",
        sentences: [
          {
            id: "ac1-proc-s3",
            text: "Initially, used bottles are collected from kerbside bins and transported to a sorting facility, where optical sensors separate clear, green, and amber glass.",
            role: "topic_sentence",
            roleWhy: "Combines Stage 1 and Stage 2 cleanly with a non-defining relative clause.",
            annotations: [
              {
                phrase: "Initially,",
                layer: "linking",
                note: "Marks the entry point of the process.",
              },
              {
                phrase: ", where optical sensors separate",
                layer: "complex_grammar",
                note: "Links location and automated action without starting a new sentence.",
              },
            ],
            chartTargets: [
              { id: "step-1", label: "Stage 1: Collection" },
              { id: "step-2", label: "Stage 2: Optical Sorting" },
            ],
            dataStory: {
              trend: "Gathering & automated colour separation",
              numbers: "Stages 1–2",
              academicLanguage: "are collected ... where optical sensors separate",
            },
          },
          {
            id: "ac1-proc-s4",
            text: "Once sorted, the glass is washed to remove labels and crushed into fine fragments known as cullet.",
            role: "explanation",
            roleWhy: "Introduces the technical diagram term ('cullet') naturally.",
            annotations: [
              {
                phrase: "Once sorted,",
                layer: "complex_grammar",
                note: "Reduced time clause eliminates wordy repetition.",
              },
            ],
            chartTargets: [{ id: "step-3", label: "Stage 3: Cullet Crushing" }],
            dataStory: {
              trend: "Cleaning & mechanical crushing",
              numbers: "Stage 3",
              academicLanguage: "Once sorted; fragments known as cullet",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · Melting, Moulding & Reuse",
        summaryWhy: "Describes stages 4–6 and closes the loop.",
        sentences: [
          {
            id: "ac1-proc-s5",
            text: "Next, this cullet is fed into a furnace heated to 1500°C until it liquefies into molten glass.",
            role: "evidence",
            roleWhy: "Includes the exact diagram temperature accurately.",
            annotations: [
              {
                phrase: "fed into a furnace",
                layer: "collocation",
                note: "Precise industrial process phrasing.",
              },
            ],
            chartTargets: [{ id: "step-4", label: "Stage 4: Furnace Melting (1500°C)" }],
            dataStory: {
              trend: "High-heat liquefaction",
              numbers: "Stage 4 · 1500°C",
              academicLanguage: "fed into a furnace; liquefies into molten glass",
            },
          },
          {
            id: "ac1-proc-s6",
            text: "The molten material is then shaped in moulds and gradually cooled before the finished bottles are refilled, sold, and eventually returned to start the cycle again.",
            role: "conclusion",
            roleWhy: "Completes stages 5 and 6 while reinforcing the closed-loop structure.",
            annotations: [
              {
                phrase: "before the finished bottles are refilled",
                layer: "complex_grammar",
                note: "Chains final stages smoothly.",
              },
            ],
            chartTargets: [
              { id: "step-5", label: "Stage 5: Moulding" },
              { id: "step-6", label: "Stage 6: Refilling & Return" },
            ],
            dataStory: {
              trend: "Forming, cooling, and circular return",
              numbers: "Stages 5–6",
              academicLanguage: "shaped in moulds; start the cycle again",
            },
          },
        ],
      },
    ],
  },

  // 7. MIXED CHART (Academic Task 1 - pie totals strictly = 100%)
  {
    id: "ac1-mixed",
    title: "Remote work share (2019–2024) & workspace preference",
    track: "academic_task1",
    subtype: "mixed",
    subtypeLabel: "Mixed Chart",
    topic: "Economy & Work",
    bandLevel: "8.5",
    promptText:
      "The bar chart shows the percentage of office staff working remotely at least two days per week in 2019, 2021, and 2024, while the pie chart shows employee workspace preferences in 2024.",
    overviewPromptHint:
      "Connect both visuals: remote work surged in 2021 and settled above pre-2020 levels by 2024, matching the clear preference for hybrid schedules.",
    modelOverviewText:
      "Overall, remote working jumped sharply in 2021 and remained three times above its 2019 baseline in 2024, reflecting strong employee preference for hybrid schedules over fully on-site or fully remote arrangements.",
    visual: {
      kind: "mixed",
      title: "Remote Work Uptake & 2024 Preference",
      barTitle: "Staff working remotely 2+ days/week (%)",
      barUnit: "%",
      barLabels: ["2019", "2021", "2024"],
      barSeries: [{ name: "Remote Uptake", values: [9, 34, 28] }],
      pieTitle: "2024 Employee Preference (100%)",
      pieLabels: ["Hybrid (2-3 days)", "Fully On-Site", "Fully Remote"],
      pieValues: [56, 26, 18],
      textSummary:
        "Staff working remotely 2+ days/week rose from 9% in 2019 to 34% in 2021, settling at 28% in 2024. In 2024, 56% preferred Hybrid (2-3 days), 26% preferred Fully On-Site, and 18% preferred Fully Remote (total 100%).",
    },
    paragraphs: [
      {
        id: "p1",
        heading: "Introduction & Overview",
        summaryWhy: "Synthesises both charts in the overview—essential for Band 8+ Mixed Tasks.",
        sentences: [
          {
            id: "ac1-mix-s1",
            text: "The bar chart tracks the proportion of office employees working remotely in 2019, 2021, and 2024, while the pie chart illustrates worker arrangement preferences in 2024.",
            role: "introduction",
            roleWhy: "Clearly assigns each visual to its exact metric and years.",
            annotations: [
              {
                phrase: "while the pie chart illustrates",
                layer: "complex_grammar",
                note: "Links both visuals cleanly in one sentence.",
              },
            ],
            chartTargets: [
              { id: "bar-s0-l0", label: "2019 Bar (9%)" },
              { id: "pie-s0", label: "Hybrid Pie (56%)" },
            ],
            dataStory: {
              trend: "Dual-chart synthesis",
              numbers: "2019–2024 uptake + 2024 preferences",
              academicLanguage: "tracks the proportion ... while the pie chart illustrates",
            },
          },
          {
            id: "ac1-mix-s2",
            text: "Overall, remote adoption peaked in 2021 and stayed well above 2019 levels in 2024, aligning with a clear majority preference for hybrid work.",
            role: "overview",
            roleWhy: "Shows how the two datasets reinforce one another without inventing external reasons.",
            annotations: [
              {
                phrase: "aligning with a clear majority preference",
                layer: "collocation",
                note: "Sophisticated mixed-chart connector.",
              },
            ],
            chartTargets: [
              { id: "bar-s0-l1", label: "2021 Peak (34%)" },
              { id: "pie-s0", label: "Hybrid Majority (56%)" },
            ],
            dataStory: {
              trend: "2021 peak settles high; hybrid dominates",
              numbers: "Peak 34%; Hybrid 56%",
              academicLanguage: "aligning with a clear majority preference",
            },
          },
        ],
      },
      {
        id: "p2",
        heading: "Body Paragraph 1 · Remote Uptake Trend",
        summaryWhy: "Covers the three bar chart points cleanly.",
        sentences: [
          {
            id: "ac1-mix-s3",
            text: "In 2019, only 9% of office staff worked remotely at least two days a week, before the share surged to 34% in 2021.",
            role: "topic_sentence",
            roleWhy: "Contrasts the low pre-shift baseline with the 2021 peak.",
            annotations: [
              {
                phrase: "surged to",
                layer: "advanced_vocab",
                note: "Accurate verb for a near-fourfold leap.",
              },
            ],
            chartTargets: [
              { id: "bar-s0-l0", label: "2019 (9%)" },
              { id: "bar-s0-l1", label: "2021 (34%)" },
            ],
            dataStory: {
              trend: "Sharp jump between 2019 and 2021",
              numbers: "9% (2019) → 34% (2021)",
              academicLanguage: "surged to",
            },
          },
          {
            id: "ac1-mix-s4",
            text: "By 2024, uptake moderated slightly to 28%, still more than triple the initial 2019 figure.",
            role: "evidence",
            roleWhy: "Highlights that 28% is a slight pullback yet remains over 3× the 2019 level.",
            annotations: [
              {
                phrase: "moderated slightly to",
                layer: "collocation",
                note: "Precise phrasing for a modest pullback after a peak.",
              },
            ],
            chartTargets: [{ id: "bar-s0-l2", label: "2024 (28%)" }],
            dataStory: {
              trend: "Modest pullback, durable higher floor",
              numbers: "28% in 2024 vs 9% in 2019",
              academicLanguage: "moderated slightly to; more than triple",
            },
          },
        ],
      },
      {
        id: "p3",
        heading: "Body Paragraph 2 · 2024 Preferences",
        summaryWhy: "Accounts for 100% of the pie chart cleanly in two crisp sentences.",
        sentences: [
          {
            id: "ac1-mix-s5",
            text: "Turning to the 2024 pie chart, a hybrid routine was favoured by 56% of surveyed employees.",
            role: "explanation",
            roleWhy: "Uses a clean transitional marker ('Turning to') to pivot to the second chart.",
            annotations: [
              {
                phrase: "Turning to",
                layer: "linking",
                note: "Clean signpost moving between visuals.",
              },
            ],
            chartTargets: [{ id: "pie-s0", label: "Hybrid (56%)" }],
            dataStory: {
              trend: "Clear majority preference",
              numbers: "56%",
              academicLanguage: "was favoured by",
            },
          },
          {
            id: "ac1-mix-s6",
            text: "Of the remainder, 26% preferred working fully on-site, leaving 18% who opted for a fully remote schedule.",
            role: "evidence",
            roleWhy: "Accounts for both remaining slices cleanly.",
            annotations: [
              {
                phrase: "leaving 18% who opted for",
                layer: "complex_grammar",
                note: "Participle + relative clause sums up the final slice effortlessly.",
              },
            ],
            chartTargets: [
              { id: "pie-s1", label: "Fully On-Site (26%)" },
              { id: "pie-s2", label: "Fully Remote (18%)" },
            ],
            dataStory: {
              trend: "Remaining preferences split on-site vs remote",
              numbers: "26% On-Site; 18% Fully Remote",
              academicLanguage: "Of the remainder; opted for",
            },
          },
        ],
      },
    ],
  },

  // 8. GENERAL TRAINING LETTER — FORMAL
  {
    id: "gt-formal-lighting",
    title: "Damaged path lighting along Riverside Park",
    track: "gt_task1",
    subtype: "formal",
    subtypeLabel: "Formal Letter",
    topic: "Community",
    bandLevel: "8.0",
    promptText:
      "Several streetlights along a busy cycle and walking path in your local park have been broken for over a month. Write a formal letter to the City Parks Department describing the issue, explaining the safety concern, and requesting prompt action.",
    overviewPromptHint:
      "Establish clear purpose in paragraph one, cover every bullet with polite authority, and sign off formally ('Yours faithfully,').",
    modelOverviewText:
      "I am writing to report a series of malfunctioning streetlights along the North Riverside Path and to request urgent maintenance to ensure safe evening access for local residents.",
    paragraphs: [
      {
        id: "p1",
        heading: "Opening & Purpose",
        summaryWhy: "States the reason for writing in the very first sentence with formal precision.",
        sentences: [
          {
            id: "gt-f-s1",
            text: "Dear Sir or Madam, I am writing to draw your attention to six broken streetlights along the western stretch of the Riverside Path between Bridge Street and Oak Avenue.",
            role: "introduction",
            roleWhy: "Identifies the exact location immediately so staff can act.",
            annotations: [
              {
                phrase: "draw your attention to",
                layer: "collocation",
                note: "Polite formal opening phrase.",
              },
            ],
          },
          {
            id: "gt-f-s2",
            text: "Although local residents first reported the outage nearly five weeks ago, the lights remain unlit every evening.",
            role: "context",
            roleWhy: "Adds timeline context calmly without sounding aggressive.",
            annotations: [
              {
                phrase: "Although local residents first reported",
                layer: "complex_grammar",
                note: "Concessive clause shows patience while underscoring urgency.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body · Safety Impact",
        summaryWhy: "Explains concrete risks to specific community groups.",
        sentences: [
          {
            id: "gt-f-s3",
            text: "Because this pathway connects the commuter train station to nearby apartments, hundreds of pedestrians and cyclists rely on it after dusk.",
            role: "topic_sentence",
            roleWhy: "Connects the broken lighting to real daily foot traffic.",
            annotations: [
              {
                phrase: "rely on it after dusk",
                layer: "collocation",
                note: "Natural, vivid phrasing for evening use.",
              },
            ],
          },
          {
            id: "gt-f-s4",
            text: "Without adequate illumination, uneven paving stones and oncoming bicycles become difficult to see, creating a genuine risk of collisions and falls.",
            role: "example",
            roleWhy: "Names specific hazards rather than vague 'danger'.",
            annotations: [
              {
                phrase: "adequate illumination",
                layer: "advanced_vocab",
                note: "Formal equivalent of 'enough light'.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Requested Action & Closing",
        summaryWhy: "Proposes both temporary and permanent steps with a polite formal sign-off.",
        sentences: [
          {
            id: "gt-f-s5",
            text: "I would therefore appreciate it if your maintenance team could inspect the wiring this week and, if parts are delayed, install temporary solar lamps in the interim.",
            role: "thesis",
            roleWhy: "Offers a practical interim fallback alongside the repair request.",
            annotations: [
              {
                phrase: "in the interim",
                layer: "advanced_vocab",
                note: "Concise formal phrase meaning 'meanwhile'.",
              },
            ],
          },
          {
            id: "gt-f-s6",
            text: "Thank you for your prompt attention to this matter; I look forward to your reply. Yours faithfully, Elena Navarro.",
            role: "conclusion",
            roleWhy: "Matches 'Dear Sir or Madam' correctly with 'Yours faithfully'.",
            annotations: [
              {
                phrase: "Yours faithfully,",
                layer: "linking",
                note: "Standard British/IELTS sign-off when the recipient's name is unknown.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 9. GENERAL TRAINING LETTER — SEMI-FORMAL
  {
    id: "gt-semiformal-flex",
    title: "Requesting adjusted hours for evening classes",
    track: "gt_task1",
    subtype: "semi-formal",
    subtypeLabel: "Semi-Formal Letter",
    topic: "Workplace",
    bandLevel: "7.5",
    promptText:
      "You have enrolled in an evening professional course that starts at 6:00 p.m. twice a week. Write a semi-formal letter to your manager, Ms. Reid, explaining the course, requesting an earlier start and finish on those days, and reassuring her about your team responsibilities.",
    overviewPromptHint:
      "Keep a warm, respectful tone ('Dear Ms. Reid, ... Yours sincerely,') and emphasise how your work output stays protected.",
    modelOverviewText:
      "I am writing to ask if I might shift my working hours slightly earlier on Tuesdays and Thursdays next term so that I can attend an evening data-analysis course without disrupting team deadlines.",
    paragraphs: [
      {
        id: "p1",
        heading: "Opening & Context",
        summaryWhy: "Uses a polite semi-formal greeting and explains the request clearly.",
        sentences: [
          {
            id: "gt-sf-s1",
            text: "Dear Ms. Reid, I hope your week is going well. I am writing to ask whether I could adjust my schedule on Tuesdays and Thursdays beginning next month.",
            role: "introduction",
            roleWhy: "Opens warmly yet respectfully—ideal for a known workplace manager.",
            annotations: [
              {
                phrase: "whether I could adjust my schedule",
                layer: "complex_grammar",
                note: "Indirect question softens the request politely.",
              },
            ],
          },
          {
            id: "gt-sf-s2",
            text: "I have recently registered for an accredited evening certificate in project analytics, whose classes start promptly at 6:00 p.m. across town.",
            role: "context",
            roleWhy: "Shows initiative relevant to professional growth.",
            annotations: [
              {
                phrase: "accredited evening certificate",
                layer: "collocation",
                note: "Precise workplace vocabulary.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Body · Proposed Schedule & Safeguards",
        summaryWhy: "Addresses both the scheduling request and team continuity.",
        sentences: [
          {
            id: "gt-sf-s3",
            text: "To arrive on time, I would like to start at 8:00 a.m. instead of 9:00 a.m. on those two days and leave at 4:30 p.m., keeping my total weekly hours unchanged.",
            role: "topic_sentence",
            roleWhy: "Gives clear, specific numbers so the manager can approve easily.",
            annotations: [
              {
                phrase: "keeping my total weekly hours unchanged",
                layer: "complex_grammar",
                note: "Participle phrase reassures the manager immediately.",
              },
            ],
          },
          {
            id: "gt-sf-s4",
            text: "All client check-ins and afternoon handovers would still be completed before 4:00 p.m., and I am happy to stay reachable for urgent questions on other weekdays.",
            role: "example",
            roleWhy: "Anticipates practical team concerns proactively.",
            annotations: [
              {
                phrase: "afternoon handovers",
                layer: "collocation",
                note: "Natural office collaboration phrase.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "Closing",
        summaryWhy: "Invites discussion and closes with 'Yours sincerely'.",
        sentences: [
          {
            id: "gt-sf-s5",
            text: "Please let me know if this arrangement works for the team, or if we could discuss it briefly tomorrow. Yours sincerely, Daniel Okafor.",
            role: "conclusion",
            roleWhy: "Matches 'Dear Ms. Reid' accurately with 'Yours sincerely'.",
            annotations: [
              {
                phrase: "Yours sincerely,",
                layer: "linking",
                note: "Proper semi-formal sign-off when using the recipient's surname.",
              },
            ],
          },
        ],
      },
    ],
  },

  // 10. GENERAL TRAINING LETTER — INFORMAL
  {
    id: "gt-informal-hike",
    title: "Rescheduling a weekend hiking trip with a friend",
    track: "gt_task1",
    subtype: "informal",
    subtypeLabel: "Informal Letter",
    topic: "Travel & Lifestyle",
    bandLevel: "8.0",
    promptText:
      "You had planned a weekend hiking trip with a close friend, but an unexpected family commitment means you must postpone it. Write an informal letter apologising, explaining what happened, and proposing a new plan.",
    overviewPromptHint:
      "Sound genuinely warm and natural—use everyday contractions ('I'm', 'we'd') and offer an appealing alternative weekend.",
    modelOverviewText:
      "I'm really sorry to mess up our ridge-trail plans for this Saturday, as my sister just asked me to help her move flats, so I'd love to move our hike to the following weekend instead.",
    paragraphs: [
      {
        id: "p1",
        heading: "Warm Opening & Apology",
        summaryWhy: "Uses natural contractions and gets straight to the point warmly.",
        sentences: [
          {
            id: "gt-inf-s1",
            text: "Hi Sam, I hope you've had a great week! I'm writing with a bit of annoying news—I'm really sorry, but I won't be able to make our ridge hike this Saturday after all.",
            role: "introduction",
            roleWhy: "Immediate, sincere informal tone with natural contractions.",
            annotations: [
              {
                phrase: "won't be able to make",
                layer: "collocation",
                note: "Natural spoken-style idiom meaning 'cannot attend'.",
              },
            ],
          },
        ],
      },
      {
        id: "p2",
        heading: "Explanation",
        summaryWhy: "Gives a believable everyday reason without stiffness.",
        sentences: [
          {
            id: "gt-inf-s2",
            text: "My younger sister's moving lorry got moved up to this weekend at the last minute, and she's counting on me to help carry boxes and assemble her desk.",
            role: "explanation",
            roleWhy: "Specific, relatable detail shows why it couldn't wait.",
            annotations: [
              {
                phrase: "at the last minute",
                layer: "collocation",
                note: "Everyday natural idiom fitting informal letters.",
              },
            ],
          },
        ],
      },
      {
        id: "p3",
        heading: "New Plan & Sign-off",
        summaryWhy: "Makes rescheduling effortless and exciting for the friend.",
        sentences: [
          {
            id: "gt-inf-s3",
            text: "If you're free next Saturday, could we push the trip back by one week? I'll bring all the thermos coffee and trail snacks to make up for the change.",
            role: "example",
            roleWhy: "Shows enthusiasm and takes initiative with a concrete date.",
            annotations: [
              {
                phrase: "push the trip back",
                layer: "collocation",
                note: "Natural phrasal verb for postponing.",
              },
            ],
          },
          {
            id: "gt-inf-s4",
            text: "Let me know what suits you best—can't wait to catch up properly. Warmly, Priya.",
            role: "conclusion",
            roleWhy: "Friendly informal closing.",
            annotations: [
              {
                phrase: "catch up properly",
                layer: "collocation",
                note: "Warm conversational sign-off.",
              },
            ],
          },
        ],
      },
    ],
  },
];
