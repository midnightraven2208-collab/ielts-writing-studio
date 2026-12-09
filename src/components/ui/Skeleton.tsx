export interface SkeletonProps {
  className?: string;
  lines?: number;
}

export function Skeleton({ className = "h-4 w-full", lines = 1 }: SkeletonProps) {
  if (lines <= 1) {
    return (
      <div
        aria-hidden="true"
        className={`rounded-md bg-[var(--surface-cream)] animate-pulse ${className}`}
      />
    );
  }

  return (
    <div aria-hidden="true" className="space-y-2.5">
      {Array.from({ length: lines }).map((_, idx) => (
        <div
          key={idx}
          className={`h-4 rounded-md bg-[var(--surface-cream)] animate-pulse ${
            idx === lines - 1 ? "w-4/5" : "w-full"
          }`}
        />
      ))}
    </div>
  );
}
