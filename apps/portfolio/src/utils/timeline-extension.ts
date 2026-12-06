import type { ComponentType, ReactNode } from "react";
import type { Photo } from "@servenup/shared/utils/photos";

/** What a plugin's button and panel for one month of the Timeline are given. */
export interface TimelineMonthProps {
  /** The month's photos the Timeline shows. */
  monthPhotos: Photo[];
  /** Whether the month's panels are open. */
  open: boolean;
  /** Opens or closes the month's panels. */
  onToggle: () => void;
  /** The id of the month's panel, which its button controls. */
  id: string;
}

/**
 * What a plugin adds to each month of the Timeline: a button at the right end of the month's
 * heading that opens and closes a panel under it, such as Trips' **Trip lines** button and maps.
 */
export interface TimelineMonthExtension {
  /** The **Display Options** checkbox under **Each month** that starts every month's panel open (`?maps=true`). */
  option: string;
  /** The button beside the month's heading; it draws nothing for a month it has nothing for. */
  Button: ComponentType<TimelineMonthProps>;
  /** The panel under the month's heading, drawn only while it's open. */
  Panel: ComponentType<TimelineMonthProps>;
}

/**
 * What a plugin adds to the Timeline (`PortfolioPluginManifest.timeline`), such as Trips' names
 * beside a Trip's days, a sketch of each day's route and each month's trip line maps.
 */
export interface TimelineExtension {
  /** Wraps the Timeline's months, such as to load what the plugin's parts read. */
  Provider?: ComponentType<{ children: ReactNode }>;
  /** The name shown beside a day's date, written as "2026-09-22"; "" when it has none. */
  dayName?: (day: string) => string;
  /** Drawn at the right end of a day's heading, given the day as "2026-09-22". */
  DayEnd?: ComponentType<{ day: string }>;
  /** A button and panel for each month. */
  month?: TimelineMonthExtension;
}
