"use client";

import * as React from "react";
import Link from "next/link";
import { CheckCircle2, Plus, Ticket } from "lucide-react";

import { DashboardKpiCard } from "@/components/dashboard/dashboard-kpi-card";
import { RecentTicketPanel } from "@/components/dashboard/recent-ticket-panel";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/dashboard/ticket-status-badge";
import { Button } from "@/components/ui/button";
import {
  getEmployeeDashboardData,
  getSampleEmployeeDashboardData,
} from "@/lib/api/dashboard";
import { cn } from "@/lib/utils";
import type { EmployeeDashboardData } from "@/types/ticket";

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

export function EmployeeDashboardView() {
  const [data, setData] = React.useState<EmployeeDashboardData>(() =>
    getSampleEmployeeDashboardData()
  );
  const [isDemoData, setIsDemoData] = React.useState(true);
  const [visibleTickets, setVisibleTickets] = React.useState(5);
  const [selectedTicketId, setSelectedTicketId] = React.useState<string | null>(
    () => getSampleEmployeeDashboardData().tickets[0]?.id ?? null
  );

  React.useEffect(() => {
    let active = true;
    getEmployeeDashboardData().then((result) => {
      if (!active) return;
      setData(result.data);
      setIsDemoData(result.isDemoData);
      if (result.data.tickets[0]) {
        setSelectedTicketId((prev) => prev ?? result.data.tickets[0].id);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const displayedTickets = data.tickets.slice(0, visibleTickets);
  const selectedTicket =
    data.tickets.find((t) => t.id === selectedTicketId) ??
    data.tickets[0] ??
    null;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col xl:flex-row">
      <div className="flex-1 p-4 sm:p-6">
        {isDemoData && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card px-4 py-2.5 text-xs text-muted-foreground">
            <span>
              Showing sample employee tickets while the Express API is offline.
            </span>
            <span className="rounded-full bg-secondary px-2.5 py-0.5 font-semibold text-secondary-foreground">
              Preview
            </span>
          </div>
        )}

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-foreground">
              My Support Overview
            </h2>
            <p className="text-xs text-muted-foreground">
              Track your submitted issues and recent support progress
            </p>
          </div>
          <Button
            render={<Link href="/tickets/new" />}
            nativeButton={false}
            className="h-10 rounded-full px-5 text-xs font-medium shadow-none"
          >
            <Plus className="size-4" />
            New Ticket
          </Button>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Card 1: My Tickets */}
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

          {/* Card 2: Resolution & Priority Breakdown */}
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
                  className="flex items-center justify-between rounded-xl border border-border p-3"
                >
                  <div>
                    <div className="text-sm font-semibold text-foreground">
                      {row.title}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {row.description}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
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
