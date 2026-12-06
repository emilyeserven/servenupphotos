import {
  CameraIcon,
  FileImageIcon,
  GlobeIcon,
  Link2Icon,
  ListPlusIcon,
  PaletteIcon,
  TextCursorInputIcon,
} from "lucide-react";
import type { ReactNode } from "react";
import { ImageBaseUrlCard } from "#components/image-base-url";
import { ImageNamesCard } from "#components/image-names-card";
import { MissingFieldsCard } from "#components/missing-fields";
import { PhotoColorsCard } from "#components/photo-colors-card";
import { R2ExifCard } from "#components/r2-exif/r2-exif-card";
import { ReapplyOverridesCard } from "#components/reapply-overrides";
import type { NavSection } from "#components/section-nav";
import { TimezoneShiftCard } from "#components/timezone-shift/timezone-shift-card";
import { r2IsSetUp, type SettingsResponse } from "#queries/settings";

/** One of Update Data's subpages, or a page like it such as a tag tool: a single bulk change, shown as its card. */
export interface UpdateDataSection extends NavSection {
  /** Draws its card, given the saved settings. */
  render: (settings: SettingsResponse) => ReactNode;
}

/**
 * The pipeline's own Update Data subpages, in the order the side navigation lists them; the
 * switched-on plugins' subpages follow them (`useUpdateDataSections`).
 */
export const updateDataSections: readonly UpdateDataSection[] = [
  {
    slug: "image-base-url",
    title: "Image base URL",
    icon: Link2Icon,
    render: (s) => <ImageBaseUrlCard publicUrl={s.r2.publicUrl} />,
  },
  {
    slug: "image-names",
    title: "Image names",
    icon: TextCursorInputIcon,
    render: () => <ImageNamesCard />,
  },
  {
    slug: "missing-fields",
    title: "Missing fields",
    icon: ListPlusIcon,
    render: (s) => <MissingFieldsCard canReadExif={r2IsSetUp(s.r2)} />,
  },
  {
    slug: "colors",
    title: "Colors",
    icon: PaletteIcon,
    render: (s) => <PhotoColorsCard canRead={r2IsSetUp(s.r2)} />,
  },
  {
    slug: "camera-overrides",
    title: "Overrides and custom lenses",
    icon: CameraIcon,
    render: () => <ReapplyOverridesCard />,
  },
  {
    slug: "timezones",
    title: "Times across timezones",
    icon: GlobeIcon,
    render: () => <TimezoneShiftCard />,
  },
  {
    slug: "r2-exif",
    title: "EXIF in R2",
    icon: FileImageIcon,
    render: (s) => <R2ExifCard canRead={r2IsSetUp(s.r2)} />,
  },
];
