import { describe, it, expect, vi } from "vitest";
import { SKETCH_ITEMS, detectLatestSketchKeyword } from "../sketchLibrary";

describe("sketchLibrary", () => {
  it("defines exactly 10 sketch items including devops, car, and bike", () => {
    expect(SKETCH_ITEMS).toHaveLength(10);
    const ids = SKETCH_ITEMS.map((i) => i.id);
    expect(ids).toEqual([
      "devops",
      "car",
      "bike",
      "cloud",
      "rocket",
      "server",
      "lock",
      "laptop",
      "trophy",
      "coffee",
    ]);
  });

  it("detects the most recently typed matching keyword", () => {
    expect(detectLatestSketchKeyword("I love devops")).toMatchObject({ id: "devops" });
    expect(detectLatestSketchKeyword("devops and a fast car")).toMatchObject({ id: "car" });
    expect(detectLatestSketchKeyword("car then bike")).toMatchObject({ id: "bike" });
    expect(detectLatestSketchKeyword("launching a rocket to cloud")).toMatchObject({
      id: "cloud",
    });
    expect(detectLatestSketchKeyword("nothing matching here")).toBeNull();
  });

  it("executes draw() cleanly for all 10 items on a 2D context", () => {
    const mockCtx = {
      beginPath: vi.fn(),
      moveTo: vi.fn(),
      lineTo: vi.fn(),
      quadraticCurveTo: vi.fn(),
      arc: vi.fn(),
      closePath: vi.fn(),
      stroke: vi.fn(),
      fill: vi.fn(),
      strokeRect: vi.fn(),
      fillText: vi.fn(),
      strokeStyle: "",
      fillStyle: "",
      lineWidth: 1,
      lineCap: "butt",
      lineJoin: "miter",
      font: "",
      textAlign: "start",
    } as unknown as CanvasRenderingContext2D;

    for (const item of SKETCH_ITEMS) {
      expect(() => item.draw(mockCtx, 280, 210, "#09692a")).not.toThrow();
    }
  });
});

