import { NextResponse, type NextRequest } from "next/server";

import {
  buildTicketMongoFilter,
  handleApiError,
  serializeTicket,
} from "@/lib/api/serializers";
import { TICKET_POPULATE } from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { Ticket } from "@/models/Ticket";

export async function GET(request: NextRequest) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const filter = await buildTicketMongoFilter(request.nextUrl.searchParams, {
      createdBy: auth.user._id,
    });

    const tickets = await Ticket.find(filter)
      .populate(TICKET_POPULATE)
      .sort({ createdAt: -1 });

    return NextResponse.json({
      tickets: tickets.map((t) => serializeTicket(t as never)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
