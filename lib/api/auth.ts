import { API_BASE_URL } from "@/lib/data/sample-tickets";
import type { LoginInput, RegisterInput } from "@/lib/validations/auth";

export type UserRole = "employee" | "support";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt?: string;
  updatedAt?: string;
}

export interface AuthResponse {
  user: AuthUser;
  message?: string;
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status = 500) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function postAuth<TPayload>(
  endpoint: string,
  payload: TPayload
): Promise<AuthResponse> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify(payload),
    });
  } catch {
    throw new ApiError(
      "Unable to reach the authentication server. Check that Next.js and MongoDB are running.",
      503
    );
  }

  const data = (await response.json().catch(() => null)) as
    | (Partial<AuthResponse> & { message?: string; error?: string })
    | null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || data?.error || "Authentication request failed.",
      response.status
    );
  }

  if (!data?.user) {
    throw new ApiError("Unexpected response from authentication server.", 502);
  }

  return {
    user: data.user,
    message: data.message,
  };
}

export function loginUser(input: LoginInput): Promise<AuthResponse> {
  return postAuth("/auth/login", input);
}

export function registerUser(
  input: Omit<RegisterInput, "confirmPassword">
): Promise<AuthResponse> {
  return postAuth("/auth/register", input);
}

export async function fetchSessionUser(): Promise<AuthUser | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: "include",
      cache: "no-store",
    });

    if (!response.ok) {
      return null;
    }

    const payload = (await response.json().catch(() => null)) as
      | AuthUser
      | { user?: AuthUser }
      | null;

    if (!payload) return null;
    const user: AuthUser | null =
      "user" in payload
        ? (payload.user ?? null)
        : "id" in payload
          ? payload
          : null;
    return user?.id ? user : null;
  } catch {
    return null;
  }
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Ignore network error during sign-out cleanup.
  }
}
