"use client";

import * as React from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Filter,
  Headset,
  LayoutGrid,
  List,
  Pencil,
  RotateCcw,
  Search,
  Ticket,
} from "lucide-react";

import { ApiErrorBanner } from "@/components/common/api-error-banner";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/dashboard/ticket-status-badge";
import { SupportTriageModal } from "@/components/tickets/support-triage-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useTicketCategories } from "@/hooks/use-ticket-categories";
import { ApiError } from "@/lib/api/auth";
import {
  getSupportAssignees,
  getSupportTickets,
  type TicketFilters,
} from "@/lib/api/tickets";
import { cn } from "@/lib/utils";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

const SHORT_DATE = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  timeZone: "UTC",
});

const INITIAL_VISIBLE = 6;

export function SupportTicketsView() {
  const searchParams = useSearchParams();
  const initialSearch = searchParams.get("search") ?? "";
  const initialAssignedTo = searchParams.get("assignedTo") ?? "all";
  return (
    <SupportTicketsContent
      key={`${initialSearch}::${initialAssignedTo}`}
      initialSearch={initialSearch}
      initialAssignedTo={initialAssignedTo}
    />
  );
}

function SupportTicketsContent({
  initialSearch,
  initialAssignedTo,
}: {
  initialSearch: string;
  initialAssignedTo: string;
}) {
  const categories = useTicketCategories();
  const [search, setSearch] = React.useState(initialSearch);
  const [status, setStatus] = React.useState<TicketStatus | "all">("all");
  const [priority, setPriority] = React.useState<TicketPriority | "all">("all");
  const [category, setCategory] = React.useState<TicketCategory | "all">("all");
  const [assignedTo, setAssignedTo] = React.useState<string>(initialAssignedTo);
  const [filtersOpen, setFiltersOpen] = React.useState(
    initialAssignedTo !== "all"
  );
  const [viewMode, setViewMode] = React.useState<"grid" | "table">("grid");
  const [visibleCount, setVisibleCount] = React.useState(INITIAL_VISIBLE);

  const [tickets, setTickets] = React.useState<TicketSummary[]>([]);
  const [assignees, setAssignees] = React.useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [triageOpen, setTriageOpen] = React.useState(false);
  const [activeTicket, setActiveTicket] = React.useState<TicketSummary | null>(
    null
  );

  const activeFilterCount =
    (status !== "all" ? 1 : 0) +
    (priority !== "all" ? 1 : 0) +
    (category !== "all" ? 1 : 0) +
    (assignedTo !== "all" ? 1 : 0);

  const hasAnyCriteria = activeFilterCount > 0 || search.trim().length > 0;

  React.useEffect(() => {
    let active = true;
    getSupportAssignees()
      .then((staff) => {
        if (active) setAssignees(staff);
      })
      .catch(() => {
        // Assignees list remains empty if backend is unavailable.
      });
    return () => {
      active = false;
    };
  }, []);

  React.useEffect(() => {
    let active = true;
    const filters: TicketFilters = {
      search,
      status,
      priority,
      category,
      assignedTo,
    };

    const timer = window.setTimeout(() => {
      setIsLoading(true);
      getSupportTickets(filters)
        .then((loaded) => {
          if (!active) return;
          setTickets(loaded);
          setError(null);
          setVisibleCount(INITIAL_VISIBLE);
        })
        .catch((err) => {
          if (!active) return;
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load support tickets."
          );
        })
        .finally(() => {
          if (active) setIsLoading(false);
        });
    }, 150);

    return () => {
      active = false;
      window.clearTimeout(timer);
    };
  }, [search, status, priority, category, assignedTo, reloadKey]);

  function resetFilters() {
    setSearch("");
    setStatus("all");
    setPriority("all");
    setCategory("all");
    setAssignedTo("all");
  }

  function openTriageModal(ticket: TicketSummary) {
    setActiveTicket(ticket);
    setTriageOpen(true);
  }

  function handleTicketUpdated(updated: TicketSummary) {
    setTickets((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item))
    );
  }

  const displayedTickets = tickets.slice(0, visibleCount);

  return (
    <div className="mx-auto w-full max-w-7xl p-4 sm:p-6">
      {error && (
        <ApiErrorBanner
          message={error}
          onRetry={() => setReloadKey((k) => k + 1)}
        />
      )}

      {/* Top Toolbar matching Tickets.png */}
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="text-sm text-foreground">
          Total:{" "}
          <span className="font-bold">
            {tickets.length} {tickets.length === 1 ? "Ticket" : "Tickets"}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="relative w-full sm:w-64 sm:flex-initial">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or ticket #..."
              aria-label="Search support tickets"
              className="h-10 rounded-full border-border bg-card pl-9 pr-4 text-xs dark:bg-card"
            />
          </div>

          <Button
            type="button"
            variant="outline"
            onClick={() => setFiltersOpen((prev) => !prev)}
            className={cn(
              "h-10 cursor-pointer rounded-full border-border bg-card px-4 text-xs font-medium shadow-none",
              (filtersOpen || activeFilterCount > 0) &&
                "border-primary text-accent-foreground"
            )}
          >
            <span>Filter</span>
            <Filter className="size-3.5" />
            {activeFilterCount > 0 && (
              <span className="ml-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                {activeFilterCount}
              </span>
            )}
          </Button>

          <div className="hidden sm:inline-flex items-center rounded-full border border-border bg-card p-1">
            <button
              type="button"
              onClick={() => setViewMode("grid")}
              aria-label="Card grid view"
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors",
                viewMode === "grid"
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <LayoutGrid className="size-3.5" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode("table")}
              aria-label="Table view"
              className={cn(
                "flex size-8 cursor-pointer items-center justify-center rounded-full transition-colors",
                viewMode === "table"
                  ? "bg-secondary text-secondary-foreground"
                  : "text-muted-foreground hover:text-foreground"
              )}
            >
              <List className="size-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Collapsible Filter Strip */}
      {filtersOpen && (
        <Card className="mb-6 rounded-2xl border border-border bg-card p-4 shadow-none ring-0">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_1fr_auto] lg:items-end">
            <div className="space-y-1.5">
              <Label
                htmlFor="support-filter-status"
                className="text-xs font-semibold text-foreground"
              >
                Status
              </Label>
              <select
                id="support-filter-status"
                value={status}
                onChange={(e) =>
                  setStatus(e.target.value as TicketStatus | "all")
                }
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Statuses</option>
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="support-filter-priority"
                className="text-xs font-semibold text-foreground"
              >
                Priority
              </Label>
              <select
                id="support-filter-priority"
                value={priority}
                onChange={(e) =>
                  setPriority(e.target.value as TicketPriority | "all")
                }
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Priorities</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="support-filter-category"
                className="text-xs font-semibold text-foreground"
              >
                Category
              </Label>
              <select
                id="support-filter-category"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Categories</option>
                {categories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="support-filter-assignee"
                className="text-xs font-semibold text-foreground"
              >
                Assigned Staff
              </Label>
              <select
                id="support-filter-assignee"
                value={assignedTo}
                onChange={(e) => setAssignedTo(e.target.value)}
                className="h-10 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <option value="all">All Staff</option>
                <option value="unassigned">Unassigned</option>
                {assignees.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name}
                  </option>
                ))}
              </select>
            </div>

            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              disabled={!hasAnyCriteria}
              className="h-10 cursor-pointer rounded-full border-border px-4 text-xs font-medium shadow-none"
            >
              <RotateCcw className="size-3.5" />
              Reset
            </Button>
          </div>
        </Card>
      )}

      {/* Loading Skeleton */}
      {isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              className="h-56 animate-pulse rounded-2xl border border-border bg-card p-5"
            />
          ))}
        </div>
      ) : tickets.length === 0 ? (
        <Card className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-none ring-0">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Ticket className="size-6" />
          </span>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-foreground">
              {hasAnyCriteria
                ? "No matching tickets found"
                : "No support tickets in queue"}
            </h2>
            <p className="text-sm text-muted-foreground">
              {hasAnyCriteria
                ? "Try clearing your search or adjusting the status, priority, category, or assignee filters."
                : "Incoming employee support requests will appear here."}
            </p>
          </div>
          {hasAnyCriteria && (
            <Button
              type="button"
              variant="outline"
              onClick={resetFilters}
              className="mt-2 h-10 cursor-pointer rounded-full border-border px-5 text-xs font-medium shadow-none"
            >
              <RotateCcw className="size-3.5" />
              Clear Filters
            </Button>
          )}
        </Card>
      ) : viewMode === "grid" ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {displayedTickets.map((ticket) => (
            <div
              key={ticket.id}
              className="group rounded-2xl border border-border bg-card p-5 transition-colors hover:border-primary/50"
            >
              <div className="flex items-center justify-between gap-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon-sm"
                  aria-label={`Manage ${ticket.ticketNumber}`}
                  onClick={() => openTriageModal(ticket)}
                  className="size-8 cursor-pointer rounded-full border-border shadow-none"
                >
                  <Pencil className="size-3.5 text-foreground" />
                </Button>
                <TicketStatusBadge status={ticket.status} />
              </div>

              <Link href={`/support/tickets/${ticket.id}`} className="block">
                <div className="mt-3 flex items-center gap-3 pb-4 border-b border-border">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-secondary text-secondary-foreground">
                    <Ticket className="size-4" />
                  </span>
                  <h2 className="line-clamp-1 text-sm font-semibold text-foreground group-hover:text-accent-foreground">
                    {ticket.title}
                  </h2>
                </div>

                <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3 text-xs">
                  <div className="min-w-0">
                    <div className="text-muted-foreground">User</div>
                    <div className="mt-0.5 truncate font-semibold text-foreground">
                      {ticket.createdBy.name}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-muted-foreground">Submitted</div>
                    <div className="mt-0.5 truncate font-semibold text-foreground">
                      {SHORT_DATE.format(new Date(ticket.createdAt))}
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-muted-foreground">Priority</div>
                    <div className="mt-1">
                      <TicketPriorityBadge priority={ticket.priority} />
                    </div>
                  </div>
                  <div className="min-w-0">
                    <div className="text-muted-foreground">Ticket ID</div>
                    <div className="mt-0.5 truncate font-mono font-semibold text-foreground">
                      {ticket.ticketNumber}
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex items-center gap-2 border-t border-border pt-3 text-xs">
                  <Headset className="size-3.5 shrink-0 text-accent-foreground" />
                  <span className="text-muted-foreground">Assignee:</span>
                  <span className="truncate font-semibold text-foreground">
                    {ticket.assignedTo?.name ?? "Unassigned"}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      ) : (
        <Card className="overflow-hidden rounded-2xl border border-border bg-card py-0 shadow-none ring-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-border bg-muted/60 text-xs font-semibold text-muted-foreground">
                <tr>
                  <th className="px-5 py-3.5">Ticket ID</th>
                  <th className="px-5 py-3.5">Title</th>
                  <th className="px-5 py-3.5">User</th>
                  <th className="px-5 py-3.5">Category</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5">Priority</th>
                  <th className="px-5 py-3.5">Assignee</th>
                  <th className="px-5 py-3.5">Submitted</th>
                  <th className="px-5 py-3.5 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {displayedTickets.map((ticket) => (
                  <tr
                    key={ticket.id}
                    className="transition-colors hover:bg-muted/40"
                  >
                    <td className="px-5 py-3.5 font-mono text-xs font-semibold text-foreground">
                      <Link
                        href={`/support/tickets/${ticket.id}`}
                        className="hover:text-accent-foreground hover:underline"
                      >
                        {ticket.ticketNumber}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 font-semibold text-foreground">
                      <Link
                        href={`/support/tickets/${ticket.id}`}
                        className="hover:text-accent-foreground hover:underline"
                      >
                        {ticket.title}
                      </Link>
                    </td>
                    <td className="px-5 py-3.5 text-xs text-foreground">
                      {ticket.createdBy.name}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {ticket.category}
                    </td>
                    <td className="px-5 py-3.5">
                      <TicketStatusBadge status={ticket.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <TicketPriorityBadge priority={ticket.priority} />
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {ticket.assignedTo?.name ?? "Unassigned"}
                    </td>
                    <td className="px-5 py-3.5 text-xs text-muted-foreground">
                      {SHORT_DATE.format(new Date(ticket.createdAt))}
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button
                        type="button"
                        variant="outline"
                        size="icon-sm"
                        aria-label={`Manage ${ticket.ticketNumber}`}
                        onClick={() => openTriageModal(ticket)}
                        className="size-8 cursor-pointer rounded-full border-border shadow-none"
                      >
                        <Pencil className="size-3.5 text-foreground" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {visibleCount < tickets.length && !isLoading && (
        <div className="mt-8 flex justify-center">
          <Button
            type="button"
            variant="outline"
            onClick={() => setVisibleCount((c) => c + 6)}
            className="h-10 cursor-pointer rounded-full border-border bg-card px-7 text-xs font-medium shadow-none"
          >
            Load More
          </Button>
        </div>
      )}

      <SupportTriageModal
        open={triageOpen}
        onOpenChange={setTriageOpen}
        ticket={activeTicket}
        assignees={assignees}
        onUpdated={handleTicketUpdated}
      />
    </div>
  );
}
