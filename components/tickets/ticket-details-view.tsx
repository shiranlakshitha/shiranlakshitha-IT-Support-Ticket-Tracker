"use client";

import * as React from "react";
import Link from "next/link";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  ArrowLeft,
  Headset,
  Image as ImageIcon,
  Loader2,
  MessageSquarePlus,
  Pencil,
  Send,
  Ticket,
} from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { ApiErrorBanner } from "@/components/common/api-error-banner";
import {
  TicketPriorityBadge,
  TicketStatusBadge,
} from "@/components/dashboard/ticket-status-badge";
import { SupportTriageModal } from "@/components/tickets/support-triage-modal";
import { TicketModal } from "@/components/tickets/ticket-modal";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api/auth";
import {
  addTicketComment,
  getSupportAssignees,
  getTicketDetail,
  updateSupportTicketTriage,
} from "@/lib/api/tickets";
import {
  commentFormSchema,
  type CommentFormInput,
} from "@/lib/validations/ticket";
import { cn } from "@/lib/utils";
import type {
  TicketComment,
  TicketPriority,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

const DATE_TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  month: "short",
  day: "numeric",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

const TIME_FORMAT = new Intl.DateTimeFormat("en-US", {
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: "UTC",
});

interface TicketDetailsViewProps {
  ticketId: string;
  mode: "employee" | "support";
}

export function TicketDetailsView({ ticketId, mode }: TicketDetailsViewProps) {
  const isSupport = mode === "support";
  const backHref = isSupport ? "/support/tickets" : "/tickets";

  const [ticket, setTicket] = React.useState<TicketSummary | null>(null);
  const [comments, setComments] = React.useState<TicketComment[]>([]);
  const [assignees, setAssignees] = React.useState<UserSummary[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);
  const [reloadKey, setReloadKey] = React.useState(0);

  const [composerOpen, setComposerOpen] = React.useState(false);
  const [triageOpen, setTriageOpen] = React.useState(false);
  const [editModalOpen, setEditModalOpen] = React.useState(false);
  const [updatingField, setUpdatingField] = React.useState<
    "status" | "priority" | null
  >(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<CommentFormInput>({
    resolver: zodResolver(commentFormSchema),
    defaultValues: { message: "" },
  });

  React.useEffect(() => {
    let active = true;

    Promise.all([
      getTicketDetail(ticketId),
      isSupport ? getSupportAssignees().catch(() => []) : Promise.resolve([]),
    ])
      .then(([detail, staff]) => {
        if (!active) return;
        setTicket(detail.ticket);
        setComments(detail.comments);
        setAssignees(staff);
        setError(null);
      })
      .catch((err) => {
        if (!active) return;
        if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
          setTicket(null);
          setError(null);
        } else {
          setError(
            err instanceof ApiError
              ? err.message
              : "Failed to load ticket details."
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [ticketId, isSupport, reloadKey]);

  const sortedComments = React.useMemo(
    () =>
      [...comments].sort(
        (a, b) =>
          new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
      ),
    [comments]
  );

  async function onSubmitComment(values: CommentFormInput) {
    if (!ticket) return;

    try {
      const comment = await addTicketComment(ticket.id, values);
      setComments((prev) => [...prev, comment]);
      reset({ message: "" });
      setComposerOpen(false);
      toast.success("Response added");
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Failed to post response. Please try again.";
      toast.error(message);
    }
  }

  async function handleQuickTriageChange(
    field: "status" | "priority",
    value: TicketStatus | TicketPriority
  ) {
    if (!ticket) return;
    setUpdatingField(field);

    try {
      const updated = await updateSupportTicketTriage(ticket, {
        assignedToId: ticket.assignedTo?.id ?? null,
        status: field === "status" ? (value as TicketStatus) : ticket.status,
        priority:
          field === "priority" ? (value as TicketPriority) : ticket.priority,
      });
      setTicket(updated);
      toast.success(
        field === "status" ? "Ticket status updated" : "Ticket priority updated"
      );
    } catch (error) {
      const message =
        error instanceof ApiError ? error.message : "Failed to update ticket.";
      toast.error(message);
    } finally {
      setUpdatingField(null);
    }
  }

  if (isLoading) {
    return (
      <div className="p-4 sm:p-6">
        <div className="h-64 animate-pulse rounded-2xl border border-border bg-card" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="mx-auto max-w-2xl p-4 sm:p-8">
        <ApiErrorBanner
          message={error}
          onRetry={() => {
            setIsLoading(true);
            setReloadKey((k) => k + 1);
          }}
        />
        <Button
          render={<Link href={backHref} />}
          nativeButton={false}
          variant="outline"
          className="h-10 rounded-full border-border px-5 text-xs font-medium shadow-none"
        >
          <ArrowLeft className="size-4" />
          Back to Tickets
        </Button>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div className="mx-auto max-w-2xl p-4 sm:p-8">
        <Card className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card px-6 py-14 text-center shadow-none ring-0">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-secondary text-secondary-foreground">
            <Ticket className="size-6" />
          </span>
          <h2 className="text-base font-semibold text-foreground">
            Ticket not found
          </h2>
          <p className="text-sm text-muted-foreground">
            This ticket may not exist or you do not have permission to view it.
          </p>
          <Button
            render={<Link href={backHref} />}
            nativeButton={false}
            variant="outline"
            className="mt-2 h-10 rounded-full border-border px-5 text-xs font-medium shadow-none"
          >
            <ArrowLeft className="size-4" />
            Back to Tickets
          </Button>
        </Card>
      </div>
    );
  }

  const statusBannerText =
    ticket.status === "resolved"
      ? "This ticket has been resolved."
      : ticket.status === "in_progress"
        ? "IT support is actively working on this ticket."
        : isSupport && !ticket.assignedTo
          ? 'Choose an assignee and set status to "In Progress" to begin handling.'
          : "This ticket is open and awaiting support review.";

  return (
    <div className="flex min-h-[calc(100vh-4rem)] flex-col lg:flex-row">
      {/* Left Main Ticket Thread Column matching Ticket Details.png */}
      <div className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <Link
            href={backHref}
            className="inline-flex items-center gap-2 text-sm font-semibold text-foreground transition-colors hover:text-accent-foreground"
          >
            <ArrowLeft className="size-4" />
            <span>Back to Tickets</span>
          </Link>
        </div>

        {/* 2x3 Metadata Header matching Ticket Details.png */}
        <div className="mb-6 grid grid-cols-2 gap-x-4 gap-y-4 sm:grid-cols-3 sm:gap-x-6">
          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground">
              User
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-foreground">
              {ticket.createdBy.name}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground">
              Category
            </div>
            <div className="mt-0.5 truncate text-sm font-semibold text-foreground">
              {ticket.category}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground">
              Status
            </div>
            <div className="mt-1">
              <TicketStatusBadge status={ticket.status} />
            </div>
          </div>

          <div className="col-span-2 min-w-0 sm:col-span-1">
            <div className="text-xs font-medium text-muted-foreground">
              Subject
            </div>
            <div className="mt-0.5 break-words text-sm font-semibold text-foreground">
              {ticket.title}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground">
              Submitted
            </div>
            <div className="mt-0.5 text-sm font-semibold text-foreground">
              {DATE_TIME_FORMAT.format(new Date(ticket.createdAt))}
            </div>
          </div>

          <div className="min-w-0">
            <div className="text-xs font-medium text-muted-foreground">
              Ticket ID
            </div>
            <div className="mt-0.5 truncate font-mono text-sm font-semibold text-foreground">
              {ticket.ticketNumber}
            </div>
          </div>
        </div>

        {/* Original Ticket Issue Card */}
        <Card className="gap-3 rounded-2xl border border-border bg-card p-5 shadow-none ring-0">
          <div className="text-xs font-medium text-muted-foreground">
            Ticket Issue
          </div>
          <p className="break-words text-sm leading-relaxed text-foreground">
            {ticket.description}
          </p>
          {ticket.hasAttachment && (
            <div className="pt-1">
              <div className="flex size-24 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                <ImageIcon className="size-6" />
              </div>
            </div>
          )}
        </Card>

        {/* Status Banner + Centered Add Response CTA */}
        <div className="my-6 flex flex-col items-center gap-3 text-center">
          <div className="rounded-lg bg-muted px-4 py-2 text-xs font-medium text-muted-foreground">
            {statusBannerText}
          </div>

          {!composerOpen && (
            <Button
              type="button"
              onClick={() => setComposerOpen(true)}
              className="h-10 cursor-pointer rounded-full px-6 text-xs font-medium shadow-none"
            >
              <MessageSquarePlus className="size-4" />
              Add Response
            </Button>
          )}
        </div>

        {/* Inline Response Composer */}
        {composerOpen && (
          <Card className="mb-6 rounded-2xl border border-border bg-card p-5 shadow-none ring-0">
            <form
              onSubmit={handleSubmit(onSubmitComment)}
              noValidate
              className="space-y-3"
            >
              <div className="text-xs font-semibold text-foreground">
                New Response ({isSupport ? "Support Staff" : "Employee"})
              </div>
              <textarea
                rows={3}
                placeholder="Write a progress update or reply..."
                aria-invalid={Boolean(errors.message)}
                className="min-h-[96px] w-full resize-y rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive"
                {...register("message")}
              />
              {errors.message && (
                <p className="text-xs font-medium text-destructive">
                  {errors.message.message}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-end gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    reset({ message: "" });
                    setComposerOpen(false);
                  }}
                  className="h-9 cursor-pointer rounded-full border-border px-4 text-xs font-medium shadow-none"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="h-9 cursor-pointer rounded-full px-5 text-xs font-medium shadow-none"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-3.5 animate-spin" />
                      Sending...
                    </>
                  ) : (
                    <>
                      <Send className="size-3.5" />
                      Send Response
                    </>
                  )}
                </Button>
              </div>
            </form>
          </Card>
        )}

        {/* Chronological Comments Thread */}
        <div className="space-y-4">
          {sortedComments.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-border px-5 py-8 text-center text-xs text-muted-foreground">
              No responses yet. Click &ldquo;Add Response&rdquo; above to start
              the conversation.
            </div>
          ) : (
            sortedComments.map((comment) => {
              const isStaffReply = comment.author.role === "support";
              return (
                <div
                  key={comment.id}
                  className={cn(
                    "rounded-2xl border p-5",
                    isStaffReply
                      ? "border-primary/20 bg-secondary/65 dark:bg-secondary/35"
                      : "border-border bg-card"
                  )}
                >
                  <div className="flex items-center gap-2.5">
                    {isStaffReply && (
                      <span className="flex size-6 items-center justify-center rounded-full bg-card text-accent-foreground">
                        <Headset className="size-3.5" />
                      </span>
                    )}
                    <span className="text-sm font-semibold text-foreground">
                      {comment.author.name}
                    </span>
                  </div>

                  <p className="mt-2.5 break-words text-sm leading-relaxed text-foreground/95">
                    {comment.message}
                  </p>

                  {comment.hasAttachment && (
                    <div className="mt-3">
                      <div className="flex size-24 items-center justify-center rounded-xl bg-muted text-muted-foreground">
                        <ImageIcon className="size-6" />
                      </div>
                    </div>
                  )}

                  <div className="mt-3 text-right font-mono text-xs text-muted-foreground">
                    {TIME_FORMAT.format(new Date(comment.createdAt))}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Control Panel matching Ticket Details.png */}
      <aside className="w-full border-t border-border bg-card p-4 sm:p-6 lg:w-[310px] lg:shrink-0 lg:border-t-0 lg:border-l xl:w-[340px]">
        <div className="space-y-6">
          <div className="space-y-3">
            <h2 className="text-sm font-semibold text-foreground">Assignee</h2>
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                <Headset className="size-4" />
              </span>
              <span className="min-w-0 truncate text-sm font-semibold text-foreground">
                {ticket.assignedTo ? ticket.assignedTo.name : "Unassigned"}
              </span>
            </div>

            {isSupport && (
              <Button
                type="button"
                variant="outline"
                onClick={() => setTriageOpen(true)}
                className="h-10 w-full cursor-pointer rounded-full border-border text-xs font-medium shadow-none"
              >
                Choose Assignee
              </Button>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">Status</h2>
            {isSupport ? (
              <select
                aria-label="Update ticket status"
                value={ticket.status}
                disabled={updatingField === "status"}
                onChange={(e) =>
                  handleQuickTriageChange(
                    "status",
                    e.target.value as TicketStatus
                  )
                }
                className="h-10 w-full rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
              >
                <option value="open">Open</option>
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            ) : (
              <div>
                <TicketStatusBadge status={ticket.status} />
              </div>
            )}
          </div>

          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-foreground">Priority</h2>
            {isSupport ? (
              <select
                aria-label="Update ticket priority"
                value={ticket.priority}
                disabled={updatingField === "priority"}
                onChange={(e) =>
                  handleQuickTriageChange(
                    "priority",
                    e.target.value as TicketPriority
                  )
                }
                className="h-10 w-full rounded-full border border-border bg-card px-4 text-xs font-medium text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-60"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            ) : (
              <div>
                <TicketPriorityBadge priority={ticket.priority} />
              </div>
            )}
          </div>

          {!isSupport && (
            <div className="border-t border-border pt-5">
              <Button
                type="button"
                variant="outline"
                onClick={() => setEditModalOpen(true)}
                className="h-10 w-full cursor-pointer rounded-full border-border text-xs font-medium shadow-none"
              >
                <Pencil className="size-3.5" />
                Edit Ticket
              </Button>
            </div>
          )}
        </div>
      </aside>

      {isSupport && (
        <SupportTriageModal
          open={triageOpen}
          onOpenChange={setTriageOpen}
          ticket={ticket}
          assignees={assignees}
          onUpdated={(updated) => setTicket(updated)}
        />
      )}

      {!isSupport && (
        <TicketModal
          open={editModalOpen}
          onOpenChange={setEditModalOpen}
          ticket={ticket}
          onSuccess={(saved) => setTicket(saved)}
        />
      )}
    </div>
  );
}
