"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Headset, Ticket } from "lucide-react";

import { ApiErrorBanner } from "@/components/common/api-error-banner";
import { DashboardKpiCard } from "@/components/dashboard/dashboard-kpi-card";
import { RecentTicketPanel } from "@/components/dashboard/recent-ticket-panel";
import { TicketStatusBadge } from "@/components/dashboard/ticket-status-badge";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api/auth";
import { getSupportDashboardData } from "@/lib/api/dashboard";
import { cn } from "@/lib/utils";
import type { SupportDashboardData } from "@/types/ticket";

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const EMPTY_DATA: SupportDashboardData = {
  stats: { total: 0, open: 0, inProgress: 0, resolved: 0 },
  priorityStats: { low: 0, medium: 0, high: 0 },
  totalAssignees: 0,
  tickets: [],
  assignees: [],
};

export function SupportDashboardView() {
  const [data, setData] = React.useState<SupportDashboardData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [visibleTickets, setVisibleTickets] = React.useState(5);
  const [visibleAssignees, setVisibleAssignees] = React.useState(5);
  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    let active = true;
    getSupportDashboardData()
      .then((result) => {
        if (!active) return;
        setData(result);
        setError(null);
        setSelectedTicketId((prev) => prev ?? result.tickets[0]?.id ?? null);
      })
      .catch((err) => {
        if (!active) return;
        setError(
          err instanceof ApiError
            ? err.message
            : "Failed to load support dashboard."
        );
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [reloadKey]);

  const displayedTickets = data.tickets.slice(0, visibleTickets);
  const displayedAssignees = data.assignees.slice(0, visibleAssignees);
  const selectedTicket =
    data.tickets.find((t) => t.id === selectedTicketId) ??
    data.tickets[0] ??
    null;

  if (isLoading) {
    return (
      <div className="grid gap-6 p-4 sm:p-6 lg:grid-cols-2">
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
        <div className="h-96 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col xl:flex-row">
      <div className="min-w-0 flex-1 p-4 sm:p-6">
        {error && (
          <ApiErrorBanner
            message={error}
            onRetry={() => {
              setIsLoading(true);
              setReloadKey((k) => k + 1);
            }}
          />
        )}

        <div className="grid gap-6 lg:grid-cols-2">
          <DashboardKpiCard
            icon={<Ticket className="size-6" />}
            kpiLabel="Total Tickets"
            kpiValue={data.stats.total}
            kpiFooter={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[var(--status-open-bg)] px-2.5 py-0.5 font-semibold text-[var(--status-open-fg)]">
                  {data.stats.open} Open
                </span>
                <span className="rounded-full bg-[var(--status-progress-bg)] px-2.5 py-0.5 font-semibold text-[var(--status-progress-fg)]">
                  {data.stats.inProgress} In Progress
                </span>
                <span className="rounded-full bg-[var(--status-resolved-bg)] px-2.5 py-0.5 font-semibold text-[var(--status-resolved-fg)]">
                  {data.stats.resolved} Resolved
                </span>
              </div>
            }
            sectionTitle="Ticket List"
            viewAllHref="/support/tickets"
            hasMore={visibleTickets < data.tickets.length}
            onLoadMore={() => setVisibleTickets((n) => n + 5)}
          >
            {displayedTickets.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No tickets found.
              </p>
            ) : (
              displayedTickets.map((ticket) => {
                const isSelected = selectedTicket?.id === ticket.id;
                return (
                  <button
                    key={ticket.id}
                    type="button"
                    onClick={() => setSelectedTicketId(ticket.id)}
                    className={cn(
                      "flex w-full items-center justify-between gap-3 rounded-xl p-2 text-left transition-colors cursor-pointer",
                      isSelected ? "bg-secondary/60" : "hover:bg-muted/70"
                    )}
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                        <Ticket className="size-4" />
                      </span>
                      <div className="min-w-0">
                        <div className="truncate text-sm font-semibold text-foreground">
                          {ticket.title}
                        </div>
                        <div className="truncate text-xs text-muted-foreground">
                          {ticket.createdBy.name}
                        </div>
                      </div>
                    </div>

                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <TicketStatusBadge status={ticket.status} />
                      <span className="text-[11px] text-muted-foreground">
                        {SHORT_DATE.format(new Date(ticket.createdAt))}
                      </span>
                    </div>
                  </button>
                );
              })
            )}
          </DashboardKpiCard>

          <DashboardKpiCard
            icon={<Headset className="size-6" />}
            kpiLabel="Total Assignees"
            kpiValue={data.totalAssignees}
            kpiFooter={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[var(--priority-high-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-high-fg)]">
                  {data.priorityStats.high} High Priority
                </span>
                <span className="rounded-full bg-[var(--priority-medium-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-medium-fg)]">
                  {data.priorityStats.medium} Medium
                </span>
                <span className="rounded-full bg-[var(--priority-low-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-low-fg)]">
                  {data.priorityStats.low} Low
                </span>
              </div>
            }
            sectionTitle="Assignee List"
            viewAllHref="/support/tickets"
            hasMore={visibleAssignees < data.assignees.length}
            onLoadMore={() => setVisibleAssignees((n) => n + 5)}
          >
            {displayedAssignees.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                No support staff found.
              </p>
            ) : (
              displayedAssignees.map((assignee) => (
                <div
                  key={assignee.id}
                  className="flex items-center justify-between gap-3 rounded-xl p-2"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                      <Headset className="size-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="truncate text-sm font-semibold text-foreground">
                        {assignee.name}
                      </div>
                      <div className="truncate text-xs text-muted-foreground">
                        {assignee.email}
                      </div>
                    </div>
                  </div>

                  <Button
                    render={
                      <Link
                        href={`/support/tickets?assignedTo=${assignee.id}`}
                      />
                    }
                    nativeButton={false}
                    variant="outline"
                    size="icon"
                    aria-label={`View tickets assigned to ${assignee.name}`}
                    className="size-9 shrink-0 rounded-full border-border shadow-none"
                  >
                    <ArrowUpRight className="size-3.5 text-foreground" />
                  </Button>
                </div>
              ))
            )}
          </DashboardKpiCard>
        </div>
      </div>

      <RecentTicketPanel
        ticket={selectedTicket}
        detailHrefBase="/support/tickets"
        heading="Most Recent Ticket"
      />
    </div>
  );
}
