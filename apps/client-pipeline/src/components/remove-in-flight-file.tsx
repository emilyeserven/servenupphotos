import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CheckIcon, Trash2Icon, XIcon } from "lucide-react";
import { type ReactNode, useState } from "react";
import { ErrorNote } from "@/components/error-note";
import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  type InFlightFile,
  type InFlightImages,
  type RemoveResult,
  bucketImagesQuery,
  removeInFlightMutation,
} from "@/queries/photos";

interface RemoveFileProps {
  file: InFlightFile;
  images: InFlightImages;
  onRemoved: (result: RemoveResult) => void;
}

/**
 * A Remove button that, after asking, removes the file from the batch and its image from R2. The
 * removal waits for Commit like any other change, unless the file was only saved in the app, which
 * just drops it. Only added files can be removed, so others get no button.
 */
export function RemoveFile({ file, images, onRemoved }: RemoveFileProps) {
  const [confirming, setConfirming] = useState(false);
  if (file.status !== "added") return null;
  if (confirming) {
    return (
      <ConfirmRemove
        file={file}
        imageKey={images.byPath[file.path]?.key}
        onRemoved={onRemoved}
        onCancel={() => setConfirming(false)}
      />
    );
  }
  return (
    <Button
      variant="ghost"
      size="sm"
      className="text-muted-foreground hover:text-destructive ml-auto"
      onClick={() => setConfirming(true)}
    >
      <Trash2Icon />
      Remove
    </Button>
  );
}

interface ConfirmRemoveProps {
  file: InFlightFile;
  imageKey?: string;
  onRemoved: (result: RemoveResult) => void;
  onCancel: () => void;
}

function ConfirmRemove({ file, imageKey, onRemoved, onCancel }: ConfirmRemoveProps) {
  const queryClient = useQueryClient();
  const remove = useMutation({
    ...removeInFlightMutation,
    onSuccess: async (result) => {
      // The page reads the batch again itself; the image may be gone from R2 too.
      onRemoved(result);
      await queryClient.invalidateQueries({ queryKey: bucketImagesQuery.queryKey });
    },
  });

  return (
    <div className="bg-destructive/5 border-destructive/30 flex w-full flex-col gap-2 rounded-lg border p-3 font-normal">
      <p>
        Remove <span className="font-medium">{fileName(file.path)}</span> from the batch
        <ImageClause imageKey={imageKey} />? This can't be undone here.
      </p>
      <ErrorNote error={remove.error} />
      <div className="flex gap-2">
        <Button
          variant="destructive"
          size="sm"
          disabled={remove.isPending}
          onClick={() => remove.mutate(file.path)}
        >
          {remove.isPending ? <Spinner /> : <Trash2Icon />}
          Remove
        </Button>
        <Button variant="outline" size="sm" disabled={remove.isPending} onClick={onCancel}>
          Cancel
        </Button>
      </div>
    </div>
  );
}

/** Names the R2 image that will be deleted too, when the page found one. */
function ImageClause({ imageKey }: { imageKey?: string }) {
  if (!imageKey) return null;
  return (
    <>
      {" "}
      and delete <span className="font-mono text-xs">{imageKey}</span> and its resized versions from
      R2
    </>
  );
}

/** What the last removal did, kept after its file leaves the list. */
export function RemovedNotice({
  result,
  onDismiss,
  children,
}: {
  result: RemoveResult;
  onDismiss: () => void;
  /** More lines about what followed the removal. */
  children?: ReactNode;
}) {
  return (
    <div
      role="status"
      className="bg-muted/40 flex items-start gap-3 rounded-xl border px-4 py-3 text-sm"
    >
      <CheckIcon className="mt-0.5 size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
      <div className="flex flex-1 flex-col gap-1">
        <p>
          Removed <span className="font-medium">{fileName(result.path)}</span> from the pull
          request.
        </p>
        <ImageOutcome image={result.image} />
        <VersionsNotice versions={result.image.versions} />
        {children}
      </div>
      <Button variant="ghost" size="icon-xs" aria-label="Dismiss" onClick={onDismiss}>
        <XIcon />
      </Button>
    </div>
  );
}

/** What happened to the image in R2; nothing when R2 had no image to delete. */
export function ImageOutcome({ image }: { image: RemoveResult["image"] }) {
  if (image.deleted) {
    return (
      <p className="text-muted-foreground">
        Deleted <span className="font-mono text-xs">{image.key}</span> from R2.
      </p>
    );
  }
  if (!image.message) return null;
  return <p className="text-amber-700 dark:text-amber-400">{image.message}</p>;
}

/** What happened to the image's resized versions: one line when all were deleted, else each problem. */
export function VersionsNotice({ versions }: { versions?: RemoveResult["image"]["versions"] }) {
  if (!versions?.length) return null;
  const failed = versions.filter((version) => !version.deleted);
  if (failed.length === 0) {
    return <p className="text-muted-foreground">Deleted its resized versions too.</p>;
  }
  return (
    <ul className="text-amber-700 dark:text-amber-400">
      {failed.map((version) => (
        <li key={version.key}>
          <span className="font-mono text-xs">{version.key}</span>: {version.message}
        </li>
      ))}
    </ul>
  );
}

function fileName(path: string) {
  return path.split("/").pop();
}
