import { LayoutPhotoList } from "#components/LayoutPhoto";
import { PhotoPickDialog } from "#components/PhotoPickDialog";
import { MAX_COVERS } from "#utils/album-layout-editor";
import { SectionTitle } from "@servenup/client-pipeline/src/components/section-title";
import { photoId } from "@servenup/client-pipeline/src/utils/album-photo-order";
import type { CombinedPhoto } from "@servenup/client-pipeline/src/utils/group-photos";

interface CoverPickerProps {
  covers: number[];
  /** The album's photos, in its order. */
  photos: CombinedPhoto[];
  byId: ReadonlyMap<number, CombinedPhoto>;
  onChange: (covers: number[]) => void;
}

/**
 * Up to 5 cover photos, in order, that stand for the album on the portfolio's Albums page in place
 * of its first 5, with a button to pick more from the album's photos.
 */
export function CoverPicker({ covers, photos, byId, onChange }: CoverPickerProps) {
  const left = MAX_COVERS - covers.length;
  const choices = photos.filter((photo) => !covers.includes(photoId(photo) ?? 0));
  return (
    <section className="flex flex-col gap-3">
      <div>
        <SectionTitle>
          Covers ({covers.length} of {MAX_COVERS})
        </SectionTitle>
        <p className="text-muted-foreground text-xs">
          The portfolio's Albums page shows these for the album, in this order.{" "}
          {covers.length === 0 && "With none, it shows the album's first 5 photos."}
        </p>
      </div>
      <ul className="flex flex-wrap items-center gap-2">
        <LayoutPhotoList ids={covers} photos={byId} onChange={onChange} />
        <li>
          <PhotoPickDialog
            label={covers.length === 0 ? "Choose covers" : "Add covers"}
            title="Cover photos"
            description={`Pick up to ${left} more, in the order the Albums page should show them.`}
            choices={choices}
            max={left}
            onPick={(ids) => onChange([...covers, ...ids])}
          />
        </li>
      </ul>
    </section>
  );
}
