import { NextRequest } from "next/server";

/**
 * Verifies same-origin for state-changing requests (CSRF defense).
 */
export function isSameOriginRequest(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  const host = req.headers.get("host");
  if (!origin) return true; // Non-browser/same-origin curl or server-side fetch
  if (!host) return false;
  try {
    const parsed = new URL(origin);
    return parsed.host === host;
  } catch {
    return false;
  }
}

