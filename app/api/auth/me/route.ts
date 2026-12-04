import { NextResponse } from "next/server";

import { handleApiError, serializeAuthUser } from "@/lib/api/serializers";
import { requireAuth } from "@/lib/auth/session";

export async function GET() {
  try {
    const auth = await requireAuth();
    if (auth.errorResponse) return auth.errorResponse;

    return NextResponse.json({ user: serializeAuthUser(auth.user) });
  } catch (error) {
    return handleApiError(error);
  }
}
