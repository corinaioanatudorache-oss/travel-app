import { describe, expect, it } from "vitest";
import { renderSafeMarkdown } from "./markdown";

describe("renderSafeMarkdown", () => {
  it("renders useful Markdown elements", async () => {
    const html = await renderSafeMarkdown("## A guide\n\nA **useful** [link](https://example.com).");

    expect(html).toContain("<h2>A guide</h2>");
    expect(html).toContain("<strong>useful</strong>");
    expect(html).toContain('href="https://example.com"');
  });

  it("removes executable HTML and unsafe URL schemes", async () => {
    const html = await renderSafeMarkdown(
      '<script>alert("x")</script><img src="javascript:alert(1)" onerror="alert(1)"><a href="//evil.example">bad</a>',
    );

    expect(html).not.toContain("<script");
    expect(html).not.toContain("javascript:");
    expect(html).not.toContain("onerror");
    expect(html).not.toContain("//evil.example");
  });

  it("allows safe HTTPS images and email links", async () => {
    const html = await renderSafeMarkdown(
      '[email](mailto:hello@example.com)\n\n![view](https://images.example.com/view.jpg "A view")',
    );

    expect(html).toContain('href="mailto:hello@example.com"');
    expect(html).toContain('src="https://images.example.com/view.jpg"');
    expect(html).toContain('alt="view"');
  });
});
