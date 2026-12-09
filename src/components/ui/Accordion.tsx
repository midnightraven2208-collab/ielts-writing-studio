import React, { useState } from "react";
import { ChevronDown } from "lucide-react";

export interface AccordionItemData {
  id: string;
  title: string;
  subtitle?: string;
  accent?: "gold" | "blue" | "sage" | "neutral";
  content: React.ReactNode;
}

export interface AccordionProps {
  items: AccordionItemData[];
  defaultOpenIds?: string[];
  allowMultiple?: boolean;
}

const ACCENT_DOT_COLORS: Record<
  NonNullable<AccordionItemData["accent"]>,
  string
> = {
  gold: "text-[var(--gold-ink)]",
  blue: "text-[var(--blue-ink)]",
  sage: "text-[var(--sage-ink)]",
  neutral: "text-[var(--text-muted)]",
};

export function Accordion({
  items,
  defaultOpenIds = [],
  allowMultiple = true,
}: AccordionProps) {
  const [openIds, setOpenIds] = useState<string[]>(defaultOpenIds);

  const toggle = (id: string) => {
    setOpenIds((prev) => {
      const exists = prev.includes(id);
      if (exists) {
        return prev.filter((item) => item !== id);
      }
      return allowMultiple ? [...prev, id] : [id];
    });
  };

  return (
    <div className="divide-y divide-[var(--border-hairline)] border-y border-[var(--border-hairline)]">
      {items.map((item) => {
        const isOpen = openIds.includes(item.id);
        const panelId = `accordion-panel-${item.id}`;
        const buttonId = `accordion-btn-${item.id}`;
        return (
          <div key={item.id}>
            <h3>
              <button
                id={buttonId}
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => toggle(item.id)}
                className="w-full flex items-center justify-between gap-4 py-4 px-1 text-left cursor-pointer hover:opacity-85 transition-opacity min-h-[48px]"
              >
                <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 min-w-0">
                  <span
                    className={`text-sm font-medium tracking-wide ${ACCENT_DOT_COLORS[item.accent ?? "neutral"]}`}
                  >
                    {item.title}
                  </span>
                  {item.subtitle && (
                    <span className="text-xs text-[var(--text-muted)] truncate">
                      {item.subtitle}
                    </span>
                  )}
                </div>
                <ChevronDown
                  className={`w-4 h-4 shrink-0 text-[var(--text-muted)] transition-transform duration-200 ${
                    isOpen ? "rotate-180" : ""
                  }`}
                />
              </button>
            </h3>
            {isOpen && (
              <div
                id={panelId}
                role="region"
                aria-labelledby={buttonId}
                className="pb-5 px-1 text-sm text-[var(--text-charcoal)] leading-relaxed"
              >
                {item.content}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
