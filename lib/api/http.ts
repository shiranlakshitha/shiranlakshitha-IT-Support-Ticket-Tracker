import { ApiError } from "@/lib/api/auth";
import { API_BASE_URL } from "@/lib/data/sample-tickets";

export async function requestApiJson<T>(
  endpoint: string,
  init: RequestInit = {}
): Promise<T> {
  let response: Response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      credentials: "include",
      cache: "no-store",
      ...init,
      headers: {
        ...(init.body ? { "Content-Type": "application/json" } : {}),
        ...init.headers,
      },
    });
  } catch {
    throw new ApiError(
      "Unable to reach the server. Check that Next.js and MongoDB are running.",
      503
    );
  }

  const data = (await response.json().catch(() => null)) as
    | (T & { message?: string; error?: string })
    | null;

  if (!response.ok) {
    throw new ApiError(
      data?.message || data?.error || `Request failed (${response.status}).`,
      response.status
    );
  }

  if (data === null) {
    throw new ApiError("Unexpected empty response from server.", 502);
  }

  return data;
}
