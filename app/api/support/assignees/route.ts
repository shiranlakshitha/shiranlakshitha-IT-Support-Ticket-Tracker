import { NextResponse } from "next/server";

import { handleApiError, serializeUserSummary } from "@/lib/api/serializers";
import { requireSupport } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/models/User";

export async function GET() {
  try {
    const auth = await requireSupport();
    if (auth.errorResponse) return auth.errorResponse;

    await connectDB();

    const assignees = await User.find({ role: "support" }).sort({ name: 1 });

    return NextResponse.json({
      assignees: assignees.map((u) => serializeUserSummary(u as never)),
    });
  } catch (error) {
    return handleApiError(error);
  }
}
