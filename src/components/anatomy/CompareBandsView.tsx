import { BookmarkPlus } from "lucide-react";
import { BAND_65_VS_80_COMPARISON } from "../../data/anatomyEssays";
import { useStudio } from "../../hooks/useStudio";
import { Card } from "../ui";

export function CompareBandsView() {
  const { addNote } = useStudio();

  return (
    <div className="space-y-6">
      <Card tone="cream" padding="md" className="space-y-2">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Side-by-Side Comparison · Band 6.5 vs. Band 8.0
        </p>
        <h3 className="font-serif-display text-2xl sm:text-3xl text-[var(--text-charcoal)]">
          {BAND_65_VS_80_COMPARISON.promptTitle}
        </h3>
        <p className="text-sm text-[var(--text-muted)] leading-relaxed">
          {BAND_65_VS_80_COMPARISON.promptText}
        </p>
      </Card>

      <div className="space-y-5">
        {BAND_65_VS_80_COMPARISON.sections.map((section) => (
          <Card key={section.sectionName} tone="elevated" padding="md" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--border-hairline)]">
              <h4 className="text-sm font-medium text-[var(--text-charcoal)]">
                {section.sectionName}
              </h4>
              <button
                type="button"
                onClick={() =>
                  addNote({
                    title: `Band 8.0 phrasing (${section.sectionName})`,
                    content: `"${section.highlightPhrase}"\n\nFull paragraph:\n${section.band80Text}`,
                    source: "Anatomy Lab · 6.5 vs 8.0",
                  })
                }
                className="inline-flex items-center gap-1.5 text-xs text-[var(--primary-forest)] hover:underline cursor-pointer"
              >
                <BookmarkPlus className="w-3.5 h-3.5" />
                Save Band 8.0 model to Notebook
              </button>
            </div>

            <div className="grid md:grid-cols-2 gap-5">
              <div className="p-4 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-ivory)] space-y-2">
                <span className="font-mono-num text-xs font-medium text-[var(--text-muted)]">
                  BAND 6.5 STYLE
                </span>
                <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
                  {section.band65Text}
                </p>
              </div>

              <div className="p-4 rounded-xl border border-[var(--primary-forest)]/40 bg-[var(--sage-soft)]/35 space-y-2">
                <span className="font-mono-num text-xs font-medium text-[var(--primary-forest)]">
                  BAND 8.0 STYLE
                </span>
                <p className="text-sm leading-relaxed text-[var(--text-charcoal)]">
                  {section.band80Text}
                </p>
              </div>
            </div>

            <p className="text-xs text-[var(--text-muted)] leading-relaxed pt-1">
              <strong className="font-medium text-[var(--text-charcoal)]">
                What elevates Band 8.0:{" "}
              </strong>
              {section.why80Wins}
            </p>
          </Card>
        ))}
      </div>
    </div>
  );
}
