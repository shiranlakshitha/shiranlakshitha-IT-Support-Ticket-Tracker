import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { Ticket } from "@/models/Ticket";
import type { UserDoc } from "@/models/User";

export const TICKET_POPULATE = [
  { path: "category", select: "code label" },
  { path: "createdBy", select: "name email role" },
  { path: "assignedTo", select: "name email role employeeCode" },
];

export async function findPopulatedTicketById(id: string) {
  return Ticket.findById(id).populate(TICKET_POPULATE);
}

export async function requireAuthorizedTicket(
  ticketId: string,
  user: UserDoc
): Promise<
  | {
      ticket: NonNullable<Awaited<ReturnType<typeof findPopulatedTicketById>>>;
      errorResponse?: never;
    }
  | { ticket?: never; errorResponse: NextResponse }
> {
  if (!mongoose.isValidObjectId(ticketId)) {
    return {
      errorResponse: NextResponse.json(
        { message: "Invalid ticket ID." },
        { status: 400 }
      ),
    };
  }

  const ticket = await findPopulatedTicketById(ticketId);
  if (!ticket) {
    return {
      errorResponse: NextResponse.json(
        { message: "Ticket not found." },
        { status: 404 }
      ),
    };
  }

  const createdByRaw = ticket.createdBy as unknown as
    | mongoose.Types.ObjectId
    | { _id: mongoose.Types.ObjectId };
  const creatorId =
    createdByRaw instanceof mongoose.Types.ObjectId
      ? createdByRaw.toString()
      : createdByRaw._id.toString();

  if (user.role !== "support" && creatorId !== user._id.toString()) {
    return {
      errorResponse: NextResponse.json(
        { message: "You do not have permission to access this ticket." },
        { status: 403 }
      ),
    };
  }

  return { ticket };
}

export async function requireSupportTicket(ticketId: string) {
  if (!mongoose.isValidObjectId(ticketId)) {
    return {
      errorResponse: NextResponse.json(
        { message: "Invalid ticket ID." },
        { status: 400 }
      ),
    };
  }

  const ticket = await findPopulatedTicketById(ticketId);
  if (!ticket) {
    return {
      errorResponse: NextResponse.json(
        { message: "Ticket not found." },
        { status: 404 }
      ),
    };
  }

  return { ticket };
}
