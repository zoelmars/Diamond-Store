import type { OrderStatus, Role } from "@prisma/client";
import { CheckCircle2, Circle, XCircle } from "lucide-react";
import { ORDER_STATUS_META } from "@/lib/constants";
import { cn, formatDateTime } from "@/lib/utils";

export type TimelineEntry = {
  id: string;
  status: OrderStatus;
  note: string | null;
  createdAt: Date;
  actorRole: Role | null;
  actor: { name: string } | null;
};

const DOT_TONE: Record<string, string> = {
  warning: "border-amber-400/60 bg-amber-400",
  info: "border-sky-400/60 bg-sky-400",
  destructive: "border-red-400/60 bg-red-400",
  primary: "border-violet-400/60 bg-violet-400",
  success: "border-emerald-400/60 bg-emerald-400",
  muted: "border-zinc-400/60 bg-zinc-400",
};

export function OrderTimeline({ history }: { history: TimelineEntry[] }) {
  return (
    <ol className="relative space-y-5 border-l border-border/70 pl-6">
      {history.map((entry) => {
        const meta = ORDER_STATUS_META[entry.status];
        const isCancelled = entry.status === "CANCELLED";
        return (
          <li key={entry.id} className="relative">
            <span
              className={cn(
                "absolute -left-[31px] top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2",
                DOT_TONE[meta.tone] ?? "border-border bg-background",
              )}
            />
            <div className="flex flex-wrap items-center gap-2">
              <p className="text-sm font-semibold">
                {isCancelled ? (
                  <span className="inline-flex items-center gap-1.5">
                    <XCircle className="h-3.5 w-3.5 text-zinc-400" />
                    {meta.label}
                  </span>
                ) : entry.status === "DELIVERED" ? (
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                    {meta.label}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <Circle className="h-3 w-3 text-primary" />
                    {meta.label}
                  </span>
                )}
              </p>
              <span className="text-xs text-muted-foreground">
                {formatDateTime(entry.createdAt)}
              </span>
            </div>
            {entry.note && (
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                {entry.note}
              </p>
            )}
            <p className="mt-1 text-xs text-muted-foreground/70">
              oleh{" "}
              {entry.actorRole === "ADMIN"
                ? entry.actor?.name ?? "Admin"
                : entry.actorRole === "CUSTOMER"
                  ? entry.actor?.name ?? "Customer"
                  : "Sistem"}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
