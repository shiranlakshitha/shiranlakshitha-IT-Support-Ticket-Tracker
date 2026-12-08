"use client";

import * as React from "react";
import { CheckCircle2, Ticket } from "lucide-react";

import { ApiErrorBanner } from "@/components/common/api-error-banner";
import { DashboardKpiCard } from "@/components/dashboard/dashboard-kpi-card";
import { RecentTicketPanel } from "@/components/dashboard/recent-ticket-panel";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/dashboard/ticket-status-badge";
import { ApiError } from "@/lib/api/auth";
import { getEmployeeDashboardData } from "@/lib/api/dashboard";
import { cn } from "@/lib/utils";
import type { EmployeeDashboardData } from "@/types/ticket";

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const EMPTY_DATA: EmployeeDashboardData = {
  stats: { total: 0, open: 0, inProgress: 0, resolved: 0 },
  priorityStats: { low: 0, medium: 0, high: 0 },
  tickets: [],
};

export function EmployeeDashboardView() {
  const [data, setData] = React.useState<EmployeeDashboardData>(EMPTY_DATA);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);
  const [visibleTickets, setVisibleTickets] = React.useState(5);
  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(
    null
  );

  React.useEffect(() => {
    let active = true;
    getEmployeeDashboardData()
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
            : "Failed to load employee dashboard."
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
            kpiLabel="My Total Tickets"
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
            sectionTitle="My Recent Tickets"
            viewAllHref="/tickets"
            hasMore={visibleTickets < data.tickets.length}
            onLoadMore={() => setVisibleTickets((n) => n + 5)}
          >
            {displayedTickets.length === 0 ? (
              <p className="py-6 text-center text-sm text-muted-foreground">
                You haven&apos;t submitted any tickets yet.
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
                          {ticket.category} · {ticket.ticketNumber}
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
            icon={<CheckCircle2 className="size-6" />}
            kpiLabel="Resolved Tickets"
            kpiValue={data.stats.resolved}
            kpiFooter={
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="rounded-full bg-[var(--priority-high-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-high-fg)]">
                  {data.priorityStats.high} High
                </span>
                <span className="rounded-full bg-[var(--priority-medium-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-medium-fg)]">
                  {data.priorityStats.medium} Medium
                </span>
                <span className="rounded-full bg-[var(--priority-low-bg)] px-2.5 py-0.5 font-semibold text-[var(--priority-low-fg)]">
                  {data.priorityStats.low} Low
                </span>
              </div>
            }
            sectionTitle="Priority Breakdown"
            viewAllHref="/tickets"
          >
            <div className="space-y-3">
              {[
                {
                  key: "high" as const,
                  title: "High Priority Issues",
                  description: "Urgent blockers impacting daily work",
                  count: data.priorityStats.high,
                },
                {
                  key: "medium" as const,
                  title: "Medium Priority Issues",
                  description: "Standard requests in support queue",
                  count: data.priorityStats.medium,
                },
                {
                  key: "low" as const,
                  title: "Low Priority Issues",
                  description: "Minor requests with limited impact",
                  count: data.priorityStats.low,
                },
              ].map((row) => (
                <div
                  key={row.key}
                  className="flex items-center justify-between gap-3 rounded-xl border border-border p-3"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-foreground">
                      {row.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {row.description}
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <TicketPriorityBadge priority={row.key} />
                    <span className="w-6 text-right text-sm font-bold text-foreground">
                      {row.count}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </DashboardKpiCard>
        </div>
      </div>

      <RecentTicketPanel
        ticket={selectedTicket}
        detailHrefBase="/tickets"
        heading="Most Recent Ticket"
      />
    </div>
  );
}
