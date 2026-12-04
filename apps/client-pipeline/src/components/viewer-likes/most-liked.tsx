import { HeartIcon } from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "#components/ui/card";
import type { CombinedData } from "#queries/photos";
import { type ViewerLikes, likeCounts } from "#queries/viewer-likes";
import { shownPhotos } from "#utils/place-seeds";
import { EmptyNote } from "@servenup/shared/components/empty-note";
import { count } from "@servenup/shared/utils/words";

/** How many of the most liked photos are listed. */
const SHOWN = 30;

/** The saved photos' titles by photo ID, or their file names when they have no title. */
export function photoTitles(data: CombinedData): Map<number, string> {
  const titles = new Map<number, string>();
  for (const photo of shownPhotos(data)) {
    if (typeof photo.id === "number") titles.set(photo.id, photoTitle(photo));
  }
  return titles;
}

function photoTitle(photo: Record<string, unknown>): string {
  const title = typeof photo.title === "string" ? photo.title.trim() : "";
  return title || String(photo.file ?? "Untitled");
}

interface MostLikedProps {
  viewers: ViewerLikes[];
  titles: Map<number, string>;
}

/** The photos with the most likes, summed across everyone who sent a list. */
export function MostLiked({ viewers, titles }: MostLikedProps) {
  const counts = [...likeCounts(viewers)].toSorted(([a, ca], [b, cb]) => cb - ca || a - b);
  const known = counts.filter(([id]) => titles.has(id));
  return (
    <Card>
      <CardHeader>
        <CardTitle>Most liked</CardTitle>
        <CardDescription>
          <LikesSummary
            viewers={viewers}
            photos={known.length}
            missing={counts.length - known.length}
          />
        </CardDescription>
      </CardHeader>
      <CardContent>
        {known.length === 0 ? (
          <EmptyNote>No likes yet.</EmptyNote>
        ) : (
          <ol className="grid gap-x-6 gap-y-1 text-sm sm:grid-cols-2 lg:grid-cols-3">
            {known.slice(0, SHOWN).map(([id, likes]) => (
              <li key={id} className="flex items-baseline justify-between gap-3">
                <span className="min-w-0 truncate" title={titles.get(id)}>
                  {titles.get(id)} <span className="text-muted-foreground text-xs">#{id}</span>
                </span>
                <LikeCount count={likes} />
              </li>
            ))}
          </ol>
        )}
      </CardContent>
    </Card>
  );
}

function LikesSummary({
  viewers,
  photos,
  missing,
}: {
  viewers: ViewerLikes[];
  photos: number;
  missing: number;
}) {
  const people = count(viewers.length, "person", "people");
  const note =
    missing > 0 ? ` ${missing} liked IDs don't match a saved photo, so they're left out.` : "";
  return (
    <>
      {count(photos, "photo")} liked by {people}, each counted once per person.
      {note}
    </>
  );
}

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
