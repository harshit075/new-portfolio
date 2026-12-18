import { describe, it, expect } from "vitest";
import {
  PASSPORT_HOLDER,
  MONTHLY_STAMPS,
  BUILT_SYSTEMS,
  MARATHON_STATS,
  PASSPORT_TOTAL_PAGES,
  SECURITY_CLEARANCE_GATES,
  PIPELINE_NODES,
  SLO_RECEIPTS,
  buildPassportYamlManifest,
  clampPassportPage,
  getNextPassportPage,
  getPrevPassportPage,
  generateDeterministicHeatmap,
} from "../passportData";

describe("passportData", () => {
  it("contains valid holder identity, photo path, and 2-line DevSecOps MRZ", () => {
    expect(PASSPORT_HOLDER.title).toBe("DEVSECOPS PASSPORT");
    expect(PASSPORT_HOLDER.name).toBe("HARSHIT BORANA");
    expect(PASSPORT_HOLDER.initials).toBe("HB");
    expect(PASSPORT_HOLDER.avatarImage).toBe("/profile.png");
    expect(PASSPORT_HOLDER.mrzLine1).toMatch(/^P<DEVSECOPS<<HARSHIT<BORANA/);
    expect(PASSPORT_HOLDER.mrzLine2).toMatch(/^HB2026<</);
    expect(PASSPORT_HOLDER.mrzLine1.length).toBeGreaterThanOrEqual(40);
    expect(PASSPORT_HOLDER.mrzLine2.length).toBeGreaterThanOrEqual(40);
  });

  it("defines 12 monthly stamps from JAN to DEC", () => {
    expect(MONTHLY_STAMPS).toHaveLength(12);
    expect(MONTHLY_STAMPS[0].month).toBe("JAN");
    expect(MONTHLY_STAMPS[11].month).toBe("DEC");
    for (const stamp of MONTHLY_STAMPS) {
      expect(stamp.label.length).toBeGreaterThan(0);
      expect(stamp.detail.length).toBeGreaterThan(0);
    }
  });

  it("defines built systems, marathon stats, security gates, pipeline nodes, and SLO receipts", () => {
    expect(BUILT_SYSTEMS.length).toBeGreaterThanOrEqual(3);
    expect(MARATHON_STATS.deploymentsCount).toBeGreaterThan(0);
    expect(MARATHON_STATS.agentStepsTotal).toBeGreaterThan(0);

    expect(SECURITY_CLEARANCE_GATES).toHaveLength(3);
    expect(SECURITY_CLEARANCE_GATES.map((g) => g.label)).toContain("TRIVY");

    expect(PIPELINE_NODES).toHaveLength(4);
    expect(PIPELINE_NODES.map((n) => n.id)).toEqual([
      "commit",
      "trivy",
      "terraform",
      "argocd",
    ]);

    expect(SLO_RECEIPTS.length).toBeGreaterThanOrEqual(3);
  });

  it("builds a valid Kubernetes-style YAML passport manifest", () => {
    const yaml = buildPassportYamlManifest();
    expect(yaml).toContain("apiVersion: devsecops.io/v1");
    expect(yaml).toContain("kind: DevSecOpsPassport");
    expect(yaml).toContain("name: harshit-borana");
    expect(yaml).toContain("year: \"2026\"");
    expect(yaml).toContain("uptimeSla: \"99.9%\"");
  });

  it("clamps and steps passport pages within valid bounds", () => {
    expect(clampPassportPage(-5)).toBe(0);
    expect(clampPassportPage(0)).toBe(0);
    expect(clampPassportPage(2)).toBe(2);
    expect(clampPassportPage(99)).toBe(PASSPORT_TOTAL_PAGES - 1);

    expect(getNextPassportPage(0)).toBe(1);
    expect(getNextPassportPage(4)).toBe(4);
    expect(getPrevPassportPage(0)).toBe(0);
    expect(getPrevPassportPage(2)).toBe(1);
  });

  it("generates a deterministic 12x26 heatmap with intensity 0..4", () => {
    const first = generateDeterministicHeatmap();
    const second = generateDeterministicHeatmap();
    expect(first).toEqual(second);
    expect(first).toHaveLength(12);
    for (const row of first) {
      expect(row.days).toHaveLength(26);
      for (const cell of row.days) {
        expect(cell).toBeGreaterThanOrEqual(0);
        expect(cell).toBeLessThanOrEqual(4);
      }
    }
  });
});
