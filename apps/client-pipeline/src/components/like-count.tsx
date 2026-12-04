import { HeartIcon } from "lucide-react";
import { count } from "@servenup/shared/utils/words";

/** A heart and how many people liked the photo. */
export function LikeCount({ count: n }: { count: number }) {
  return (
    <span
      className="text-muted-foreground flex shrink-0 items-center gap-1 text-xs"
      title={count(n, "like")}
    >
      <HeartIcon className="size-3.5 fill-rose-500 text-rose-500" aria-hidden />
      {n}
    </span>
  );
}
