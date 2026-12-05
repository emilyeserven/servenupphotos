import { Link } from "@tanstack/react-router";
import { ScaleIcon } from "lucide-react";
import { nearDuplicatesOf } from "#utils/near-duplicates";
import type { PropsOf } from "@servenup/client-pipeline/src/utils/slot-props";
import { count } from "@servenup/shared/utils/words";

/**
 * Says a newly saved photo looks nearly the same as others, so it was put in a compare group with
 * them, linked to the group, on the Photo page and in Bulk Upload. Nothing when it wasn't.
 */
export function NearDuplicatesNote({ plugins }: PropsOf<"photo-page.saved">) {
  const near = nearDuplicatesOf(plugins);
  if (!near) return null;
  return (
    <span className="flex items-start gap-1.5 text-sm text-amber-700 dark:text-amber-400">
      <ScaleIcon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span>
        Looks nearly the same as {count(near.photos.length, "saved photo")}, so it&apos;s in the
        compare group{" "}
        <Link
          to="/compare"
          search={{ group: near.group }}
          className="font-medium underline underline-offset-4"
        >
          {near.group}
        </Link>
        .
      </span>
    </span>
  );
}
