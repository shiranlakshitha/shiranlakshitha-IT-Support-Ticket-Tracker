import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";

import { handleApiError, serializeAuthUser } from "@/lib/api/serializers";
import { setAuthCookie, signAuthToken } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { User } from "@/models/User";

const registerBodySchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(8).max(72),
});

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = registerBodySchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message:
            parsed.error.issues[0]?.message || "Invalid registration details.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const normalizedEmail = parsed.data.email.toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return NextResponse.json(
        { message: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(parsed.data.password, 12);

    // Public registration always creates an employee account.
    const user = await User.create({
      name: parsed.data.name,
      email: normalizedEmail,
      passwordHash,
      role: "employee",
    });

    const token = await signAuthToken({
      sub: user._id.toString(),
      role: user.role,
    });

    const response = NextResponse.json(
      {
        user: serializeAuthUser(user),
        message: "Account created successfully.",
      },
      { status: 201 }
    );
    setAuthCookie(response, token);

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
