import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ClicheGraveyard } from "../components/lexical/ClicheGraveyard";
import { CollocationMagnet } from "../components/lexical/CollocationMagnet";
import { LexicalExtras } from "../components/lexical/LexicalExtras";
import { VocabularyNotebookSection } from "../components/lexical/VocabularyNotebookSection";
import { Tabs } from "../components/ui";

type LexicalTab = "graveyard" | "magnet" | "notebook" | "extras";

const LEXICAL_TABS: Array<{ id: LexicalTab; label: string }> = [
  { id: "graveyard", label: "Cliché Graveyard (22)" },
  { id: "magnet", label: "Collocation Magnet (16)" },
  { id: "notebook", label: "Vocabulary Notebook & SM-2" },
  { id: "extras", label: "Paraphrase, Register & Explorer" },
];

function isValidTab(raw: string | null): raw is LexicalTab {
  return (
    raw === "graveyard" ||
    raw === "magnet" ||
    raw === "notebook" ||
    raw === "extras"
  );
}

export default function LexicalAlchemistPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialParam = searchParams.get("tab");
  const [activeTab, setActiveTab] = useState<LexicalTab>(
    isValidTab(initialParam) ? initialParam : "graveyard",
  );

  useEffect(() => {
    const param = searchParams.get("tab");
    if (isValidTab(param) && param !== activeTab) {
      setActiveTab(param);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (tab: LexicalTab) => {
    setActiveTab(tab);
    setSearchParams(tab === "graveyard" ? {} : { tab }, { replace: true });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <header className="space-y-4 pb-6 border-b border-[var(--border-hairline)]">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
              Lexical Alchemist
            </p>
            <h1 className="mt-1 font-serif-display text-3xl sm:text-4xl text-[var(--text-charcoal)] tracking-tight">
              Natural vocabulary through context, not memorised lists
            </h1>
            <p className="mt-2 text-sm text-[var(--text-muted)] max-w-2xl leading-relaxed">
              Retire tired templates gently, discover how academic nouns and
              verbs actually pair together, adjust register cleanly, and build a
              personal deck spaced by SM-2 recall.
            </p>
          </div>
        </div>

        <div className="overflow-x-auto pb-1">
          <Tabs
            options={LEXICAL_TABS}
            value={activeTab}
            onChange={handleTabChange}
            ariaLabel="Lexical Alchemist workspaces"
          />
        </div>
      </header>

      <section aria-live="polite">
        {activeTab === "graveyard" && <ClicheGraveyard />}
        {activeTab === "magnet" && <CollocationMagnet />}
        {activeTab === "notebook" && <VocabularyNotebookSection />}
        {activeTab === "extras" && <LexicalExtras />}
      </section>
    </div>
  );
}
