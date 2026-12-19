import { describe, it, expect, vi } from "vitest";
import { NextRequest } from "next/server";
import { GET as searchGET } from "@/app/api/search/route";
import { GET as adminArticlesGET } from "@/app/api/admin/articles/route";

vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: () => undefined,
  }),
}));

describe("API Integration (Search & Admin Authorization)", () => {
  it("filters published articles via /api/search and rejects invalid page params", async () => {
    const validReq = new NextRequest("http://localhost:3000/api/search?q=kubernetes&category=security");
    const res = await searchGET(validReq);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.items.length).toBeGreaterThanOrEqual(1);
    expect(data.items[0].category.slug).toBe("security");

    const invalidReq = new NextRequest("http://localhost:3000/api/search?page=-5");
    const badRes = await searchGET(invalidReq);
    expect(badRes.status).toBe(400);
  });

  it("blocks unauthenticated requests to /api/admin/articles with 401", async () => {
    const res = await adminArticlesGET();
    expect(res.status).toBe(401);
  });
});

