import { NextResponse } from "next/server";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import {
  findPopulatedTicketById,
  requireAuthorizedTicket,
  resolveCategoryTag,
  resolvePriorityTag,
} from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { ticketFormSchema } from "@/lib/validations/ticket";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();
    const { id } = await params;
    const access = await requireAuthorizedTicket(id, auth.user);
    if (access.errorResponse) return access.errorResponse;

    return NextResponse.json({
      ticket: serializeTicket(access.ticket as never),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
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
    const { id } = await params;
    const access = await requireAuthorizedTicket(id, auth.user);
    if (access.errorResponse) return access.errorResponse;

    const [categoryTag, priorityTag] = await Promise.all([
      resolveCategoryTag(parsed.data.category),
      resolvePriorityTag(parsed.data.priority),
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

    access.ticket.title = parsed.data.title;
    access.ticket.description = parsed.data.description;
    access.ticket.category = categoryTag._id;
    access.ticket.priority = priorityTag._id;
    await access.ticket.save();

    const refreshed = await findPopulatedTicketById(id);
    return NextResponse.json({
      ticket: serializeTicket((refreshed ?? access.ticket) as never),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
