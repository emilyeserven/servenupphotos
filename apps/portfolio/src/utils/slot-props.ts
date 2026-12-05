import type { GearKind } from "@servenup/shared/components/gear-info-slot";
import type { Photo, PhotoImage } from "@servenup/shared/utils/photos";

/** A photo with resized versions in R2, which is all the photo viewer can show. */
type ImagePhoto = Photo & { image: PhotoImage };

/**
 * What the portfolio hands the components in each slot that passes them anything, by slot ID. A
 * slot missing here passes nothing.
 */
export interface SlotProps {
  /** At the top of the Gear & settings info pane, above the camera's or lens's name: its picture. */
  "gear-info.picture": {
    kind: GearKind;
    /** The camera or lens as the photos name it, such as "Fujifilm X-T5". */
    name: string;
  };
  /** In the Gear & settings info pane, under the camera's or lens's name: a few words about it. */
  "gear-info.description": {
    kind: GearKind;
    /** The camera or lens as the photos name it, such as "Fujifilm X-T5". */
    name: string;
  };
  /** Among the photo viewer's buttons at the top, left of the link button, such as Raw vs Edited and Related. */
  "photo-viewer.buttons": {
    photo: ImagePhoto;
    /** Shows another photo in the viewer; left out on a page that can't. */
    onShow?: (photo: ImagePhoto) => void;
  };
  /** Among the photo viewer's buttons at the top, right of the link button, such as the Like heart. */
  "photo-viewer.end-buttons": {
    photo: ImagePhoto;
  };
  /** Over the left side of the photo in the photo viewer, such as the More like this drawer. */
  "photo-viewer.drawer": {
    photo: ImagePhoto;
    /** Shows another photo in the viewer; left out on a page that can't. */
    onShow?: (photo: ImagePhoto) => void;
  };
}

/** The props the components in slot `K` get. */
export type PropsOf<K extends string> = K extends keyof SlotProps ? SlotProps[K] : object;
