import React from "react";

/** Match http(s) URLs in plain text (stops at whitespace or common delimiters). */
const URL_SPLIT_RE = /(https?:\/\/[^\s<>"']+)/gi;

/** Plain text for previews when API stores HTML. */
export function stripHtmlToPlain(raw: string | undefined | null): string {
  if (raw == null || typeof raw !== "string") return "";
  return raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
}

export function renderPlainTextWithLinks(text: string): React.ReactNode {
  if (!text) return null;
  const parts = text.split(URL_SPLIT_RE);
  return parts.map((part, i) => {
    if (/^https?:\/\//i.test(part)) {
      return (
        <a
          key={i}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="text-primary underline break-all"
        >
          {part}
        </a>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

/**
 * Turns bare http(s) URLs in HTML into <a> tags. Skips text inside existing links.
 * Browser-only; call from useLayoutEffect in a client component.
 */
export function linkifyHtmlWithDomParser(html: string): string {
  if (typeof document === "undefined") return html;
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, "text/html");
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  let node: Node | null;
  while ((node = walker.nextNode())) {
    textNodes.push(node as Text);
  }
  for (const textNode of textNodes) {
    if (textNode.parentElement?.closest("a")) continue;
    const text = textNode.textContent ?? "";
    if (!/https?:\/\//i.test(text)) continue;
    const parts = text.split(/(https?:\/\/[^\s<>'"]+)/gi);
    if (parts.length <= 1) continue;
    const frag = doc.createDocumentFragment();
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      if (!p) continue;
      if (/^https?:\/\//i.test(p)) {
        const a = doc.createElement("a");
        a.setAttribute("href", p);
        a.setAttribute("target", "_blank");
        a.setAttribute("rel", "noopener noreferrer");
        a.textContent = p;
        a.className = "text-primary underline break-all";
        frag.appendChild(a);
      } else {
        frag.appendChild(doc.createTextNode(p));
      }
    }
    textNode.parentNode?.replaceChild(frag, textNode);
  }
  return doc.body.innerHTML;
}
