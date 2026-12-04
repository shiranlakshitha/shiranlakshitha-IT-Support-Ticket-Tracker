import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";

import { handleApiError, serializeAuthUser } from "@/lib/api/serializers";
import { setAuthCookie, signAuthToken } from "@/lib/auth/session";
import { connectDB } from "@/lib/db/mongoose";
import { loginSchema } from "@/lib/validations/auth";
import { User } from "@/models/User";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        {
          message: parsed.error.issues[0]?.message || "Invalid login input.",
        },
        { status: 400 }
      );
    }

    await connectDB();

    const user = await User.findOne({
      email: parsed.data.email.toLowerCase(),
    }).select("+passwordHash");

    if (!user) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const passwordMatches = await bcrypt.compare(
      parsed.data.password,
      user.passwordHash
    );
    if (!passwordMatches) {
      return NextResponse.json(
        { message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const token = await signAuthToken({
      sub: user._id.toString(),
      role: user.role,
    });

    const response = NextResponse.json({
      user: serializeAuthUser(user),
      message: "Signed in successfully.",
    });
    setAuthCookie(response, token);

    return response;
  } catch (error) {
    return handleApiError(error);
  }
}
