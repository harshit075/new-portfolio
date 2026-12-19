import { describe, it, expect } from "vitest";
import { slugify, calculateReadingTime, formatDate } from "../utils";

describe("utils", () => {
  it("generates clean lowercase kebab-case slugs", () => {
    expect(slugify("Hardening Kubernetes Admission!")).toBe(
      "hardening-kubernetes-admission"
    );
    expect(slugify("  AWS & GCP: Zero-Trust 2026  ")).toBe(
      "aws-gcp-zero-trust-2026"
    );
  });

  it("calculates reading time with minimum 1 minute", () => {
    expect(calculateReadingTime("short note")).toBe(1);
    const words450 = Array.from({ length: 450 }, () => "word").join(" ");
    expect(calculateReadingTime(words450)).toBe(3);
  });

  it("formats dates safely", () => {
    expect(formatDate(null)).toBe("Unpublished");
    expect(formatDate("not-a-date")).toBe("Invalid date");
    expect(formatDate("2026-12-01T09:00:00.000Z")).toContain("2026");
  });
});

