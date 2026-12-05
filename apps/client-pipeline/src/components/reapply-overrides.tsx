import { FieldChangesCard } from "#components/field-changes-card";
import { reapplyMutation, reapplyPreviewQuery } from "#queries/field-rules";
import { count } from "@servenup/shared/utils/words";

/**
 * Applies the switched-on plugins' field rules (such as Camera Overrides') and the custom lenses
 * again to every photo file, after they've changed.
 */
export function ReapplyOverridesCard() {
  return (
    <FieldChangesCard
      title="Overrides and custom lenses"
      description={
        <>
          Applies the overrides (such as the Camera Overrides plugin&apos;s camera and lens
          overrides) and each photo&apos;s custom lens to every photo file again, starting from each
          photo&apos;s EXIF values: its own, or the ones its <code>exifOriginals</code> kept when an
          override changed them. A field no override sets any more goes back to its EXIF value;
          while no plugin with overrides is on, the fields they already changed keep their value.
          New photos get the overrides when their EXIF is read.
        </>
      }
      preview={reapplyPreviewQuery}
      apply={reapplyMutation}
      renderUnchanged={(preview) => (
        <>
          All {count(preview.photoFiles, "photo file")} on <code>{preview.branch}</code> already
          have the {count(preview.overrides, "override")}, so there&apos;s nothing to change.
        </>
      )}
      total={(preview) => count(preview.photoFiles, "photo file")}
      note={(file) => `${file.camera}, ${count(file.changes.length, "field")}`}
    />
  );
}
