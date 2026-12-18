import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, fireEvent, act } from "@testing-library/react";
import { DevOpsPassport } from "../DevOpsPassport";
import React from "react";

vi.mock("framer-motion", () => ({
  AnimatePresence: ({ children }: { children: React.ReactNode }) => <>{children}</>,
  motion: {
    div: ({ children, ...props }: React.HTMLAttributes<HTMLDivElement>) => (
      <div {...props}>{children}</div>
    ),
    button: ({
      children,
      ...props
    }: React.ButtonHTMLAttributes<HTMLButtonElement>) => (
      <button {...props}>{children}</button>
    ),
  },
}));

describe("DevOpsPassport Integration (All 5 DevSecOps Features)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    Object.assign(navigator, {
      clipboard: {
        writeText: vi.fn().mockResolvedValue(undefined),
      },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("exercises Security Clearance, YAML Manifest Copy, Pipeline Blueprint, SLO Receipts, and Chaos Drill end-to-end", async () => {
    render(<DevOpsPassport />);

    // Open passport from top-left trigger
    fireEvent.click(screen.getByTestId("passport-trigger"));
    fireEvent.click(screen.getByTestId("passport-page-0"));

    // Spread 1: Security Clearance Strip
    const clearanceStrip = screen.getByTestId("security-clearance-strip");
    expect(clearanceStrip).toBeInTheDocument();
    expect(clearanceStrip.textContent).toMatch(/TRIVY:\s*0 CRIT/i);
    expect(clearanceStrip.textContent).toMatch(/TFSEC:\s*PASS/i);

    // Spread 1: Toggle MRZ -> YAML Manifest & Copy without flipping page
    const yamlToggle = screen.getByTestId("passport-yaml-toggle");
    fireEvent.click(yamlToggle);
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();
    expect(screen.getByTestId("passport-yaml-manifest")).toBeInTheDocument();
    expect(screen.getByText(/kind: DevSecOpsPassport/i)).toBeInTheDocument();

    const copyBtn = screen.getByTestId("passport-yaml-copy");
    await act(async () => {
      fireEvent.click(copyBtn);
    });
    expect(navigator.clipboard.writeText).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();

    // Turn to Spread 2 via Right Page click
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-2")).toBeInTheDocument();

    // Spread 2: Clickable 4-node Pipeline Blueprint
    const blueprint = screen.getByTestId("pipeline-blueprint");
    expect(blueprint).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("pipeline-node-trivy"));
    expect(screen.getByTestId("passport-page-2")).toBeInTheDocument();
    expect(screen.getByTestId("pipeline-node-detail").textContent).toContain("Trivy");

    // Spread 2: FinOps & SLO Clearance Receipts
    expect(screen.getByTestId("slo-receipts")).toBeInTheDocument();
    expect(screen.getByText(/99\.9% UPTIME/i)).toBeInTheDocument();

    // Turn to Spread 3 via Right Page click
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-3")).toBeInTheDocument();

    // Spread 3: Chaos Engineering Drill (KILL POD -> POD-01 LOST -> AUTO-HEALED)
    const chaosBtn = screen.getByTestId("chaos-drill-btn");
    fireEvent.click(chaosBtn);
    expect(screen.getByTestId("passport-page-3")).toBeInTheDocument();
    expect(screen.getByTestId("chaos-drill-status").textContent).toMatch(/POD-01/i);

    act(() => {
      vi.advanceTimersByTime(1300);
    });
    expect(screen.getByTestId("chaos-drill-status").textContent).toMatch(/AUTO-HEALED/i);

    // Turn to Spread 4 (Sketchpad with Color Options + Empty Excalifont Page)
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-4")).toBeInTheDocument();
    expect(screen.getByTestId("passport-sketchpad")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("sketch-color-crimson"));
    expect(screen.getByTestId("sketch-color-crimson")).toHaveAttribute("aria-pressed", "true");

    const noteInput = screen.getByTestId("passport-note-input") as HTMLTextAreaElement;
    fireEvent.focus(noteInput);
    fireEvent.change(noteInput, { target: { value: "Great devops portfolio with a fast car!" } });
    expect(noteInput.value).toBe("Great devops portfolio with a fast car!");
    expect(screen.getByTestId("pencil-writing-indicator").textContent).toBe("WRITING...");
    expect(screen.getByTestId("passport-caret-pencil")).toBeInTheDocument();
    expect(screen.getByTestId("sketch-auto-badge").textContent).toContain("CAR");

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByTestId("pencil-writing-indicator").textContent).toBe("ENDORSEMENTS & NOTES");

    fireEvent.click(screen.getByTestId("passport-note-save"));
    expect(screen.getByTestId("passport-page-4")).toBeInTheDocument();

    // Click final Right Page -> closes back to cover
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-0")).toBeInTheDocument();
  });
});
