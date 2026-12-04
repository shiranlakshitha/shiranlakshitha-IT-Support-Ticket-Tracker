import { NextResponse } from "next/server";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import { findPopulatedTicketById } from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { getNextTicketNumber, resolveCategoryTag } from "@/lib/db/seed-tags";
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

    const categoryTag = await resolveCategoryTag(parsed.data.category);
    if (!categoryTag) {
      return NextResponse.json(
        { message: "Invalid ticket category." },
        { status: 400 }
      );
    }

    const ticketNumber = await getNextTicketNumber();
    const created = await Ticket.create({
      ticketNumber,
      title: parsed.data.title,
      description: parsed.data.description,
      category: categoryTag._id,
      priority: parsed.data.priority,
      status: "open",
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
