import { ImageUpIcon } from "lucide-react";
import { OriginalComparisonCard } from "#components/OriginalComparisonCard";
import { OriginalFacesCards } from "#components/OriginalFacesCards";
import { type UneditedOriginal, useUneditedOriginal } from "#hooks/use-unedited-original";
import { newSize } from "@servenup/client-pipeline/src/components/edit-in-flight/replace-image";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import { ReadingNote } from "@servenup/client-pipeline/src/components/query-result";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import type { SanitizedExif } from "@servenup/client-pipeline/src/queries/exif";
import type { PhotoSectionProps } from "@servenup/client-pipeline/src/utils/plugin-manifest";
import { EmptyNote } from "@servenup/shared/components/empty-note";

/**
 * The Photo page's Original section: the photo's unedited original, straight from the camera,
 * compared with the edit, the part of it the edit was cropped to, its pixelated faces, whether the
 * portfolio's Raw vs Edited page shows it, and uploading it (or another in its place). A photo
 * saved without an ID can't have one, since the original's file is named by it.
 */
export function OriginalSection(props: PhotoSectionProps) {
  const id = props.saved.id;
  if (typeof id !== "number") {
    return <EmptyNote>Give the photo an ID before adding its unedited original.</EmptyNote>;
  }
  return <OriginalCards id={id} {...props} />;
}

/** The original's cards for the photo with this ID. */
function OriginalCards({ id, saved, disabled }: PhotoSectionProps & { id: number }) {
  const original = useUneditedOriginal(id, saved);
  const blocked = disabled || original.busy;
  const entry = original.original;
  const parts = { original, saved, blocked };
  return (
    <>
      {entry && (
        <>
          <OriginalComparisonCard entry={entry} {...parts} />
          <OriginalFacesCards entry={entry} {...parts} />
        </>
      )}
      <UploadCard original={original} blocked={blocked} />
    </>
  );
}

/** Uploading the original, or another in its place. */
function UploadCard({ original, blocked }: { original: UneditedOriginal; blocked: boolean }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>
          {original.original ? "Replace the unedited original" : "Unedited original"}
        </CardTitle>
        <CardDescription>
          The JPEG straight from the camera, before editing, to compare with this photo. It&apos;s
          uploaded to R2 with every size and saved in its own file, waiting for Commit. The
          portfolio only shows it once it&apos;s marked to.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <UploadSteps original={original} blocked={blocked} />
      </CardContent>
    </Card>
  );
}

/** Choosing the original's JPEG, reading its size, and uploading it. */
function UploadSteps({ original, blocked }: { original: UneditedOriginal; blocked: boolean }) {
  return (
    <>
      <div className="flex flex-col gap-2">
        <label htmlFor="unedited-original" className="text-sm font-medium">
          Original JPEG
        </label>
        <Input
          id="unedited-original"
          type="file"
          accept="image/jpeg,.jpg,.jpeg"
          disabled={blocked}
          onChange={(event) => {
            const photo = event.target.files?.[0];
            if (photo) original.choose(photo);
          }}
        />
      </div>
      <ReadStatus original={original} />
      <UploadButton original={original} blocked={blocked} />
    </>
  );
}

/** Reading the chosen JPEG, or why it couldn't be read. */
function ReadStatus({ original: { read } }: { original: UneditedOriginal }) {
  if (read.isPending) return <ReadingNote label="Reading the original…" />;
  if (read.isError) return <ErrorNote error={read.error} />;
  return read.isSuccess ? <NoSizeNote sanitized={read.data.sanitized} /> : null;
}

/** Why the chosen JPEG can't be uploaded when the backend read no size from it. */
function NoSizeNote({ sanitized }: { sanitized: SanitizedExif | null }) {
  if (newSize(sanitized)) return null;
  return (
    <ErrorNote error="Couldn't read the original's size, since exiftool isn't running on the backend." />
  );
}

/** The button for a first original, and for another in its place, with what replacing resets. */
const UPLOAD = { button: "Upload original", note: "" };
const REPLACE = {
  button: "Replace original",
  note: " Replacing the original starts its crop and pixelation over, and takes it off the portfolio until it's shown again.",
};

/** Uploads the chosen original, once its size is read, and says what replacing one resets. */
function UploadButton({ original, blocked }: { original: UneditedOriginal; blocked: boolean }) {
  const { read, add } = original;
  const size = newSize(read.data?.sanitized);
  if (!size) return null;
  const replacing = original.original !== null;
  const words = replacing ? REPLACE : UPLOAD;
  return (
    <>
      <p className="text-sm">
        It&apos;s {size.width} × {size.height} px.{words.note}
      </p>
      <div className="flex flex-wrap items-center gap-3">
        <Button disabled={blocked} onClick={() => add.mutate()}>
          <UploadIcon pending={add.isPending} />
          {words.button}
        </Button>
        <ErrorNote error={add.error} />
      </div>
    </>
  );
}

function UploadIcon({ pending }: { pending: boolean }) {
  return pending ? <Spinner /> : <ImageUpIcon />;
}
