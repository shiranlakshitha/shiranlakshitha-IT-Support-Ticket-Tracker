import { NextResponse } from "next/server";

import { clearAuthCookie } from "@/lib/auth/session";

export async function POST() {
  const response = NextResponse.json({ message: "Signed out." });
  clearAuthCookie(response);
  return response;
}
