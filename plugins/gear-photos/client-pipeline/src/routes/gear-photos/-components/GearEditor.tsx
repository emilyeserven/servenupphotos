import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import {
  type GearPictureEditor,
  type GearPictureState,
  useGearPicture,
} from "#hooks/use-gear-picture";
import {
  deleteGearMutation,
  gearId,
  type GearRow,
  saveGearMutation,
  uploadGearImageMutation,
} from "#queries/gear";
import {
  Busy,
  EntryEditorButtons,
  SaveNote,
} from "@servenup/client-pipeline/src/components/entry-buttons";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@servenup/client-pipeline/src/components/ui/card";
import { Input } from "@servenup/client-pipeline/src/components/ui/input";
import { Textarea } from "@servenup/client-pipeline/src/components/ui/textarea";
import { GearPicture } from "@servenup/gear-photos-shared/src/components/GearGraphics";
import type { GearFile } from "@servenup/gear-photos-shared/src/utils/gear-files";

/**
 * The file the row's camera or lens saves: its saved file with the picture and description
 * changed, keeping the original and the crop its picture shows once one has been cut.
 */
function fileOf(row: GearRow, picture: GearPictureState, description: string): GearFile {
  const fresh = { id: gearId(row.kind, row.name), kind: row.kind, name: row.name };
  const { original: _o, crop: _c, subject: _s, ...saved } = { ...fresh, ...row.file };
  const next = { ...saved, image: picture.image, description: description.trim() };
  return picture.crop ? { ...next, ...croppedPart(picture) } : next;
}

/** The original, the crop cut from it and the gear's box in it, for a picture with a cut crop. */
function croppedPart({ original, crop, subject }: GearPictureState): Partial<GearFile> {
  return subject ? { original, crop, subject } : { original, crop };
}

/** What the card says about the camera or lens: its kind and how many photos name it. */
function usageText({ kind, photos }: GearRow): string {
  const what = kind === "camera" ? "A camera" : "A lens";
  return `${what} that ${photos} saved ${photos === 1 ? "photo names" : "photos name"}.`;
}

/**
 * Edits one camera's or lens's picture and description: a preview as the portfolio will show it,
 * a picture to upload (kept in R2 as it is, with its gear cut out fitted inside the limit lines)
 * or the drawing instead, and Save and Remove, each a change waiting for Commit.
 */
export function GearEditor({ row }: { row: GearRow }) {
  const editor = useGearPicture(row.file);
  const [description, setDescription] = useState(() => row.file?.description ?? "");
  const next = fileOf(row, editor.picture, description);
  return (
    <Card>
      <CardHeader>
        <CardTitle className="break-words">{row.name}</CardTitle>
        <CardDescription>{usageText(row)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-4">
        <Preview row={row} image={editor.picture.image} />
        <ImageField editor={editor} />
        <label className="flex flex-col gap-1.5 text-sm">
          <span className="font-medium">Description, shown under the picture</span>
          <Textarea value={description} onChange={(e) => setDescription(e.target.value)} />
        </label>
        <EntryEditorButtons
          next={next}
          saved={row.file}
          save={saveGearMutation}
          remove={deleteGearMutation}
          whyNot={whyNot}
          saveLabel="Save picture"
          removeLabel="Remove picture"
        />
      </CardContent>
    </Card>
  );
}

/** The picture as the portfolio's info panel will show it: the one chosen, or else the drawing. */
function Preview({ row, image }: { row: GearRow; image: string }) {
  return (
    <div className="bg-muted/40 flex min-h-36 items-center justify-center rounded-md border p-4">
      <div className="w-full max-w-60">
        <GearPicture kind={row.kind} name={row.name} image={image || undefined} />
      </div>
    </div>
  );
}

/** Picks a picture, which is put in R2 as soon as it's chosen and cut whole; or goes back to the drawing. */
function ImageField({ editor }: { editor: GearPictureEditor }) {
  const upload = useMutation(uploadGearImageMutation);
  return (
    <div className="flex flex-col gap-1.5 text-sm">
      <label htmlFor="gear-image" className="font-medium">
        Picture: a JPEG, PNG, WEBP, AVIF, GIF, BMP or TIFF of any size, such as one from a store
        page. The gear in it is found and fitted inside the limit lines.
      </label>
      <div className="flex flex-wrap items-center gap-2">
        <Input
          id="gear-image"
          type="file"
          accept="image/*"
          className="max-w-80"
          disabled={upload.isPending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) upload.mutate(file, { onSuccess: editor.uploaded });
          }}
        />
        <Busy busy={upload.isPending || editor.cut.isPending} />
        {editor.picture.original && (
          <Button variant="ghost" size="sm" onClick={editor.clear}>
            Use the drawing
          </Button>
        )}
      </div>
      <SaveNote error={upload.error ?? editor.cut.error} why="" />
    </div>
  );
}

/** Why the file can't be saved yet, or "" when it can. */
function whyNot(next: GearFile): string {
  return `${next.image}${next.description}` === "" ? "Add a picture or a description." : "";
}
