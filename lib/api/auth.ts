import type { LoginInput, RegisterInput } from "@/lib/validations/auth";

export type UserRole = "employee" | "support";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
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

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL?.replace(/\/$/, "") ??
  "http://localhost:5000/api";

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
