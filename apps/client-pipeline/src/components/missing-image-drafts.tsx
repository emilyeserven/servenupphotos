import { CollapsiblePanel } from "#components/collapsible-panel";
import { Slot } from "#components/slot";
import { DraftTile } from "#components/undecided-photos";
import type { InFlightImages, PublishedFile } from "#queries/photos";
import { count } from "@servenup/shared/utils/words";

/** Whether R2 was searched (or its offline copy read), so a draft missing from `byPath` has no image there. */
function imagesKnown(images: InFlightImages): boolean {
  return images.checked || images.offline === true;
}

/**
 * The drafts on the base branch that can't be edited because their image wasn't found in R2,
 * collapsed to their count: usually photos that lost in a compare group whose images were deleted
 * but that were never marked unselected. When R2 was searched, plugins can offer what to do with
 * them (the Compare plugin's **Move all to Unselected Photos**). Nothing while there are none.
 */
export function MissingImageDrafts({
  files,
  images,
}: {
  files: PublishedFile[];
  images: InFlightImages;
}) {
  if (files.length === 0) return null;
  return (
    <CollapsiblePanel
      title="Can't be edited"
      count={`${count(files.length, "draft")} without an image`}
    >
      {imagesKnown(images) ? (
        <Slot id="missing-images.actions" files={files} />
      ) : (
        <NotSearched message={images.message} />
      )}
      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {files.map((file) => (
          <DraftTile key={file.path} file={file} fromGallery />
        ))}
      </ul>
    </CollapsiblePanel>
  );
}

/** Why the drafts can't be edited while R2 couldn't be searched. */
function NotSearched({ message }: { message?: string }) {
  return (
    <p className="text-muted-foreground text-sm">
      R2 couldn&apos;t be searched{message ? ` (${message})` : ""}, so their images aren&apos;t
      known. They can be edited once it can.
    </p>
  );
}
