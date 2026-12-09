import { Link } from "react-router-dom";

export function StudioFooter() {
  return (
    <footer className="mt-20 border-t border-[var(--border-hairline)] bg-[var(--surface-cream)]/55">
      <div className="max-w-5xl mx-auto px-6 sm:px-10 py-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div className="max-w-xl space-y-2">
          <p className="font-serif-display text-xl text-[var(--text-charcoal)]">
            IELTS Writing Studio
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Your writing is not bad. It is a skill that can be developed. All
            AI scores and band estimates are for practice only and are not an
            official IELTS result.
          </p>
          <p className="text-xs leading-relaxed text-[var(--text-muted)]">
            Independent learning studio — not affiliated with, endorsed by, or
            connected to IELTS partners (British Council, IDP Education, or
            Cambridge English).
          </p>
        </div>

        <nav
          aria-label="Footer navigation"
          className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[var(--text-muted)]"
        >
          <Link
            to="/"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            Home
          </Link>
          <Link
            to="/arena"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            The Arena
          </Link>
          <Link
            to="/anatomy-lab"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            Anatomy Lab
          </Link>
          <Link
            to="/examiners-mind"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            Examiner&apos;s Mind
          </Link>
          <Link
            to="/settings"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            Settings
          </Link>
          <Link
            to="/privacy"
            className="hover:text-[var(--text-charcoal)] transition-colors whitespace-nowrap"
          >
            Privacy
          </Link>
        </nav>
      </div>
    </footer>
  );
}
