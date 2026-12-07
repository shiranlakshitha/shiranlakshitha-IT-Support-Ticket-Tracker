import { NextResponse } from "next/server";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import {
  findPopulatedTicketById,
  getNextTicketNumber,
  resolveCategoryTag,
  resolveDefaultTagByType,
  resolvePriorityTag,
  TICKET_STATUS_TYPE_CODE,
} from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { ticketFormSchema } from "@/lib/validations/ticket";
import { Ticket } from "@/models/Ticket";

export async function POST(request: Request) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = ticketFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: parsed.error.issues[0]?.message || "Invalid ticket input." },
        { status: 400 }
      );
    }

    await connectDB();

    const [categoryTag, priorityTag, statusTag] = await Promise.all([
      resolveCategoryTag(parsed.data.category),
      resolvePriorityTag(parsed.data.priority),
      resolveDefaultTagByType(TICKET_STATUS_TYPE_CODE, "open"),
    ]);

    if (!categoryTag) {
      return NextResponse.json(
        { message: "Invalid ticket category." },
        { status: 400 }
      );
    }
    if (!priorityTag) {
      return NextResponse.json(
        { message: "Invalid ticket priority." },
        { status: 400 }
      );
    }
    if (!statusTag) {
      return NextResponse.json(
        {
          message:
            "Default ticket status (TICKET_STATUS) is not configured in settings.",
        },
        { status: 400 }
      );
    }

    const ticketNumber = await getNextTicketNumber();
    const created = await Ticket.create({
      ticketNumber,
      title: parsed.data.title,
      description: parsed.data.description,
      category: categoryTag._id,
      priority: priorityTag._id,
      status: statusTag._id,
      createdBy: auth.user._id,
      assignedTo: null,
    });

    const populated = await findPopulatedTicketById(created._id.toString());
    if (!populated) {
      return NextResponse.json(
        { message: "Ticket created but could not be loaded." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      { ticket: serializeTicket(populated as never) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
