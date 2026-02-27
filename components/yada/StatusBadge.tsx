import { cn } from "@/lib/utils";

type QuoteStatus = "DRAFT" | "SENT" | "ACCEPTED" | "REJECTED" | "EXPIRED" | "ARCHIVED";

const config: Record<QuoteStatus, { label: string; className: string; dot: string }> = {
  DRAFT: {
    label: "Bozza",
    className: "bg-gray-100 text-gray-600 border-gray-200",
    dot: "bg-gray-400",
  },
  SENT: {
    label: "Inviato",
    className: "bg-blue-50 text-blue-700 border-blue-200",
    dot: "bg-blue-500",
  },
  ACCEPTED: {
    label: "Accettato",
    className: "bg-green-50 text-green-700 border-green-200",
    dot: "bg-green-500",
  },
  REJECTED: {
    label: "Rifiutato",
    className: "bg-red-50 text-red-700 border-red-200",
    dot: "bg-red-500",
  },
  EXPIRED: {
    label: "Scaduto",
    className: "bg-amber-50 text-amber-700 border-amber-200",
    dot: "bg-amber-500",
  },
  ARCHIVED: {
    label: "Archiviato",
    className: "bg-gray-50 text-gray-400 border-gray-100",
    dot: "bg-gray-300",
  },
};

interface StatusBadgeProps {
  status: QuoteStatus;
  size?: "sm" | "md";
  showDot?: boolean;
}

export function StatusBadge({ status, size = "sm", showDot = true }: StatusBadgeProps) {
  const c = config[status] || config.DRAFT;

  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 font-medium border rounded-full",
        c.className,
        size === "sm" ? "text-[11px] px-2 py-0.5" : "text-xs px-3 py-1"
      )}
    >
      {showDot && (
        <span className={cn("rounded-full flex-shrink-0", c.dot, size === "sm" ? "w-1.5 h-1.5" : "w-2 h-2")} />
      )}
      {c.label}
    </span>
  );
}
