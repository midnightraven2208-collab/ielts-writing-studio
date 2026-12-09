import React from "react";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  tone?: "elevated" | "cream" | "ivory";
  padding?: "none" | "sm" | "md" | "lg";
}

const TONE_CLASSES: Record<NonNullable<CardProps["tone"]>, string> = {
  elevated: "bg-[var(--surface-elevated)]",
  cream: "bg-[var(--surface-cream)]",
  ivory: "bg-[var(--bg-ivory)]",
};

const PADDING_CLASSES: Record<NonNullable<CardProps["padding"]>, string> = {
  none: "",
  sm: "p-4",
  md: "p-6",
  lg: "p-7 sm:p-8",
};

export function Card({
  tone = "elevated",
  padding = "md",
  className = "",
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={`rounded-xl border border-[var(--border-hairline)] ${TONE_CLASSES[tone]} ${PADDING_CLASSES[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
