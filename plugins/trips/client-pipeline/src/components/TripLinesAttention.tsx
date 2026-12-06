import { Link } from "@tanstack/react-router";
import { type StaleTripLine, staleTripLines } from "#utils/stale-trip-lines";
import { FixLink } from "@servenup/client-pipeline/src/components/dashboard/needs-attention-card";
import type { AttentionRow } from "@servenup/client-pipeline/src/components/dashboard/needs-attention-table";
import type { AttentionInput } from "@servenup/client-pipeline/src/utils/plugin-manifest";
import { count } from "@servenup/shared/utils/words";

/**
 * The Needs attention row for the hand-marked trip lines out of date with their days' photos, as one
 * urgent row, since the map draws them wrong; none while the combined lists are read or none is.
 */
export function tripLinesAttentionRows({ data }: AttentionInput): AttentionRow[] {
  const stale = data ? staleTripLines(data) : [];
  return stale.length > 0 ? [tripLinesRow(stale)] : [];
}

/** The Needs attention row's label, saying on hover how many photos aren't on their day's line. */
export function TripLinesAttentionLabel({ label, missing }: { label: string; missing: number }) {
  return (
    <span
      title={`${count(missing, "photo")} not on their day's line, such as ones added since it was marked.`}
    >
      {label}
    </span>
  );
}

/** The trip lines out of date: how many days, what changed, and a link to the list of them. */
function tripLinesRow(stale: StaleTripLine[]): AttentionRow {
  const missing = stale.reduce((sum, s) => sum + s.missing, 0);
  const label = "Trip lines out of date with their photos";
  return {
    id: "trip-lines",
    urgency: "high",
    label: <TripLinesAttentionLabel label={label} missing={missing} />,
    labelText: label,
    count: stale.length,
    countText: count(stale.length, "day"),
    fix: (
      <FixLink>
        <Link to="/trips" search={{ show: "out-of-date" }}>
          Trip Lines
        </Link>
      </FixLink>
    ),
  };
}
