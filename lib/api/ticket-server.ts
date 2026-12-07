import { NextResponse } from "next/server";
import mongoose from "mongoose";

import { Counter } from "@/models/Counter";
import { MultipurposeTag } from "@/models/MultipurposeTag";
import { MultipurposeTagType } from "@/models/MultipurposeTagType";
import { Ticket } from "@/models/Ticket";
import type { UserDoc } from "@/models/User";

export const TICKET_CATEGORY_TYPE_CODE = "TICKET_CATEGORY";
export const TICKET_PRIORITY_TYPE_CODE = "TICKET_PRIORITY";
export const TICKET_STATUS_TYPE_CODE = "TICKET_STATUS";

export const TICKET_POPULATE = [
  { path: "category", select: "code label" },
  { path: "priority", select: "code label" },
  { path: "status", select: "code label" },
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

export async function resolveTagByType(typeCode: string, input: string) {
  const tagType = await MultipurposeTagType.findOne({
    code: typeCode.toUpperCase(),
    isActive: true,
  });
  if (!tagType) return null;

  const trimmed = input.trim();
  if (!trimmed) return null;

  if (mongoose.isValidObjectId(trimmed)) {
    const byId = await MultipurposeTag.findOne({
      _id: trimmed,
      tagType: tagType._id,
      isActive: true,
    });
    if (byId) return byId;
  }

  const normalizedCode = trimmed.toLowerCase().replace(/\s+/g, "_");
  const escaped = trimmed.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  return MultipurposeTag.findOne({
    tagType: tagType._id,
    isActive: true,
    $or: [
      { code: normalizedCode },
      { label: { $regex: `^${escaped}$`, $options: "i" } },
    ],
  });
}

export async function resolveDefaultTagByType(
  typeCode: string,
  fallbackCode?: string
) {
  const tagType = await MultipurposeTagType.findOne({
    code: typeCode.toUpperCase(),
    isActive: true,
  });
  if (!tagType) return null;

  const defaultTag = await MultipurposeTag.findOne({
    tagType: tagType._id,
    isActive: true,
    isDefault: true,
  });
  if (defaultTag) return defaultTag;

  if (fallbackCode) {
    const fallback = await MultipurposeTag.findOne({
      tagType: tagType._id,
      isActive: true,
      code: fallbackCode.toLowerCase(),
    });
    if (fallback) return fallback;
  }

  return MultipurposeTag.findOne({
    tagType: tagType._id,
    isActive: true,
  }).sort({ sortOrder: 1, label: 1 });
}

export function resolveCategoryTag(input: string) {
  return resolveTagByType(TICKET_CATEGORY_TYPE_CODE, input);
}

export function resolvePriorityTag(input: string) {
  return resolveTagByType(TICKET_PRIORITY_TYPE_CODE, input);
}

export function resolveStatusTag(input: string) {
  return resolveTagByType(TICKET_STATUS_TYPE_CODE, input);
}

export async function getNextTicketNumber(): Promise<string> {
  const counter = await Counter.findOneAndUpdate(
    { _id: "ticketNumber" },
    { $inc: { seq: 1 } },
    { upsert: true, new: true, setDefaultsOnInsert: true }
  );
  const seq = counter?.seq ?? 1001;
  return `TKT-${seq}`;
}
