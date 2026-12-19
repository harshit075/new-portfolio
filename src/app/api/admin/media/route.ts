import { NextRequest, NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";
import { prisma } from "@/lib/db";
import { getAdminSession } from "@/lib/security/auth";
import { isSameOriginRequest } from "@/lib/security/csrf";
import { recordAdminActivity } from "@/lib/security/audit";
import { validateUploadFile } from "@/lib/validation/schemas";

export async function GET() {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const items = await prisma.media.findMany({ orderBy: { createdAt: "desc" } });
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

  const formData = await req.formData().catch(() => null);
  const file = formData?.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
  }

  const check = validateUploadFile({ type: file.type, size: file.size });
  if (!check.valid) {
    return NextResponse.json({ error: check.error }, { status: 400 });
  }

  const safeBase = path
    .basename(file.name)
    .replace(/[^a-zA-Z0-9._-]/g, "_")
    .slice(0, 80);
  const filename = `${Date.now()}-${safeBase}`;
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await fs.mkdir(uploadDir, { recursive: true });
  const bytes = Buffer.from(await file.arrayBuffer());
  await fs.writeFile(path.join(uploadDir, filename), bytes);

  const altText =
    typeof formData?.get("altText") === "string"
      ? String(formData.get("altText")).slice(0, 200)
      : safeBase;

  const media = await prisma.media.create({
    data: {
      filename,
      url: `/uploads/${filename}`,
      mimeType: file.type,
      sizeBytes: file.size,
      altText,
    },
  });

  await recordAdminActivity({
    actorId: session.sub,
    action: "UPLOAD_MEDIA",
    entityType: "Media",
    entityId: media.id,
    summary: `Uploaded media "${filename}" (${file.size} bytes)`,
  });

  return NextResponse.json({ item: media }, { status: 201 });
}

export async function DELETE(req: NextRequest) {
  const session = await getAdminSession();
  if (!session) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  if (!isSameOriginRequest(req)) return NextResponse.json({ error: "Invalid origin" }, { status: 403 });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ error: "Missing id" }, { status: 400 });

  const deleted = await prisma.media.delete({ where: { id } }).catch(() => null);
  if (!deleted) return NextResponse.json({ error: "Not found" }, { status: 404 });

  await recordAdminActivity({
    actorId: session.sub,
    action: "DELETE_MEDIA",
    entityType: "Media",
    entityId: id,
    summary: `Deleted media "${deleted.filename}"`,
  });
  return NextResponse.json({ ok: true });
}

