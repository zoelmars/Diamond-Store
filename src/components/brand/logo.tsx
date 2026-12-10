import Link from "next/link";
import { Gem } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({
  className,
  compact = false,
}: {
  className?: string;
  compact?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Diamond Store - beranda"
    >
      <span className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-cta shadow-glow-sm ring-1 ring-white/15 transition-transform group-hover:scale-105">
        <Gem className="h-5 w-5 text-white" strokeWidth={2.2} />
      </span>
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight">
          Diamond<span className="text-gradient-purple">Store</span>
        </span>
      )}
    </Link>
  );
}
