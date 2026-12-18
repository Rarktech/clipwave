"use client";

/**
 * Inline <script> that runs during HTML parsing (before paint) without React's dev warning
 * about rendering script tags. Pattern from Next's "preventing flash before hydration" guide.
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
