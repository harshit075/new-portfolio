import { NextRequest, NextResponse } from "next/server";
import {
  createAdminToken,
  getAdminCookieOptions,
  isAdminAuthenticated,
  verifyPin,
} from "@/lib/adminAuth";

export async function GET(req: NextRequest) {
  const authenticated = await isAdminAuthenticated(req);
  return NextResponse.json({ authenticated });
}

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => null)) as { pin?: unknown } | null;
  const pin = typeof body?.pin === "string" ? body.pin : "";
  if (!verifyPin(pin)) {
    return NextResponse.json({ error: "Invalid PIN" }, { status: 401 });
  }
  const token = createAdminToken();
  const res = NextResponse.json({ authenticated: true });
  const opts = getAdminCookieOptions();
  res.cookies.set(opts.name, token, opts);
  return res;
}

export async function DELETE() {
  const res = NextResponse.json({ authenticated: false });
  res.cookies.set(getAdminCookieOptions().name, "", { path: "/", maxAge: 0 });
  return res;
}
