"use client";

import React, { useLayoutEffect, useState } from "react";
import Box from "@mui/material/Box";
import {
  linkifyHtmlWithDomParser,
  renderPlainTextWithLinks,
} from "@/lib/linkifyAnnouncement";
import { sanitizeAnnouncementHtml } from "@/lib/sanitizeHtml";

function looksLikeHtml(s: string): boolean {
  return /<\/?[a-z][\s\S]*>/i.test(s);
}

function LinkifiedHtmlBox({
  html,
  className,
  sx,
}: {
  html: string;
  className?: string;
  sx?: object;
}) {
  const [inner, setInner] = useState(() => sanitizeAnnouncementHtml(html));

  useLayoutEffect(() => {
    const linked = linkifyHtmlWithDomParser(html);
    setInner(sanitizeAnnouncementHtml(linked));
  }, [html]);

  return (
    <Box
      className={className}
      sx={sx}
      dangerouslySetInnerHTML={{ __html: inner }}
    />
  );
}

export function AnnouncementContentBody({ content }: { content: string }) {
  if (!content) {
    return (
      <Box className="text-body dark:text-body-dark" sx={{ typography: "body1" }}>
        —
      </Box>
    );
  }
  if (looksLikeHtml(content)) {
    return (
      <LinkifiedHtmlBox
        key={content}
        html={content}
        className="announcement-html-body text-body dark:text-body-dark break-words [&_p]:mb-2 [&_ul]:list-disc [&_ul]:ps-5 [&_a]:text-primary [&_a]:underline [&_a]:break-all"
        sx={{ typography: "body1", lineHeight: 1.6 }}
      />
    );
  }
  return (
    <Box
      className="whitespace-pre-wrap break-words text-body dark:text-body-dark"
      sx={{ typography: "body1", lineHeight: 1.6 }}
    >
      {renderPlainTextWithLinks(content)}
    </Box>
  );
}
