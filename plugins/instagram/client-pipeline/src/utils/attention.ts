import type { Urgency } from "@servenup/client-pipeline/src/utils/needs-attention";

/** How many days in a row from today should have an Instagram post scheduled on the site, at least. */
export const INSTAGRAM_DAYS_WANTED = 7;

/** The most days left to schedule on Instagram that are only medium urgency; more are high. */
const INSTAGRAM_MEDIUM_MOST = 4;

/** How many more days need an Instagram post scheduled to reach INSTAGRAM_DAYS_WANTED; 0 when they have one. */
export function instagramShortBy(daysLeft: number): number {
  return Math.max(0, INSTAGRAM_DAYS_WANTED - daysLeft);
}

/**
 * How urgent it is that short days still need an Instagram post scheduled: medium for 4 or fewer,
 * high for more (the whole week when nothing is scheduled today).
 */
export function instagramUrgency(short: number): Urgency {
  return short > INSTAGRAM_MEDIUM_MOST ? "high" : "medium";
}
