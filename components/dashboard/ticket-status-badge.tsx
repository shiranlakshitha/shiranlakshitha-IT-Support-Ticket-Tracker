import type { TicketPriority, TicketStatus } from "@/types/ticket";

const STATUS_CONFIG: Record<
  TicketStatus,
  { label: string; className: string }
> = {
  open: {
    label: "Open",
    className: "bg-[var(--status-open-bg)] text-[var(--status-open-fg)]",
  },
  in_progress: {
    label: "In Progress",
    className:
      "bg-[var(--status-progress-bg)] text-[var(--status-progress-fg)]",
  },
  resolved: {
    label: "Resolved",
    className:
      "bg-[var(--status-resolved-bg)] text-[var(--status-resolved-fg)]",
  },
};

const PRIORITY_CONFIG: Record<
  TicketPriority,
  { label: string; className: string }
> = {
  high: {
    label: "High",
    className: "bg-[var(--priority-high-bg)] text-[var(--priority-high-fg)]",
  },
  medium: {
    label: "Medium",
    className:
      "bg-[var(--priority-medium-bg)] text-[var(--priority-medium-fg)]",
  },
  low: {
    label: "Low",
    className: "bg-[var(--priority-low-bg)] text-[var(--priority-low-fg)]",
  },
};

export function TicketStatusBadge({ status }: { status: TicketStatus }) {
  const { label, className } = STATUS_CONFIG[status];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${className}`}
    >
      {label}
    </span>
  );
}

export function TicketPriorityBadge({
  priority,
}: {
  priority: TicketPriority;
}) {
  const { label, className } = PRIORITY_CONFIG[priority];
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${className}`}
    >
      {label}
    </span>
  );
}
