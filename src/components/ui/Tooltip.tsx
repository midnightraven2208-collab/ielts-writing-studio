import React, { useId, useState } from "react";

export interface TooltipProps {
  content: React.ReactNode;
  children: React.ReactElement<{
    "aria-describedby"?: string;
    onMouseEnter?: React.MouseEventHandler;
    onMouseLeave?: React.MouseEventHandler;
    onFocus?: React.FocusEventHandler;
    onBlur?: React.FocusEventHandler;
  }>;
  placement?: "top" | "bottom";
}

export function Tooltip({
  content,
  children,
  placement = "top",
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const tooltipId = useId();

  return (
    <span
      className="relative inline-flex items-center"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
      onFocus={() => setOpen(true)}
      onBlur={() => setOpen(false)}
    >
      {React.cloneElement(children, {
        "aria-describedby": open ? tooltipId : undefined,
      })}
      {open && (
        <span
          id={tooltipId}
          role="tooltip"
          className={`pointer-events-none absolute left-1/2 -translate-x-1/2 z-40 w-max max-w-[280px] sm:max-w-[320px] px-3.5 py-2.5 rounded-lg border border-[var(--border-strong)] bg-[var(--surface-elevated)] text-[var(--text-charcoal)] text-xs leading-relaxed shadow-md ${
            placement === "top" ? "bottom-full mb-2" : "top-full mt-2"
          }`}
        >
          {content}
        </span>
      )}
    </span>
  );
}
