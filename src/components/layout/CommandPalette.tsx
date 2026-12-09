import React, { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, BookOpen, Moon, Search, Sun } from "lucide-react";
import { STUDIO_ROUTES } from "../../data/navigation";
import { useStudio } from "../../hooks/useStudio";

interface PaletteItem {
  id: string;
  label: string;
  subtitle: string;
  kind: "route" | "action";
  keywords: string;
  onSelect: () => void;
}

export function CommandPalette() {
  const {
    isCommandOpen,
    setCommandOpen,
    setNotebookOpen,
    toggleTheme,
    settings,
  } = useStudio();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const items: PaletteItem[] = useMemo(() => {
    const routeItems: PaletteItem[] = STUDIO_ROUTES.map((route) => ({
      id: `route-${route.path}`,
      label: route.label,
      subtitle:
        route.status === "upcoming"
          ? `${route.subtitle} · Coming in next stage`
          : route.subtitle,
      kind: "route",
      keywords: `${route.label} ${route.subtitle} ${route.path}`.toLowerCase(),
      onSelect: () => {
        navigate(route.path);
        setCommandOpen(false);
      },
    }));

    const actionItems: PaletteItem[] = [
      {
        id: "action-notebook",
        label: "Open Studio Notebook",
        subtitle: "View or add saved phrases (Shortcut: N)",
        kind: "action",
        keywords: "notebook notes saved phrases drawer",
        onSelect: () => {
          setCommandOpen(false);
          setNotebookOpen(true);
        },
      },
      {
        id: "action-theme",
        label:
          settings.theme === "light"
            ? "Switch to Dark theme"
            : "Switch to Light theme",
        subtitle: "Adjust studio surface appearance",
        kind: "action",
        keywords: "theme dark light appearance mode",
        onSelect: () => {
          toggleTheme();
          setCommandOpen(false);
        },
      },
      {
        id: "action-demo",
        label: "Jump to Live Transformation",
        subtitle: "Explore the 4-band sentence morphing studio",
        kind: "action",
        keywords: "live transformation demo slider band sentence",
        onSelect: () => {
          setCommandOpen(false);
          navigate("/");
          window.setTimeout(() => {
            document
              .getElementById("live-transformation")
              ?.scrollIntoView({ behavior: "smooth" });
          }, 80);
        },
      },
    ];

    return [...routeItems, ...actionItems];
  }, [navigate, setCommandOpen, setNotebookOpen, settings.theme, toggleTheme]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      return items;
    }
    return items.filter((item) => item.keywords.includes(q));
  }, [items, query]);

  useEffect(() => {
    if (isCommandOpen) {
      setQuery("");
      setActiveIndex(0);
      window.setTimeout(() => {
        inputRef.current?.focus();
      }, 20);
    }
  }, [isCommandOpen]);

  useEffect(() => {
    if (activeIndex >= filtered.length) {
      setActiveIndex(0);
    }
  }, [filtered.length, activeIndex]);

  if (!isCommandOpen) {
    return null;
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      e.preventDefault();
      setCommandOpen(false);
      return;
    }
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0 ? (prev + 1) % filtered.length : 0,
      );
      return;
    }
    if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) =>
        filtered.length > 0
          ? (prev - 1 + filtered.length) % filtered.length
          : 0,
      );
      return;
    }
    if (e.key === "Enter") {
      e.preventDefault();
      const target = filtered[activeIndex];
      if (target) {
        target.onSelect();
      }
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-[12vh] p-4 bg-black/45 backdrop-blur-[2px]"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) {
          setCommandOpen(false);
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Command palette"
        onKeyDown={handleKeyDown}
        className="w-full max-w-lg rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] shadow-2xl overflow-hidden"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-[var(--border-hairline)]">
          <Search className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActiveIndex(0);
            }}
            placeholder="Jump to a studio page or action..."
            aria-label="Search commands and pages"
            className="w-full bg-transparent text-sm text-[var(--text-charcoal)] placeholder:text-[var(--warm-gray)] focus:outline-none"
          />
          <span className="font-mono-num text-[11px] text-[var(--text-muted)] shrink-0">
            ESC
          </span>
        </div>

        <ul
          role="listbox"
          className="max-h-80 overflow-y-auto p-2 space-y-0.5"
        >
          {filtered.length === 0 ? (
            <li className="px-4 py-8 text-center text-sm text-[var(--text-muted)]">
              No matching pages or actions.
            </li>
          ) : (
            filtered.map((item, idx) => {
              const isSelected = idx === activeIndex;
              return (
                <li key={item.id} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onMouseEnter={() => setActiveIndex(idx)}
                    onClick={item.onSelect}
                    className={`w-full flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-lg text-left transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-[var(--surface-cream)] text-[var(--text-charcoal)]"
                        : "text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)]/60"
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium truncate">
                        {item.label}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] truncate">
                        {item.subtitle}
                      </p>
                    </div>
                    <span className="text-[var(--text-muted)] shrink-0">
                      {item.id === "action-notebook" ? (
                        <BookOpen className="w-4 h-4" />
                      ) : item.id === "action-theme" ? (
                        settings.theme === "light" ? (
                          <Moon className="w-4 h-4" />
                        ) : (
                          <Sun className="w-4 h-4" />
                        )
                      ) : (
                        <ArrowRight className="w-4 h-4" />
                      )}
                    </span>
                  </button>
                </li>
              );
            })
          )}
        </ul>
      </div>
    </div>
  );
}
