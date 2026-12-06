import { Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useLlmEnabled } from "#hooks/use-llm-enabled";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/**
 * Draws `children`, an LLM feature such as a prompt card, only while the LLM features are on
 * (Settings → LLM features); `fallback`, or nothing, while they're off. A plugin wraps each of its
 * LLM features in it, or in `LlmPage` for a page that's only one.
 */
export function LlmOnly({
  children,
  fallback = null,
}: {
  children: ReactNode;
  fallback?: ReactNode;
}) {
  return useLlmEnabled() ? children : fallback;
}

/**
 * The sentence an LLM feature shows in its place while the LLM features are off, with a link to the
 * Settings page that turns them back on.
 */
export function LlmOffNote({ className }: { className?: string }) {
  return (
    <EmptyNote className={className}>
      LLM features are off. Turn them on in{" "}
      <Link
        to="/settings/$section"
        params={{ section: "llm" }}
        className="text-foreground underline"
      >
        Settings → LLM features
      </Link>
      .
    </EmptyNote>
  );
}

/**
 * The body of a page that's only an LLM feature, such as Alt Text or Album Suggestions: its
 * `children` while the LLM features are on, and `LlmOffNote` while they're off, so an old link
 * or bookmark still says why the page is empty.
 */
export function LlmPage({ children }: { children: ReactNode }) {
  return <LlmOnly fallback={<LlmOffNote />}>{children}</LlmOnly>;
}
