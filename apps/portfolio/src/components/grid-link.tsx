import type { ReactNode } from "react";
import { PluginLink } from "#components/plugin-link";
import { isPageOn } from "#utils/plugin-pages";
import { cn } from "@servenup/shared/utils/utils";

/** Whether the Grid plugin is on, so links to the Grid, such as a tag card's, can go there. */
export const gridOn = isPageOn("/grid");

interface GridLinkProps {
  /** The Grid's filters and settings to open it with, such as `{ tag: "sunset" }`. */
  search: Record<string, unknown> | (() => Record<string, unknown>);
  className?: string;
  /** What a screen reader says for the link, when its text alone doesn't say where it goes. */
  "aria-label"?: string;
  children: ReactNode;
}

/**
 * A link that opens the Grid on the filters given, such as a tag card or a Numbers row. While the
 * Grid plugin is off, it's the same content with nowhere to go: a box that can't be clicked, so
 * its hover look doesn't show either.
 */
export function GridLink({ search, className, children, ...rest }: GridLinkProps) {
  if (!gridOn) return <div className={cn(className, "pointer-events-none")}>{children}</div>;
  return (
    <PluginLink to="/grid" search={search} className={className} {...rest}>
      {children}
    </PluginLink>
  );
}
