"use client";
/** Tiny fetch wrapper for the /api/v1 endpoints (same API the mobile app will use). */
export class ClientError extends Error {
  constructor(public status: number, message: string, public details?: unknown) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init?: RequestInit & { json?: unknown }): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    ...init,
    headers: { ...(init?.json !== undefined ? { "Content-Type": "application/json" } : {}), ...init?.headers },
    body: init?.json !== undefined ? JSON.stringify(init.json) : init?.body,
    credentials: "same-origin",
  });
  let payload: { ok: boolean; data?: T; error?: { message: string; details?: unknown } } | null = null;
  try {
    payload = await res.json();
  } catch {
    /* non-JSON */
  }
  if (!res.ok || !payload?.ok) throw new ClientError(res.status, payload?.error?.message ?? "Something went wrong. Please try again.", payload?.error?.details);
  return payload.data as T;
}
