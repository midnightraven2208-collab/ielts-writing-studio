import { CheckCircle2, Info, X } from "lucide-react";
import type { ToastItem } from "../../hooks/useStudio";

export interface ToastViewportProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastViewport({ toasts, onDismiss }: ToastViewportProps) {
  if (toasts.length === 0) {
    return null;
  }

  return (
    <div
      aria-live="polite"
      aria-label="Notifications"
      className="fixed bottom-20 md:bottom-6 right-4 sm:right-6 z-50 flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] sm:w-full pointer-events-none"
    >
      {toasts.map((toast) => (
        <div
          key={toast.id}
          role="status"
          className="pointer-events-auto flex items-start gap-3 px-4 py-3.5 rounded-xl border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] shadow-lg"
        >
          {toast.tone === "success" ? (
            <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-[var(--primary-forest)]" />
          ) : (
            <Info className="w-4 h-4 mt-0.5 shrink-0 text-[var(--amber-ink)]" />
          )}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium leading-snug">{toast.title}</p>
            {toast.description && (
              <p className="mt-0.5 text-xs text-[var(--text-muted)] truncate">
                {toast.description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={() => onDismiss(toast.id)}
            aria-label="Dismiss notification"
            className="p-1 rounded-md text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );
}
