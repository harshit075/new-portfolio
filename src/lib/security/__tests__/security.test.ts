// @vitest-environment node
import { describe, it, expect, beforeEach } from "vitest";
import {
  articleInputSchema,
  validateUploadFile,
} from "@/lib/validation/schemas";
import { checkRateLimit, resetRateLimitsForTests } from "../rate-limit";
import {
  hashPassword,
  verifyPassword,
  signAdminToken,
  verifyAdminToken,
} from "../auth";

describe("security utilities", () => {
  beforeEach(() => {
    resetRateLimitsForTests();
  });

  it("validates article metadata and rejects invalid slugs", () => {
    const bad = articleInputSchema.safeParse({
      title: "Test Article",
      slug: "INVALID SLUG!",
      excerpt: "Long enough excerpt for validation.",
      content: "Body content",
      categoryId: "cat-1",
    });
    expect(bad.success).toBe(false);

    const good = articleInputSchema.safeParse({
      title: "Test Article",
      slug: "test-article",
      excerpt: "Long enough excerpt for validation.",
      content: "Body content",
      categoryId: "cat-1",
    });
    expect(good.success).toBe(true);
  });

  it("validates upload MIME types and 5MB size limit", () => {
    expect(validateUploadFile({ type: "image/png", size: 1024 }).valid).toBe(true);
    expect(validateUploadFile({ type: "application/x-msdownload", size: 1024 }).valid).toBe(false);
    expect(validateUploadFile({ type: "image/jpeg", size: 6 * 1024 * 1024 }).valid).toBe(false);
  });

  it("enforces login rate limiting", () => {
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit("ip:1.2.3.4", 5, 60_000).allowed).toBe(true);
    }
    expect(checkRateLimit("ip:1.2.3.4", 5, 60_000).allowed).toBe(false);
  });

  it("hashes passwords and signs/verifies admin JWT tokens", async () => {
    const hash = await hashPassword("super-secret-pass");
    expect(await verifyPassword("super-secret-pass", hash)).toBe(true);
    expect(await verifyPassword("wrong-pass", hash)).toBe(false);

    const token = await signAdminToken({
      sub: "u1",
      email: "admin@example.com",
      name: "Admin",
      role: "ADMIN",
    });
    const verified = await verifyAdminToken(token);
    expect(verified).toMatchObject({ sub: "u1", role: "ADMIN" });
    expect(await verifyAdminToken("tampered.token.value")).toBeNull();
  });
});
