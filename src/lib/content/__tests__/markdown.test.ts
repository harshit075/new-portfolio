import { describe, it, expect } from "vitest";
import { extractTableOfContents, renderSafeMarkdown } from "../markdown";

describe("markdown pipeline", () => {
  it("renders headings, code blocks, and strips unsafe script tags (XSS defense)", async () => {
    const md = `## Secure Setup\n\n<script>alert("xss")</script>\n\n\`\`\`bash\necho "ok"\n\`\`\``;
    const html = await renderSafeMarkdown(md);
    expect(html).toContain("<h2 id=\"secure-setup\">Secure Setup</h2>");
    expect(html).not.toContain("<script>");
    expect(html).toContain("<pre>");
  });

  it("extracts h2 and h3 headings while ignoring headings inside code blocks", () => {
    const md = [
      "## First Section",
      "### Sub Section",
      "```bash",
      "## Comment Inside Code",
      "```",
      "## Second Section",
    ].join("\n");

    const toc = extractTableOfContents(md);
    expect(toc).toEqual([
      { id: "first-section", text: "First Section", level: 2 },
      { id: "sub-section", text: "Sub Section", level: 3 },
      { id: "second-section", text: "Second Section", level: 2 },
    ]);
  });
});

