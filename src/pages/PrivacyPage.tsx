import { Link } from "react-router-dom";
import {
  ArrowRight,
  Database,
  Lock,
  Server,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Button, Card } from "../components/ui";

export default function PrivacyPage() {
  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-10 py-12 sm:py-16 space-y-8">
      <header className="space-y-2 pb-6 border-b border-[var(--border-hairline)]">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Data &amp; Transparency
        </p>
        <h1 className="font-serif-display text-4xl text-[var(--text-charcoal)]">
          Privacy &amp; How Your Writing Is Handled
        </h1>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          IELTS Writing Studio works without user accounts, tracking cookies,
          or third-party analytics. Below is a plain-language breakdown of what
          stays on your device and what is sent when you trigger an AI feature.
        </p>
      </header>

      {/* Local Storage Section */}
      <Card tone="elevated" padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--primary-forest)]">
          <Database className="w-5 h-5 shrink-0" />
          <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
            1. What stays locally in your browser
          </h2>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          Everything you create or customize is stored only in your browser&apos;s{" "}
          <code className="font-mono-num text-xs px-1.5 py-0.5 rounded bg-[var(--surface-cream)] text-[var(--text-charcoal)]">
            localStorage
          </code>{" "}
          on this device:
        </p>
        <ul className="space-y-2 text-sm text-[var(--text-charcoal)] list-disc pl-5">
          <li>
            <strong>Studio preferences:</strong> theme (Light Ivory / Dark
            Slate), text size, reduced motion toggle, and optional cue volume.
          </li>
          <li>
            <strong>Arena drafts &amp; submitted essays:</strong> autosaved
            in-progress writing drafts, planning pad ideas, and completed essays.
          </li>
          <li>
            <strong>Vocabulary Notebook &amp; SM-2 reviews:</strong> saved
            words, collocations, personal notes, tags, and spaced-repetition
            intervals.
          </li>
          <li>
            <strong>Examiner&apos;s Mind history &amp; Museum:</strong> past
            diagnostic evaluations, cached evaluation responses for identical
            drafts, and Before &amp; After sentence pairs.
          </li>
          <li>
            <strong>Wall of Wins &amp; Constellation:</strong> your 60-second
            hooks, votes, feedback notes on sample entries, micro-challenges,
            study plan tasks, and activity log stars.
          </li>
        </ul>
        <p className="text-xs text-[var(--text-muted)]">
          Because data lives in your browser, clearing site data or switching
          browsers starts fresh unless you export a backup first.
        </p>
      </Card>

      {/* Gemini AI Section */}
      <Card tone="cream" padding="lg" className="space-y-4">
        <div className="flex items-center gap-2.5 text-[var(--primary-forest)]">
          <Sparkles className="w-5 h-5 shrink-0" />
          <h2 className="font-serif-display text-2xl text-[var(--text-charcoal)]">
            2. What is sent to Google Gemini AI
          </h2>
        </div>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          No text leaves your browser passively while you type. Data is sent
          only when you explicitly click an AI action button, routed through
          this studio&apos;s own server endpoints (
          <code className="font-mono-num text-xs px-1.5 py-0.5 rounded bg-[var(--surface-elevated)] text-[var(--text-charcoal)]">
            /api/*
          </code>
          ):
        </p>
        <ul className="space-y-2 text-sm text-[var(--text-charcoal)] list-disc pl-5">
          <li>
            <strong>Try Your Own Sentence:</strong> sends the single sentence
            you typed and your selected target band style.
          </li>
          <li>
            <strong>Arena Brainstorm Helper:</strong> sends the selected prompt
            title/text and the short keywords you entered in the 3 guided boxes.
          </li>
          <li>
            <strong>Lexical Word Explorer:</strong> sends the word or
            expression you searched and any optional topic context.
          </li>
          <li>
            <strong>Examiner&apos;s Mind Evaluation:</strong> sends the task
            type, original prompt, and essay draft you chose to evaluate.
          </li>
          <li>
            <strong>Rewrite Roulette Comparison:</strong> sends the original
            sentence, your manual rewrite, task type, and focus criterion.
          </li>
        </ul>
      </Card>

      {/* Security & Disclaimers */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card tone="elevated" padding="md" className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
            <Server className="w-4 h-4" />
            Key &amp; Server Handling
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            The Gemini API key stays strictly on the server environment and is
            never exposed to browser JavaScript. The studio backend does not run
            a user database or store your essays on disk. If no API key is
            configured or you are offline, AI tools switch transparently to
            clearly labelled <strong>DEMO MODE</strong> previews.
          </p>
        </Card>

        <Card tone="elevated" padding="md" className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-[var(--primary-forest)]">
            <ShieldCheck className="w-4 h-4" />
            Scoring Honesty
          </div>
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Every AI band score in the studio is an{" "}
            <strong>AI estimate, not an official IELTS result.</strong> IELTS
            Writing Studio is an independent practice workspace with no
            affiliation with British Council, IDP Education, or Cambridge
            English.
          </p>
        </Card>
      </div>

      {/* Control CTA */}
      <Card
        tone="elevated"
        padding="lg"
        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-[var(--primary-forest)]/40"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm font-medium text-[var(--text-charcoal)]">
            <Lock className="w-4 h-4 text-[var(--primary-forest)]" />
            Export or delete your local data anytime
          </div>
          <p className="text-xs text-[var(--text-muted)]">
            Download a full JSON backup of your studio state or erase all
            browser data from Settings.
          </p>
        </div>
        <Link to="/settings" className="shrink-0">
          <Button size="sm">
            Manage my data in Settings
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </Card>
    </div>
  );
}
