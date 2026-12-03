import { ApiError } from "@/lib/api/auth";
import { API_BASE_URL, SAMPLE_TICKETS } from "@/lib/data/sample-tickets";
import type { TicketFormInput } from "@/lib/validations/ticket";
import type {
  TicketCategory,
  TicketPriority,
  TicketStatus,
  TicketSummary,
} from "@/types/ticket";

export interface TicketFilters {
  search?: string;
  status?: TicketStatus | "all";
  priority?: TicketPriority | "all";
  category?: TicketCategory | "all";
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
    if (query) {
      const haystack = `${ticket.title} ${ticket.ticketNumber}`.toLowerCase();
      if (!haystack.includes(query)) return false;
    }
    return true;
  });
}

export function getSampleMyTickets(filters: TicketFilters = {}): TicketSummary[] {
  const employeeTickets = SAMPLE_TICKETS.filter(
    (ticket) => ticket.createdBy.id === "emp-1"
  );
  return filterTicketsLocally(employeeTickets, filters);
}

export async function getMyTickets(filters: TicketFilters = {}): Promise<{
  tickets: TicketSummary[];
  isDemoData: boolean;
}> {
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

  const queryString = params.toString();
  const url = `${API_BASE_URL}/tickets/my${queryString ? `?${queryString}` : ""}`;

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
    tickets: getSampleMyTickets(filters),
    isDemoData: true,
  };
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
