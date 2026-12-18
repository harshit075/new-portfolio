import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FilmStripCanvas } from "../FilmStripCanvas";

describe("FilmStripCanvas", () => {
  it("renders the 35mm film strip canvas inside passport and handles pointer drag", () => {
    const getContextSpy = vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
    render(<FilmStripCanvas />);

    const container = screen.getByTestId("passport-film-strip");
    expect(container).toBeInTheDocument();
    expect(screen.getByText(/NM 5219 · 35MM FILM REEL/i)).toBeInTheDocument();

    const canvas = screen.getByLabelText(/35mm Film Strip/i);
    fireEvent.pointerDown(canvas, { clientX: 100, pointerId: 1 });
    fireEvent.pointerMove(window, { clientX: 140 });
    fireEvent.pointerUp(window, { pointerId: 1 });

    getContextSpy.mockRestore();
  });
});
