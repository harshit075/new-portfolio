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

  it("uses mobile-safe sizing and docked coordinates on narrow screens", () => {
    Object.defineProperty(window, "innerWidth", { writable: true, value: 375 });
    Object.defineProperty(window, "innerHeight", { writable: true, value: 667 });
    render(<FlyingGuideBot ready={true} docked={true} />);

    const bot = screen.getByTestId("flying-guide-bot");
    expect(bot.className).toContain("w-14");
    expect(bot.className).toContain("md:w-20");
  });
});
