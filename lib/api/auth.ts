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
      "Unable to reach the authentication server. Start the Express backend or check NEXT_PUBLIC_API_URL.",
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

export function getSampleCurrentUser(): AuthUser {
  return {
    id: "emp-1",
    name: "Brent Rodriguez",
    email: "brent.rodriguez@company.com",
    role: "employee",
    createdAt: "2026-09-14T09:00:00Z",
    updatedAt: "2026-12-03T08:15:00Z",
  };
}

export async function getCurrentUser(): Promise<{
  user: AuthUser;
  isDemoData: boolean;
}> {
  try {
    const response = await fetch(`${API_BASE_URL}/auth/me`, {
      credentials: "include",
    });

    if (response.ok) {
      const payload = (await response.json()) as
        | AuthUser
        | { user: AuthUser };
      const user = "user" in payload ? payload.user : payload;
      if (user?.id) {
        return { user, isDemoData: false };
      }
    }
  } catch {
    // Backend not running yet; fall back to local preview user.
  }

  return {
    user: getSampleCurrentUser(),
    isDemoData: true,
  };
}

export async function logoutUser(): Promise<void> {
  try {
    await fetch(`${API_BASE_URL}/auth/logout`, {
      method: "POST",
      credentials: "include",
    });
  } catch {
    // Ignore network error when Express backend is offline.
  }
}
