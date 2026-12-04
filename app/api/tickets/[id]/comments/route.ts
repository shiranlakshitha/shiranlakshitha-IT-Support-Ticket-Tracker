import { NextResponse } from "next/server";

import { handleApiError, serializeComment } from "@/lib/api/serializers";
import { requireAuthorizedTicket } from "@/lib/api/ticket-server";
import { requireAuth } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { commentFormSchema } from "@/lib/validations/ticket";
import { Comment } from "@/models/Comment";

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

    const comments = await Comment.find({ ticket: access.ticket._id })
      .populate("author", "name role")
      .sort({ createdAt: 1 });

    return NextResponse.json({
      comments: comments.map((c) => serializeComment(c as never)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    const body = await request.json().catch(() => null);
    const parsed = commentFormSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message || "Invalid comment message.",
        },
        { status: 400 }
      );
    }

    await connectDB();
    const { id } = await params;
    const access = await requireAuthorizedTicket(id, auth.user);
    if (access.errorResponse) return access.errorResponse;

    const created = await Comment.create({
      ticket: access.ticket._id,
      author: auth.user._id,
      message: parsed.data.message,
    });

    const populated = await Comment.findById(created._id).populate(
      "author",
      "name role"
    );

    return NextResponse.json(
      { comment: serializeComment((populated ?? created) as never) },
      { status: 201 }
    );
  } catch (error) {
    return handleApiError(error);
  }
}
