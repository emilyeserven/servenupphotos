import { useMutation } from "@tanstack/react-query";
import { SaveIcon } from "lucide-react";
import { useState } from "react";
import { PickedSimilarFields } from "#components/PickedSimilarFields";
import { type RelatedFile, setPickedSimilarMutation } from "#queries/related-photos";
import {
  foundIds,
  type Pick,
  pickFields,
  picksChanged,
  savedPhotoId,
  savedPicks,
} from "#utils/picks";
import { ErrorNote } from "@servenup/client-pipeline/src/components/error-note";
import type { SavedPhoto } from "@servenup/client-pipeline/src/components/saved-photo-picker";
import { Button } from "@servenup/client-pipeline/src/components/ui/button";
import { Spinner } from "@servenup/client-pipeline/src/components/ui/spinner";
import { SavedInApp } from "@servenup/client-pipeline/src/components/waiting-for-commit";

interface PickedEditorProps {
  photo: SavedPhoto;
  /** The photo's related photos file as the next Commit will have it, or undefined while it has none. */
  file: RelatedFile | undefined;
  /** Every saved photo with an ID. */
  photos: readonly SavedPhoto[];
  byId: ReadonlyMap<number, SavedPhoto>;
}

/**
 * One photo's picks, as the Related Photos page and the Photo page show them, with Save picks,
 * which saves only them, in the photo's related photos file.
 */
export function PickedEditor({ photo, file, photos, byId }: PickedEditorProps) {
  const [picks, setPicks] = useState(() => savedPicks(file));
  return (
    <PickedSimilarFields
      self={savedPhotoId(photo)}
      found={foundIds(file)}
      picks={picks}
      onChange={setPicks}
      photos={photos}
      byId={byId}
    >
      <SavePicks id={savedPhotoId(photo)} file={file} picks={picks} />
    </PickedSimilarFields>
  );
}
/** Save, enabled once the picks differ from the photo's saved ones, and what came of it. */
function SavePicks({
  id,
  file,
  picks,
}: {
  id: number | undefined;
  file: RelatedFile | undefined;
  picks: Pick[];
}) {
  const save = useMutation(setPickedSimilarMutation);
  const changed = picksChanged(savedPicks(file), picks);
  return (
    <>
      <div className="flex items-center gap-3">
        <SaveButton
          pending={save.isPending}
          disabled={!changed || id === undefined}
          onClick={() => id !== undefined && save.mutate({ id, ...pickFields(picks) })}
        />
      </div>
      {save.isSuccess && !changed && (
        <SavedInApp what="the picks" pullRequestUrl={save.data.pullRequestUrl} />
      )}
      <ErrorNote error={save.error} />
    </>
  );
}

/** Save picks, with a spinner while saving. */
function SaveButton({
  pending,
  disabled,
  onClick,
}: {
  pending: boolean;
  disabled: boolean;
  onClick: () => void;
}) {
  return (
    <Button size="sm" disabled={disabled || pending} onClick={onClick}>
      {pending ? <Spinner /> : <SaveIcon aria-hidden />}
      Save picks
    </Button>
  );
}
