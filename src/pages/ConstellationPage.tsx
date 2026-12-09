import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { NightSkyCanvas } from "../components/constellation/NightSkyCanvas";
import { StudyPlanPanel } from "../components/constellation/StudyPlanPanel";
import { WritingDnaPanel } from "../components/constellation/WritingDnaPanel";
import { Tabs } from "../components/ui";

type ConstellationTab = "sky" | "dna" | "plan";

function parseTab(raw: string | null): ConstellationTab {
  if (raw === "dna" || raw === "plan" || raw === "sky") {
    return raw;
  }
  return "sky";
}

export default function ConstellationPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<ConstellationTab>(() =>
    parseTab(searchParams.get("tab")),
  );

  useEffect(() => {
    const paramTab = parseTab(searchParams.get("tab"));
    if (paramTab !== activeTab) {
      setActiveTab(paramTab);
    }
  }, [searchParams, activeTab]);

  const handleTabChange = (tab: ConstellationTab) => {
    setActiveTab(tab);
    setSearchParams(tab === "sky" ? {} : { tab }, { replace: true });
  };

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10 sm:py-14 space-y-8">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Growth Map & Personal Patterns
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--text-charcoal)] text-balance">
          My Constellation
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          Every star traces a real studio session, every Writing DNA pattern comes directly from your saved essays, and your Study Plan adapts quietly to your goals.
        </p>
      </header>

      <Tabs
        ariaLabel="My Constellation views"
        value={activeTab}
        onChange={handleTabChange}
        options={[
          { id: "sky", label: "Star Map" },
          { id: "dna", label: "Writing DNA" },
          { id: "plan", label: "Study Plan" },
        ]}
      />

      <div>
        {activeTab === "sky" && <NightSkyCanvas />}
        {activeTab === "dna" && <WritingDnaPanel />}
        {activeTab === "plan" && <StudyPlanPanel />}
      </div>
    </div>
  );
}
