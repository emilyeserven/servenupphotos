import type { ReactNode } from "react";
import { portfolioPlugins } from "#utils/plugins.gen";
import type { TimelineExtension } from "#utils/timeline-extension";

/** Each switched-on plugin's additions to the Timeline, with its plugin's ID, in the plugins' order. */
export const timelineExtensions: (TimelineExtension & { id: string })[] = portfolioPlugins.flatMap(
  (p) => (p.timeline ? [{ id: p.id, ...p.timeline }] : []),
);

/** The plugins' names for the day, written as "2026-09-22", joined with " · "; "" when none has one. */
export function pluginDayName(day: string): string {
  return timelineExtensions
    .map((e) => e.dayName?.(day) ?? "")
    .filter(Boolean)
    .join(" · ");
}

/** The plugins' buttons and panels for each month, in the plugins' order. */
export const monthExtensions = timelineExtensions.flatMap((e) =>
  e.month ? [{ id: e.id, ...e.month }] : [],
);

/** The Timeline's months wrapped in each plugin's `Provider`. */
export function withTimelineProviders(children: ReactNode): ReactNode {
  return timelineExtensions.reduceRight<ReactNode>(
    (inner, { Provider }) => (Provider ? <Provider>{inner}</Provider> : inner),
    children,
  );
}
