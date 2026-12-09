import { useState } from "react";
import { Link } from "react-router-dom";
import {
  Download,
  ShieldCheck,
  Trash2,
  Volume2,
} from "lucide-react";
import { Button, Card, Modal, RangeSlider, Tabs } from "../components/ui";
import { useStudio } from "../hooks/useStudio";
import { playStudioTone } from "../services/sound";
import type { TextSize, ThemeMode } from "../types/studio";

const THEME_OPTIONS: Array<{ id: ThemeMode; label: string }> = [
  { id: "light", label: "Light Ivory" },
  { id: "dark", label: "Dark Slate" },
];

const TEXT_SIZE_OPTIONS: Array<{ id: TextSize; label: string }> = [
  { id: "compact", label: "Compact" },
  { id: "comfortable", label: "Comfortable" },
  { id: "large", label: "Large" },
];

export default function SettingsPage() {
  const {
    settings,
    patchSettings,
    activityLog,
    notebook,
    savedEssays,
    evaluations,
    resetActivityLog,
    exportMyData,
    deleteMyData,
    showToast,
  } = useStudio();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);
  const [confirmDeleteAllOpen, setConfirmDeleteAllOpen] = useState(false);

  const handleExportData = () => {
    const json = exportMyData();
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const dateStamp = new Date().toISOString().slice(0, 10);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ielts-writing-studio-data-${dateStamp}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast({
      title: "Studio backup exported",
      description: `ielts-writing-studio-data-${dateStamp}.json`,
      tone: "success",
    });
  };

  return (
    <div className="max-w-3xl mx-auto px-5 sm:px-10 py-12 sm:py-16 space-y-8">
      <div>
        <p className="text-xs font-medium tracking-wider uppercase text-[var(--primary-forest)]">
          Preferences
        </p>
        <h1 className="mt-1 font-serif-display text-4xl text-[var(--text-charcoal)]">
          Studio Settings
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          All preferences are saved automatically in your browser. No account
          required.
        </p>
      </div>

      {/* Appearance */}
      <Card tone="elevated" padding="lg" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-base font-medium text-[var(--text-charcoal)]">
              Studio theme
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Warm ivory paper for daylight or soft dark charcoal for evening
              reading.
            </p>
          </div>
          <Tabs
            options={THEME_OPTIONS}
            value={settings.theme}
            onChange={(theme) => patchSettings({ theme })}
            ariaLabel="Choose theme"
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--border-hairline)]">
          <div>
            <h2 className="text-base font-medium text-[var(--text-charcoal)]">
              Reading text size
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Scales prose and UI typography gently across the studio.
            </p>
          </div>
          <Tabs
            options={TEXT_SIZE_OPTIONS}
            value={settings.textSize}
            onChange={(textSize) => patchSettings({ textSize })}
            ariaLabel="Choose text size"
          />
        </div>

        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--text-charcoal)]">
              Reduce motion
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Minimizes transitions and pauses constellation pulse animations.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.reduceMotion}
            onClick={() =>
              patchSettings({ reduceMotion: !settings.reduceMotion })
            }
            className={`px-4 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer min-h-[38px] shrink-0 ${
              settings.reduceMotion
                ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                : "bg-[var(--surface-cream)] text-[var(--text-charcoal)] border-[var(--border-hairline)]"
            }`}
          >
            {settings.reduceMotion ? "Reduced" : "Standard"}
          </button>
        </div>
      </Card>

      {/* Sound */}
      <Card tone="elevated" padding="lg" className="space-y-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-medium text-[var(--text-charcoal)]">
              Subtle studio audio cues
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Optional soft acoustic tones when sliding bands or saving notes
              (off by default).
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={settings.soundEnabled}
            onClick={() => {
              const nextEnabled = !settings.soundEnabled;
              patchSettings({ soundEnabled: nextEnabled });
              if (nextEnabled) {
                window.setTimeout(() => playStudioTone("chime"), 30);
              }
            }}
            className={`px-4 py-2 rounded-lg border text-xs font-medium transition-colors cursor-pointer min-h-[38px] shrink-0 ${
              settings.soundEnabled
                ? "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] border-transparent"
                : "bg-[var(--surface-cream)] text-[var(--text-charcoal)] border-[var(--border-hairline)]"
            }`}
          >
            {settings.soundEnabled ? "Sound ON" : "Sound OFF"}
          </button>
        </div>

        <div className="pt-4 border-t border-[var(--border-hairline)] space-y-4">
          <RangeSlider
            label="Cue volume"
            min={0}
            max={100}
            step={5}
            unit="%"
            disabled={!settings.soundEnabled}
            value={Math.round(settings.soundVolume * 100)}
            onChange={(pct) => patchSettings({ soundVolume: pct / 100 })}
          />
          <div className="flex justify-end">
            <Button
              variant="subtle"
              size="sm"
              disabled={!settings.soundEnabled}
              onClick={() => playStudioTone("chime")}
            >
              <Volume2 className="w-3.5 h-3.5" />
              Test gentle tone
            </Button>
          </div>
        </div>
      </Card>

      {/* Data Ownership & Privacy */}
      <Card tone="elevated" padding="lg" className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
          <div className="space-y-1">
            <h2 className="text-base font-medium text-[var(--text-charcoal)] flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[var(--primary-forest)]" />
              Your Data &amp; Privacy
            </h2>
            <p className="text-xs text-[var(--text-muted)] leading-relaxed max-w-xl">
              Your writing stays in this browser unless you click an AI feature.
              Currently stored locally:{" "}
              <span className="font-mono-num text-[var(--text-charcoal)]">
                {savedEssays.length} essays · {evaluations.length} evaluations ·{" "}
                {notebook.length} Notebook items · {activityLog.length} events
              </span>
              .
            </p>
          </div>
          <Link
            to="/privacy"
            className="text-xs font-medium text-[var(--primary-forest)] hover:underline whitespace-nowrap shrink-0"
          >
            Read Privacy notice
          </Link>
        </div>

        <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-[var(--border-hairline)]">
          <Button variant="secondary" size="sm" onClick={handleExportData}>
            <Download className="w-3.5 h-3.5" />
            Export my data
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setConfirmDeleteAllOpen(true)}
            className="text-[var(--amber-ink)] hover:bg-[var(--amber-soft)]"
          >
            <Trash2 className="w-3.5 h-3.5" />
            Delete my data
          </Button>
        </div>
      </Card>

      {/* Local Activity Log */}
      <Card tone="cream" padding="lg" className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-medium text-[var(--text-charcoal)]">
              Local activity log
            </h2>
            <p className="text-xs text-[var(--text-muted)] mt-0.5">
              Recorded events in guest mode:{" "}
              <span className="font-mono-num">{activityLog.length}</span>
            </p>
          </div>
          {activityLog.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setConfirmResetOpen(true)}
            >
              <Trash2 className="w-3.5 h-3.5" />
              Clear log
            </Button>
          )}
        </div>

        {activityLog.length > 0 && (
          <ul className="divide-y divide-[var(--border-hairline)] border-t border-[var(--border-hairline)] max-h-60 overflow-y-auto">
            {activityLog.slice(0, 12).map((evt) => (
              <li
                key={evt.id}
                className="py-2.5 flex items-center justify-between gap-4 text-xs"
              >
                <span className="text-[var(--text-charcoal)] truncate">
                  {evt.result}
                </span>
                <span className="font-mono-num text-[var(--text-muted)] shrink-0">
                  {new Date(evt.date).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>

      <Modal
        open={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        title="Clear local activity log?"
        description="Your Notebook entries and theme preferences will stay intact."
      >
        <div className="flex items-center justify-end gap-3 pt-2">
          <Button
            variant="ghost"
            onClick={() => setConfirmResetOpen(false)}
          >
            Cancel
          </Button>
          <Button
            variant="primary"
            onClick={() => {
              resetActivityLog();
              setConfirmResetOpen(false);
              showToast({
                title: "Activity log cleared",
                tone: "neutral",
              });
            }}
          >
            Clear log
          </Button>
        </div>
      </Modal>

      <Modal
        open={confirmDeleteAllOpen}
        onClose={() => setConfirmDeleteAllOpen(false)}
        title="Delete all local studio data?"
        description="This permanently erases your Arena essays and drafts, Notebook cards, Examiner evaluations, Museum rewrites, Wall of Wins entries, Constellation activity log, Study Plan, and preferences from this browser."
      >
        <div className="space-y-4">
          <p className="text-xs text-[var(--text-muted)] leading-relaxed">
            Consider clicking &ldquo;Export my data&rdquo; first if you want a
            JSON backup. This action cannot be undone.
          </p>
          <div className="flex flex-wrap items-center justify-end gap-3 pt-1">
            <Button
              variant="ghost"
              onClick={() => setConfirmDeleteAllOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={() => {
                deleteMyData();
                setConfirmDeleteAllOpen(false);
              }}
            >
              Delete everything locally
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
