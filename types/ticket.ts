export type TicketStatus = "open" | "in_progress" | "resolved";
export type TicketPriority = "low" | "medium" | "high";
export type TicketCategory =
  | "Hardware"
  | "Software"
  | "Network"
  | "Account Access"
  | "Email"
  | "Other";

export interface UserSummary {
  id: string;
  name: string;
  email: string;
  role: "employee" | "support";
  employeeCode?: string;
}

export interface TicketSummary {
  id: string;
  ticketNumber: string;
  title: string;
  description: string;
  category: TicketCategory;
  priority: TicketPriority;
  status: TicketStatus;
  createdBy: {
    id: string;
    name: string;
    email: string;
  };
  assignedTo: UserSummary | null;
  createdAt: string;
  updatedAt: string;
  hasAttachment?: boolean;
}

export interface TicketComment {
  id: string;
  ticketId: string;
  author: {
    id: string;
    name: string;
    role: "employee" | "support";
  };
  message: string;
  createdAt: string;
  hasAttachment?: boolean;
}

export interface DashboardStatusBreakdown {
  total: number;
  open: number;
  inProgress: number;
  resolved: number;
}

export interface DashboardPriorityBreakdown {
  low: number;
  medium: number;
  high: number;
}

export interface SupportDashboardData {
  stats: DashboardStatusBreakdown;
  priorityStats: DashboardPriorityBreakdown;
  totalAssignees: number;
  tickets: TicketSummary[];
  assignees: UserSummary[];
}

export interface EmployeeDashboardData {
  stats: DashboardStatusBreakdown;
  priorityStats: DashboardPriorityBreakdown;
  tickets: TicketSummary[];
}
