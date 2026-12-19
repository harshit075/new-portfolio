import { describe, it, expect } from "vitest";
import { createAdminToken, verifyAdminToken, verifyPin } from "../adminAuth";

describe("adminAuth security helpers", () => {
  it("verifies valid PIN in non-production and rejects wrong PIN", () => {
    expect(verifyPin("987654321")).toBe(true);
    expect(verifyPin("000000")).toBe(false);
  });

  it("signs and verifies HMAC-SHA256 admin session tokens and rejects tampering", () => {
    const token = createAdminToken();
    expect(verifyAdminToken(token)).toBe(true);
    expect(verifyAdminToken(`${token}tampered`)).toBe(false);
    expect(verifyAdminToken(undefined)).toBe(false);
  });
});
