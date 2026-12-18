import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { DevOpsPassport } from "../DevOpsPassport";
import React from "react";

// Mock framer-motion to render synchronously without animation delays in unit tests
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

describe("DevOpsPassport (DevSecOps Passport)", () => {
  it("renders the top-left corner DevSecOps Passport trigger and opens modal on click", () => {
    render(<DevOpsPassport />);
    const trigger = screen.getByTestId("passport-trigger");
    expect(trigger).toBeInTheDocument();
    expect(trigger).toHaveClass("fixed", "top-6", "left-6");
    expect(trigger.textContent).toContain("DEVSECOPS");
    expect(screen.queryByTestId("passport-modal")).not.toBeInTheDocument();

    fireEvent.click(trigger);
    expect(screen.getByTestId("passport-modal")).toBeInTheDocument();
    expect(screen.getByTestId("passport-page-0")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: /DEVSECOPS\s*PASSPORT/i })).toBeInTheDocument();
    // No prev/next buttons needed
    expect(screen.queryByTestId("passport-next")).not.toBeInTheDocument();
    expect(screen.queryByTestId("passport-prev")).not.toBeInTheDocument();
  });

  it("flips pages and closes back to cover by clicking directly on left/right pages", () => {
    render(<DevOpsPassport />);
    fireEvent.click(screen.getByTestId("passport-trigger"));

    // Click cover -> opens Spread 1
    fireEvent.click(screen.getByTestId("passport-page-0"));
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();

    // User portrait image is rendered
    const photo = screen.getByAltText("Harshit Borana Passport Photo") as HTMLImageElement;
    expect(photo).toBeInTheDocument();
    expect(photo.getAttribute("src")).toContain("profile.png");

    // Clicking a stamp updates readout without flipping page
    fireEvent.click(screen.getByText("AUG"));
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();
    expect(screen.getByText(/Promoted to DevOps Engineer/i)).toBeInTheDocument();

    // Click Right Page -> Spread 2
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-2")).toBeInTheDocument();

    // Clicking OPEN ME on THE WALL opens heatmap without flipping page
    fireEvent.click(screen.getByTestId("passport-open-wall"));
    expect(screen.getByTestId("passport-wall-heatmap")).toBeInTheDocument();
    expect(screen.getByTestId("passport-page-2")).toBeInTheDocument();

    // Click Right Page -> Spread 3
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-3")).toBeInTheDocument();
    expect(screen.getByText(/DEVSECOPS BUILD MARATHON/i)).toBeInTheDocument();

    // Click Right Page -> Spread 4 (Pencil & Empty Handwritten Page)
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-4")).toBeInTheDocument();
    expect(screen.getByTestId("passport-note-input")).toBeInTheDocument();

    // Click final Right Page -> closes passport back to Cover
    fireEvent.click(screen.getByTestId("passport-right-page"));
    expect(screen.getByTestId("passport-page-0")).toBeInTheDocument();

    // Open again and click Left Page on Spread 1 -> closes passport back to Cover
    fireEvent.click(screen.getByTestId("passport-page-0"));
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();
    fireEvent.click(screen.getByTestId("passport-left-page"));
    expect(screen.getByTestId("passport-page-0")).toBeInTheDocument();
  });

  it("remains immune to dark mode classes and supports keyboard navigation + backdrop close", () => {
    document.documentElement.classList.add("dark");
    render(<DevOpsPassport />);
    const trigger = screen.getByTestId("passport-trigger");
    expect(trigger.className).not.toContain("dark:");
    expect(trigger.className).toContain("bg-[#f1f1e6]");

    fireEvent.click(trigger);
    const modal = screen.getByTestId("passport-modal");
    expect(modal.innerHTML).not.toContain("dark:");

    fireEvent.keyDown(window, { key: "ArrowRight" });
    expect(screen.getByTestId("passport-page-1")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "ArrowLeft" });
    expect(screen.getByTestId("passport-page-0")).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.queryByTestId("passport-modal")).not.toBeInTheDocument();
    document.documentElement.classList.remove("dark");
  });
});
