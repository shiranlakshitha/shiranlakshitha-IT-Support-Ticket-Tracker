"use client";

import * as React from "react";
import { Dialog } from "@base-ui/react/dialog";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Loader2, X } from "lucide-react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  useTicketCategories,
  useTicketPriorities,
} from "@/hooks/use-ticket-categories";
import { ApiError } from "@/lib/api/auth";
import { createTicket, updateTicket } from "@/lib/api/tickets";
import {
  ticketFormSchema,
  type TicketFormInput,
} from "@/lib/validations/ticket";
import type { TicketSummary } from "@/types/ticket";

interface TicketModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  ticket?: TicketSummary | null;
  onSuccess: (saved: TicketSummary, mode: "create" | "edit") => void;
}

const DEFAULT_VALUES: TicketFormInput = {
  title: "",
  category: "Hardware",
  priority: "medium",
  description: "",
};

export function TicketModal({
  open,
  onOpenChange,
  ticket = null,
  onSuccess,
}: TicketModalProps) {
  const isEditing = Boolean(ticket);
  const categories = useTicketCategories();
  const priorities = useTicketPriorities();
  const [serverError, setServerError] = React.useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<TicketFormInput>({
    resolver: zodResolver(ticketFormSchema),
    defaultValues: DEFAULT_VALUES,
    values: ticket
      ? {
          title: ticket.title,
          category: ticket.category,
          priority: ticket.priority,
          description: ticket.description,
        }
      : DEFAULT_VALUES,
  });

  function handleOpenChange(nextOpen: boolean) {
    if (!nextOpen) {
      setServerError(null);
      reset(DEFAULT_VALUES);
    }
    onOpenChange(nextOpen);
  }

  async function onSubmit(values: TicketFormInput) {
    setServerError(null);

    try {
      const saved = ticket
        ? await updateTicket(ticket.id, values)
        : await createTicket(values);

      toast.success(
        isEditing
          ? `Updated ${saved.ticketNumber}`
          : `Created ${saved.ticketNumber}`
      );
      onSuccess(saved, isEditing ? "edit" : "create");
      handleOpenChange(false);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : "Unable to save ticket. Please try again.";
      setServerError(message);
      toast.error(message);
    }
  }

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Backdrop className="fixed inset-0 z-50 bg-black/50 backdrop-blur-[1px] transition-opacity" />
        <Dialog.Popup className="fixed top-1/2 left-1/2 z-50 max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-2xl border border-border bg-card p-5 shadow-xl outline-none sm:p-7">
          <div className="mb-5 flex items-center justify-between gap-3">
            <Dialog.Title className="text-base font-semibold text-muted-foreground">
              {isEditing ? "Edit Ticket" : "Add Ticket"}
            </Dialog.Title>
            <Dialog.Close
              aria-label="Close modal"
              className="flex size-6 cursor-pointer items-center justify-center rounded-full bg-muted-foreground/75 text-card transition-colors hover:bg-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3.5 stroke-[2.5]" />
            </Dialog.Close>
          </div>

          <form
            onSubmit={handleSubmit(onSubmit)}
            noValidate
            className="space-y-4"
          >
            {serverError && (
              <Alert variant="destructive" className="rounded-xl">
                <AlertCircle className="size-4" />
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}

            <div className="space-y-1.5">
              <Label
                htmlFor="ticket-title"
                className="text-sm font-semibold text-foreground"
              >
                Title
              </Label>
              <Input
                id="ticket-title"
                placeholder="e.g. VPN disconnects every 15 minutes"
                className="h-11 rounded-xl border-border bg-card px-4 text-sm dark:bg-card"
                aria-invalid={Boolean(errors.title)}
                {...register("title")}
              />
              {errors.title && (
                <p className="text-xs font-medium text-destructive">
                  {errors.title.message}
                </p>
              )}
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-1.5">
                <Label
                  htmlFor="ticket-category"
                  className="text-sm font-semibold text-foreground"
                >
                  Category
                </Label>
                <select
                  id="ticket-category"
                  className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-invalid={Boolean(errors.category)}
                  {...register("category")}
                >
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
                {errors.category && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="ticket-priority"
                  className="text-sm font-semibold text-foreground"
                >
                  Priority
                </Label>
                <select
                  id="ticket-priority"
                  className="h-11 w-full rounded-xl border border-border bg-card px-3 text-sm text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
                  aria-invalid={Boolean(errors.priority)}
                  {...register("priority")}
                >
                  {priorities.map((priority) => (
                    <option key={priority.code} value={priority.code}>
                      {priority.label}
                    </option>
                  ))}
                </select>
                {errors.priority && (
                  <p className="text-xs font-medium text-destructive">
                    {errors.priority.message}
                  </p>
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label
                htmlFor="ticket-description"
                className="text-sm font-semibold text-foreground"
              >
                Description
              </Label>
              <textarea
                id="ticket-description"
                rows={4}
                placeholder="Describe what happened, any error messages, and how it affects your work..."
                aria-invalid={Boolean(errors.description)}
                className="min-h-[104px] w-full resize-y rounded-xl border border-border bg-card px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20"
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs font-medium text-destructive">
                  {errors.description.message}
                </p>
              )}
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
                    {isEditing ? "Saving..." : "Submitting..."}
                  </>
                ) : isEditing ? (
                  "Save Changes"
                ) : (
                  "Submit"
                )}
              </Button>
            </div>
          </form>
        </Dialog.Popup>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
