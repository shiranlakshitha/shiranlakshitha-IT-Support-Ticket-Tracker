import { z } from "zod";

export const ticketFormSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Ticket title is required")
    .min(4, "Title must be at least 4 characters")
    .max(120, "Title must be 120 characters or fewer"),
  category: z.enum([
    "Hardware",
    "Software",
    "Network",
    "Account Access",
    "Email",
    "Other",
  ]),
  priority: z.enum(["low", "medium", "high"]),
  description: z
    .string()
    .trim()
    .min(1, "Issue description is required")
    .min(10, "Description must be at least 10 characters")
    .max(2000, "Description must be 2000 characters or fewer"),
});

export type TicketFormInput = z.infer<typeof ticketFormSchema>;
