import { describe, it, expect, beforeEach, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { FlyingGuideBot } from "../FlyingGuideBot";

describe("FlyingGuideBot", () => {
  beforeEach(() => {
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: false,
        media: query,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
      })),
    });
  });

  it("flips when clicking the bot or anywhere on the page, and ignores scroll", () => {
    render(<FlyingGuideBot ready={true} docked={false} />);

    const bot = screen.getByTestId("flying-guide-bot");
    expect(bot).toHaveAttribute("data-flip-count", "0");

    fireEvent.click(bot);
    expect(bot).toHaveAttribute("data-flip-count", "1");

    fireEvent.click(document.body);
    expect(bot).toHaveAttribute("data-flip-count", "2");

    fireEvent.scroll(window);
    expect(bot).toHaveAttribute("data-flip-count", "2");
  });
});
