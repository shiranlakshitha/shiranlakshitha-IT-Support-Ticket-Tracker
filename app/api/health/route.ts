import { NextResponse } from "next/server";

import { connectDB } from "@/lib/db/mongoose";
import { ensureTicketCategoriesSeeded } from "@/lib/db/seed-tags";

export async function GET() {
  try {
    await connectDB();
    await ensureTicketCategoriesSeeded();
    return NextResponse.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      { status: "error", database: "disconnected" },
      { status: 503 }
    );
  }
}
