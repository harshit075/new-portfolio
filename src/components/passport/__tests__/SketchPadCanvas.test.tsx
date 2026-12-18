import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SketchPadCanvas, SKETCH_COLORS } from "../SketchPadCanvas";

describe("SketchPadCanvas", () => {
  it("renders the sketchpad, color options, and supports selecting colors & clearing", () => {
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<SketchPadCanvas />);

    expect(screen.getByTestId("passport-sketchpad")).toBeInTheDocument();
    expect(screen.getByTestId("passport-sketch-canvas")).toBeInTheDocument();

    for (const c of SKETCH_COLORS) {
      expect(screen.getByTestId(`sketch-color-${c.id}`)).toBeInTheDocument();
    }

    const crimsonBtn = screen.getByTestId("sketch-color-crimson");
    fireEvent.click(crimsonBtn);
    expect(crimsonBtn).toHaveAttribute("aria-pressed", "true");

    fireEvent.click(screen.getByTestId("sketch-clear-btn"));
    getContextSpy.mockRestore();
  });
});

