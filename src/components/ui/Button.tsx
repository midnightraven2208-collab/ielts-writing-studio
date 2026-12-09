import React from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost" | "subtle";
export type ButtonSize = "sm" | "md" | "lg";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--primary-forest)] text-[var(--primary-forest-ink)] hover:bg-[var(--primary-forest-hover)] border border-transparent",
  secondary:
    "bg-[var(--surface-elevated)] text-[var(--text-charcoal)] border border-[var(--border-strong)] hover:bg-[var(--surface-cream)]",
  subtle:
    "bg-[var(--surface-cream)] text-[var(--text-charcoal)] border border-[var(--border-hairline)] hover:border-[var(--border-strong)]",
  ghost:
    "bg-transparent text-[var(--text-muted)] hover:text-[var(--text-charcoal)] hover:bg-[var(--surface-cream)] border border-transparent",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: "px-3.5 py-2 text-xs min-h-[36px]",
  md: "px-5 py-2.5 text-sm min-h-[42px]",
  lg: "px-6 py-3 text-sm min-h-[46px]",
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-medium whitespace-nowrap shrink-0 transition-colors duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${VARIANT_CLASSES[variant]} ${SIZE_CLASSES[size]} ${fullWidth ? "w-full" : ""} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}
