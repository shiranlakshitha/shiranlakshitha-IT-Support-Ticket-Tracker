import { NextResponse } from "next/server";
import { z } from "zod";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import {
  findPopulatedTicketById,
  requireSupportTicket,
  resolveStatusTag,
} from "@/lib/api/ticket-server";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";

const statusSchema = z.object({
  status: z.string().trim().min(1),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = statusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid ticket status." },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;
    const [found, statusTag] = await Promise.all([
      requireSupportTicket(id),
      resolveStatusTag(parsed.data.status),
    ]);
    if (found.errorResponse) return found.errorResponse;
    if (!statusTag) {
      return NextResponse.json(
        { message: "Invalid ticket status." },
        { status: 400 }
      );
    }

    found.ticket.status = statusTag._id;
    found.ticket.resolvedAt =
      statusTag.code === "resolved" ? new Date() : null;
    await found.ticket.save();

    const refreshed = await findPopulatedTicketById(id);
    return NextResponse.json({
      ticket: serializeTicket((refreshed ?? found.ticket) as never),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
