import { cn, STATUS_LABEL } from "@/lib/utils";
import type { SheepStatus } from "@/db/schema";

interface StatusBadgeProps {
  status: SheepStatus;
  className?: string;
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const styleMap: Record<SheepStatus, string> = {
    available: "bg-forest text-white border-forest",
    booked: "bg-gold/20 text-ink border-gold/60 backdrop-blur-sm",
    sold: "bg-surface/90 text-muted border-borderline backdrop-blur-sm",
  };

  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold tracking-tight",
        styleMap[status],
        className
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
