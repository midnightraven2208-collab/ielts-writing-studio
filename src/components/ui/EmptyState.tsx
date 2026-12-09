import React from "react";

export interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export function EmptyState({
  title,
  description,
  icon,
  action,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center text-center px-6 py-10 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--surface-cream)]/50">
      {icon && (
        <div className="mb-3 text-[var(--text-muted)]" aria-hidden="true">
          {icon}
        </div>
      )}
      <h3 className="font-serif-display text-xl text-[var(--text-charcoal)]">
        {title}
      </h3>
      <p className="mt-1.5 max-w-sm text-sm text-[var(--text-muted)] leading-relaxed">
        {description}
      </p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
