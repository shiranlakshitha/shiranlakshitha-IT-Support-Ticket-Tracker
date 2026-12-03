import { API_BASE_URL, SAMPLE_TICKETS } from "@/lib/data/sample-tickets";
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
