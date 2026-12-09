import { Link } from "react-router-dom";
import { motion } from "motion/react";
import { ArrowDown, ArrowRight, BookMarked } from "lucide-react";
import { ConstellationTeaser } from "../components/home/ConstellationTeaser";
import { LiveTransformation } from "../components/home/LiveTransformation";
import { ReturningDashboard } from "../components/home/ReturningDashboard";
import { TryYourOwnSentence } from "../components/home/TryYourOwnSentence";
import { Accordion, Button, Card } from "../components/ui";
import {
  HOME_FAQ,
  HOW_IT_WORKS_STEPS,
  IELTS_CRITERIA,
  STUDIO_PREVIEWS,
} from "../data/homeContent";
import { useStudio } from "../hooks/useStudio";

const CRITERION_DOT_CLASS: Record<
  "forest" | "sage" | "gold" | "blue",
  string
> = {
  forest: "text-[var(--primary-forest)]",
  sage: "text-[var(--sage-ink)]",
  gold: "text-[var(--gold-ink)]",
  blue: "text-[var(--blue-ink)]",
};

export default function HomePage() {
  const {
    settings,
    setNotebookOpen,
    activityLog,
    savedEssays,
    evaluations,
    wallOfWins,
  } = useStudio();

  const isReturningUser =
    activityLog.length > 0 ||
    savedEssays.length > 0 ||
    evaluations.length > 0 ||
    wallOfWins.hookSubmissions.length > 0 ||
    wallOfWins.completedMicroChallenges.length > 0;

  const faqItems = HOME_FAQ.map((faq) => ({
    id: faq.id,
    title: faq.question,
    accent: "neutral" as const,
    content: (
      <p className="text-sm text-[var(--text-muted)] leading-relaxed">
        {faq.answer}
      </p>
    ),
  }));

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-10 pt-10 sm:pt-16 pb-12 space-y-24">
      {/* Returning User Dashboard */}
      {isReturningUser && <ReturningDashboard />}

      {/* 1. Hero */}
      <motion.section
        initial={settings.reduceMotion ? false : { opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        aria-labelledby="hero-heading"
        className="max-w-3xl"
      >
        <p className="text-xs font-medium tracking-wide text-[var(--primary-forest)]">
          Your writing is not bad. It is a skill that can be developed.
        </p>

        <h1
          id="hero-heading"
          className="mt-4 font-serif-display text-5xl sm:text-6xl lg:text-[4.25rem] leading-[1.06] tracking-tight text-[var(--text-charcoal)] text-balance"
        >
          Your ideas deserve better English.
        </h1>

        <p className="mt-6 text-base sm:text-lg leading-relaxed text-[var(--text-muted)] max-w-2xl">
          Turn ordinary sentences into powerful writing. Understand what makes
          great IELTS essays work, practise with purpose, and discover your
          writing potential.
        </p>

        <div className="mt-8 flex flex-wrap items-center gap-3.5">
          <Link to="/arena">
            <Button size="lg">
              Explore the Studio
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button
            variant="secondary"
            size="lg"
            onClick={() =>
              document
                .getElementById("live-transformation")
                ?.scrollIntoView({ behavior: "smooth" })
            }
          >
            See the Transformation
            <ArrowDown className="w-4 h-4" />
          </Button>
        </div>
      </motion.section>

      {/* 2. The Live Transformation + Try Your Own Sentence */}
      <div>
        <LiveTransformation />
        <TryYourOwnSentence />
      </div>

      {/* 3. How It Works (4 steps) */}
      <section aria-labelledby="how-it-works-heading">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            How it works
          </p>
          <h2
            id="how-it-works-heading"
            className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance"
          >
            A calm sequence from raw thought to clear prose.
          </h2>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {HOW_IT_WORKS_STEPS.map((step) => (
            <div
              key={step.number}
              className="pt-5 border-t border-[var(--border-strong)] space-y-2.5"
            >
              <span className="font-mono-num text-xs text-[var(--primary-forest)] block">
                {step.number}
              </span>
              <h3 className="text-base font-medium text-[var(--text-charcoal)]">
                {step.title}
              </h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Studio Previews */}
      <section aria-labelledby="studio-previews-heading">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Inside the studio
          </p>
          <h2
            id="studio-previews-heading"
            className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance"
          >
            Dedicated rooms for deliberate practice.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {STUDIO_PREVIEWS.map((room) => (
            <Card
              key={room.id}
              tone="elevated"
              padding="lg"
              className="flex flex-col justify-between gap-6"
            >
              <div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-xs text-[var(--text-muted)]">
                    {room.subtitle}
                  </span>
                  <span className="text-xs text-[var(--primary-forest)] font-medium">
                    Open room
                  </span>
                </div>
                <h3 className="mt-2 font-serif-display text-2xl text-[var(--text-charcoal)]">
                  {room.title}
                </h3>
                <p className="mt-2.5 text-sm text-[var(--text-muted)] leading-relaxed">
                  {room.description}
                </p>
              </div>

              <div className="pt-4 border-t border-[var(--border-hairline)] flex flex-wrap items-center justify-between gap-3">
                <span className="font-mono-num text-xs text-[var(--text-muted)]">
                  {room.sampleSnippet}
                </span>
                <Link to={room.route}>
                  <Button variant="subtle" size="sm">
                    {room.actionLabel}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </div>
            </Card>
          ))}
        </div>
      </section>

      {/* 5. Four IELTS Criteria in Plain Language */}
      <section aria-labelledby="criteria-heading">
        <div className="max-w-xl mb-10">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            The Four Pillars
          </p>
          <h2
            id="criteria-heading"
            className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance"
          >
            How examiners actually read your essay.
          </h2>
        </div>

        <div className="grid md:grid-cols-2 gap-6">
          {IELTS_CRITERIA.map((criterion) => (
            <Card key={criterion.id} tone="cream" padding="lg">
              <div className="flex items-baseline justify-between gap-3">
                <h3 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
                  {criterion.title}
                </h3>
                <span
                  className={`font-mono-num text-xs font-medium shrink-0 ${CRITERION_DOT_CLASS[criterion.accentColor]}`}
                >
                  {criterion.code}
                </span>
              </div>
              <p className="mt-3 text-sm text-[var(--text-charcoal)] leading-relaxed">
                {criterion.plainMeaning}
              </p>
              <p className="mt-3 pt-3 border-t border-[var(--border-hairline)] text-xs text-[var(--text-muted)] leading-relaxed">
                <strong className="font-medium text-[var(--text-charcoal)]">
                  What helps:{" "}
                </strong>
                {criterion.whatHelps}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {/* 6. Constellation Teaser */}
      <ConstellationTeaser />

      {/* 7. Short FAQ */}
      <section aria-labelledby="faq-heading" className="max-w-3xl">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Common questions
        </p>
        <h2
          id="faq-heading"
          className="mt-1 mb-6 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] text-balance"
        >
          Honest answers before you begin.
        </h2>
        <Accordion items={faqItems} defaultOpenIds={["official-scorer"]} />
      </section>

      {/* 8. Final Call-to-Action */}
      <section aria-labelledby="final-cta-heading">
        <Card tone="elevated" padding="lg" className="text-center py-12">
          <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
            Begin calmly
          </p>
          <h2
            id="final-cta-heading"
            className="mt-2 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] max-w-xl mx-auto text-balance"
          >
            Every strong essay starts with one clearer sentence.
          </h2>
          <p className="mt-3 text-sm text-[var(--text-muted)] max-w-lg mx-auto leading-relaxed">
            No registration required. Bookmark phrases in your local Notebook or
            step into the studio rooms at your own pace.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link to="/arena">
              <Button size="lg">
                Enter The Arena
                <ArrowRight className="w-4 h-4" />
              </Button>
            </Link>
            <Button
              variant="secondary"
              size="lg"
              onClick={() => setNotebookOpen(true)}
            >
              <BookMarked className="w-4 h-4" />
              Open Notebook
            </Button>
          </div>
        </Card>
      </section>
    </div>
  );
}
