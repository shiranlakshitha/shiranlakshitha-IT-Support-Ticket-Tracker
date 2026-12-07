import { NextResponse } from "next/server";
import mongoose from "mongoose";

import type { AuthUser } from "@/lib/api/auth";
import { resolveCategoryTag } from "@/lib/api/ticket-server";
import type {
  TicketCategory,
  TicketComment,
  TicketSummary,
  UserSummary,
} from "@/types/ticket";

interface PopulatedUser {
  _id: mongoose.Types.ObjectId;
  name: string;
  email: string;
  role: "employee" | "support";
  employeeCode?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

interface PopulatedTag {
  _id: mongoose.Types.ObjectId;
  code: string;
  label: string;
}

interface PopulatedTicket {
  _id: mongoose.Types.ObjectId;
  ticketNumber: string;
  title: string;
  description: string;
  category: PopulatedTag | mongoose.Types.ObjectId;
  priority: "low" | "medium" | "high";
  status: "open" | "in_progress" | "resolved";
  createdBy: PopulatedUser;
  assignedTo: PopulatedUser | null;
  createdAt: Date;
  updatedAt: Date;
}

interface PopulatedComment {
  _id: mongoose.Types.ObjectId;
  ticket: mongoose.Types.ObjectId;
  author: PopulatedUser;
  message: string;
  createdAt: Date;
}

export function serializeAuthUser(user: PopulatedUser): AuthUser {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    createdAt: user.createdAt?.toISOString(),
    updatedAt: user.updatedAt?.toISOString(),
  };
}

export function serializeUserSummary(user: PopulatedUser): UserSummary {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    employeeCode: user.employeeCode ?? undefined,
  };
}

export function serializeTicket(ticket: PopulatedTicket): TicketSummary {
  const categoryLabel =
    ticket.category && "label" in ticket.category
      ? (ticket.category.label as TicketCategory)
      : "Other";

  return {
    id: ticket._id.toString(),
    ticketNumber: ticket.ticketNumber,
    title: ticket.title,
    description: ticket.description,
    category: categoryLabel,
    priority: ticket.priority,
    status: ticket.status,
    createdBy: {
      id: ticket.createdBy._id.toString(),
      name: ticket.createdBy.name,
      email: ticket.createdBy.email,
    },
    assignedTo: ticket.assignedTo
      ? serializeUserSummary(ticket.assignedTo)
      : null,
    createdAt: ticket.createdAt.toISOString(),
    updatedAt: ticket.updatedAt.toISOString(),
  };
}

export function serializeComment(comment: PopulatedComment): TicketComment {
  return {
    id: comment._id.toString(),
    ticketId: comment.ticket.toString(),
    author: {
      id: comment.author._id.toString(),
      name: comment.author.name,
      role: comment.author.role,
    },
    message: comment.message,
    createdAt: comment.createdAt.toISOString(),
  };
}

export function computeDashboardBreakdowns(tickets: TicketSummary[]) {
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

export async function buildTicketMongoFilter(
  searchParams: URLSearchParams,
  baseFilter: Record<string, unknown> = {}
): Promise<Record<string, unknown>> {
  const filter: Record<string, unknown> = { ...baseFilter };

  const status = searchParams.get("status");
  if (status && ["open", "in_progress", "resolved"].includes(status)) {
    filter.status = status;
  }

  const priority = searchParams.get("priority");
  if (priority && ["low", "medium", "high"].includes(priority)) {
    filter.priority = priority;
  }

  const category = searchParams.get("category");
  if (category && category !== "all") {
    const tag = await resolveCategoryTag(category);
    if (tag) {
      filter.category = tag._id;
    } else {
      // Non-existent category returns empty results cleanly
      filter.category = new mongoose.Types.ObjectId();
    }
  }

  const assignedTo = searchParams.get("assignedTo");
  if (assignedTo && assignedTo !== "all") {
    if (assignedTo === "unassigned") {
      filter.assignedTo = null;
    } else if (mongoose.isValidObjectId(assignedTo)) {
      filter.assignedTo = new mongoose.Types.ObjectId(assignedTo);
    }
  }

  const search = searchParams.get("search")?.trim();
  if (search) {
    const regex = new RegExp(
      search.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
      "i"
    );
    filter.$or = [{ title: regex }, { ticketNumber: regex }];
  }

  return filter;
}

export function handleApiError(error: unknown) {
  console.error("API route error:", error);
  return NextResponse.json(
    { message: "An internal server error occurred." },
    { status: 500 }
  );
}
