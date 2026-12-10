import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function StatCard({
  label,
  value,
  hint,
  icon,
  accent = "violet",
  className,
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon: ReactNode;
  accent?: "violet" | "emerald" | "amber" | "sky" | "rose";
  className?: string;
}) {
  const accentClasses: Record<string, string> = {
    violet: "bg-violet-500/10 text-violet-300 ring-violet-500/20",
    emerald: "bg-emerald-500/10 text-emerald-300 ring-emerald-500/20",
    amber: "bg-amber-500/10 text-amber-300 ring-amber-500/20",
    sky: "bg-sky-500/10 text-sky-300 ring-sky-500/20",
    rose: "bg-rose-500/10 text-rose-300 ring-rose-500/20",
  };

  return (
    <div
      className={cn(
        "rounded-xl border border-border/70 bg-card/70 p-5 shadow-sm",
        className,
      )}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <p className="mt-2 truncate font-display text-2xl font-bold tracking-tight">
            {value}
          </p>
          {hint && (
            <p className="mt-1 truncate text-xs text-muted-foreground">{hint}</p>
          )}
        </div>
        <span
          className={cn(
            "flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 [&_svg]:h-5 [&_svg]:w-5",
            accentClasses[accent],
          )}
        >
          {icon}
        </span>
      </div>
    </div>
  );
}
