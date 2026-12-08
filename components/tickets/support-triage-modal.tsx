"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { AlertCircle, Loader2, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  useTicketPriorities,
  useTicketStatuses,
} from "@/hooks/use-ticket-categories";
import { ApiError } from "@/lib/api/auth";
import { updateSupportTicketTriage } from "@/lib/api/tickets";
import type {
  TicketPriority,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

interface SupportTriageFormValues {
  assignedToId: string;
  status: TicketStatus;
  priority: TicketPriority;
}

interface SupportTriageModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket: TicketSummary | null;
  assignees: UserSummary[];
  onUpdated: (updated: TicketSummary) => void;
}

export function SupportTriageModal({
  open,
  onOpenChange,
  ticket,
  assignees,
  onUpdated,
}: SupportTriageModalProps) {
  const [serverError, setServerError] = React.useState<string | null>(null);
  const priorities = useTicketPriorities();
  const statuses = useTicketStatuses();

  const formValues: SupportTriageFormValues = {
    assignedToId: ticket?.assignedTo?.id ?? "",
    status: ticket?.status ?? "open",
    priority: ticket?.priority ?? "medium",
  };

  const {
    register,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<SupportTriageFormValues>({
    defaultValues: formValues,
    values: formValues,
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setServerError(null);
      reset(formValues);
    }
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: SupportTriageFormValues) {
    if (!ticket) return;
    setServerError(null);

    try {
      const updated = await updateSupportTicketTriage(ticket, {
        assignedToId: values.assignedToId || null,
        status: values.status,
        priority: values.priority,
      });
      toast.success(`Updated ${updated.ticketNumber}`);
      onUpdated(updated);
      handleOpenChange(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to update ticket. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] transition-opacity" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl outline-none sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <Dialog.Title className="text-base font-semibold text-muted-foreground">
                Manage Ticket
              </Dialog.Title>
              {ticket && (
                <p className="mt-0.5 truncate font-mono text-xs text-foreground">
                  {ticket.ticketNumber} · {ticket.title}
                </p>
              )}
            </div>
            <Dialog.Close
              aria-label="Close modal"
              className="flex size-6 shrink-0 cursor-pointer items-center justify-center rounded-full bg-muted-foreground/75 text-card transition-colors hover:bg-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5 stroke-[2.5]" />
            </Dialog.Close>
          </div>

          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            {serverError && (
              <Alert variant="destructive" className="rounded-xl">
                <AlertCircle className="size-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="triage-assignee"
                className="text-sm font-semibold text-foreground"
              >
                Assignee
              </Label>
              <select
                id="triage-assignee"
                className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                {...register("assignedToId")}
              >
                <option value="">Unassigned</option>
                {assignees.map((staff) => (
                  <option key={staff.id} value={staff.id}>
                    {staff.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="triage-status"
                  className="text-sm font-semibold text-foreground"
                >
                  Status
                </Label>
                <select
                  id="triage-status"
                  className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...register("status")}
                >
                  {statuses.map((status) => (
                    <option key={status.code} value={status.code}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="triage-priority"
                  className="text-sm font-semibold text-foreground"
                >
                  Priority
                </Label>
                <select
                  id="triage-priority"
                  className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  {...register("priority")}
                >
                  {priorities.map((priority) => (
                    <option key={priority.code} value={priority.code}>
                      {priority.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="pt-1">
              <Button
                type="submit"
                disabled={isSubmitting}
                className="h-11 w-full cursor-pointer rounded-full text-sm font-medium shadow-none"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
