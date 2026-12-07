import { requestApiJson } from "@/lib/api/http";
import type {
  CommentFormInput,
  TicketFormInput,
} from "@/lib/validations/ticket";
import type {
  TicketCategory,
  TicketComment,
  TicketPriority,
  TicketStatus,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

export interface TicketFilters {
  search?: string;
  status?: TicketStatus | "all";
  priority?: TicketPriority | "all";
  category?: TicketCategory | "all";
  assignedTo?: string;
}

export const TICKET_CATEGORIES: string[] = [
  "Hardware",
  "Software",
  "Network",
  "Account Access",
  "Email",
  "Other",
];

function buildTicketQueryString(filters: TicketFilters): string {
  const params = new URLSearchParams();
  if (filters.search?.trim()) params.set("search", filters.search.trim());
  if (filters.status && filters.status !== "all") {
    params.set("status", filters.status);
  }
  if (filters.priority && filters.priority !== "all") {
    params.set("priority", filters.priority);
  }
  if (filters.category && filters.category !== "all") {
    params.set("category", filters.category);
  }
  if (filters.assignedTo && filters.assignedTo !== "all") {
    params.set("assignedTo", filters.assignedTo);
  }
  return params.toString();
}

export interface TagOption {
  code: string;
  label: string;
}

const DEFAULT_PRIORITY_OPTIONS: TagOption[] = [
  { code: "low", label: "Low" },
  { code: "medium", label: "Medium" },
  { code: "high", label: "High" },
];

const DEFAULT_STATUS_OPTIONS: TagOption[] = [
  { code: "open", label: "Open" },
  { code: "in_progress", label: "In Progress" },
  { code: "resolved", label: "Resolved" },
];

export async function getTicketCategories(): Promise<string[]> {
  try {
    const data = await requestApiJson<{
      tags: Array<{ id: string; code: string; label: string }>;
    }>("/tags?type=TICKET_CATEGORY");

    const labels = data.tags.map((tag) => tag.label).filter(Boolean);
    return labels.length > 0 ? labels : TICKET_CATEGORIES;
  } catch {
    return TICKET_CATEGORIES;
  }
}

export async function getTicketPriorities(): Promise<TagOption[]> {
  try {
    const data = await requestApiJson<{
      tags: Array<{ id: string; code: string; label: string }>;
    }>("/tags?type=TICKET_PRIORITY");

    const options = data.tags
      .filter((tag) => tag.code && tag.label)
      .map((tag) => ({ code: tag.code, label: tag.label }));
    return options.length > 0 ? options : DEFAULT_PRIORITY_OPTIONS;
  } catch {
    return DEFAULT_PRIORITY_OPTIONS;
  }
}

export async function getTicketStatuses(): Promise<TagOption[]> {
  try {
    const data = await requestApiJson<{
      tags: Array<{ id: string; code: string; label: string }>;
    }>("/tags?type=TICKET_STATUS");

    const options = data.tags
      .filter((tag) => tag.code && tag.label)
      .map((tag) => ({ code: tag.code, label: tag.label }));
    return options.length > 0 ? options : DEFAULT_STATUS_OPTIONS;
  } catch {
    return DEFAULT_STATUS_OPTIONS;
  }
}

export async function getSupportAssignees(): Promise<UserSummary[]> {
  const data = await requestApiJson<{ assignees: UserSummary[] }>(
    "/support/assignees"
  );
  return data.assignees;
}

export async function getMyTickets(
  filters: TicketFilters = {}
): Promise<TicketSummary[]> {
  const qs = buildTicketQueryString(filters);
  const data = await requestApiJson<{ tickets: TicketSummary[] }>(
    `/tickets/my${qs ? `?${qs}` : ""}`
  );
  return data.tickets;
}

export async function getSupportTickets(
  filters: TicketFilters = {}
): Promise<TicketSummary[]> {
  const qs = buildTicketQueryString(filters);
  const data = await requestApiJson<{ tickets: TicketSummary[] }>(
    `/support/tickets${qs ? `?${qs}` : ""}`
  );
  return data.tickets;
}

export async function createTicket(
  input: TicketFormInput
): Promise<TicketSummary> {
  const data = await requestApiJson<{ ticket: TicketSummary }>("/tickets", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return data.ticket;
}

export async function updateTicket(
  ticketId: string,
  input: TicketFormInput
): Promise<TicketSummary> {
  const data = await requestApiJson<{ ticket: TicketSummary }>(
    `/tickets/${ticketId}`,
    {
      method: "PATCH",
      body: JSON.stringify(input),
    }
  );
  return data.ticket;
}

export interface SupportTriageInput {
  status: TicketStatus;
  priority: TicketPriority;
  assignedToId: string | null;
}

export async function updateSupportTicketTriage(
  existing: TicketSummary,
  input: SupportTriageInput
): Promise<TicketSummary> {
  let latest: TicketSummary = existing;

  if (input.assignedToId !== (existing.assignedTo?.id ?? null)) {
    const res = await requestApiJson<{ ticket: TicketSummary }>(
      `/support/tickets/${existing.id}/assign`,
      {
        method: "PATCH",
        body: JSON.stringify({ assignedTo: input.assignedToId }),
      }
    );
    latest = res.ticket;
  }

  if (input.status !== existing.status) {
    const res = await requestApiJson<{ ticket: TicketSummary }>(
      `/support/tickets/${existing.id}/status`,
      {
        method: "PATCH",
        body: JSON.stringify({ status: input.status }),
      }
    );
    latest = res.ticket;
  }

  if (input.priority !== existing.priority) {
    const res = await requestApiJson<{ ticket: TicketSummary }>(
      `/support/tickets/${existing.id}/priority`,
      {
        method: "PATCH",
        body: JSON.stringify({ priority: input.priority }),
      }
    );
    latest = res.ticket;
  }

  return latest;
}

export async function getTicketDetail(id: string): Promise<{
  ticket: TicketSummary;
  comments: TicketComment[];
}> {
  const [ticketData, commentsData] = await Promise.all([
    requestApiJson<{ ticket: TicketSummary }>(`/tickets/${id}`),
    requestApiJson<{ comments: TicketComment[] }>(`/tickets/${id}/comments`),
  ]);

  return {
    ticket: ticketData.ticket,
    comments: commentsData.comments,
  };
}

export async function addTicketComment(
  ticketId: string,
  input: CommentFormInput
): Promise<TicketComment> {
  const data = await requestApiJson<{ comment: TicketComment }>(
    `/tickets/${ticketId}/comments`,
    {
      method: "POST",
      body: JSON.stringify(input),
    }
  );
  return data.comment;
}
