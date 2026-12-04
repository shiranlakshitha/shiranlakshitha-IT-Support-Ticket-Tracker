import { NextResponse } from "next/server";

import {
  computeDashboardBreakdowns,
  handleApiError,
  serializeTicket,
} from "@/lib/api/serializers";
import { TICKET_POPULATE } from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { Ticket } from "@/models/Ticket";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const docs = await Ticket.find({ createdBy: auth.user._id })
      .populate(TICKET_POPULATE)
      .sort({ createdAt: -1 });

    const tickets = docs.map((t) => serializeTicket(t as never));
    const { stats, priorityStats } = computeDashboardBreakdowns(tickets);

    return NextResponse.json({
      stats,
      priorityStats,
      tickets,
    });
  } catch (error) {
    return handleApiError(error);
  }
}
