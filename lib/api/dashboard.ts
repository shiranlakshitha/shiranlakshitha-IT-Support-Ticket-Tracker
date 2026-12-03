import {
  API_BASE_URL,
  SAMPLE_ASSIGNEES,
  SAMPLE_TICKETS,
} from "@/lib/data/sample-tickets";
import type {
  EmployeeDashboardData,
  SupportDashboardData,
  TicketSummary,
} from "@/types/ticket";

function computeStats(tickets: TicketSummary[]) {
  return {
    stats: {
      total: tickets.length,
      open: tickets.filter((t) => t.status === "open").length,
      inProgress: tickets.filter((t) => t.status === "in_progress").length,
      resolved: tickets.filter((t) => t.status === "resolved").length,
    },
    priorityStats: {
      high: tickets.filter((t) => t.priority === "high").length,
      medium: tickets.filter((t) => t.priority === "medium").length,
      low: tickets.filter((t) => t.priority === "low").length,
    },
  };
}

export function getSampleSupportDashboardData(): SupportDashboardData {
  const { stats, priorityStats } = computeStats(SAMPLE_TICKETS);
  return {
    stats,
    priorityStats,
    totalAssignees: SAMPLE_ASSIGNEES.length,
    tickets: SAMPLE_TICKETS,
    assignees: SAMPLE_ASSIGNEES,
  };
}

export function getSampleEmployeeDashboardData(): EmployeeDashboardData {
  const employeeTickets = SAMPLE_TICKETS.filter(
    (ticket) => ticket.createdBy.id === "emp-1"
  );
  const { stats, priorityStats } = computeStats(employeeTickets);

  return {
    stats,
    priorityStats,
    tickets: employeeTickets,
  };
}

export async function getSupportDashboardData(): Promise<{
  data: SupportDashboardData;
  isDemoData: boolean;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard/support`, {
      credentials: "include",
    });

    if (response.ok) {
      const payload = (await response.json()) as SupportDashboardData;
      return { data: payload, isDemoData: false };
    }
  } catch {
    // Backend not running yet; fall back to local preview dataset.
  }

  return {
    data: getSampleSupportDashboardData(),
    isDemoData: true,
  };
}

export async function getEmployeeDashboardData(): Promise<{
  data: EmployeeDashboardData;
  isDemoData: boolean;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/dashboard/employee`, {
      credentials: "include",
    });

    if (response.ok) {
      const payload = (await response.json()) as EmployeeDashboardData;
      return { data: payload, isDemoData: false };
    }
  } catch {
    // Backend not running yet; fall back to local preview dataset.
  }

  return {
    data: getSampleEmployeeDashboardData(),
    isDemoData: true,
  };
}
