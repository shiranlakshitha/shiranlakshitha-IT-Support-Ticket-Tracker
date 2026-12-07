import { NextResponse } from "next/server";
import { z } from "zod";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import {
  findPopulatedTicketById,
  requireSupportTicket,
  resolvePriorityTag,
} from "@/lib/api/ticket-server";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";

const prioritySchema = z.object({
  priority: z.string().trim().min(1),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = prioritySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid ticket priority." },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;
    const [found, priorityTag] = await Promise.all([
      requireSupportTicket(id),
      resolvePriorityTag(parsed.data.priority),
    ]);
    if (found.errorResponse) return found.errorResponse;
    if (!priorityTag) {
      return NextResponse.json(
        { message: "Invalid ticket priority." },
        { status: 400 }
      );
    }

    found.ticket.priority = priorityTag._id;
    await found.ticket.save();

    const refreshed = await findPopulatedTicketById(id);
    return NextResponse.json({
      ticket: serializeTicket((refreshed ?? found.ticket) as never),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
