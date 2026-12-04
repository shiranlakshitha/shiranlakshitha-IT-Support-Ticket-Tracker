import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { SignJWT, jwtVerify } from "jose";

import { connectDB } from "@/lib/db/mongoose";
import { User, type UserDoc } from "@/models/User";

export const AUTH_COOKIE_NAME = "it_support_token";
const TOKEN_TTL_SECONDS = 60 * 60 * 24 * 7;

interface TokenPayload {
  sub: string;
  role: "employee" | "support";
}

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 16) {
    throw new Error(
      "JWT_SECRET must be configured in .env (at least 16 characters)."
    );
  }
  return new TextEncoder().encode(secret);
}

export async function signAuthToken(payload: TokenPayload): Promise<string> {
  return new SignJWT({ role: payload.role })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(payload.sub)
    .setIssuedAt()
    .setExpirationTime(`${TOKEN_TTL_SECONDS}s`)
    .sign(getJwtSecret());
}

export async function verifyAuthToken(
  token: string
): Promise<TokenPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.sub) return null;
    const role = payload.role === "support" ? "support" : "employee";
    return { sub: payload.sub, role };
  } catch {
    return null;
  }
}

export function setAuthCookie(response: NextResponse, token: string): void {
  response.cookies.set(AUTH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: TOKEN_TTL_SECONDS,
  });
}

export function clearAuthCookie(response: NextResponse): void {
  response.cookies.set(AUTH_COOKIE_NAME, "", {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 0,
  });
}

export async function getAuthenticatedUser(): Promise<UserDoc | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(AUTH_COOKIE_NAME)?.value;
  if (!token) return null;

  const verified = await verifyAuthToken(token);
  if (!verified) return null;

  await connectDB();
  return User.findById(verified.sub);
}

export async function requireAuth(): Promise<
  | { user: UserDoc; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { message: "Authentication required." },
        { status: 401 }
      ),
    };
  }
  return { user };
}

export async function requireSupport(): Promise<
  | { user: UserDoc; errorResponse?: never }
  | { user?: never; errorResponse: NextResponse }
> {
  const auth = await requireAuth();
  if (auth.errorResponse) return auth;

  if (auth.user.role !== "support") {
    return {
      errorResponse: NextResponse.json(
        { message: "Support staff access required." },
        { status: 403 }
      ),
    };
  }

  return { user: auth.user };
}
