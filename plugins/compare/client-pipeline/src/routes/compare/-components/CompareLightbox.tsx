import type { KeyboardEvent } from "react";
import { useCompareEdits } from "#hooks/use-compare-edits";
import { LowerTierButton } from "#routes/compare/-components/LowerTierButton";
import { WinnerButton } from "#routes/compare/-components/WinnerButton";
import {
  type CompareKeyAction,
  LOWER_TIER_KEY,
  WINNER_KEY,
  compareKeyAction,
} from "#routes/compare/-utils/compare-keys";
import { isWinner } from "#utils/groups";
import { ImageLightbox } from "@servenup/client-pipeline/src/components/image-lightbox";
import {
  focusLightboxPhoto,
  LightboxSideArrows,
} from "@servenup/client-pipeline/src/components/lightbox-side-arrows";
import { useSetLowerTier } from "@servenup/client-pipeline/src/components/lower-tier";
import {
  type ComparePhoto,
  compareFullUrl,
  comparePhotoName,
} from "@servenup/client-pipeline/src/utils/compare-groups";
import { isLowerTier } from "@servenup/client-pipeline/src/utils/lower-tier";
import { steppedPath } from "@servenup/client-pipeline/src/utils/stepped-path";

interface CompareLightboxProps {
  /** The group's photos, in the order they're shown on the page. */
  photos: ComparePhoto[];
  /** The path of the photo shown full size, or null while closed. */
  openPath: string | null;
  /** Shows another photo of the group, or closes with null. */
  onOpenPath: (path: string | null) => void;
}

/**
 * A compare group's photos full size, one at a time: ← and → (or the arrows at the sides) move
 * between them, going round, and W and L pick the one shown as a winner or flip its Lower Tier,
 * as its buttons under it do. Closing puts focus back on that photo's image on the page.
 */
export function CompareLightbox({ photos, openPath, onOpenPath }: CompareLightboxProps) {
  const index = photos.findIndex((photo) => photo.file.path === openPath);
  const photo = photos[index];
  const src = photo && compareFullUrl(photo);
  if (!photo || !src) return null;
  return (
    <OpenLightbox photos={photos} index={index} src={src} photo={photo} onOpenPath={onOpenPath} />
  );
}

interface OpenLightboxProps {
  photos: ComparePhoto[];
  /** The place in photos of the photo shown, 0 first. */
  index: number;
  photo: ComparePhoto;
  src: string;
  onOpenPath: (path: string | null) => void;
}

function OpenLightbox({ photos, index, photo, src, onOpenPath }: OpenLightboxProps) {
  const name = comparePhotoName(photo);
  const step = (by: number) => onOpenPath(steppedPath(paths(photos), photo.file.path, by));
  const onKeyDown = useCompareKeys(photo, step);
  const place = `${index + 1} of ${photos.length}`;
  return (
    <ImageLightbox
      open
      onClose={() => onOpenPath(null)}
      title={name}
      src={src}
      description={`${name} at full size, photo ${place}. The left and right arrow keys move between the group's photos.`}
      toolbar={<span className="text-sm text-white/70">{place}</span>}
      overlay={photos.length > 1 && <LightboxSideArrows onStep={step} />}
      footer={<LightboxActions photo={photo} />}
      onKeyDown={onKeyDown}
      onCloseAutoFocus={(event) => focusLightboxPhoto(event, photo.file.path)}
    />
  );
}

function paths(photos: ComparePhoto[]): string[] {
  return photos.map((photo) => photo.file.path);
}

/** The key handler: arrows call step, W and L act on the photo shown. */
function useCompareKeys(photo: ComparePhoto, step: (by: number) => void) {
  const { setWinner } = useCompareEdits();
  const setLowerTier = useSetLowerTier();
  const run: Record<NonNullable<CompareKeyAction>["kind"], (by: number) => void> = {
    step,
    winner: () => setWinner(photo, !isWinner(photo)),
    lowerTier: () => setLowerTier([photo.file], !isLowerTier(photo.data)),
  };
  return (event: KeyboardEvent<HTMLDivElement>) => {
    const action = compareKeyAction(event);
    if (!action) return;
    event.preventDefault();
    run[action.kind](action.kind === "step" ? action.step : 0);
  };
}

/** Pick as winner and Lower Tier for the photo shown, with their keys, in the dark theme. */
function LightboxActions({ photo }: { photo: ComparePhoto }) {
  return (
    <div className="dark flex flex-wrap items-center justify-center gap-2 p-4 pt-0">
      <WinnerButton photo={photo} shortcut={WINNER_KEY} />
      <LowerTierButton photo={photo} shortcut={LOWER_TIER_KEY} />
      <span className="text-xs text-white/60">
        ← → to move · W winner · L Lower Tier · Esc to close
      </span>
    </div>
  );
}
