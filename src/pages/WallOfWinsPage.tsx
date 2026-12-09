import { useState } from "react";
import { HookChallenge } from "../components/wins/HookChallenge";
import { MicroChallenges } from "../components/wins/MicroChallenges";
import { WinsProfile } from "../components/wins/WinsProfile";
import { Tabs } from "../components/ui";

type WinsTab = "hook" | "micro" | "profile";

export default function WallOfWinsPage() {
  const [activeTab, setActiveTab] = useState<WinsTab>("hook");

  return (
    <div className="max-w-5xl mx-auto px-5 sm:px-10 py-10 sm:py-14 space-y-8">
      <header className="space-y-2 max-w-3xl">
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Daily Practice & Community Showcase
        </p>
        <h1 className="font-serif-display text-4xl sm:text-5xl text-[var(--text-charcoal)] text-balance">
          Wall of Wins
        </h1>
        <p className="text-sm sm:text-base text-[var(--text-muted)] leading-relaxed">
          Small daily craft builds lasting confidence. Spend 60 seconds on today's opening hook, practise short micro-challenges, and celebrate steady streaks with a guilt-free rest day.
        </p>
      </header>

      <Tabs
        ariaLabel="Wall of Wins sections"
        value={activeTab}
        onChange={setActiveTab}
        options={[
          { id: "hook", label: "60-Second Hook" },
          { id: "micro", label: "Micro-Challenges" },
          { id: "profile", label: "Profile & Milestones" },
        ]}
      />

      <div>
        {activeTab === "hook" && <HookChallenge />}
        {activeTab === "micro" && <MicroChallenges />}
        {activeTab === "profile" && <WinsProfile />}
      </div>
    </div>
  );
}
