import { ApiError } from "@/lib/api/auth";
import {
  API_BASE_URL,
  SAMPLE_ASSIGNEES,
  SAMPLE_COMMENTS,
  SAMPLE_TICKETS,
} from "@/lib/data/sample-tickets";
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

export const TICKET_CATEGORIES: TicketCategory[] = [
  "Hardware",
  "Software",
  "Network",
  "Account Access",
  "Email",
  "Other",
];

function filterTicketsLocally(
  tickets: TicketSummary[],
  filters: TicketFilters
): TicketSummary[] {
  const query = filters.search?.trim().toLowerCase() ?? "";

  return tickets.filter((ticket) => {
    if (filters.status && filters.status !== "all") {
      if (ticket.status !== filters.status) return false;
    }
    if (filters.priority && filters.priority !== "all") {
      if (ticket.priority !== filters.priority) return false;
    }
    if (filters.category && filters.category !== "all") {
      if (ticket.category !== filters.category) return false;
    }
    if (filters.assignedTo && filters.assignedTo !== "all") {
      if (filters.assignedTo === "unassigned") {
        if (ticket.assignedTo !== null) return false;
      } else if (ticket.assignedTo?.id !== filters.assignedTo) {
        return false;
      }
    }
    if (query) {
      const haystack =
        `${ticket.title} ${ticket.ticketNumber} ${ticket.createdBy.name}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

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

async function fetchTicketCollection(
  endpoint: string,
  filters: TicketFilters,
  fallback: () => TicketSummary[]
): Promise<{ tickets: TicketSummary[]; isDemoData: boolean }> {
  const queryString = buildTicketQueryString(filters);
  const url = `${API_BASE_URL}${endpoint}${queryString ? `?${queryString}` : ""}`;

  try {
    const response = await fetch(url, {
      credentials: "include",
    });

    if (response.ok) {
      const payload = (await response.json()) as
        | TicketSummary[]
        | { tickets: TicketSummary[] };
      const tickets = Array.isArray(payload) ? payload : payload.tickets;
      return { tickets, isDemoData: false };
    }
  } catch {
    // Backend not running yet; fall back to local preview dataset.
  }

  return {
    tickets: fallback(),
    isDemoData: true,
  };
}

export function getSampleMyTickets(filters: TicketFilters = {}): TicketSummary[] {
  const employeeTickets = SAMPLE_TICKETS.filter(
    (ticket) => ticket.createdBy.id === "emp-1"
  );
  return filterTicketsLocally(employeeTickets, filters);
}

export function getSampleSupportTickets(
  filters: TicketFilters = {}
): TicketSummary[] {
  return filterTicketsLocally(SAMPLE_TICKETS, filters);
}

export function getSampleSupportAssignees(): UserSummary[] {
  return SAMPLE_ASSIGNEES;
}

export function getMyTickets(filters: TicketFilters = {}): Promise<{
  tickets: TicketSummary[];
  isDemoData: boolean;
}> {
  return fetchTicketCollection("/tickets/my", filters, () =>
    getSampleMyTickets(filters)
  );
}

export function getSupportTickets(filters: TicketFilters = {}): Promise<{
  tickets: TicketSummary[];
  isDemoData: boolean;
}> {
  return fetchTicketCollection("/support/tickets", filters, () =>
    getSampleSupportTickets(filters)
  );
}

async function sendTicketMutation(
  endpoint: string,
  method: "POST" | "PATCH",
  input: TicketFormInput,
  fallbackTicket: () => TicketSummary
): Promise<{ ticket: TicketSummary; isDemoData: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method,
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    });

    const data = (await response.json().catch(() => null)) as
      | (TicketSummary & { ticket?: TicketSummary; message?: string })
      | null;

    if (!response.ok) {
      throw new ApiError(
        data?.message || "Failed to save support ticket.",
        response.status
      );
    }

    const ticket = data?.ticket ?? (data as TicketSummary | null);
    if (!ticket?.id) {
      throw new ApiError("Unexpected response from ticket server.", 502);
    }

    return { ticket, isDemoData: false };
  } catch (error) {
    if (error instanceof ApiError) throw error;
    return { ticket: fallbackTicket(), isDemoData: true };
  }
}

export function createTicket(
  input: TicketFormInput
): Promise<{ ticket: TicketSummary; isDemoData: boolean }> {
  return sendTicketMutation("/tickets", "POST", input, () => {
    const now = new Date().toISOString();
    const numericId = Math.floor(1235 + Math.random() * 8000);
    return {
      id: `tkt-${numericId}`,
      ticketNumber: `TKT-${numericId}`,
      title: input.title,
      description: input.description,
      category: input.category,
      priority: input.priority,
      status: "open",
      createdBy: {
        id: "emp-1",
        name: "Brent Rodriguez",
        email: "brent.rodriguez@company.com",
      },
      assignedTo: null,
      createdAt: now,
      updatedAt: now,
    };
  });
}

export function updateTicket(
  existing: TicketSummary,
  input: TicketFormInput
): Promise<{ ticket: TicketSummary; isDemoData: boolean }> {
  return sendTicketMutation(`/tickets/${existing.id}`, "PATCH", input, () => ({
    ...existing,
    title: input.title,
    description: input.description,
    category: input.category,
    priority: input.priority,
    updatedAt: new Date().toISOString(),
  }));
}

export interface SupportTriageInput {
  status: TicketStatus;
  priority: TicketPriority;
  assignedToId: string | null;
}

async function patchSupportField(
  endpoint: string,
  body: Record<string, unknown>
): Promise<TicketSummary | null> {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify(body),
  });

  const data = (await response.json().catch(() => null)) as
    | (TicketSummary & { ticket?: TicketSummary; message?: string })
    | null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || "Failed to update ticket.",
      response.status
    );
  }

  return data?.ticket ?? (data as TicketSummary | null);
}

export async function updateSupportTicketTriage(
  existing: TicketSummary,
  input: SupportTriageInput,
  assignees: UserSummary[]
): Promise<{ ticket: TicketSummary; isDemoData: boolean }> {
  try {
    let latest: TicketSummary = existing;

    if (input.assignedToId !== (existing.assignedTo?.id ?? null)) {
      const res = await patchSupportField(
        `/support/tickets/${existing.id}/assign`,
        { assignedTo: input.assignedToId }
      );
      if (res?.id) latest = res;
    }

    if (input.status !== existing.status) {
      const res = await patchSupportField(
        `/support/tickets/${existing.id}/status`,
        { status: input.status }
      );
      if (res?.id) latest = res;
    }

    if (input.priority !== existing.priority) {
      const res = await patchSupportField(
        `/support/tickets/${existing.id}/priority`,
        { priority: input.priority }
      );
      if (res?.id) latest = res;
    }

    return { ticket: latest, isDemoData: false };
  } catch (error) {
    if (error instanceof ApiError) throw error;

    const assignedUser =
      input.assignedToId === null
        ? null
        : (assignees.find((a) => a.id === input.assignedToId) ?? null);

    return {
      ticket: {
        ...existing,
        status: input.status,
        priority: input.priority,
        assignedTo: assignedUser,
        updatedAt: new Date().toISOString(),
      },
      isDemoData: true,
    };
  }
}

export function getSampleTicketById(id: string): TicketSummary | null {
  return SAMPLE_TICKETS.find((t) => t.id === id) ?? null;
}

export function getSampleTicketComments(ticketId: string): TicketComment[] {
  return SAMPLE_COMMENTS.filter((c) => c.ticketId === ticketId);
}

export async function getTicketDetail(id: string): Promise<{
  ticket: TicketSummary | null;
  comments: TicketComment[];
  isDemoData: boolean;
}> {
  try {
    const [ticketRes, commentsRes] = await Promise.all([
      fetch(`${API_BASE_URL}/tickets/${id}`, { credentials: "include" }),
      fetch(`${API_BASE_URL}/tickets/${id}/comments`, {
        credentials: "include",
      }),
    ]);

    if (ticketRes.ok) {
      const ticketPayload = (await ticketRes.json()) as
        | TicketSummary
        | { ticket: TicketSummary };
      const ticket =
        "ticket" in ticketPayload ? ticketPayload.ticket : ticketPayload;

      let comments: TicketComment[] = [];
      if (commentsRes.ok) {
        const commentsPayload = (await commentsRes.json()) as
          | TicketComment[]
          | { comments: TicketComment[] };
        comments = Array.isArray(commentsPayload)
          ? commentsPayload
          : commentsPayload.comments;
      }

      return { ticket, comments, isDemoData: false };
    }

    if (ticketRes.status === 404 || ticketRes.status === 403) {
      return { ticket: null, comments: [], isDemoData: false };
    }
  } catch {
    // Backend not running yet; fall back to local preview dataset.
  }

  return {
    ticket: getSampleTicketById(id),
    comments: getSampleTicketComments(id),
    isDemoData: true,
  };
}

export async function addTicketComment(
  ticketId: string,
  input: CommentFormInput,
  role: "employee" | "support"
): Promise<{ comment: TicketComment; isDemoData: boolean }> {
  try {
    const response = await fetch(`${API_BASE_URL}/tickets/${ticketId}/comments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(input),
    });

    const data = (await response.json().catch(() => null)) as
      | (TicketComment & { comment?: TicketComment; message?: string })
      | null;

    if (!response.ok) {
      throw new ApiError(
        data?.message || "Failed to post comment.",
        response.status
      );
    }

    const comment = data?.comment ?? (data as TicketComment | null);
    if (!comment?.id) {
      throw new ApiError("Unexpected response from comment server.", 502);
    }

    return { comment, isDemoData: false };
  } catch (error) {
    if (error instanceof ApiError) throw error;

    return {
      comment: {
        id: `cmt-${Date.now()}`,
        ticketId,
        author:
          role === "support"
            ? { id: "sup-1", name: "Deanna Jones", role: "support" }
            : { id: "emp-1", name: "Brent Rodriguez", role: "employee" },
        message: input.message,
        createdAt: new Date().toISOString(),
      },
      isDemoData: true,
    };
  }
}
