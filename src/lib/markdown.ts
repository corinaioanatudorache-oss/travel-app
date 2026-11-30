import { marked } from "marked";
import sanitizeHtml from "sanitize-html";

export async function renderSafeMarkdown(markdown: string): Promise<string> {
  const rendered = await marked.parse(markdown);
  return sanitizeHtml(rendered, {
    allowedTags: [
      "a", "blockquote", "br", "code", "del", "em", "h2", "h3", "hr", "img",
      "li", "ol", "p", "pre", "strong", "ul",
    ],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["alt", "src", "title", "width", "height"],
    },
    allowedSchemes: ["https", "mailto"],
    allowProtocolRelative: false,
  });
}
