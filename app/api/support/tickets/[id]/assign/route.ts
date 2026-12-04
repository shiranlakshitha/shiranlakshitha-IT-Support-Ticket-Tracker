import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { z } from "zod";

import { handleApiError, serializeTicket } from "@/lib/api/serializers";
import {
  findPopulatedTicketById,
  requireSupportTicket,
} from "@/lib/api/ticket-server";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/models/User";

const assignSchema = z.object({
  assignedTo: z.string().nullable(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = assignSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { message: "Invalid assignee payload." },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;
    const found = await requireSupportTicket(id);
    if (found.errorResponse) return found.errorResponse;

    if (parsed.data.assignedTo === null) {
      found.ticket.assignedTo = null;
    } else {
      if (!mongoose.isValidObjectId(parsed.data.assignedTo)) {
        return NextResponse.json(
          { message: "Invalid assignee user ID." },
          { status: 400 }
        );
      }

      const assignee = await User.findOne({
        _id: parsed.data.assignedTo,
        role: "support",
      });
      if (!assignee) {
        return NextResponse.json(
          { message: "Support staff assignee not found." },
          { status: 404 }
        );
      }

      found.ticket.assignedTo = assignee._id;
    }

    await found.ticket.save();

    const refreshed = await findPopulatedTicketById(id);
    return NextResponse.json({
      ticket: serializeTicket((refreshed ?? found.ticket) as never),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
