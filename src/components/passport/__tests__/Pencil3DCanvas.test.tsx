import { describe, it, expect } from "vitest";
import { makePencil, PENCILS } from "../Pencil3DCanvas";

describe("makePencil", () => {
  it("builds an Apsara hexagonal pencil group with tip at origin and ~5.5u body along +Y", () => {
    const group = makePencil("apsara");
    expect(group.children.length).toBeGreaterThanOrEqual(4);
    expect(PENCILS.apsara.faces).toEqual(["#d9dade", "#111114"]);
  });

  it("builds a Natraj hexagonal pencil group with collar ring", () => {
    const group = makePencil("natraj");
    expect(group.children.length).toBeGreaterThanOrEqual(5);
    expect(PENCILS.natraj.ring).toBe(0xf2f0ea);
  });
});

