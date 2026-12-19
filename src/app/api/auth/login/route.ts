import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { loginSchema } from "@/lib/validation/schemas";
import { checkRateLimit } from "@/lib/security/rate-limit";
import { isSameOriginRequest } from "@/lib/security/csrf";
import {
  getSessionCookieOptions,
  signAdminToken,
  verifyPassword,
} from "@/lib/security/auth";
import { recordAdminActivity } from "@/lib/security/audit";

export async function POST(req: NextRequest) {
  if (!isSameOriginRequest(req)) {
    return NextResponse.json({ error: "Invalid origin" }, { status: 403 });
  }

  const clientIp =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const rate = checkRateLimit(`login:${clientIp}`, 8, 15 * 60 * 1000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many login attempts. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      }
    );
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload" }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Invalid credentials format", details: parsed.error.flatten() },
      { status: 400 }
    );
  }

  const { email, password } = parsed.data;

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (user) {
      const valid = await verifyPassword(password, user.passwordHash);
      if (!valid) {
        return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
      }

      const token = await signAdminToken({
        sub: user.id,
        email: user.email,
        name: user.name,
        role: "ADMIN",
      });

      await recordAdminActivity({
        actorId: user.id,
        action: "LOGIN",
        entityType: "User",
        entityId: user.id,
        summary: `Admin signed in (${user.email})`,
      });

      const res = NextResponse.json({
        user: { id: user.id, email: user.email, name: user.name, role: user.role },
      });
      res.cookies.set({ ...getSessionCookieOptions(), value: token });
      return res;
    }
  } catch {
    // Allow explicit local-dev credential fallback only in non-production when DB is offline
    const devEmail =
      process.env.ADMIN_EMAIL || "harshit@itworkswith.harshitborana.cloud";
    const devPassword = process.env.ADMIN_DEV_PASSWORD;
    if (
      process.env.NODE_ENV !== "production" &&
      devPassword &&
      email === devEmail &&
      password === devPassword
    ) {
      const token = await signAdminToken({
        sub: "dev-admin",
        email: devEmail,
        name: "Harshit Borana",
        role: "ADMIN",
      });
      const res = NextResponse.json({
        user: { id: "dev-admin", email: devEmail, name: "Harshit Borana", role: "ADMIN" },
      });
      res.cookies.set({ ...getSessionCookieOptions(), value: token });
      return res;
    }
  }

  return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
}

