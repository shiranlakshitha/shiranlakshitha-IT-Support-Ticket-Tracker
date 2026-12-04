import { NextResponse } from "next/server";

import {
  computeDashboardBreakdowns,
  handleApiError,
  serializeTicket,
  serializeUserSummary,
} from "@/lib/api/serializers";
import { TICKET_POPULATE } from "@/lib/api/ticket-server";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { Ticket } from "@/models/Ticket";
import { User } from "@/models/User";

export async function GET() {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const [ticketDocs, assigneeDocs] = await Promise.all([
      Ticket.find({}).populate(TICKET_POPULATE).sort({ createdAt: -1 }),
      User.find({ role: "support" }).sort({ name: 1 }),
    ]);

    const tickets = ticketDocs.map((t) => serializeTicket(t as never));
    const assignees = assigneeDocs.map((u) => serializeUserSummary(u as never));
    const { stats, priorityStats } = computeDashboardBreakdowns(tickets);

    return NextResponse.json({
      stats,
      priorityStats,
      totalAssignees: assignees.length,
      tickets,
      assignees,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
