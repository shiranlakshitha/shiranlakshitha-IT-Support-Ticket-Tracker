import Link from "next/link";
import { Image as ImageIcon } from "lucide-react";

import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/dashboard/ticket-status-badge";
import { Button } from "@/components/ui/button";
import type { TicketSummary } from "@/types/ticket";

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

interface RecentTicketPanelProps {
  ticket: TicketSummary | null;
  detailHrefBase: string;
  heading?: string;
}

export function RecentTicketPanel({
  ticket,
  detailHrefBase,
  heading = "Most Recent Ticket",
}: RecentTicketPanelProps) {
  if (!ticket) {
    return (
      <aside className="w-full border-t border-border bg-card p-6 xl:w-[340px] xl:shrink-0 xl:border-t-0 xl:border-l 2xl:w-[370px]">
        <h2 className="text-base font-semibold text-foreground">{heading}</h2>
        <p className="mt-4 text-sm text-muted-foreground">
          No tickets available yet.
        </p>
      </aside>
    );
  }

  return (
    <aside className="w-full border-t border-border bg-card p-4 sm:p-6 xl:w-[340px] xl:shrink-0 xl:border-t-0 xl:border-l 2xl:w-[370px]">
      <div className="flex items-center justify-between gap-3">
        <h2 className="min-w-0 truncate text-base font-semibold tracking-tight text-foreground">
          {heading}
        </h2>
        <Button
          variant="outline"
          render={<Link href={`${detailHrefBase}/${ticket.id}`} />}
          nativeButton={false}
          className="h-9 shrink-0 rounded-full border-border px-4 text-xs font-medium shadow-none"
        >
          See Details
        </Button>
      </div>

      <div className="mt-6 space-y-4">
        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Ticket ID
          </div>
          <div className="mt-0.5 font-mono text-sm font-semibold text-foreground">
            {ticket.ticketNumber}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-muted-foreground">User</div>
          <div className="mt-0.5 text-sm font-semibold text-foreground">
            {ticket.createdBy.name}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Submitted
          </div>
          <div className="mt-0.5 text-sm font-semibold text-foreground">
            {DATE_TIME_FORMAT.format(new Date(ticket.createdAt))}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Subject
          </div>
          <div className="mt-0.5 break-words text-sm font-semibold text-foreground">
            {ticket.title}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <TicketStatusBadge status={ticket.status} />
          <TicketPriorityBadge priority={ticket.priority} />
        </div>

        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Assigned To
          </div>
          <div className="mt-0.5 text-sm font-semibold text-foreground">
            {ticket.assignedTo ? ticket.assignedTo.name : "Unassigned"}
          </div>
        </div>

        <div>
          <div className="text-xs font-medium text-muted-foreground">
            Ticket Issue
          </div>
          <p className="mt-1 break-words text-sm leading-relaxed text-foreground/90">
            {ticket.description}
          </p>
        </div>

        {ticket.hasAttachment && (
          <div className="pt-1">
            <div className="flex size-24 items-center justify-center rounded-xl bg-muted text-muted-foreground">
              <ImageIcon className="size-6" />
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
