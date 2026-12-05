import { Link } from "@tanstack/react-router";
import { notStoredPosts } from "#queries/not-stored";
import { INSTAGRAM_DAYS_WANTED, instagramShortBy, instagramUrgency } from "#utils/attention";
import { scheduledDaysFrom } from "#utils/social-queue";
import { FixLink } from "@servenup/client-pipeline/src/components/dashboard/needs-attention-card";
import type { AttentionRow } from "@servenup/client-pipeline/src/components/dashboard/needs-attention-table";
import type { AttentionInput } from "@servenup/client-pipeline/src/utils/plugin-manifest";
import { instagramPostsByDay } from "@servenup/client-pipeline/src/utils/social-post-days";
import { count } from "@servenup/shared/utils/words";

/** The Needs attention row's label, saying on hover how many days should have a post. */
export function InstagramAttentionLabel({ label }: { label: string }) {
  return (
    <span
      title={`The next ${INSTAGRAM_DAYS_WANTED} days should each have a post scheduled on Instagram, not only planned.`}
    >
      {label}
    </span>
  );
}

/**
 * The Needs attention row for fewer than a week of days from today with an Instagram post
 * scheduled on the site (or a Not Stored post), and how many more days need one; none when the week
 * is full. Planned posts and calendar photos don't count until they're marked scheduled.
 */
export function instagramAttentionRows({
  photos,
  changed,
  data,
  today,
}: AttentionInput): AttentionRow[] {
  const notStored = notStoredPosts(data).map((post) => post.day);
  const scheduledDays = scheduledDaysFrom(instagramPostsByDay(photos, changed), today, notStored);
  const short = instagramShortBy(scheduledDays);
  if (short === 0) return [];
  const label =
    scheduledDays === 0
      ? "Nothing is scheduled on Instagram for today"
      : `Instagram posts are scheduled for only ${count(scheduledDays, "day")}`;
  return [
    {
      id: "instagram",
      urgency: instagramUrgency(short),
      label: <InstagramAttentionLabel label={label} />,
      labelText: label,
      count: short,
      countText: `${count(short, "day")} to schedule`,
      fix: (
        <FixLink>
          <Link to="/instagram">Instagram calendar</Link>
        </FixLink>
      ),
    },
  ];
}
